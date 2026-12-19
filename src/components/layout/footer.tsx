import {
  ArrowUpRight,
  Briefcase,
  FileText,
  GitBranch,
  Heart,
  Images,
  Layers,
  MapPin,
  PenLine,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { SiSubstack } from "react-icons/si";
import { HeartCat } from "trazo-stickers";

import FooterViews from "@/components/layout/footer-views";
import LatestCommit from "@/components/layout/latest-commit";
import NewsletterForm from "@/components/layout/newsletter-form";
import TimeOnSite from "@/components/layout/time-on-site";
import { FEED_SOURCES } from "@/data/feeds";
import { FOOTER_LINKS } from "@/data/nav";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";

const year = new Date().getFullYear();

const socials = [
  DATA.contact.social.GitHub,
  DATA.contact.social.LinkedIn,
  DATA.contact.social.X,
  DATA.contact.social.Youtube,
];

/** Small uppercase mono label used to title each cell of the grid. */
const LABEL =
  "block font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground";

/** One glyph per site link, so the list scans at a glance. */
const SITE_ICONS: Record<string, LucideIcon> = {
  Work: Briefcase,
  Projects: Layers,
  "Open Source": GitBranch,
  Blog: PenLine,
  Resume: FileText,
  Gallery: Images,
  Sponsor: Heart,
};

/**
 * Derived from the Substack feed handle in `src/data/feeds.ts` so the card and
 * the RSS reader can never disagree about which publication this is.
 */
const substackHandle = FEED_SOURCES.find(
  (source) => source.id === "substack",
)?.handle;
const substackUrl = substackHandle
  ? `https://${substackHandle}.substack.com`
  : null;

/** Bordered ↗ affordance used by the CTA rows. */
function ArrowBox({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-10 shrink-0 place-items-center border border-border text-muted-foreground transition-colors",
        className,
      )}
    >
      <ArrowUpRight className="size-4" />
    </span>
  );
}

export default function Footer() {
  // Beehiiv destination for the email form; env-gated so the footer builds and
  // behaves sensibly with no configuration at all.
  const beehiivUrl = process.env.BEEHIIV_EMBED_URL || null;

  return (
    <div className="relative mx-auto mb-6 mt-12">
      {/* Webring tab, sitting on the footer's top edge. */}
      <div className="absolute -top-6 right-4 z-10 rounded-t-lg border-x border-t border-border bg-background px-4 py-1.5 shadow-sm md:right-8">
        <div className="flex items-center gap-x-1 text-xs whitespace-nowrap">
          <span className="text-muted-foreground">Webrings:</span>
          <a
            href="https://ctp-webr.ing/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-opacity hover:opacity-70"
            title="CTP Webring"
          >
            <span className="text-[#f5e0dc]">c</span>
            <span className="text-[#a6e3a1]">p</span>
            <span className="text-[#89b4fa]">t</span>
          </a>
          <span className="leading-none opacity-75">
            <span className="opacity-40">{"{"}</span>
            <a
              href="https://ctp-webr.ing/json/previous"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link px-0.5 align-top transition-opacity hover:opacity-70"
              title="Previous site in webring"
            >
              {"<"}
            </a>
            <span className="text-link opacity-40">|</span>
            <a
              href="https://ctp-webr.ing/json/next"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link px-0.5 align-top transition-opacity hover:opacity-70"
              title="Next site in webring"
            >
              {">"}
            </a>
            <span className="opacity-40">{"}"}</span>
          </span>
        </div>
      </div>

      <footer className="overflow-hidden rounded-xl border border-border bg-background text-sm">
        {/* ── About: label beside the statement, full width ── */}
        <div className="flex flex-col gap-4 px-6 py-9 md:flex-row md:gap-10 md:px-10 md:py-12">
          <span className={cn(LABEL, "shrink-0 md:w-28")}>About</span>
          <p className="max-w-xl text-lg leading-snug tracking-tight md:text-xl lg:text-2xl">
            {DATA.description}
          </p>
        </div>

        {/* ── Mark: wordmark, sticker, live counter ── */}
        <div className="flex flex-col items-center gap-4 border-t border-border px-6 py-10 md:py-12">
          <div className="flex items-center gap-5">
            <span className="font-heading text-4xl leading-none tracking-tighter md:text-5xl">
              x0<span className="text-link">lg0n</span>
            </span>
            <HeartCat
              size={56}
              rotate={-8}
              title="Heart cat sticker"
              aria-hidden
              className="-mb-1"
            />
          </div>
          <span className="h-px w-14 bg-border" aria-hidden />
          <FooterViews />
        </div>

        {/* ── Newsletter | Substack ── */}
        <div
          className={cn(
            "grid border-t border-border",
            substackUrl && "md:grid-cols-2",
          )}
        >
          <div
            className={cn(
              "flex flex-col",
              substackUrl && "border-b border-border md:border-r md:border-b-0",
            )}
          >
            <div className="flex-1 px-6 py-9 md:px-10 md:py-12">
              <span className={LABEL}>Newsletter</span>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
                New posts and project updates, straight to your inbox.
              </p>
              <div className="mt-5 max-w-sm">
                <NewsletterForm embedUrl={beehiivUrl} />
              </div>
            </div>
            <div className="border-t border-border px-6 py-5 md:px-10">
              <span className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
                <MapPin size={12} strokeWidth={1.5} aria-hidden />
                Made in India
              </span>
            </div>
          </div>

          {substackUrl && (
            <a
              href={substackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col px-6 py-9 md:px-10 md:py-12"
            >
              <span className="flex items-center justify-between gap-4">
                <span className={LABEL}>Substack</span>
                <SiSubstack
                  className="size-5 text-muted-foreground transition-colors group-hover:text-link"
                  aria-hidden
                />
              </span>
              <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
                Long-form essays and build logs — read them on Substack.
              </p>
              <span className="mt-6 inline-flex items-center gap-3 self-start">
                <span className="font-mono text-[11px] tracking-[0.25em] uppercase transition-colors group-hover:text-link">
                  Subscribe
                </span>
                <ArrowBox className="group-hover:border-link group-hover:text-link" />
              </span>
            </a>
          )}
        </div>

        {/* ── Links: site map and socials, one glyph each ── */}
        <div className="grid border-t border-border md:grid-cols-2">
          <nav
            className="border-border px-6 py-9 md:border-r md:px-10 md:py-12"
            aria-label="Site"
          >
            <span className={LABEL}>Site</span>
            <ul className="mt-5 space-y-1.5">
              {FOOTER_LINKS.map((link) => {
                const Icon = SITE_ICONS[link.label];
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="group flex items-center gap-3 text-lg tracking-tight transition-colors hover:text-link md:text-xl"
                    >
                      {Icon ? (
                        <Icon
                          size={16}
                          strokeWidth={1.5}
                          aria-hidden
                          className="shrink-0 text-muted-foreground transition-colors group-hover:text-link"
                        />
                      ) : null}
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <nav
            className="border-t border-border px-6 py-9 md:border-t-0 md:border-l md:border-border md:px-10 md:py-12"
            aria-label="Social"
          >
            <span className={LABEL}>Social</span>
            <ul className="mt-5 space-y-1.5">
              {socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 text-lg tracking-tight transition-colors hover:text-link md:text-xl"
                  >
                    <social.icon
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-link"
                    />
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── Status bar ── */}
        <div className="flex flex-col gap-3 border-t border-border px-6 py-4 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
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
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:justify-end">
            <TimeOnSite />
            <LatestCommit />
          </div>
        </div>
      </footer>
    </div>
  );
}
