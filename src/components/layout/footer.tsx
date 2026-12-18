import { ArrowUpRight, MapPin } from "lucide-react";
import Link from "next/link";

import FooterViews from "@/components/layout/footer-views";
import LatestCommit from "@/components/layout/latest-commit";
import NewsletterForm from "@/components/layout/newsletter-form";
import TimeOnSite from "@/components/layout/time-on-site";
import { FOOTER_LINKS } from "@/data/nav";
import { posts } from "@/data/posts";
import { DATA } from "@/data/resume";
import { getExternalPosts } from "@/lib/feeds";
import { cn } from "@/lib/utils";

const year = new Date().getFullYear();

const socials = [
  DATA.contact.social.GitHub,
  DATA.contact.social.LinkedIn,
  DATA.contact.social.X,
  DATA.contact.social.Youtube,
];

/** Small uppercase mono label used to title each cell of the grid. */
const LABEL = "block font-mono text-[11px] uppercase tracking-[0.25em] text-muted-foreground";

interface FooterPost {
  href: string;
  title: string;
  publishedAt: string;
  source: string;
}

function shortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

/** Bordered ↗ affordance used by the editorial block. */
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

export default async function Footer() {
  const externalPosts = await getExternalPosts();

  const latest: FooterPost[] = [
    ...posts.map((post) => ({
      href: `/blog/${post.slug}`,
      title: post.title,
      publishedAt: post.publishedAt,
      source: post.tags[0] ?? "Blog",
    })),
    ...externalPosts.map((post) => ({
      href: `/blog/external/${post.slug}`,
      title: post.title,
      publishedAt: post.publishedAt,
      source: post.platform,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, 2);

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
        {/* ── Editorial block: statement left, latest notes right ── */}
        <div className="grid md:grid-cols-2">
          <div className="border-b border-border px-6 py-10 md:border-r md:border-b-0 md:px-10 md:py-14">
            <span className={LABEL}>About</span>
            <p className="mt-6 max-w-md font-heading text-2xl leading-[1.15] tracking-tight sm:text-3xl md:text-4xl">
              {DATA.description}
            </p>
            <Link
              href="/work"
              className="group mt-8 inline-flex items-center gap-3"
            >
              <span className="font-mono text-[11px] tracking-[0.25em] uppercase transition-colors group-hover:text-link">
                See more
              </span>
              <ArrowBox className="group-hover:border-link group-hover:text-link" />
            </Link>
          </div>

          <div className="divide-y divide-border">
            {latest.map((post) => (
              <Link
                key={post.href}
                href={post.href}
                className="group flex items-start justify-between gap-5 px-6 py-7 md:px-10"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[11px] tracking-[0.15em] uppercase text-muted-foreground">
                    {shortDate(post.publishedAt)}{" "}
                    <span className="text-border">_</span> {post.source}
                  </div>
                  <h3 className="mt-3 text-lg leading-snug tracking-tight transition-colors group-hover:text-link md:text-xl lg:text-2xl">
                    {post.title}
                  </h3>
                </div>
                <ArrowBox className="mt-1 group-hover:border-link group-hover:text-link" />
              </Link>
            ))}
          </div>
        </div>

        {/* ── Sign-up · mark ──
            Two equal columns rather than the reference's three: the content
            column is only ~624px wide, and `grid-cols-2` (minmax(0,1fr)) has no
            min-content floor, so the input shrinks instead of blowing out the
            tracks the way `1.1fr` (minmax(auto,…)) did. */}
        <div className="grid border-t border-border md:grid-cols-2">
          <div className="flex flex-col border-b border-border md:border-r md:border-b-0">
            <div className="flex-1 px-6 py-9 md:px-10 md:py-12">
              <p className="max-w-sm text-base leading-relaxed text-muted-foreground md:text-lg">
                Sign up for emails to get new posts and project updates.
              </p>
              <div className="mt-5 max-w-sm">
                <NewsletterForm />
              </div>
            </div>
            <div className="border-t border-border px-6 py-5 md:px-10">
              <span className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">
                <MapPin size={12} strokeWidth={1.5} aria-hidden />
                Made in India
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-5 px-6 py-12">
            <span className="font-heading text-4xl leading-none tracking-tighter md:text-5xl">
              x0<span className="text-link">lg0n</span>
            </span>
            <span className="h-px w-14 bg-border" aria-hidden />
            <FooterViews />
          </div>
        </div>

        {/* ── Links ── */}
        <div className="grid border-t border-border md:grid-cols-2">
          <nav
            className="border-border px-6 py-9 md:border-r md:px-10 md:py-12"
            aria-label="Site"
          >
            <span className={LABEL}>Site</span>
            <ul className="mt-5 space-y-2">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-lg tracking-tight transition-colors hover:text-link md:text-xl"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav
            className="border-t border-border px-6 py-9 md:border-t-0 md:border-l md:px-10 md:py-12"
            aria-label="Social"
          >
            <span className={LABEL}>Social</span>
            <ul className="mt-5 space-y-2">
              {socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-lg tracking-tight transition-colors hover:text-link md:text-xl"
                  >
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── Status bar: everything the old single-line footer carried ── */}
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
