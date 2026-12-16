export interface InsightsSummary {
  uniqueVisitors: number;
  totalSessions: number;
  totalScreenViews: number;
  avgSessionDuration: number;
}

// A `type` (not `interface`) so the object gets an implicit index signature
// and stays assignable to the chart's `Record<string, unknown>[]` data prop.
export type InsightsSeriesItem = {
  date: string;
  uniqueVisitors: number;
  totalSessions: number;
};

/**
 * Change vs the previous window of the same length, in percent. `null` when
 * the previous window is unavailable or zero — growth from zero has no
 * meaningful percentage, and `MetricChange` renders `null` as nothing.
 */
export type InsightsChanges = Record<keyof InsightsSummary, number | null>;

export interface InsightsData {
  summary: InsightsSummary;
  changes: InsightsChanges;
  series: InsightsSeriesItem[];
  startDate: string;
  endDate: string;
}

export interface SiteStats {
  /** Visitors active in the last 5 minutes, from OpenPanel. */
  live: number | null;
  /** Rolling window of daily traffic, from OpenPanel. */
  insights: InsightsData | null;
}

const RANGE_DAYS = 30;

interface OpenPanelConfig {
  projectId: string;
  clientId: string;
  clientSecret: string;
}

/**
 * Optional — set all three to light up visitors/sessions/views on the
 * homepage. The client must be type `read` or `root` (Settings → API Clients);
 * the default `write` client used for tracking gets a 401 here.
 *
 * These read from OpenPanel's cloud, so the numbers survive every deploy —
 * nothing is counted in the build output itself.
 */
function openPanelConfig(): OpenPanelConfig | null {
  const projectId = process.env.OPENPANEL_PROJECT_ID;
  const clientId = process.env.OPENPANEL_CLIENT_ID;
  const clientSecret = process.env.OPENPANEL_CLIENT_SECRET;

  if (!projectId || !clientId || !clientSecret) return null;
  return { projectId, clientId, clientSecret };
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

interface MetricsWindow {
  startDate: string;
  endDate: string;
}

/** The last `RANGE_DAYS` days, ending today (UTC). */
function currentWindow(): MetricsWindow {
  const end = new Date();
  const start = new Date(end.getTime() - (RANGE_DAYS - 1) * 86_400_000);
  return { startDate: dateOnly(start), endDate: dateOnly(end) };
}

/** The `RANGE_DAYS` days immediately preceding `window`. */
function previousWindow(window: MetricsWindow): MetricsWindow {
  const lastDay = new Date(`${window.startDate}T00:00:00.000Z`);
  const end = new Date(lastDay.getTime() - 86_400_000);
  const start = new Date(end.getTime() - (RANGE_DAYS - 1) * 86_400_000);
  return { startDate: dateOnly(start), endDate: dateOnly(end) };
}

/** Response of GET /insights/{projectId}/metrics — see OpenPanel source. */
interface MetricsResponse {
  metrics?: {
    unique_visitors?: number;
    total_sessions?: number;
    total_screen_views?: number;
    avg_session_duration?: number;
  };
  series?: Array<{
    date?: string;
    unique_visitors?: number;
    total_sessions?: number;
  }>;
}

async function fetchMetrics(
  config: OpenPanelConfig,
  window: MetricsWindow,
): Promise<MetricsResponse> {
  const url =
    `https://api.openpanel.dev/insights/${config.projectId}/metrics` +
    `?startDate=${window.startDate}&endDate=${window.endDate}`;

  const response = await fetch(url, {
    headers: {
      "openpanel-client-id": config.clientId,
      "openpanel-client-secret": config.clientSecret,
    },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) throw new Error(`metrics ${response.status}`);
  return response.json() as Promise<MetricsResponse>;
}

/**
 * Percent change of `current` against `previous`. Returns `null` rather than
 * infinity when the base is zero or missing, so the UI shows no arrow instead
 * of a nonsense figure.
 */
function percentChange(
  current: number,
  previous: number | undefined,
): number | null {
  if (previous === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

interface OpenPanelStats {
  live: number | null;
  insights: InsightsData | null;
}

async function fetchOpenPanel(config: OpenPanelConfig): Promise<OpenPanelStats> {
  const liveUrl = `https://api.openpanel.dev/insights/${config.projectId}/live`;
  const liveHeaders = {
    "openpanel-client-id": config.clientId,
    "openpanel-client-secret": config.clientSecret,
  };

  // Explicit windows (both dates present → OpenPanel uses them as-is), so the
  // range label we render matches the data exactly. The prior window is only
  // used for the % change against the current one.
  const window = currentWindow();
  const prior = previousWindow(window);

  const [metricsResult, priorResult, liveResult] = await Promise.allSettled([
    fetchMetrics(config, window),
    fetchMetrics(config, prior),
    fetch(liveUrl, {
      headers: liveHeaders,
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    }).then((response) => {
      if (!response.ok) throw new Error(`live ${response.status}`);
      return response.json() as Promise<{ visitors?: number }>;
    }),
  ]);

  if (metricsResult.status === "rejected") {
    // Configured but failing (wrong client type, bad ids, rate limit) — the
    // homepage hides the section rather than breaking.
    console.warn(`[insights] OpenPanel metrics request failed: ${metricsResult.reason}`);
  }

  const live =
    liveResult.status === "fulfilled" &&
    typeof liveResult.value.visitors === "number"
      ? liveResult.value.visitors
      : null;

  if (metricsResult.status === "rejected") return { live, insights: null };

  const { metrics, series } = metricsResult.value;
  if (!metrics || !Array.isArray(series)) return { live, insights: null };

  const priorMetrics =
    priorResult.status === "fulfilled" ? priorResult.value.metrics : undefined;

  const summary: InsightsSummary = {
    uniqueVisitors: metrics.unique_visitors ?? 0,
    totalSessions: metrics.total_sessions ?? 0,
    totalScreenViews: metrics.total_screen_views ?? 0,
    avgSessionDuration: metrics.avg_session_duration ?? 0,
  };

  const points = series.filter(
    (point): point is { date: string; unique_visitors?: number; total_sessions?: number } =>
      typeof point.date === "string",
  );

  return {
    live,
    insights: {
      summary,
      changes: {
        uniqueVisitors: percentChange(
          summary.uniqueVisitors,
          priorMetrics?.unique_visitors,
        ),
        totalSessions: percentChange(
          summary.totalSessions,
          priorMetrics?.total_sessions,
        ),
        totalScreenViews: percentChange(
          summary.totalScreenViews,
          priorMetrics?.total_screen_views,
        ),
        avgSessionDuration: percentChange(
          summary.avgSessionDuration,
          priorMetrics?.avg_session_duration,
        ),
      },
      series: points.map((point) => ({
        date: point.date,
        uniqueVisitors: point.unique_visitors ?? 0,
        totalSessions: point.total_sessions ?? 0,
      })),
      startDate: window.startDate,
      endDate: window.endDate,
    },
  };
}

/**
 * Homepage analytics. Every source degrades independently to `null`, and the
 * whole function never rejects — a dead third party can't break the page.
 *
 * There is deliberately no local counter anywhere: all numbers are read from
 * OpenPanel's cloud, so a redeploy, revert or rebuild never resets them.
 */
export async function getSiteStats(): Promise<SiteStats> {
  const config = openPanelConfig();

  const openPanelResult = await Promise.allSettled([
    config
      ? fetchOpenPanel(config)
      : Promise.resolve<OpenPanelStats>({ live: null, insights: null }),
  ]);

  const openPanel: OpenPanelStats =
    openPanelResult[0].status === "fulfilled"
      ? openPanelResult[0].value
      : { live: null, insights: null };

  return {
    live: openPanel.live,
    insights: openPanel.insights,
  };
}
