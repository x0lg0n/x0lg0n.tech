"use client";

import * as React from "react";

import LatestCommit from "@/components/layout/latest-commit";
import TimeOnSite from "@/components/layout/time-on-site";
import { DATA } from "@/data/resume";
import { STICKERS, type Sticker } from "@/data/stickers";

const year = new Date().getFullYear();

/** The stamped word — six glyphs, each its own span so seats can be measured against it. */
const WORD = "X0LG0N";

type Seat = "front" | "top" | "behind";

/**
 * Seat per sticker index — every one of the 20 appears exactly once:
 * odd indices → the front crowd standing on the baseline;
 * even 0–10 → one on the cap line of each letter (letter = i / 2);
 * even 12–18 → peeking from behind the letters in BEHIND_LETTERS.
 */
const BEHIND_LETTERS = [1, 2, 4, 5] as const;

const seatFor = (i: number): Seat =>
  i % 2 === 1 ? "front" : i < 12 ? "top" : "behind";

/** Deterministic hash → [0, 1): layout never depends on Math.random (hydration-safe). */
const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Sticker heights as a fraction of the wordmark's em (its line box), so the
 * whole scene scales with the type at every viewport — no breakpoint tables.
 * The front crowd tops out around 0.58em, just under the letters' cap height,
 * so the word stays readable over their heads.
 */
const FRONT_SCALE = [
  0.5, 0.44, 0.54, 0.46, 0.58, 0.42, 0.52, 0.47, 0.56, 0.49,
] as const;
const TOP_SCALE = [0.46, 0.52, 0.44, 0.5, 0.48, 0.54] as const;
const BEHIND_SCALE = [0.56, 0.5, 0.58, 0.52] as const;

/**
 * Where each seat lands along its letter, as a fraction of the letter's width
 * from its centre — tuned so feet sit on ink: X's strokes splay to the corners,
 * L keeps ink only at its left stem, N at both stems, and the 0's bowl is
 * hollow through the middle (both zeros get an off-centre seat so the sticker
 * hides behind a stroke instead of showing through the hole).
 */
const TOP_OFFSET = [-0.22, 0, -0.24, 0.08, 0, 0.26] as const;
const BEHIND_OFFSET = [-0.3, -0.2, 0.3, 0] as const;

/**
 * Hand-lettered jitter, per glyph — a permanent tilt, nudge, size and ink
 * weight so the word reads as brushed on rather than typeset (the reference's
 * wordmark is never mechanically even). All deterministic via the hash.
 */
const jitterR = (i: number) => (hash(i * 4.1) - 0.5) * 11; // ±5.5°
const jitterY = (i: number) => (hash(i * 6.7) - 0.5) * 5; // ±2.5% of the glyph
const jitterS = (i: number) => 0.95 + hash(i * 8.3) * 0.11; // 0.95–1.06
const jitterX = (i: number) => (hash(i * 5.9) - 0.5) * 0.04; // ±0.02em spacing
const jitterW = (i: number) =>
  [500, 600, 700][Math.floor(hash(i * 3.3) * 3)]; // loaded Bricolage weights

/** Storyboard timing, ms from the moment the footer comes into view. */
const LETTER_DELAY = (i: number) => 160 + i * 70;
const CREW_START = 160 + (WORD.length - 1) * 70 + 380;
const CREW_DELAY = (i: number) => CREW_START + i * 95;
const PILL_DELAY = 2900;

/**
 * Reserved above the wordmark for the cap-line crew. Mirrors the h2's own
 * font-size clamp exactly (same expression, × 0.62 + 16px) so it is correct
 * from first paint — no measure-then-reserve jump at the document bottom.
 */
const PAD_TOP = "calc(clamp(4.25rem, 22vw, 16rem) * 0.62 + 16px)";

/**
 * The hand-drawn ground line: a wobbly full-width stroke at the baseline the
 * crew stands on — a double-sine wander with a hashed nudge per step, so it
 * reads as one confident inked stroke instead of a ruler-drawn rule.
 */
const groundPath = (w: number, y: number): string => {
  const step = 38;
  let d = "";
  for (let x = 0; x <= w + step; x += step) {
    const yy =
      y +
      Math.sin(x * 0.017 + 1.3) * 2.2 +
      Math.sin(x * 0.061 + 4.1) * 1.4 +
      (hash(x * 1.7) - 0.5) * 1.8;
    d += `${x === 0 ? "M" : "L"}${x},${yy.toFixed(1)} `;
  }
  return d.trim();
};

interface LetterBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Placed {
  letters: LetterBox[];
  baseline: number;
  em: number;
  stageW: number;
  stageH: number;
}

interface CrewPos {
  i: number;
  sticker: Sticker;
  seat: Seat;
  x: number;
  y: number;
  h: number;
}

const round = (n: number) => Math.round(n);

/** True when a re-measure would not move anything (rounded to whole px). */
const samePlaced = (a: Placed, b: Placed): boolean =>
  round(a.stageW) === round(b.stageW) &&
  round(a.stageH) === round(b.stageH) &&
  round(a.baseline) === round(b.baseline) &&
  round(a.em) === round(b.em) &&
  a.letters.length === b.letters.length &&
  a.letters.every(
    (l, i) =>
      round(l.x) === round(b.letters[i].x) &&
      round(l.y) === round(b.letters[i].y) &&
      round(l.w) === round(b.letters[i].w) &&
      round(l.h) === round(b.letters[i].h),
  );

/**
 * Turns measured letter boxes into a seat for each sticker: the front crowd
 * spreads across the word with a bleed past both ends (clamped to the stage at
 * narrow widths so no one is cut off entirely), cap-line seats centre on their
 * letter plus TOP_OFFSET, and behind seats sink half their height behind the
 * glyph so only the top peeks over its edge.
 */
function crewLayout(p: Placed): CrewPos[] {
  const { letters, baseline, em, stageW } = p;
  const first = letters[0];
  const last = letters[letters.length - 1];
  const wordLeft = first.x;
  const wordW = last.x + last.w - first.x;
  const bleed = wordW * 0.16;
  const span = wordW + bleed * 2;

  return STICKERS.map((sticker, i) => {
    const seat = seatFor(i);
    const scale =
      seat === "front"
        ? FRONT_SCALE[(i - 1) / 2]
        : seat === "top"
          ? TOP_SCALE[i / 2]
          : BEHIND_SCALE[(i - 12) / 2];
    const h = round(em * scale);
    let x: number;
    let y: number;

    if (seat === "front") {
      const k = (i - 1) / 2;
      const t = (k + 0.5) / 10 + (hash(k * 3.7) - 0.5) * 0.04;
      x = wordLeft - bleed + t * span;
      const half = h * 0.4;
      x = Math.min(Math.max(x, half), stageW - half);
      y = baseline - h;
    } else if (seat === "top") {
      const li = i / 2;
      const L = letters[li];
      x = L.x + L.w * (0.5 + TOP_OFFSET[li]);
      // Cap line ≈ the span's top edge, nudged down to the glyph + a 3% sink
      // so feet tuck into the letter instead of hovering above it.
      y = L.y + em * 0.05 - h + round(em * 0.03);
    } else {
      const k = (i - 12) / 2;
      const L = letters[BEHIND_LETTERS[k]];
      x = L.x + L.w * (0.5 + BEHIND_OFFSET[k]);
      y = L.y + em * 0.05 - h * 0.5 + round(em * 0.03);
    }
    return { i, sticker, seat, x: round(x), y: round(y), h };
  });
}

/** Drifting sparkles: deterministic position, size, speed and phase. */
const SPARKS = Array.from({ length: 12 }, (_, k) => {
  const dur = Math.round(11 + hash(k * 7.1) * 8);
  return {
    x: 3 + hash(k * 5.3) * 94,
    size: Math.round(9 + hash(k * 2.9) * 9),
    dur,
    delay: 1500 + k * 70,
    phase: -hash(k * 9.7) * dur,
  };
});

/**
 * The footer world: the info pill (content — unchanged) floating in the
 * reference's tagline slot, then the giant X0LG0N wordmark — hand-lettered
 * with a per-glyph tilt, size and weight jitter plus a dry-ink displacement
 * filter — with the sticker crew living on it: standing on the cap line,
 * peeking from behind the glyphs, or crowding the baseline where a wobbly
 * ground line draws itself under their feet. Over the flickering-grid band,
 * sparkles drifting behind. Scroll it into view and the storyboard plays:
 * letters stamp left to right, the ground line inks itself in, the crew
 * arrives by seat, the pill rises last.
 *
 * Positions are measured (each glyph is its own span; seats derive from its
 * rect), so one layout rule reflows from 1440px to 375px. Decorative rows are
 * aria-hidden with alt=""; only the pill is content.
 */
export default function FooterWordmark() {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const letterRefs = React.useRef<Array<HTMLSpanElement | null>>([]);
  const baselineRef = React.useRef<HTMLSpanElement | null>(null);
  const [placed, setPlaced] = React.useState<Placed | null>(null);
  const [play, setPlay] = React.useState(false);
  const [hop, setHop] = React.useState(-1);
  const [talk, setTalk] = React.useState(-1);
  const talkTimer = React.useRef<number | undefined>(undefined);

  /** Measure every glyph and the baseline against the stage box. */
  const measure = React.useCallback(() => {
    const stage = stageRef.current;
    const refs = letterRefs.current;
    if (!stage || refs.length !== WORD.length) return;
    const sr = stage.getBoundingClientRect();
    const letters: LetterBox[] = [];
    for (const el of refs) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      letters.push({ x: r.left - sr.left, y: r.top - sr.top, w: r.width, h: r.height });
    }
    const br = baselineRef.current?.getBoundingClientRect();
    const em = letters[0].h;
    const next: Placed = {
      letters,
      // An empty inline-block's bottom edge sits on the text baseline.
      baseline: br ? br.top - sr.top : letters[0].y + em * 0.8,
      em,
      stageW: sr.width,
      stageH: sr.height,
    };
    setPlaced((prev) => (prev && samePlaced(prev, next) ? prev : next));
  }, []);

  React.useLayoutEffect(() => {
    measure();
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(stage);
    let alive = true;
    // Bricolage swaps in late; re-measure once web fonts land.
    document.fonts?.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [measure]);

  /** The storyboard starts when the footer comes into view. */
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined") {
      // No IO in this environment: start the storyboard on the next frame.
      const id = requestAnimationFrame(() => setPlay(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setPlay(true);
      },
      { threshold: 0.12 },
    );
    io.observe(stage);
    return () => io.disconnect();
  }, []);

  React.useEffect(
    () => () => window.clearTimeout(talkTimer.current),
    [],
  );

  /** Click a crew member: it hops and says its name. */
  const poke = (i: number) => {
    setTalk(i);
    setHop(-1);
    requestAnimationFrame(() => setHop(i));
    window.clearTimeout(talkTimer.current);
    talkTimer.current = window.setTimeout(() => {
      setTalk(-1);
      setHop(-1);
    }, 2400);
  };

  const crew = placed ? crewLayout(placed) : [];
  const behind = crew.filter((c) => c.seat === "behind");
  const above = crew.filter((c) => c.seat !== "behind");
  const talked = talk >= 0 ? crew[talk] : null;
  const fall = placed ? round(placed.stageH) + 60 : 600;

  const renderCrew = (c: CrewPos) => (
    <div
      key={c.sticker.src}
      className={`fw-crew fw-seat-${c.seat}`}
      style={
        {
          left: c.x,
          top: c.y,
          "--d": `${CREW_DELAY(c.i)}ms`,
        } as React.CSSProperties
      }
      aria-hidden="true"
      onClick={() => poke(c.i)}
    >
      <span className="fw-arrive">
        <span
          className="fw-bob"
          style={{ "--phase": `${(-(c.i * 0.37)).toFixed(2)}s` } as React.CSSProperties}
        >
          <span className={hop === c.i ? "fw-hop" : undefined}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local cut-outs under public/; height comes from the measured layout */}
            <img
              src={c.sticker.src}
              alt=""
              title={c.sticker.name}
              draggable={false}
              loading="lazy"
              decoding="async"
              style={{ height: c.h }}
              className="fw-img"
            />
          </span>
        </span>
      </span>
    </div>
  );

  return (
    <div className="fw" data-play={play ? "1" : "0"} data-interactive="1">
      <style>{CSS}</style>

      {/*
        Dry-ink displacement: turbulence pushed through the glyph shapes so
        every edge breaks up like a brush stroke instead of a vector outline.
        The filter lives in defs; `.fw-glyph` references it per letter, which
        keeps the region travelling with each glyph through the stamp hop.
      */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <defs>
          <filter id="fw-ink" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03 0.075"
              numOctaves="2"
              seed="11"
              result="turb"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turb"
              scale="6"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/*
        Info pill — content, unchanged — floating in the reference's tagline
        slot between the column's open edge and the word. Rises in last with
        the storyboard; the scripting:none fallback keeps it visible without JS.
      */}
      <div
        className="fw-pill flex justify-center px-4 pt-10 pb-6"
        style={{ "--d": `${PILL_DELAY}ms` } as React.CSSProperties}
      >
        <div className="flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-border bg-background/85 px-4 py-2 font-mono text-[11px] text-muted-foreground shadow-sm backdrop-blur sm:rounded-full">
          <span>
            © {year} {DATA.name}
          </span>
          <span className="text-border" aria-hidden>
            ·
          </span>
          <span className="flex items-center gap-1.5" title="Service status">
            <span className="relative flex h-3 w-3">
              <span className="bg-[var(--link)] absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"></span>
              <span className="bg-[var(--link)] relative inline-flex h-3 w-3 rounded-full"></span>
            </span>
            All Services Nominal
          </span>
          <TimeOnSite />
          <LatestCommit />
        </div>
      </div>

      <div
        ref={stageRef}
        className="relative isolate overflow-hidden"
        style={{ paddingTop: PAD_TOP, paddingBottom: 6 }}
      >
        {/* Sparkles drift behind everything. */}
        {placed &&
          SPARKS.map((s, k) => (
            <div
              key={k}
              className="fw-spark"
              style={
                {
                  left: `${s.x}%`,
                  width: s.size,
                  height: s.size,
                  "--d": `${s.delay}ms`,
                } as React.CSSProperties
              }
              aria-hidden="true"
            >
              <span
                className="fw-spark-in"
                style={
                  {
                    "--dur": `${s.dur}s`,
                    "--phase": `${s.phase.toFixed(2)}s`,
                    "--fall": `${fall}px`,
                  } as React.CSSProperties
                }
              >
                <svg viewBox="0 0 24 24" width={s.size} height={s.size} fill="currentColor" aria-hidden="true">
                  <path d="M12 1.5c.9 6.3 3.3 8.7 9.6 9.6-6.3.9-8.7 3.3-9.6 9.6-.9-6.3-3.3-8.7-9.6-9.6 6.3-.9 8.7-3.3 9.6-9.6Z" />
                </svg>
              </span>
            </div>
          ))}

        {/* Hand-drawn ground line the whole scene stands on; inks itself in. */}
        {placed && (
          <svg
            className="fw-ground"
            aria-hidden="true"
            viewBox={`0 0 ${round(placed.stageW)} ${round(placed.stageH)}`}
            preserveAspectRatio="none"
          >
            <path
              d={groundPath(placed.stageW, placed.baseline + 2)}
              pathLength={1}
            />
          </svg>
        )}

        {/* Behind seats rise from behind the glyphs (z below the word). */}
        {behind.map(renderCrew)}

        <h2
          aria-label="x0lg0n"
          className="fw-word relative z-10 mx-auto w-fit select-none whitespace-nowrap text-center font-heading font-extrabold leading-none tracking-[-0.045em]"
          style={{ fontSize: "clamp(4.25rem, 22vw, 16rem)" }}
        >
          {Array.from(WORD).map((ch, i) => (
            <span
              key={i}
              ref={(el) => {
                letterRefs.current[i] = el;
              }}
              className="fw-letter"
              style={
                {
                  "--d": `${LETTER_DELAY(i)}ms`,
                  "--jr": `${jitterR(i).toFixed(2)}deg`,
                  "--jy": `${jitterY(i).toFixed(2)}%`,
                  "--js": jitterS(i).toFixed(3),
                  "--jx": `${jitterX(i).toFixed(4)}em`,
                  fontWeight: jitterW(i),
                } as React.CSSProperties
              }
            >
              <span className="fw-glyph">{ch}</span>
            </span>
          ))}
          <span ref={baselineRef} aria-hidden="true" className="inline-block h-0 w-0" />
        </h2>

        {/* Cap-line and front seats stand on top of / in front of the word. */}
        {above.map(renderCrew)}

        {talked && placed && (
          <div
            className="fw-bubble"
            style={
              {
                left: Math.min(Math.max(talked.x, 110), placed.stageW - 110),
                top:
                  talked.seat === "front"
                    ? talked.y - 32
                    : talked.y + talked.h + 10,
              } as React.CSSProperties
            }
            aria-hidden="true"
          >
            {talked.sticker.name}
          </div>
        )}
      </div>
    </div>
  );
}

const CSS = `
.fw{position:relative}
.fw[data-play='0'] .fw-letter,.fw[data-play='0'] .fw-crew,.fw[data-play='0'] .fw-spark,.fw[data-play='0'] .fw-pill,.fw[data-play='0'] .fw-ground{opacity:0}
.fw-letter{display:inline-block;transform-origin:50% 100%;transform:rotate(var(--jr)) translateY(var(--jy)) scale(var(--js));margin-left:var(--jx,0em)}
.fw[data-play='1'] .fw-letter{animation:fw-stamp .62s cubic-bezier(.2,.8,.25,1.15) var(--d) both}
.fw-glyph{display:inline-block;transform-origin:50% 100%;filter:url(#fw-ink)}
.fw[data-interactive='1'] .fw-glyph:hover{animation:fw-jiggle .55s cubic-bezier(.3,1.5,.5,1)}
.fw-crew{position:absolute;z-index:10;transform:translateX(-50%);cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation}
.fw-seat-behind{z-index:0}
.fw-seat-front{z-index:20}
.fw-arrive{display:block}
.fw-seat-front .fw-arrive{animation:fw-rise .75s cubic-bezier(.3,1.5,.5,1) var(--d) both}
.fw-seat-top .fw-arrive{animation:fw-plop .8s cubic-bezier(.3,.9,.4,1) var(--d) both}
.fw-seat-behind .fw-arrive{animation:fw-peek .9s cubic-bezier(.3,1.4,.5,1) var(--d) both}
.fw-bob{display:block;animation:fw-bob 4.4s ease-in-out infinite;animation-delay:var(--phase)}
.fw-hop{display:block;animation:fw-hop .62s cubic-bezier(.3,.7,.4,1)}
.fw-img{display:block;width:auto;max-width:none;transition:transform .2s cubic-bezier(.3,1.4,.5,1)}
.fw-img:hover{transform:scale(1.06)}
.fw-spark{position:absolute;top:0;z-index:0;color:var(--link)}
.fw-spark-in{display:block;opacity:.75;animation:fw-fall var(--dur,14s) linear var(--phase,0s) infinite}
.fw[data-play='1'] .fw-spark{animation:fw-fade .6s ease-out var(--d) both}
.fw-pill{position:relative;z-index:30}
.fw[data-play='1'] .fw-pill{animation:fw-pillrise .7s cubic-bezier(.2,.8,.3,1) var(--d) both}
.fw-ground{position:absolute;inset:0;z-index:5;width:100%;height:100%;pointer-events:none}
.fw-ground path{fill:none;stroke:var(--link);stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1}
.fw[data-play='1'] .fw-ground path{animation:fw-draw .9s ease-out 560ms both}
.fw-bubble{position:absolute;z-index:30;pointer-events:none;white-space:nowrap;transform:translateX(-50%);animation:fw-pop .3s cubic-bezier(.3,1.6,.5,1) both}
@keyframes fw-stamp{0%{opacity:0;transform:translateY(-34%) scale(1.3)}55%{opacity:1;transform:translateY(2%) scale(.96,1.05)}100%{opacity:1;transform:rotate(var(--jr)) translateY(var(--jy)) scale(var(--js))}}
@keyframes fw-jiggle{0%,100%{transform:none}25%{transform:rotate(-4deg) scale(1.04,.97)}55%{transform:rotate(3deg) translateY(-4%)}80%{transform:rotate(-1.5deg)}}
@keyframes fw-rise{0%{opacity:0;transform:translateY(34%) scale(.7,.35)}45%{opacity:1;transform:translateY(-6%) scale(.94,1.1)}100%{opacity:1;transform:none}}
@keyframes fw-plop{0%{opacity:0;transform:translateY(-120%)}55%{opacity:1;transform:translateY(0) scale(1.12,.84)}75%{transform:translateY(-8%) scale(.96,1.05)}100%{opacity:1;transform:none}}
@keyframes fw-peek{0%{opacity:0;transform:translateY(70%)}60%{opacity:1;transform:translateY(-5%)}100%{opacity:1;transform:none}}
@keyframes fw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes fw-hop{0%{transform:none}20%{transform:scale(1.12,.82)}50%{transform:translateY(-26%) scale(.95,1.07)}75%{transform:translateY(0) scale(1.08,.9)}100%{transform:none}}
@keyframes fw-fall{0%{transform:translateY(-30px) rotate(0)}100%{transform:translateY(var(--fall,600px)) rotate(260deg)}}
@keyframes fw-fade{from{opacity:0}to{opacity:1}}
@keyframes fw-pillrise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes fw-pop{from{opacity:0;transform:translateX(-50%) scale(.6)}to{opacity:1;transform:translateX(-50%) scale(1)}}
@keyframes fw-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.fw *,.fw *::before,.fw *::after{animation:none!important;transition:none!important}.fw .fw-letter,.fw .fw-crew,.fw .fw-spark,.fw .fw-pill,.fw .fw-ground{opacity:1!important}}
@media (scripting:none){.fw .fw-letter,.fw .fw-crew,.fw .fw-spark,.fw .fw-pill,.fw .fw-ground{opacity:1!important}}
`;

