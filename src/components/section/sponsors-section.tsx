"use client";

import * as React from "react";

import { BlurFade } from "@/components/magicui/blur-fade";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Icon } from "@iconify/react";
import { Plus } from "lucide-react";
import { Stitch } from "trazo-stickers";
import {
  DONATION_PLATFORMS,
  SPONSORS,
  SPONSORSHIP_URL,
  type Sponsor,
} from "@/data/support";
import "@/lib/iconify";
import { cn } from "@/lib/utils";

const BLUR_FADE_DELAY = 0.04;

/** Max tilt in degrees when the pointer crosses a tile. */
const TILT_MAX_DEG = 25;

interface AppIconTileProps {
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
 * pointer (disabled under prefers-reduced-motion) and shows the same
 * Base UI tooltip the hero uses — dark popup with an arrow, monospace
 * text — above it on hover/focus. The tooltip renders in a portal, so
 * the tilt never skews it.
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
    <Tooltip>
      <TooltipTrigger
        render={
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
        }
      />
      <TooltipContent side="top" className="font-mono text-xs">
        <span className="flex flex-col gap-0.5 text-left">
          <span>{title}</span>
          {detail ? (
            <span className="text-background/70">{detail}</span>
          ) : null}
        </span>
      </TooltipContent>
    </Tooltip>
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
      className={cn(
        "bg-card",
        sponsor.logo
          ? // Full-bleed art: the logo covers the whole tile, like the brand tiles beside it.
            "overflow-hidden"
          : "border border-black/10",
      )}
    >
      {sponsor.logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- local file under public/; sponsor art has no fixed dimensions
        <img
          src={sponsor.logo}
          alt=""
          className="absolute inset-0 size-full object-cover"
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
 * monospace intro, then two rows of colored app-icon tiles — row one is
 * the sponsor project tiles (leading with the "+" checkout tile), row two
 * is the donation platforms — each with a 3D hover tilt and the hero's
 * monospace tooltip. A Stitch sticker from trazo-stickers sits on the
 * right with an idle bob and a springy hover pop.
 */
export default function SponsorsSection() {
  return (
    <section id="sponsors" className="scroll-mt-24">
      <div className="">
        <BlurFade delay={BLUR_FADE_DELAY * 23}>
          <div className="flex flex-col gap-7">
            <h2 className="font-[family-name:var(--font-instrument-serif)] text-4xl italic tracking-tight md:text-5xl">
              Sponsors
            </h2>

            <p className="max-w-3xl font-mono text-sm leading-relaxed text-muted-foreground md:text-[15px]">
              You just scrolled to the most important section of the site. This
              tiny project is sponsored by — and kept alive by — the lovely
              humans below. Fancy joining them?
            </p>

            <div className="flex flex-wrap items-end justify-between gap-8">
              <div className="flex flex-col gap-4">
                {/* Row 1 — sponsor project tiles. */}
                <div className="flex flex-wrap items-center gap-3">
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
                </div>

                {/* Row 2 — donation platforms. */}
                <div className="flex flex-wrap items-center gap-3">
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

              {/* Hand-drawn Stitch sticker guarding the wall. */}
              <span className="sticker-float inline-flex shrink-0 cursor-pointer select-none">
                <Stitch
                  size={128}
                  className="sticker-hover h-auto w-28 sm:w-32 md:w-40"
                />
              </span>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
