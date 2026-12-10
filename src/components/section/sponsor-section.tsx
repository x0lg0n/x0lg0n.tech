import { BlurFade } from "@/components/magicui/blur-fade";
import { DATA } from "@/data/resume";
import {
  HOW_IT_WORKS,
  SEAT_BENEFITS,
  SPONSOR_HERO,
} from "@/data/support";
import { ArrowUpRight } from "lucide-react";

const BLUR_FADE_DELAY = 0.04;

/** Italic serif display heading, shared by every /sponsor section. */
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl italic tracking-tight md:text-5xl">
      {children}
    </h2>
  );
}

/**
 * /sponsor hero: the pitch, the two calls to action (checkout + claim),
 * and the one-payment footnote with an X link.
 */
export function SponsorHero() {
  const { headline, subline, body, primaryCta, secondaryCta } = SPONSOR_HERO;

  return (
    <section className="scroll-mt-24">
      <BlurFade delay={BLUR_FADE_DELAY * 27}>
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
              {headline}
            </h2>
            <p className="font-[family-name:var(--font-instrument-serif)] text-2xl italic text-muted-foreground sm:text-3xl">
              {subline}
            </p>
          </div>

          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            {body}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={primaryCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_44px_-10px_rgba(0,0,0,0.4)] active:translate-y-0 dark:shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)]"
            >
              {primaryCta.label}
              <ArrowUpRight
                className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden
              />
            </a>
            <a
              href={secondaryCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-xl border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-muted"
            >
              {secondaryCta.label}
            </a>
          </div>

          <p className="font-mono text-xs text-muted-foreground">
            {SPONSOR_HERO.footnoteLead} {SPONSOR_HERO.footnoteQuestion}{" "}
            <a
              href={DATA.contact.social.X.url}
              target="_blank"
              rel="noopener noreferrer"
              title="Opens in a new tab"
              className="text-link transition-colors hover:text-link/60"
            >
              {SPONSOR_HERO.footnoteLinkLabel}
            </a>
          </p>
        </div>
      </BlurFade>
    </section>
  );
}

/**
 * "What a seat does": three numbered perks in an editorial grid, each
 * item hung off a hairline rule.
 */
export function SeatBenefitsSection() {
  return (
    <section id="what-a-seat-does" className="scroll-mt-24">
      <BlurFade delay={BLUR_FADE_DELAY * 31}>
        <div className="flex flex-col gap-7">
          <SectionHeading>What a seat does</SectionHeading>

          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-3">
            {SEAT_BENEFITS.map((benefit) => (
              <div key={benefit.number} className="border-t border-border pt-4">
                <span className="font-mono text-xs text-muted-foreground">
                  {benefit.number}
                </span>
                <h3 className="mt-2 font-heading text-lg font-semibold tracking-tight">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {benefit.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </BlurFade>
    </section>
  );
}

/**
 * "How it works": the same three-step flow as a full-width numbered
 * list, rules between rows.
 */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-24">
      <BlurFade delay={BLUR_FADE_DELAY * 35}>
        <div className="flex flex-col gap-7">
          <SectionHeading>How it works</SectionHeading>

          <ol className="flex flex-col">
            {HOW_IT_WORKS.map((step) => (
              <li
                key={step.number}
                className="flex gap-4 border-t border-border py-5 last:border-b"
              >
                <span className="w-7 shrink-0 pt-1 font-mono text-xs text-muted-foreground">
                  {step.number}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-heading text-lg font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </BlurFade>
    </section>
  );
}
