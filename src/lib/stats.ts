import { DATA } from "@/data/resume";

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
 * Percentage change vs the previous period. OpenPanel's metrics endpoint
 * does not return a comparison, so these are always `null` today —
 * `MetricChange` renders `null` as nothing, which keeps the UI honest.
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
  /** All-time hits for the domain, from hits.sh. */
  views: number | null;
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
 * Optional — set all three to light up visitors/sessions/live numbers on the
 * homepage. The client must be type `read` or `root` (Settings → API Clients);
 * the default `write` client used for tracking gets a 401 here.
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

/** All-time hit counter from hits.sh — works with no keys configured. */
async function fetchTotalViews(): Promise<number | null> {
  try {
    const hostname = new URL(DATA.url).hostname;
    const response = await fetch(`https://hits.sh/${hostname}.svg`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const svg = await response.text();
    const match = svg.match(/hits:\s*(\d+)/);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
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

interface OpenPanelStats {
  live: number | null;
  insights: InsightsData | null;
}

async function fetchOpenPanel(config: OpenPanelConfig): Promise<OpenPanelStats> {
  const base = `https://api.openpanel.dev/insights/${config.projectId}`;
  const headers = {
    "openpanel-client-id": config.clientId,
    "openpanel-client-secret": config.clientSecret,
  };

  // Explicit window (both dates present → OpenPanel uses them as-is), so the
  // range label we render matches the data exactly.
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - (RANGE_DAYS - 1) * 86_400_000);
  const window = `startDate=${dateOnly(startDate)}&endDate=${dateOnly(endDate)}`;

  const [metricsResult, liveResult] = await Promise.allSettled([
    fetch(`${base}/metrics?${window}`, {
      headers,
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(6000),
    }).then((response) => {
      if (!response.ok) throw new Error(`metrics ${response.status}`);
      return response.json() as Promise<MetricsResponse>;
    }),
    fetch(`${base}/live`, {
      headers,
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    }).then((response) => {
      if (!response.ok) throw new Error(`live ${response.status}`);
      return response.json() as Promise<{ visitors?: number }>;
    }),
  ]);

  if (metricsResult.status === "rejected") {
    // Configured but failing (wrong client type, bad ids, rate limit) — the
    // homepage falls back to hits.sh-only rather than breaking.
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

  const points = series.filter(
    (point): point is { date: string; unique_visitors?: number; total_sessions?: number } =>
      typeof point.date === "string",
  );

  return {
    live,
    insights: {
      summary: {
        uniqueVisitors: metrics.unique_visitors ?? 0,
        totalSessions: metrics.total_sessions ?? 0,
        totalScreenViews: metrics.total_screen_views ?? 0,
        avgSessionDuration: metrics.avg_session_duration ?? 0,
      },
      changes: {
        uniqueVisitors: null,
        totalSessions: null,
        totalScreenViews: null,
        avgSessionDuration: null,
      },
      series: points.map((point) => ({
        date: point.date,
        uniqueVisitors: point.unique_visitors ?? 0,
        totalSessions: point.total_sessions ?? 0,
      })),
      startDate: dateOnly(startDate),
      endDate: dateOnly(endDate),
    },
  };
}

/**
 * Homepage analytics. Every source degrades independently to `null`, and the
 * whole function never rejects — a dead third party can't break the page.
 */
export async function getSiteStats(): Promise<SiteStats> {
  const config = openPanelConfig();

  const [viewsResult, openPanelResult] = await Promise.allSettled([
    fetchTotalViews(),
    config
      ? fetchOpenPanel(config)
      : Promise.resolve<OpenPanelStats>({ live: null, insights: null }),
  ]);

  const openPanel: OpenPanelStats =
    openPanelResult.status === "fulfilled"
      ? openPanelResult.value
      : { live: null, insights: null };

  return {
    views: viewsResult.status === "fulfilled" ? viewsResult.value : null,
    live: openPanel.live,
    insights: openPanel.insights,
  };
}
