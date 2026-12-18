/**
 * All-time page-view counter.
 *
 * Why this exists: Vercel Web Analytics only guarantees a **1-month** reporting
 * window on Hobby (12 months on Pro — see
 * https://vercel.com/docs/analytics/limits-and-pricing), so a true all-time
 * total cannot be read back from the analytics API. It has to be accumulated
 * somewhere durable. Supabase holds one row per day; the `record_site_view()`
 * SQL function bumps today's row and returns the running total in a single
 * round trip.
 *
 * Everything here is env-gated on `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
 * With neither set, these helpers return `null` and `/api/views` falls back to
 * the windowed number from the analytics source instead, so the footer keeps
 * showing a real (if narrower) figure. The one-time SQL setup is documented in
 * README.md.
 */

interface ViewsStoreConfig {
  url: string;
  serviceRoleKey: string;
}

function storeConfig(): ViewsStoreConfig | null {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return null;
  return { url: url.replace(/\/+$/, ""), serviceRoleKey };
}

/** True when an all-time accumulator has been configured. */
export function isViewsStoreConfigured(): boolean {
  return storeConfig() !== null;
}

/**
 * Records one page view and returns the all-time total.
 *
 * Returns `null` when the store is not configured *or* on any transport/API
 * failure — callers treat that as "fall back", never as "zero views".
 */
export async function recordSiteView(): Promise<number | null> {
  const config = storeConfig();
  if (!config) return null;

  try {
    const response = await fetch(`${config.url}/rest/v1/rpc/record_site_view`, {
      method: "POST",
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": "application/json",
      },
      body: "{}",
      cache: "no-store",
    });

    if (!response.ok) return null;

    const total: unknown = await response.json();
    return typeof total === "number" && Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}
