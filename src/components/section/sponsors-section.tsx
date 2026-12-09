"use client";

import * as React from "react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { Icon } from "@iconify/react";
import { Plus } from "lucide-react";
import {
  DONATION_PLATFORMS,
  SPONSORS,
  SPONSORSHIP_URL,
  type Sponsor,
} from "@/data/support";
// Registers the bundled icon subsets (client-only, same pattern as tech-stack).
import "@/lib/iconify";
import { cn } from "@/lib/utils";

const BLUR_FADE_DELAY = 0.04;

/** Max tilt in degrees when the pointer crosses a tile. */
const TILT_MAX_DEG = 25;

interface AppIconTileProps {
  /** Tooltip headline (monospace, first line). */
  title: string;
  /** Tooltip second line. */
  detail?: string;
  href: string;
  className?: string;
  style?: React.CSSProperties;
  /** Screen-reader label when the tile shows only an icon. */
  ariaLabel: string;
  /** Small corner badge, as in the design reference. */
  badge?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * App-icon tile: rounded-square brand tile that tilts in 3D toward the
 * pointer (disabled under prefers-reduced-motion) and shows a cream
 * monospace tooltip above it on hover/focus — matching the reference design.
 * The tooltip sits OUTSIDE the transformed element so the tilt doesn't
 * skew it.
 */
function AppIconTile({
  title,
  detail,
  href,
  className,
  style,
  ariaLabel,
  badge,
  children,
}: AppIconTileProps) {
  const tileRef = React.useRef<HTMLAnchorElement | null>(null);

  const handleMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const tile = tileRef.current;
    if (!tile) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = tile.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    tile.style.transform =
      `perspective(700px) rotateX(${((0.5 - py) * TILT_MAX_DEG).toFixed(2)}deg)` +
      ` rotateY(${((px - 0.5) * TILT_MAX_DEG).toFixed(2)}deg) scale(1.06)`;
  };

  const handleLeave = () => {
    const tile = tileRef.current;
    if (tile) {
      tile.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)";
    }
  };

  return (
    <span className="group relative block">
      <a
        ref={tileRef}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{
          ...style,
          transition: "transform 180ms ease-out, box-shadow 200ms ease-out",
        }}
        className={cn(
          "relative flex size-16 shrink-0 items-center justify-center rounded-2xl will-change-transform sm:size-[72px]",
          "hover:z-10 hover:shadow-[0_14px_30px_rgba(0,0,0,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          className,
        )}
      >
        {children}
        {badge}
      </a>

      {/* Cream monospace tooltip — sibling of the tilted tile so it stays flat. */}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute bottom-full left-1/2 z-50 mb-3",
          "-translate-x-1/2 translate-y-1 scale-95",
          "w-max max-w-[17rem] rounded-xl border border-black/10 bg-[#f4efe2] px-3.5 py-2.5 text-left font-mono text-xs leading-snug text-neutral-900 opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.28)]",
          "transition-all duration-150 ease-out",
          "group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100",
          "group-has-focus-visible:translate-y-0 group-has-focus-visible:scale-100 group-has-focus-visible:opacity-100",
        )}
      >
        <span className="block whitespace-nowrap">{title}</span>
        {detail ? (
          <span className="block whitespace-nowrap text-neutral-500">{detail}</span>
        ) : null}
      </span>
    </span>
  );
}

/** Orange "+" corner badge from the design reference. */
function PlusBadge() {
  return (
    <span
      aria-hidden
      className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-[#ff5b26] text-white shadow-[0_2px_8px_rgba(0,0,0,0.3)]"
    >
      <Plus className="size-3" strokeWidth={3} />
    </span>
  );
}

function SponsorTile({ sponsor }: { sponsor: Sponsor }) {
  return (
    <AppIconTile
      href={sponsor.url}
      title={sponsor.name}
      detail="Sponsor · Thank you!"
      ariaLabel={`Sponsor: ${sponsor.name}`}
      className="border border-black/10 bg-card"
    >
      {sponsor.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- local file under public/; sponsor art has no fixed dimensions
        <img
          src={sponsor.logo}
          alt=""
          className="max-h-[70%] max-w-[70%] object-contain"
          loading="lazy"
        />
      ) : (
        <span className="px-2 text-center text-xs font-semibold">{sponsor.name}</span>
      )}
    </AppIconTile>
  );
}

/**
 * Sponsor wall in the design reference's style: an italic serif heading,
 * monospace intro, then a grid of colored app-icon tiles — sponsors, a "+"
 * checkout tile, and the donation platforms — each with a 3D hover tilt and
 * a cream tooltip, plus the handwritten signature on the right.
 */
export default function SponsorsSection() {
  return (
    <section id="sponsors" className="scroll-mt-24">
      <div className="">
        <BlurFade delay={BLUR_FADE_DELAY * 23}>
          <div className="flex flex-col gap-7">
            <h2 className="font-family-name:[(-font-instrument-serif)] text-4xl italic tracking-tight md:text-5xl">
              Sponsors
            </h2>

            <p className="max-w-3xl font-mono text-sm leading-relaxed text-muted-foreground md:text-[15px]">
              You just scrolled to the most important section of the site. This
              tiny project is sponsored by — and kept alive by — the lovely
              humans below. Fancy joining them?
            </p>

            <div className="flex items-center justify-between gap-6">
              <div className="flex max-w-110 flex-wrap gap-3">
                {SPONSORS.map((sponsor) => (
                  <SponsorTile key={sponsor.name} sponsor={sponsor} />
                ))}

                <AppIconTile
                  href={SPONSORSHIP_URL}
                  title="Become a supporter"
                  detail="$5 · Once. Here for good."
                  ariaLabel="Become a sponsor"
                  className="bg-[#171717] text-white hover:shadow-[0_14px_30px_rgba(0,0,0,0.5)]"
                >
                  <Plus className="size-7" />
                </AppIconTile>

                {DONATION_PLATFORMS.map((platform) => (
                  <AppIconTile
                    key={platform.id}
                    href={platform.url}
                    title={platform.name}
                    detail={platform.description}
                    ariaLabel={`Support on ${platform.name}`}
                    className="hover:shadow-[0_14px_30px_rgba(0,0,0,0.35)]"
                    style={{
                      backgroundColor: platform.color,
                      color: platform.logoColor,
                    }}
                    badge={<PlusBadge />}
                  >
                    <Icon
                      icon={`simple-icons:${platform.icon}`}
                      className="size-7 sm:size-8"
                      aria-hidden
                    />
                  </AppIconTile>
                ))}
              </div>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
