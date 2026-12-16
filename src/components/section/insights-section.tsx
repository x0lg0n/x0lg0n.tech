import { BlurFade } from "@/components/magicui/blur-fade";
import { Metrics01 } from "@/components/metrics-01";
import { getSiteStats } from "@/lib/stats";

const BLUR_FADE_DELAY = 0.04;

/** `YYYY-MM-DD` → `dd.MM` without Date parsing (avoids timezone drift). */
function formatDay(isoDate: string): string {
  const [, month, day] = isoDate.split("-");
  return month && day ? `${day}.${month}` : isoDate;
}

/**
 * Public site analytics — the @ncdai/metrics-01 block wired to real OpenPanel
 * data. Every figure is read from OpenPanel's cloud, never stored in the
 * build, so a redeploy never resets the numbers.
 *
 * Renders nothing when OpenPanel isn't configured or fails, so a dead
 * third party can't break the homepage.
 */
export default async function InsightsSection() {
  const { live, insights } = await getSiteStats();

  if (!insights) return null;

  const rangeLabel = `${formatDay(insights.startDate)} – ${formatDay(insights.endDate)}`;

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

            <Metrics01 data={insights} />
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
