import Link from "next/link";

import FooterViews from "@/components/layout/footer-views";
import FooterWordmark from "@/components/layout/footer-wordmark";
import { FEED_SOURCES } from "@/data/feeds";
import { FOOTER_INFO_LINKS, FOOTER_LEGAL_LINKS } from "@/data/nav";
import { DATA } from "@/data/resume";

const socials = [
  DATA.contact.social.GitHub,
  DATA.contact.social.LinkedIn,
  DATA.contact.social.X,
  DATA.contact.social.Youtube,
];

/**
 * Derived from the Substack feed handle in `src/data/feeds.ts` so the footer
 * link and the RSS reader can never disagree about which publication this is.
 */
const substackHandle = FEED_SOURCES.find(
  (source) => source.id === "substack",
)?.handle;
const substackUrl = substackHandle
  ? `https://${substackHandle}.substack.com`
  : null;

const COLUMN_TITLE =
  "text-xs font-semibold uppercase tracking-widest text-muted-foreground";

export default function Footer() {
  return (
    <footer className="relative z-10">
      {/*
        Sketchbook footer: four bare columns (Intro / Info / Legal / Social),
        one newsletter box out to Substack, a full-bleed rule, then the
        wordmark world — pill, hand-inked X0LG0N, sticker crew on the ground
        line — and the sticker wall standing on that line at the very bottom.
      */}
      <div className="mx-auto max-w-5xl px-6 pt-12 md:pt-16">
        {/* Webring, kept as a plain text line at the very top. */}
        <div className="flex justify-end text-xs text-muted-foreground">
          <span className="flex items-center gap-x-1 whitespace-nowrap">
            <span>Webrings:</span>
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
          </span>
        </div>

        {/* Intro | Info | Legal | Social — four columns, no boxes. */}
        <div className="mt-6 grid gap-8 md:mt-10 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:gap-10">
          <div>
            <h2 className={COLUMN_TITLE}>Intro</h2>
            <p className="mt-3 max-w-sm text-base leading-relaxed md:text-lg">
              {DATA.description}
            </p>
            <div className="mt-5">
              <FooterViews />
            </div>
          </div>

          <nav aria-label="Info">
            <h2 className={COLUMN_TITLE}>Info</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {FOOTER_INFO_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className={COLUMN_TITLE}>Legal</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {FOOTER_LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Social">
            <h2 className={COLUMN_TITLE}>Social</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-link"
                  >
                    {social.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* The one newsletter, boxed: a link out to Substack — no embed, no form. */}
        {substackUrl && (
          <a
            href={substackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-9 flex items-center justify-between gap-4 rounded-xl border border-border bg-card/50 px-4 py-3.5 transition-colors hover:border-primary/40 md:mt-12 md:px-5"
          >
            <span className="text-sm md:text-base">
              <span className="text-muted-foreground">Newsletter — </span>
              <span className="transition-colors group-hover:text-primary">
                Get the next chapter straight in your inbox
              </span>
            </span>
            <span
              aria-hidden
              className="text-xs text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            >
              ↗
            </span>
          </a>
        )}
      </div>

      {/* Full-bleed rule: the wordmark world stands on it. */}
      <div className="mt-10 border-t border-border md:mt-14" />

      {/* Info pill + full-bleed wordmark world; the sticker wall lives on its ground line. */}
      <FooterWordmark />
    </footer>
  );
}
