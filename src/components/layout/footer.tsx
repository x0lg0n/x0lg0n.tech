import Link from "next/link";

import FooterViews from "@/components/layout/footer-views";
import FooterWordmark from "@/components/layout/footer-wordmark";
import { FEED_SOURCES } from "@/data/feeds";
import { FOOTER_LINKS } from "@/data/nav";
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

export default function Footer() {
  return (
    <footer className="relative z-10">
      {/*
        Open footer in the reference's style — no boxes, borders or cells.
        About statement and the views counter on the left, plain link columns
        to their right, one newsletter line below, then the wordmark world
        (pill + X0LG0N + sticker crew) breaks out full-bleed underneath.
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

        {/* About left, link columns right — the reference's geometry. */}
        <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-[1.7fr_1fr_1fr] md:gap-12">
          <div>
            <p className="max-w-sm text-base leading-relaxed md:text-lg">
              {DATA.description}
            </p>
            <div className="mt-5">
              <FooterViews />
            </div>
          </div>

          <nav aria-label="Site">
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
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
            <ul className="space-y-2 text-sm">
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

        {/* The one newsletter: a plain link out to Substack — no embed, no form. */}
        {substackUrl && (
          <div className="mt-9 md:mt-12">
            <a
              href={substackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group text-sm md:text-base"
            >
              <span className="text-muted-foreground">Newsletter — </span>
              <span className="underline-offset-4 transition-colors group-hover:text-link group-hover:underline">
                Get the next chapter straight in your inbox
              </span>
              <span
                aria-hidden
                className="inline-block text-xs transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              >
                ↗
              </span>
            </a>
          </div>
        )}
      </div>

      {/* Info pill + full-bleed wordmark world, standing on the grid band. */}
      <FooterWordmark />
    </footer>
  );
}
