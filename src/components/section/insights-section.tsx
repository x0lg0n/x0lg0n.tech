import Grid from "@/components/charts/grid";
import LineChart, { Line } from "@/components/charts/line-chart";
import { ChartTooltip } from "@/components/charts/tooltip";
import { BlurFade } from "@/components/magicui/blur-fade";
import {
  Metric,
  MetricChange,
  MetricLabel,
  MetricValue,
} from "@/components/metric";
import { getSiteStats } from "@/lib/stats";
import { cn } from "@/lib/utils";

const BLUR_FADE_DELAY = 0.04;

/** `YYYY-MM-DD` → `dd.MM` without Date parsing (avoids timezone drift). */
function formatDay(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return month && day ? `${day}.${month}` : isoDate;
}

interface MetricEntry {
  label: string;
  value: string;
  change: number | null;
}

/**
 * Public site analytics — the @ncdai/metrics-01 look wired to real data:
 * all-time hits (hits.sh) always, plus OpenPanel visitors/sessions/views and
 * the live count once API credentials are configured. Renders nothing when
 * no source answers, so a dead counter never breaks the homepage.
 */
export default async function InsightsSection() {
  const { views, live, insights } = await getSiteStats();

  if (views === null && insights === null) return null;

  const metrics: MetricEntry[] = [];
  if (views !== null) {
    metrics.push({
      label: "Total visits",
      value: views.toLocaleString("en-US"),
      change: null,
    });
  }
  if (insights) {
    metrics.push(
      {
        label: "Visitors",
        value: insights.summary.uniqueVisitors.toLocaleString("en-US"),
        change: insights.changes.uniqueVisitors,
      },
      {
        label: "Sessions",
        value: insights.summary.totalSessions.toLocaleString("en-US"),
        change: insights.changes.totalSessions,
      },
      {
        label: "Views",
        value: insights.summary.totalScreenViews.toLocaleString("en-US"),
        change: insights.changes.totalScreenViews,
      },
    );
  }

  const gridClass =
    metrics.length <= 1
      ? "grid-cols-1"
      : metrics.length === 2
        ? "grid-cols-2"
        : metrics.length === 3
          ? "grid-cols-2 md:grid-cols-3"
          : "grid-cols-2 md:grid-cols-4";

  const rangeLabel = insights
    ? `${formatDay(insights.startDate)} – ${formatDay(insights.endDate)}`
    : "all time";

  return (
    <section id="insights">
      <div className="flex min-h-0 flex-col gap-y-6">
        <BlurFade delay={BLUR_FADE_DELAY * 21}>
          <div className="flex flex-col gap-y-4 items-center justify-center">
            <div className="flex items-center w-full">
              <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
              <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                <span className="text-background text-sm font-medium">
                  Insights
                </span>
              </div>
              <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
            </div>
            <div className="flex flex-col gap-y-3 items-center justify-center">
              <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
                Site Analytics
              </h2>
              <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
                How many people are visiting this corner of the internet —
                refreshed every few minutes.
              </p>
            </div>
          </div>
        </BlurFade>

        <BlurFade delay={BLUR_FADE_DELAY * 22}>
          <div className="overflow-hidden rounded-xl border border-border">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <h3 className="font-heading text-base font-medium tracking-tight">
                Insights
                <sup className="top-[-0.75em] ml-1 text-xs font-medium tracking-normal text-muted-foreground">
                  ({rangeLabel})
                </sup>
              </h3>
              {live !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground">
                  <span
                    className="size-1.5 rounded-full bg-green-500 animate-pulse"
                    aria-hidden
                  />
                  {live.toLocaleString("en-US")}{" "}
                  {live === 1 ? "visitor" : "visitors"} now
                </span>
              )}
            </div>

            <div className="relative">
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 -z-1",
                  gridClass,
                )}
                aria-hidden
              >
                {metrics.slice(0, -1).map((metric, index) => (
                  <div
                    key={metric.label}
                    className={cn(
                      "border-r border-line",
                      index > 0 && "max-md:hidden",
                    )}
                  />
                ))}
              </div>

              <dl className={cn("grid", gridClass)}>
                {metrics.map((metric) => (
                  <Metric key={metric.label}>
                    <MetricLabel>
                      {metric.label}
                      <MetricChange value={metric.change} />
                    </MetricLabel>
                    <MetricValue>{metric.value}</MetricValue>
                  </Metric>
                ))}
              </dl>
            </div>

            {insights && insights.series.length > 0 ? (
              <div className="border-t border-border px-4 pt-3 pb-2">
                <div className="flex items-center gap-4 pb-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{
                        backgroundColor: "var(--chart-line-primary)",
                      }}
                      aria-hidden
                    />
                    Visitors
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className="size-2 rounded-full"
                      style={{
                        backgroundColor: "var(--chart-line-secondary)",
                      }}
                      aria-hidden
                    />
                    Sessions
                  </span>
                </div>
                <LineChart
                  className="md:aspect-3/1!"
                  data={insights.series}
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
                    strokeWidth={2}
                  />
                  <ChartTooltip />
                </LineChart>
              </div>
            ) : (
              <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
                All-time hits since this site launched.
              </div>
            )}
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
