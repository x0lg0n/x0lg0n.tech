"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BlurFade } from "@/components/magicui/blur-fade";
import { SectionHeader } from "@/components/ui/section-header";
import { AdmitOneTicket } from "@/components/ui/admit-one-ticket";
import { DATA, type Education } from "@/data/resume";

const BLUR_FADE_DELAY = 0.04;

/** Fraction of each ticket tucked under its neighbour (desktop fan). */
const OVERLAP_RATIO = 0.22;
/** Vertical overlap between stacked tickets on small screens (px). */
const STACK_OVERLAP_PX = 16;
/** Widest a single ticket may grow, and the small-screen cap. */
const MAX_TICKET_WIDTH = 520;
const MOBILE_MAX_TICKET_WIDTH = 460;
/** Side clearance for the fan, which breaks out of the prose column. */
const FAN_GUTTER = 64;
/** Cap on the fan's own width so ultrawide screens do not stretch it. */
const MAX_FAN_WIDTH = 1180;
/** Breakpoint matching Tailwind's `sm:` (stacked below it). */
const STACKED_QUERY = "(max-width: 639px)";

/**
 * One education entry as an admit-one ticket: dithered orange stock,
 * a perforation stub with a vertical watermark, and pointer tilt.
 * The ticket itself renders from src/components/ui/admit-one-ticket.
 */
function EducationTicket({
  entry,
  delay,
  width,
  onHover,
}: {
  entry: Education;
  delay: number;
  width: number;
  onHover: (hovered: boolean) => void;
}) {
  return (
    <BlurFade delay={delay}>
      <Link
        href={entry.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${entry.school} — ${entry.degree}`}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        className="block outline-none drop-shadow-[0_10px_22px_rgba(0,0,0,0.18)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:drop-shadow-[0_22px_38px_rgba(0,0,0,0.4)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
      >
        <AdmitOneTicket
          name={entry.school}
          presenter={entry.degree}
          event={entry.branch ?? entry.location ?? entry.degree}
          venue={entry.location ?? ""}
          dates={`${entry.start} — ${entry.end}`}
          stubText="Student"
          watermark={entry.end}
          width={width}
        />
      </Link>
    </BlurFade>
  );
}

export default function EducationSection() {
  const rowRef = useRef<HTMLDivElement | null>(null);
  // Mobile-first defaults so the SSR render never overflows narrow screens;
  // the effect upgrades to the fanned row once measured.
  const [stacked, setStacked] = useState(true);
  const [ticketWidth, setTicketWidth] = useState(340);
  // 0 until measured; the fan then breaks out of the narrow prose column
  // so the tickets keep their proportions instead of shrinking to ~240px.
  const [fanWidth, setFanWidth] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const compute = () => {
      const docWidth = document.documentElement.clientWidth;
      const available = el.clientWidth;
      if (docWidth <= 0 || available <= 0) return;
      const isStacked = window.matchMedia(STACKED_QUERY).matches;
      if (isStacked) {
        // Stacked rows already fill the prose column — no breakout.
        setStacked(true);
        setFanWidth(0);
        setTicketWidth(Math.min(available, MOBILE_MAX_TICKET_WIDTH));
      } else {
        const width = Math.min(docWidth - FAN_GUTTER, MAX_FAN_WIDTH);
        setStacked(false);
        setFanWidth(width);
        setTicketWidth(
          Math.min(width / (3 - 2 * OVERLAP_RATIO), MAX_TICKET_WIDTH),
        );
      }
    };
    compute();
    const observer = new ResizeObserver(compute);
    observer.observe(el);
    window.addEventListener("resize", compute);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", compute);
    };
  }, []);

  const overlap = ticketWidth * OVERLAP_RATIO;
  const entries = DATA.education;

  return (
    <section id="education">
      <div className="flex min-h-0 flex-col gap-y-6">
        <SectionHeader
          label="My Education"
          title="Where I Studied"
          description="Degrees, programs and coursework — the foundations behind what I build."
          delay={BLUR_FADE_DELAY * 8}
        />
        {/* Overlapping admit-one tickets: whichever one you point at
            jumps above the rest of the fan. */}
        <div
          ref={rowRef}
          className={
            stacked
              ? "flex flex-col items-center"
              : "flex flex-row items-center justify-center"
          }
          style={
            fanWidth > 0
              ? {
                  width: fanWidth,
                  position: "relative",
                  left: "50%",
                  transform: "translateX(-50%)",
                }
              : undefined
          }
        >
          {entries.map((entry, index) => (
            <div
              key={`${entry.school}-${entry.start}`}
              data-ticket-index={index}
              className="relative shrink-0"
              style={{
                zIndex: hovered === index ? 50 : index,
                marginTop: stacked && index > 0 ? -STACK_OVERLAP_PX : 0,
                marginLeft: !stacked && index > 0 ? -overlap : 0,
              }}
            >
              <EducationTicket
                entry={entry}
                delay={BLUR_FADE_DELAY * 9 + index * 0.06}
                width={ticketWidth}
                onHover={(hoveredNow) =>
                  setHovered(hoveredNow ? index : (current) => (current === index ? null : current))
                }
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
