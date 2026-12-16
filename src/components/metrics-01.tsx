import { ChartTooltip } from "@/components/charts/tooltip"
import Grid from "@/components/charts/grid"
import LineChart, { Line } from "@/components/charts/line-chart"
import {
  Metric,
  MetricChange,
  MetricLabel,
  MetricValue,
} from "@/components/metric"
import type { InsightsData } from "@/lib/stats"

/**
 * Derived from the @ncdai/metrics-01 registry block, but fed real data from
 * `getSiteStats()` instead of the block's sample numbers. The card chrome
 * (heading, range label, live badge) stays with `InsightsSection` so the
 * block sits inside the site's own section shell.
 */
const LEGEND = [
  {
    dataKey: "uniqueVisitors",
    label: "Visitors",
    color: "var(--chart-line-primary)",
  },
  {
    dataKey: "totalSessions",
    label: "Sessions",
    color: "var(--chart-line-secondary)",
  },
] as const

export function Metrics01({ data }: { data: InsightsData }) {
  const { summary, changes, series } = data

  return (
    <>
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-2 md:grid-cols-4"
          aria-hidden
        >
          <div className="border-r border-line" />
          <div className="border-r border-line max-md:hidden" />
          <div className="border-r border-line max-md:hidden" />
        </div>

        <dl className="grid grid-cols-2 md:grid-cols-4">
          <Metric>
            <MetricLabel>
              Monthly active users
              <MetricChange value={changes.uniqueVisitors} />
            </MetricLabel>
            <MetricValue>
              {summary.uniqueVisitors.toLocaleString("en-US")}
            </MetricValue>
          </Metric>

          <Metric>
            <MetricLabel>
              Page views
              <MetricChange value={changes.totalScreenViews} />
            </MetricLabel>
            <MetricValue>
              {summary.totalScreenViews.toLocaleString("en-US")}
            </MetricValue>
          </Metric>

          <Metric>
            <MetricLabel>
              Sessions
              <MetricChange value={changes.totalSessions} />
            </MetricLabel>
            <MetricValue>
              {summary.totalSessions.toLocaleString("en-US")}
            </MetricValue>
          </Metric>

          <Metric>
            <MetricLabel>
              Avg. session
              <MetricChange value={changes.avgSessionDuration} />
            </MetricLabel>
            <MetricValue>{formatDuration(summary.avgSessionDuration)}</MetricValue>
          </Metric>
        </dl>
      </div>

      {series.length > 0 ? (
        <div className="border-t border-border px-4 pt-3 pb-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-xs text-muted-foreground">
            {LEGEND.map((entry) => (
              <span key={entry.dataKey} className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                  aria-hidden
                />
                {entry.label}
              </span>
            ))}
          </div>
          <LineChart
            className="md:aspect-3/1!"
            data={series}
            margin={{ top: 16, right: 32, bottom: 40, left: 32 }}
          >
            <Grid horizontal />
            <Line
              dataKey="totalSessions"
              stroke="var(--chart-line-secondary)"
              strokeWidth={2}
            />
            <Line
              dataKey="uniqueVisitors"
              stroke="var(--chart-line-primary)"
              strokeWidth={2.5}
              glow={{ blur: 8, opacity: 0.45 }}
            />
            <ChartTooltip />
          </LineChart>
        </div>
      ) : (
        <div className="border-t border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No visits recorded in this window yet.
        </div>
      )}
    </>
  )
}

/**
 * Formats a duration given in seconds into a compact `Xh Ym Zs` string.
 * Zero-valued units are omitted; a zero duration renders as `0s`.
 */
export function formatDuration(seconds: number): string {
  const totalSeconds = Math.round(seconds)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60

  const parts: string[] = []
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)
  if (secs > 0) parts.push(`${secs}s`)

  return parts.length > 0 ? parts.join(" ") : "0s"
}
