import { NextResponse } from "next/server";

import { getSiteStats } from "@/lib/stats";
import { recordSiteView } from "@/lib/views";

export const dynamic = "force-dynamic";

/**
 * `views` is a real page-view count. `scope` says what it covers:
 *
 * - `"all-time"` — Supabase accumulator is connected (preferred).
 * - `"30d"`      — fallback: the analytics window from Vercel/OpenPanel.
 * - `null`       — no source available; the footer hides the counter.
 */
interface ViewsResponse {
  views: number | null;
  scope: "all-time" | "30d" | null;
}

export async function GET() {
  // Preferred: bump the durable counter and read the running total.
  const allTime = await recordSiteView();
  if (allTime !== null) {
    return NextResponse.json({ views: allTime, scope: "all-time" });
  }

  // Fallback: real traffic, but windowed to whatever the analytics source keeps.
  const stats = await getSiteStats();
  const windowed = stats.insights?.summary.totalScreenViews ?? null;

  const body: ViewsResponse = {
    views: windowed,
    scope: windowed === null ? null : "30d",
  };
  return NextResponse.json(body);
}
