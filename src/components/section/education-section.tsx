import { BlurFade } from "@/components/magicui/blur-fade";
import { SectionHeader } from "@/components/ui/section-header";
import { DATA, type Education } from "@/data/resume";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const BLUR_FADE_DELAY = 0.04;

/** Country code for the ticket's top line, derived from the location.
 *  Rendered as a small chip rather than a flag emoji — Windows has no
 *  flag font, so 🇮🇳 would fall back to a bare "IN" there anyway. */
function countryFor(location?: string): string | null {
  if (!location) return null;
  if (location.includes("India")) return "IN";
  return null;
}

/**
 * Deterministic decorative barcode (FNV-1a seed → xorshift stream) so
 * every school gets its own stable pattern. Purely a visual flourish —
 * not real data.
 */
function barcodeBars(seed: string): number[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < 46; i++) {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    bars.push(1 + (Math.abs(h) % 3));
  }
  return bars;
}

/**
 * One education entry as a boarding-pass style ticket: header block
 * (school + country chip, degree, period/location), a dashed perforation with
 * punched side notches, then the stub — branch as the headline, subject
 * tags as bullets, and a decorative barcode pinned to the bottom.
 * Hovering lifts the card above its dimmed siblings.
 */
function EducationTicket({ entry, delay }: { entry: Education; delay: number }) {
  const country = countryFor(entry.location);
  const bars = barcodeBars(`${entry.school}${entry.degree}`);
  const period = `${entry.start} — ${entry.end}`;
  return (
    <BlurFade delay={delay} className="h-full">
      <Link
        href={entry.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group/card relative flex h-full flex-col rounded-2xl border border-border bg-card transition-all duration-300 ease-out hover:z-10 hover:-translate-y-1 hover:scale-[1.03] hover:border-link/60 hover:shadow-xl group-hover/edu:opacity-70 hover:opacity-100!"
      >
        {/* Header: school + flag, degree, period · location */}
        <div className="relative flex flex-col gap-1 p-5 pb-4">
          <ArrowUpRight
            aria-hidden
            className="absolute right-4 top-4 size-4 text-muted-foreground opacity-0 transition-opacity group-hover/card:opacity-100"
          />
          <div className="flex flex-wrap items-center gap-x-1.5 pr-6 font-semibold leading-snug">
            <span>{entry.school}</span>
            {country ? (
              <span
                aria-hidden
                className="rounded border border-border bg-muted px-1 py-px text-[10px] font-medium tracking-wide text-muted-foreground"
              >
                {country}
              </span>
            ) : null}
          </div>
          <div className="text-sm text-muted-foreground">{entry.degree}</div>
          <div className="text-xs tabular-nums text-muted-foreground">
            {period}
            {entry.location ? ` · ${entry.location}` : null}
          </div>
        </div>

        {/* Perforation: dashed line with punched notches over both edges */}
        <div className="relative" aria-hidden>
          <div className="border-t border-dashed border-border" />
          <span className="absolute -left-2.5 -top-2.5 size-5 rounded-full bg-background" />
          <span className="absolute -right-2.5 -top-2.5 size-5 rounded-full bg-background" />
        </div>

        {/* Stub: branch headline, tag bullets, barcode */}
        <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-4">
          <div className="text-sm font-semibold text-link">
            {entry.branch ?? entry.location ?? entry.degree}
          </div>
          {entry.tags && entry.tags.length > 0 ? (
            <ul className="flex flex-col gap-1.5">
              {entry.tags.map((tag) => (
                <li
                  key={tag}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span
                    aria-hidden
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-foreground"
                  />
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <div aria-hidden className="mt-auto flex h-5 items-end gap-px pt-4">
            {bars.map((width, i) => (
              <span
                key={i}
                style={{ width: `${width}px` }}
                className={i % 2 === 0 ? "h-full bg-foreground/75" : "h-full"}
              />
            ))}
          </div>
        </div>
      </Link>
    </BlurFade>
  );
}

export default function EducationSection() {
  return (
    <section id="education">
      <div className="flex min-h-0 flex-col gap-y-6">
        <SectionHeader
          label="My Education"
          title="Where I Studied"
          description="Degrees, programs and coursework — the foundations behind what I build."
          delay={BLUR_FADE_DELAY * 8}
        />
        {/* Boarding-pass tickets: hovering one lifts it and dims the rest. */}
        <div className="group/edu grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DATA.education.map((entry, index) => (
            <EducationTicket
              key={`${entry.school}-${entry.start}`}
              entry={entry}
              delay={BLUR_FADE_DELAY * 9 + index * 0.06}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
