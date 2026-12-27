import LatestCommit from "@/components/layout/latest-commit";
import TimeOnSite from "@/components/layout/time-on-site";
import { STICKERS } from "@/data/stickers";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";

const year = new Date().getFullYear();

/**
 * Deterministic height cycles: index → class is pure arithmetic, so the
 * server and client render the same stagger (no Math.random hydration
 * drift). Even indices take BACK_H, odd ones FRONT_H.
 */
const BACK_H = [
  "h-24 md:h-28",
  "h-24 md:h-32",
  "h-20 md:h-28",
  "h-24 md:h-32",
] as const;

const FRONT_H = [
  "h-36 md:h-48",
  "h-32 md:h-44",
  "h-36 md:h-48",
  "h-32 md:h-40",
] as const;

/**
 * The footer crowd: cut-out stickers standing on the flickering-grid band
 * at the very bottom edge of every page (adxy.dev's bottom strip, with our
 * own art).
 *
 * A small back row spans the width; a larger front row overlaps its feet
 * and bleeds off both edges. The live status line floats over the top as a
 * chip — adxy's credit pill, carrying our © / service status / time-on-site
 * / latest commit instead. The rows are decorative (aria-hidden, alt="");
 * only the chip is content.
 */
export default function FooterCrowd() {
  const back = STICKERS.filter((_, i) => i % 2 === 0);
  const front = STICKERS.filter((_, i) => i % 2 === 1);

  return (
    <div className="relative -mt-6 overflow-hidden md:-mt-10">
      {/* Back row: even stickers, small, heads clearing the column above. */}
      <div
        aria-hidden
        className="flex items-end justify-center -space-x-1 md:-space-x-2"
      >
        {back.map((sticker, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- local cut-outs under public/; sizes come from the height classes
          <img
            key={sticker.src}
            src={sticker.src}
            alt=""
            title={sticker.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={cn("w-auto shrink-0", BACK_H[i % BACK_H.length])}
          />
        ))}
      </div>

      {/* Front row: odd stickers, larger, standing over the back row's feet. */}
      <div
        aria-hidden
        className="-mt-6 flex items-end justify-center -space-x-2 md:-mt-8 md:-space-x-3"
      >
        {front.map((sticker, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- local cut-outs under public/; sizes come from the height classes
          <img
            key={sticker.src}
            src={sticker.src}
            alt=""
            title={sticker.name}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={cn("w-auto shrink-0", FRONT_H[i % FRONT_H.length])}
          />
        ))}
      </div>

      {/*
        Status chip, floating over the crowd (adxy's credit-pill slot) —
        raised to bottom-24 so it clears the fixed Navbar dock, which
        owns the bottom 72px (bottom-4 + h-14).
      */}
      <div className="pointer-events-none absolute inset-x-0 bottom-24 z-10 flex justify-center px-4">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-xl border border-border bg-background/85 px-4 py-2 font-mono text-[11px] text-muted-foreground shadow-sm backdrop-blur sm:rounded-full">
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
    </div>
  );
}
