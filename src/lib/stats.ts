export interface InsightsSummary {
  uniqueVisitors: number;
  totalScreenViews: number;
}

// A `type` (not `interface`) so the object gets an implicit index signature
// and stays assignable to the chart's `Record<string, unknown>[]` data prop.
export type InsightsSeriesItem = {
  date: string;
  uniqueVisitors: number;
  totalScreenViews: number;
};

/** Which provider produced the numbers shown on the homepage. */
export type InsightsSource = "vercel" | "openpanel";

export interface InsightsData {
  summary: InsightsSummary;
  series: InsightsSeriesItem[];
  startDate: string;
  endDate: string;
  source: InsightsSource;
}

export interface SiteStats {
  /** Visitors active in the last 5 minutes, from OpenPanel (Vercel has no live feed). */
  live: number | null;
  /** Rolling window of daily traffic. */
  insights: InsightsData | null;
}

const RANGE_DAYS = 30;

const VERCEL_API = "https://api.vercel.com/v1/query/web-analytics";
const OPENPANEL_API = "https://api.openpanel.dev";

interface VercelConfig {
  token: string;
  projectId: string;
  teamId?: string;
}

interface OpenPanelConfig {
  projectId: string;
  clientId: string;
  clientSecret: string;
}

/**
 * Primary source: Vercel Web Analytics (the tracker already on the page).
 *
 * `VERCEL_ACCESS_TOKEN` must be a personal access token with read access
 * (vercel.com/account/tokens). `VERCEL_PROJECT_ID` is injected automatically
 * by Vercel at build time; set it by hand only when running locally.
 *
 * Everything is optional — with no token the page falls back to OpenPanel, and
 * with neither configured the section renders nothing.
 */
function vercelConfig(): VercelConfig | null {
  const token = process.env.VERCEL_ACCESS_TOKEN;
  const projectId =
    process.env.VERCEL_PROJECT_ID ?? process.env.VERCEL_PROJECT_NAME;
  const teamId = process.env.VERCEL_TEAM_ID;

  if (!token || !projectId) return null;
  return { token, projectId, ...(teamId ? { teamId } : {}) };
}

/**
 * Fallback source — also the only one that can report "visitors right now".
 * The client must be type `read` or `root` (Settings → API Clients); the
 * default `write` client used for tracking gets a 401 here.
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

/* ------------------------------------------------------------------ Vercel */

/** A count field, or `null` when the API sent something unexpected. */
function toCount(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

/**
 * `data` of GET /visits/count (no grouping dimension) → totals for the window.
 * Returns `null` for a response we don't recognise, so the caller can fall
 * back instead of rendering zeros.
 */
export function parseVercelCount(
  data: unknown,
): { pageviews: number; visitors: number } | null {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;

  const pageviews = toCount(row.pageviews) ?? toCount(row.pageViews);
  const visitors = toCount(row.visitors) ?? toCount(row.uniqueVisitors);
  if (pageviews === null || visitors === null) return null;

  return { pageviews, visitors };
}

/**
 * `data` of GET /visits/aggregate?by=day → daily points in `YYYY-MM-DD`
 * (UTC, from the ISO timestamp). `null` when the payload isn't an array at
 * all; an array with no usable rows is a legitimately quiet window.
 */
export function parseVercelSeries(data: unknown): InsightsSeriesItem[] | null {
  if (!Array.isArray(data)) return null;

  const points: InsightsSeriesItem[] = [];
  for (const entry of data) {
    if (!entry || typeof entry !== "object") continue;
    const row = entry as Record<string, unknown>;

    const timestamp = typeof row.timestamp === "string" ? row.timestamp : null;
    if (!timestamp) continue;
    const date = timestamp.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;

    points.push({
      date,
      uniqueVisitors:
        toCount(row.visitors) ?? toCount(row.uniqueVisitors) ?? 0,
      totalScreenViews:
        toCount(row.pageviews) ?? toCount(row.pageViews) ?? 0,
    });
  }

  points.sort((a, b) => a.date.localeCompare(b.date));
  return points;
}

async function vercelRequest<T>(
  config: VercelConfig,
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const search = new URLSearchParams({
    projectId: config.projectId,
    ...(config.teamId ? { teamId: config.teamId } : {}),
    ...params,
  });

  const response = await fetch(`${VERCEL_API}${path}?${search}`, {
    headers: { Authorization: `Bearer ${config.token}` },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) throw new Error(`${path} → ${response.status}`);
  const body = (await response.json()) as { data?: unknown };
  return body.data as T;
}

/**
 * Vercel Web Analytics for the window: one call for the totals, one for the
 * daily breakdown. Throws on anything we can't parse — the caller then falls
 * back to OpenPanel rather than showing an empty card.
 */
async function fetchVercel(
  config: VercelConfig,
  window: MetricsWindow,
): Promise<InsightsData> {
  // `since`/`until` take millisecond timestamps; `until` is inclusive, so it
  // points at the last millisecond of the window's final day.
  const since = String(Date.parse(`${window.startDate}T00:00:00.000Z`));
  const until = String(
    Date.parse(`${window.endDate}T00:00:00.000Z`) + 86_399_999,
  );
  const range = { since, until };

  const [count, series] = await Promise.all([
    vercelRequest<unknown>(config, "/visits/count", range),
    vercelRequest<unknown>(config, "/visits/aggregate", { by: "day", ...range }),
  ]);

  const totals = parseVercelCount(count);
  const points = parseVercelSeries(series);
  if (!totals || !points) throw new Error("unrecognised Vercel response shape");

  return {
    summary: {
      uniqueVisitors: totals.visitors,
      totalScreenViews: totals.pageviews,
    },
    series: points,
    startDate: window.startDate,
    endDate: window.endDate,
    source: "vercel",
  };
}

/* --------------------------------------------------------------- OpenPanel */

/** Response of GET /insights/{projectId}/metrics — see OpenPanel source. */
interface MetricsResponse {
  metrics?: {
    unique_visitors?: number;
    total_screen_views?: number;
  };
  series?: Array<{
    date?: string;
    unique_visitors?: number;
    total_screen_views?: number;
  }>;
}

async function fetchMetrics(
  config: OpenPanelConfig,
  window: MetricsWindow,
): Promise<MetricsResponse> {
  const url =
    `${OPENPANEL_API}/insights/${config.projectId}/metrics` +
    `?startDate=${window.startDate}&endDate=${window.endDate}`;

  const response = await fetch(url, {
    headers: {
      "openpanel-client-id": config.clientId,
      "openpanel-client-secret": config.clientSecret,
    },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(6000),
  });

  if (!response.ok) throw new Error(`metrics → ${response.status}`);
  return response.json() as Promise<MetricsResponse>;
}

async function fetchOpenPanel(
  config: OpenPanelConfig,
  window: MetricsWindow,
): Promise<InsightsData> {
  const { metrics, series } = await fetchMetrics(config, window);
  if (!metrics || !Array.isArray(series)) {
    throw new Error("unrecognised OpenPanel response shape");
  }

  const points = series.filter(
    (point): point is { date: string; unique_visitors?: number; total_screen_views?: number } =>
      typeof point.date === "string",
  );

  return {
    summary: {
      uniqueVisitors: metrics.unique_visitors ?? 0,
      totalScreenViews: metrics.total_screen_views ?? 0,
    },
    series: points.map((point) => ({
      date: point.date,
      uniqueVisitors: point.unique_visitors ?? 0,
      totalScreenViews: point.total_screen_views ?? 0,
    })),
    startDate: window.startDate,
    endDate: window.endDate,
    source: "openpanel",
  };
}

/** OpenPanel's "active in the last 5 minutes" counter. `null` when unavailable. */
async function fetchLive(config: OpenPanelConfig): Promise<number | null> {
  try {
    const response = await fetch(
      `${OPENPANEL_API}/insights/${config.projectId}/live`,
      {
        headers: {
          "openpanel-client-id": config.clientId,
          "openpanel-client-secret": config.clientSecret,
        },
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(6000),
      },
    );
    if (!response.ok) throw new Error(`live → ${response.status}`);

    const body = (await response.json()) as { visitors?: number };
    return typeof body.visitors === "number" ? body.visitors : null;
  } catch (error) {
    console.warn(`[insights] OpenPanel live request failed: ${error}`);
    return null;
  }
}

/* --------------------------------------------------------------- Assembly */

/**
 * Vercel first, OpenPanel as fallback: each provider either yields a complete
 * `InsightsData` or throws, and a failed primary silently degrades to the
 * next one so a dead third party can never break the homepage.
 */
async function resolveInsights(
  window: MetricsWindow,
): Promise<InsightsData | null> {
  const vercel = vercelConfig();
  const openPanel = openPanelConfig();

  if (vercel) {
    try {
      return await fetchVercel(vercel, window);
    } catch (error) {
      console.warn(
        `[insights] Vercel Web Analytics failed, trying OpenPanel: ${error}`,
      );
    }
  } else {
    console.warn(
      "[insights] VERCEL_ACCESS_TOKEN not set — using OpenPanel as the source",
    );
  }

  if (openPanel) {
    try {
      return await fetchOpenPanel(openPanel, window);
    } catch (error) {
      console.warn(`[insights] OpenPanel metrics request failed: ${error}`);
      return null;
    }
  }

  console.warn("[insights] no analytics source configured — section hidden");
  return null;
}

/**
 * Homepage analytics. Every source degrades independently to `null`, and the
 * whole function never rejects — a dead third party can't break the page.
 *
 * There is deliberately no local counter anywhere: all numbers are read from
 * Vercel's or OpenPanel's cloud, so a redeploy, revert or rebuild never
 * resets them.
 */
export async function getSiteStats(): Promise<SiteStats> {
  const window = currentWindow();
  const openPanel = openPanelConfig();

  const [insights, live] = await Promise.all([
    resolveInsights(window),
    openPanel ? fetchLive(openPanel) : Promise.resolve<number | null>(null),
  ]);

  return { live, insights };
}
