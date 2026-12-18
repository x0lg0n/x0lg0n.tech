import { ChartTooltip } from "@/components/charts/tooltip"
import Grid from "@/components/charts/grid"
import LineChart, { Line } from "@/components/charts/line-chart"
import {
  Metric,
  MetricLabel,
  MetricValue,
} from "@/components/metrics/metric"
import type { InsightsData } from "@/lib/stats"

/**
 * Derived from the @ncdai/metrics-01 registry block, but fed real data from
 * `getSiteStats()` instead of the block's sample numbers. The card chrome
 * (heading, range label, live badge) stays with `InsightsSection` so the
 * block sits inside the site's own section shell.
 *
 * Colours are the site's own tokens rather than the block's defaults:
 * `--link` (the accent green used by links, scrollbars and focus rings) for
 * Visitors, `--primary` (ink) for Page views. Both stay legible in every
 * palette — `--chart-1`, the block's default, is near-white on the light
 * base theme, which is why the old Visitors line vanished in daylight.
 */
const SERIES = [
  {
    dataKey: "uniqueVisitors",
    label: "Visitors",
    color: "var(--link)",
  },
  {
    dataKey: "totalScreenViews",
    label: "Page views",
    color: "var(--primary)",
  },
] as const

/** Series-backed tiles carry their line's colour; derived tiles stay muted. */
const DERIVED_DOT = "color-mix(in oklab, var(--muted-foreground) 40%, transparent)"

const SOURCE_LABEL = {
  vercel: "Vercel Web Analytics",
  openpanel: "OpenPanel",
} as const

/**
 * `YYYY-MM-DD` (or a full ISO timestamp, which is what OpenPanel's series
 * sends) → `dd.MM`. Slice first so a timestamp's time part never leaks in;
 * no Date parsing, so there's no timezone drift.
 */
export function formatDay(isoDate: string): string {
  const [, month, day] = isoDate.slice(0, 10).split("-")
  return month && day ? `${day}.${month}` : isoDate
}

function MetricTile({
  label,
  value,
  dotColor,
}: {
  label: string
  value: string
  /** Line colour for charted metrics; omit for metrics derived from them. */
  dotColor?: string
}) {
  return (
    <Metric className="transition-colors duration-200 hover:bg-muted/60">
      <MetricLabel>
        <span className="flex items-center gap-1.5">
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: dotColor ?? DERIVED_DOT }}
            aria-hidden
          />
          {label}
        </span>
      </MetricLabel>
      <MetricValue className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        {value}
      </MetricValue>
    </Metric>
  )
}

export function Metrics01({ data }: { data: InsightsData }) {
  const { summary, series, source } = data

  // Both derived figures come from the same window as the two headline
  // numbers, so the card never mixes periods.
  const viewsPerVisitor =
    summary.uniqueVisitors > 0
      ? (summary.totalScreenViews / summary.uniqueVisitors).toFixed(1)
      : null;

  const busiestDay = series.reduce<{ date: string; visitors: number } | null>(
    (peak, point) =>
      !peak || point.uniqueVisitors > peak.visitors
        ? { date: point.date, visitors: point.uniqueVisitors }
        : peak,
    null,
  );

  return (
    <>
      <div className="relative border-t border-border">
        <div
          className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-2 md:grid-cols-4"
          aria-hidden
        >
          <div className="border-r border-line" />
          <div className="border-r border-line max-md:hidden" />
          <div className="border-r border-line max-md:hidden" />
        </div>

        <dl className="grid grid-cols-2 md:grid-cols-4">
          <MetricTile
            label="Monthly active users"
            value={summary.uniqueVisitors.toLocaleString("en-US")}
            dotColor={SERIES[0].color}
          />
          <MetricTile
            label="Page views"
            value={summary.totalScreenViews.toLocaleString("en-US")}
            dotColor={SERIES[1].color}
          />
          <MetricTile
            label="Avg. views / visitor"
            value={viewsPerVisitor ?? "—"}
          />
          <MetricTile
            label="Busiest day"
            value={busiestDay ? formatDay(busiestDay.date) : "—"}
          />
        </dl>
      </div>

      {series.length > 0 ? (
        <div className="border-t border-border px-4 pt-3 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 pb-1 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              {SERIES.map((entry) => (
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
            <span className="text-muted-foreground/80">
              via {SOURCE_LABEL[source]}
            </span>
          </div>
          <LineChart
            className="md:aspect-5/2!"
            data={series}
            margin={{ top: 16, right: 32, bottom: 40, left: 32 }}
          >
            <Grid horizontal />
            <Line
              dataKey="totalScreenViews"
              stroke="var(--primary)"
              strokeWidth={1.75}
            />
            <Line
              dataKey="uniqueVisitors"
              stroke="var(--link)"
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
