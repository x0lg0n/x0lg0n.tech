"use client";

import * as React from "react";

/**
 * The reference footer's falling doodles: little hand-drawn icons (flames,
 * sandwiches, stars, hearts, bolts, sparkles, spirals, paper planes) drift
 * down over the wordmark world, scatter away from your pointer, and pop when
 * you catch one — then respawn from the top.
 *
 * Ported from the shared DoodleCrew reference; only the gating CSS namespace
 * changed (`.fdd-*`, keyed off the footer root's `data-world` attribute, set
 * by `footer.tsx` when the world scrolls into view). The simulation is fully
 * deterministic — a sin-hash, never `Math.random` — so hydration matches.
 */

/** A small deterministic hash → [0, 1). */
const hash = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

export type DoodleKind =
  | "flame"
  | "sandwich"
  | "star"
  | "heart"
  | "bolt"
  | "sparkle"
  | "spiral"
  | "plane";

const ACCENT = {
  flame: "#ff7a1a",
  flameCore: "#ffd23f",
  gold: "#ffd23f",
  heart: "#ff5c7a",
  bread: "#f2c48d",
  leaf: "#5fb247",
  beak: "#ff9f1c",
  cap: "#ff4d4d",
} as const;

/** Each doodle in a 32-unit box centred on (0, 0) — drawn exactly as the reference draws it. */
const Doodle = ({ kind }: { kind: DoodleKind }) => {
  switch (kind) {
    case "flame":
      return (
        <>
          <path
            fill={ACCENT.flame}
            d="M0 14 C-9 14 -12 6 -10 0 C-8 -5 -4 -6 -4 -12 C1 -9 3 -5 2 -1 C4 -3 5 -6 5 -8 C10 -3 11 4 8 9 C6 12 3 14 0 14 Z"
          />
          <path
            fill={ACCENT.flameCore}
            d="M0 11.5 C-4 11.5 -6 8 -5 5 C-4 2 -1 1 -1 -3 C2 -1 4 3 3 6 C4 5 5 4 5 3 C7 6 5 11.5 0 11.5 Z"
          />
        </>
      );
    case "sandwich":
      return (
        <>
          <path
            fill={ACCENT.bread}
            d="M-13 5 L13 5 L12.5 9.5 C4 11 -4 11 -12.5 9.5 Z"
          />
          <path
            fill={ACCENT.gold}
            d="M-12 2 L12 2 L11 5 L5 5 L3 9 L1 5 L-12 5 Z"
          />
          <path
            fill="none"
            stroke={ACCENT.leaf}
            strokeWidth="2.6"
            d="M-13 1 q2.2 2.4 4.4 0 q2.2 2.4 4.4 0 q2.2 2.4 4.4 0 q2.2 2.4 4.4 0 q2.2 2.4 4.4 0 q2.2 2.4 4.4 0"
          />
          <path
            fill={ACCENT.bread}
            d="M-13 -1 C-14 -8 -10 -11 -6 -10 C-3 -13.5 3 -13.5 6 -10 C10 -11 14 -8 13 -1 Z"
          />
          <path
            fill="none"
            strokeWidth="1.2"
            d="M-6 -6 l1.5 -1 M0 -8 l1.5 -1 M6 -6 l1.5 -1"
          />
        </>
      );
    case "star":
      return (
        <path
          fill={ACCENT.gold}
          d="M0 -13 L3.6 -4.4 L13 -4 L5.8 2.2 L8.2 12 L0 6.6 L-8.2 12 L-5.8 2.2 L-13 -4 L-3.6 -4.4 Z"
        />
      );
    case "heart":
      return (
        <path
          fill={ACCENT.heart}
          d="M0 11 C-6 6 -13 1 -13 -5 C-13 -10 -8 -13 -4 -11 C-2 -10 -1 -8 0 -6 C1 -8 2 -10 4 -11 C8 -13 13 -10 13 -5 C13 1 6 6 0 11 Z"
        />
      );
    case "bolt":
      return (
        <path fill={ACCENT.gold} d="M3 -14 L-8 2 L-1 2 L-4 14 L8 -3 L1 -3 Z" />
      );
    case "sparkle":
      return (
        <path
          fill="#8fdcff"
          d="M0 -13 C1 -4 4 -1 13 0 C4 1 1 4 0 13 C-1 4 -4 1 -13 0 C-4 -1 -1 -4 0 -13 Z"
        />
      );
    case "spiral":
      return (
        <path
          fill="none"
          d="M0 0 C2 -2 4 0 3 3 C1 6 -4 5 -5 1 C-6 -4 -1 -8 4 -7 C9 -5 10 2 7 6"
        />
      );
    case "plane":
      return (
        <>
          <path fill="var(--color-background)" d="M-13 -1 L13 -10 L4 12 L0 3 Z" />
          <path fill="none" d="M0 3 L13 -10 M0 3 L-2 9 L2 5" />
        </>
      );
  }
  return null;
};

/** The small icon inside a pill button — same drawings, stroked. */
export const DoodleIcon = ({ kind, size = 18 }: { kind: DoodleKind; size?: number }) => (
  <svg
    className="fdd-icon"
    viewBox="-16 -16 32 32"
    width={size}
    height={size}
    aria-hidden="true"
  >
    <Doodle kind={kind} />
  </svg>
);

type Floater = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  fall: number;
  phase: number;
  /** Seconds left in a pop; 0 means alive. */
  pop: number;
};

/**
 * One step of a doodle's drift: it falls at its own speed and sways, the
 * pointer pushes it away within `radius`, it eases back to its drift when let
 * go, and it wraps round the box so the sky never empties. A popped doodle
 * waits out its timer and comes back in from the top.
 */
const stepFloater = (
  f: Floater,
  dt: number,
  t: number,
  w: number,
  h: number,
  px: number,
  py: number,
  radius: number,
  rand: () => number,
): Floater => {
  const step = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.05);
  const m = 40;
  if (f.pop > 0) {
    f.pop -= step;
    if (f.pop <= 0) {
      f.pop = 0;
      f.x = rand() * w;
      f.y = -m;
      f.vx = 0;
      f.vy = f.fall;
    }
    return f;
  }
  const sway = Math.sin(t * 0.7 + f.phase) * 14;
  if (Number.isFinite(px) && Number.isFinite(py) && radius > 0) {
    const dx = f.x - px;
    const dy = f.y - py;
    const d = Math.hypot(dx, dy);
    if (d < radius && d > 0.01) {
      const k = (1 - d / radius) * (1 - d / radius) * 2400;
      f.vx += (dx / d) * k * step;
      f.vy += (dy / d) * k * step;
      f.vr += (dx > 0 ? 1 : -1) * k * 0.004 * step;
    }
  }
  const ease = Math.min(1, step * 2.4);
  f.vx += (sway - f.vx) * ease;
  f.vy += (f.fall - f.vy) * ease;
  f.vr += (Math.sin(f.phase * 3) * 18 - f.vr) * Math.min(1, step * 0.8);
  f.x += f.vx * step;
  f.y += f.vy * step;
  f.rot = (f.rot + f.vr * step) % 360;
  if (f.y > h + m) {
    f.y = -m;
    f.x = rand() * w;
  } else if (f.y < -m * 3) {
    f.y = h + m;
  }
  if (f.x < -m) f.x = w + m;
  else if (f.x > w + m) f.x = -m;
  return f;
};

/** The reference's doodle mix, cycled to a dozen floaters. */
const KINDS: DoodleKind[] = [
  "flame",
  "sandwich",
  "star",
  "flame",
  "heart",
  "sandwich",
  "bolt",
  "sparkle",
];
const COUNT = 12;
/** ms from the world's storyboard start before the first doodle fades in. */
const DOODLE_START = 2600;

export default function FooterDoodles({ play }: { play: boolean }) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const doodleRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const sim = React.useRef({
    floaters: [] as Floater[],
    w: 0,
    h: 0,
    px: NaN,
    py: NaN,
    visible: false,
    seed: 1,
  });

  /** Push the simulation's state onto the doodle elements. */
  const paint = React.useCallback(() => {
    const s = sim.current;
    const k = clamp(s.w / 1100, 0.5, 1);
    for (let i = 0; i < s.floaters.length; i++) {
      const el = doodleRefs.current[i];
      const f = s.floaters[i];
      if (!el || !f) continue;
      let sc = k;
      let op = 1;
      if (f.pop > 0) {
        const age = 1.4 - f.pop;
        sc = k * (1 + Math.min(1, age / 0.3) * 0.7);
        op = Math.max(0, 1 - age / 0.3);
      }
      el.style.transform =
        "translate3d(" +
        f.x.toFixed(1) +
        "px," +
        f.y.toFixed(1) +
        "px,0) rotate(" +
        f.rot.toFixed(1) +
        "deg) scale(" +
        sc.toFixed(3) +
        ")";
      el.style.opacity = String(op);
    }
  }, []);

  // Lay the doodles out once the world has a size; keep them when it resizes.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const s = sim.current;
    const size = () => {
      const r = el.getBoundingClientRect();
      const ow = s.w;
      const oh = s.h;
      s.w = r.width;
      s.h = r.height;
      if (s.floaters.length !== COUNT || !ow) {
        s.floaters = Array.from({ length: COUNT }, (_, k) => ({
          x: (0.04 + 0.92 * ((k + hash(k * 9.1) * 0.8) / COUNT)) * r.width,
          y: (0.02 + hash(k * 3.3) * 0.56) * r.height,
          vx: 0,
          vy: 0,
          rot: (hash(k * 1.7) - 0.5) * 50,
          vr: (hash(k * 6.1) - 0.5) * 30,
          fall: 9 + hash(k * 2.9) * 16,
          phase: hash(k * 8.3) * Math.PI * 2,
          pop: 0,
        }));
      } else if (ow && oh) {
        for (const f of s.floaters) {
          f.x *= r.width / ow;
          f.y *= r.height / oh;
        }
      }
      paint();
    };
    size();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(size);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause the loop while the world is off-screen.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      sim.current.visible = true;
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) sim.current.visible = e.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The pointer lives in window coordinates; the loop maps them into the box.
  React.useEffect(() => {
    if (!play) return;
    const onMove = (e: PointerEvent) => {
      sim.current.px = e.clientX;
      sim.current.py = e.clientY;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [play]);

  // The living loop: drift, sway, pointer scatter, pops.
  React.useEffect(() => {
    if (!play) return;
    const s = sim.current;
    let raf = 0;
    let last = performance.now();
    const rand = () => {
      s.seed = (s.seed * 16807) % 2147483647;
      return s.seed / 2147483647;
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!s.visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const el = rootRef.current;
      if (!el || !s.floaters.length) return;
      const r = el.getBoundingClientRect();
      const px = Number.isFinite(s.px) ? s.px - r.left : NaN;
      const py = Number.isFinite(s.py) ? s.py - r.top : NaN;
      for (const f of s.floaters) stepFloater(f, dt, t, s.w, s.h, px, py, 110, rand);
      paint();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [play, paint]);

  const pop = (k: number) => {
    const f = sim.current.floaters[k];
    if (f && f.pop <= 0) {
      f.pop = 1.4;
      paint();
    }
  };

  return (
    <div className="fdd" ref={rootRef} aria-hidden="true">
      <style>{CSS}</style>
      {Array.from({ length: COUNT }, (_, k) => {
        const size = Math.round(22 + hash(k * 4.7) * 14);
        return (
          <div
            key={k}
            className="fdd-doodle"
            ref={(el) => {
              doodleRefs.current[k] = el;
            }}
            style={{
              width: size,
              height: size,
              marginLeft: -size / 2,
              marginTop: -size / 2,
            }}
            onPointerDown={() => pop(k)}
          >
            <span
              className="fdd-in"
              style={{ "--d": `${DOODLE_START + k * 70}ms` } as React.CSSProperties}
            >
              <svg viewBox="-16 -16 32 32" width="100%" height="100%">
                <Doodle kind={KINDS[k % KINDS.length]} />
              </svg>
            </span>
          </div>
        );
      })}
    </div>
  );
}

const CSS = `
.fdd{position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden}
.fdd-doodle{position:absolute;left:0;top:0;margin-left:-16px;margin-top:-16px;pointer-events:auto;cursor:pointer;will-change:transform;touch-action:manipulation}
.fdd-in{display:block;width:100%;height:100%}
.fdd-doodle svg,.fdd-icon{display:block;stroke:var(--color-foreground);stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
.fdd-doodle svg{width:100%;height:100%;filter:drop-shadow(2px 2px 0 color-mix(in oklab,var(--color-foreground) 18%,transparent))}
.fdd-icon{flex:none}
[data-world='0'] .fdd-in{opacity:0}
[data-world='1'] .fdd-in{animation:fdd-fade .6s ease-out var(--d) both}
@keyframes fdd-fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.fdd *,.fdd *::before,.fdd *::after{animation:none!important;transition:none!important}.fdd .fdd-in{opacity:1!important}}
@media (scripting:none){.fdd .fdd-in{opacity:1!important}}
`;
