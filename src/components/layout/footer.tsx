"use client";

import * as React from "react";
import Link from "next/link";

import FooterDoodles, {
  DoodleIcon,
  type DoodleKind,
} from "@/components/layout/footer-doodles";
import FooterViews from "@/components/layout/footer-views";
import FooterWordmark from "@/components/layout/footer-wordmark";
import LatestCommit from "@/components/layout/latest-commit";
import TimeOnSite from "@/components/layout/time-on-site";
import { FEED_SOURCES } from "@/data/feeds";
import {
  FOOTER_INFO_LINKS,
  FOOTER_LEGAL_LINKS,
  FOOTER_MORE_LINKS,
} from "@/data/nav";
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

/** Storyboard timing, ms from the moment the wordmark world comes into view. */
const TAGLINE_DELAY = (k: number) => 3150 + k * 45;
const ACTION_DELAY = (k: number) => 3550 + k * 110;
const BAR_DELAY = 3950;

/** The line above the buttons — the owner's own closing sentence, word by word. */
const TAGLINE = "Turning ideas into reliable products.";

type Action = {
  label: string;
  href: string;
  icon: DoodleKind;
  variant: "outline" | "solid";
  external?: boolean;
};

const buildActions = (newsletter: string | null): Action[] => [
  {
    label: "See the projects",
    href: "/projects",
    icon: "plane",
    variant: "outline",
  },
  ...(newsletter
    ? [
        {
          label: "Get the newsletter",
          href: newsletter,
          icon: "heart" as DoodleKind,
          variant: "solid" as const,
          external: true,
        },
      ]
    : []),
];

/**
 * A link in the reference's hand: plain text with a squiggly underline that
 * inks itself in when you hover or focus it. External hrefs open in a new tab.
 */
const Squiggle = ({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) => {
  const inner = (
    <>
      <span>{children}</span>
      <svg
        className="dcf-squiggle"
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          pathLength={1}
          d="M1 5 C10 1 16 7 25 4 S40 1 50 4 S66 7 75 4 S90 1 99 4"
        />
      </svg>
    </>
  );
  if (/^(https?:|mailto:)/.test(href)) {
    return (
      <a className="dcf-link" href={href} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link className="dcf-link" href={href}>
      {inner}
    </Link>
  );
};

/**
 * The footer, rebuilt in the shared DoodleCrew reference's image: a top band
 * with the brand mark, the blurb (with the views counter tucked under it) and
 * four titled link columns; the wordmark world below it — info pill, the
 * hand-inked X0LG0N with its sticker crew on the ground line, doodles falling
 * over everything, a tagline and two pill buttons — then a dashed bottom bar
 * with the socials and a back-to-top. Content is all x0lg0n's own; only the
 * design language came from the reference.
 */
export default function Footer() {
  const rootRef = React.useRef<HTMLElement | null>(null);
  const worldRef = React.useRef<HTMLDivElement | null>(null);
  const [playTop, setPlayTop] = React.useState(false);
  const [playWorld, setPlayWorld] = React.useState(false);

  // Two triggers: the top band rises as the footer arrives, the world (pill,
  // wordmark, doodles, CTA, bar) plays its storyboard once the word does.
  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => {
        setPlayTop(true);
        setPlayWorld(true);
      });
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          if (e.target === rootRef.current) setPlayTop(true);
          else setPlayWorld(true);
        }
      },
      { threshold: 0.12 },
    );
    if (rootRef.current) io.observe(rootRef.current);
    if (worldRef.current) io.observe(worldRef.current);
    return () => io.disconnect();
  }, []);

  const toTop = () => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  };

  const words = TAGLINE.split(/\s+/).filter(Boolean);
  const buttons = buildActions(substackUrl);

  return (
    <footer
      ref={rootRef}
      className="dcf"
      data-top={playTop ? "1" : "0"}
      data-world={playWorld ? "1" : "0"}
    >
      <style>{CSS}</style>

      {/* ---- Top band: brand + blurb left, four titled columns right. ---- */}
      <div
        className="dcf-top dcf-rise"
        style={{ "--d": "0ms" } as React.CSSProperties}
      >
        <div className="dcf-inner">
          {/* Webring, kept as a plain text line at the very top. */}
          <div className="dcf-webring text-xs text-muted-foreground">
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

          <div className="dcf-grid">
            <div className="dcf-intro">
              <div className="dcf-brand">
                <span className="dcf-logo" aria-hidden="true">
                  <svg viewBox="-20 -20 40 40" width="30" height="30">
                    <g className="dcf-mark">
                      <path d="M-9 -9 C-3 -3 3 3 9 9" />
                      <path d="M9 -9 C3 -3 -3 3 -9 9" />
                      <path d="M-11 12 C-4 14 4 14 11 12" />
                    </g>
                  </svg>
                </span>
                <span className="dcf-brandname">x0lg0n</span>
              </div>
              <p className="dcf-blurb">{DATA.description}</p>
              <div className="dcf-views">
                <FooterViews />
              </div>
            </div>

            <div className="dcf-cols">
              <nav aria-label="Info">
                <h2 className="dcf-coltitle">Info</h2>
                <ul>
                  {FOOTER_INFO_LINKS.map((link) => (
                    <li key={link.href}>
                      <Squiggle href={link.href}>{link.label}</Squiggle>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="More">
                <h2 className="dcf-coltitle">More</h2>
                <ul>
                  {FOOTER_MORE_LINKS.map((link) => (
                    <li key={link.href}>
                      <Squiggle href={link.href}>{link.label}</Squiggle>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="Legal">
                <h2 className="dcf-coltitle">Legal</h2>
                <ul>
                  {FOOTER_LEGAL_LINKS.map((link) => (
                    <li key={link.href}>
                      <Squiggle href={link.href}>{link.label}</Squiggle>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-label="Social">
                <h2 className="dcf-coltitle">Social</h2>
                <ul>
                  {socials.map((social) => (
                    <li key={social.name}>
                      <Squiggle href={social.url}>{social.name}</Squiggle>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* ---- The world: pill + wordmark + doodles + CTA. ---- */}
      <div className="dcf-world" ref={worldRef}>
        <FooterWordmark />
        <FooterDoodles play={playWorld} />
        <div className="dcf-cta">
          <p className="dcf-tagline">
            {words.map((w, k) => (
              <span
                key={k}
                className="dcf-word"
                style={{ "--d": `${TAGLINE_DELAY(k)}ms` } as React.CSSProperties}
              >
                {w}{" "}
              </span>
            ))}
          </p>
          <div className="dcf-actions">
            {buttons.map((a, k) => {
              const inner = (
                <>
                  <DoodleIcon kind={a.icon} />
                  <span>{a.label}</span>
                </>
              );
              const cls =
                "dcf-btn dcf-pop " + (a.variant === "outline" ? "is-outline" : "is-solid");
              const st = { "--d": `${ACTION_DELAY(k)}ms` } as React.CSSProperties;
              return a.external ? (
                <a
                  key={a.label}
                  className={cls}
                  style={st}
                  href={a.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              ) : (
                <Link key={a.label} className={cls} style={st} href={a.href}>
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---- Bottom bar: the info pill (content unchanged), socials, back to top. ---- */}
      <div
        className="dcf-barwrap dcf-late"
        style={{ "--d": `${BAR_DELAY}ms` } as React.CSSProperties}
      >
        <div className="dcf-inner dcf-bar">
          <div className="dcf-pill">
            <span>
              © {new Date().getFullYear()} {DATA.name}
            </span>
            <span className="dcf-sep" aria-hidden>
              ·
            </span>
            <span className="flex items-center gap-1.5" title="Service status">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--link)] opacity-60"></span>
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[var(--link)]"></span>
              </span>
              All Services Nominal
            </span>
            <span className="dcf-sep" aria-hidden>
              ·
            </span>
            <TimeOnSite />
            <span className="dcf-sep" aria-hidden>
              ·
            </span>
            <LatestCommit />
          </div>

          <ul className="dcf-inline">
            {socials.map((social) => (
              <li key={social.name}>
                <Squiggle href={social.url}>{social.name}</Squiggle>
              </li>
            ))}
          </ul>

          <button type="button" className="dcf-totop" onClick={toTop}>
            <span>Back to top</span>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <path d="M12 20 C11 14 12.5 9 12 4 M6 10 C8 8 10 6 12 4 C14 6 16 8 18.5 9.5" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}

const CSS = `
.dcf{position:relative;isolation:isolate;overflow:clip;width:100%;color:var(--color-foreground);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;--dcf-soft:color-mix(in oklab,var(--color-foreground) 62%,var(--color-background));--dcf-line:color-mix(in oklab,var(--color-foreground) 14%,var(--color-background));--dcf-accent:var(--link);--dcf-serif:Georgia,'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',serif;--dcf-pad:clamp(16px,4vw,56px)}
:where(.dcf) *,:where(.dcf) *::before,:where(.dcf) *::after{box-sizing:border-box}
:where(.dcf) a{color:inherit;text-decoration:none}
:where(.dcf) button{appearance:none;background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer}
:where(.dcf) h2,:where(.dcf) p,:where(.dcf) ul{margin:0;padding:0}
:where(.dcf) ul{list-style:none}
:where(.dcf) svg{overflow:visible}
:where(.dcf) :focus-visible{outline:2px dashed var(--color-foreground);outline-offset:4px;border-radius:6px}
.dcf-inner{max-width:64rem;margin:0 auto;padding:0 var(--dcf-pad)}
/* top band */
.dcf-top{padding:clamp(28px,4.5vw,56px) 0 0}
.dcf-webring{display:flex;justify-content:flex-end;margin-bottom:clamp(20px,3vw,32px)}
.dcf-grid{display:grid;gap:clamp(28px,4vw,44px)}
@media (min-width:768px){.dcf-grid{grid-template-columns:minmax(0,1.15fr) minmax(0,2fr);column-gap:clamp(24px,5vw,72px)}}
.dcf-brand{display:flex;align-items:center;gap:10px}
.dcf-logo{display:grid;place-items:center;width:40px;height:40px;border-radius:999px;border:2px solid var(--color-foreground);transform:rotate(-6deg);transition:transform .35s cubic-bezier(.3,1.6,.5,1)}
.dcf-brand:hover .dcf-logo{transform:rotate(8deg) scale(1.06)}
.dcf-mark{fill:none;stroke:var(--color-foreground);stroke-width:3;stroke-linecap:round}
.dcf-brandname{font-weight:800;font-size:19px;letter-spacing:-.02em}
.dcf-blurb{font-family:var(--dcf-serif);font-size:15px;line-height:1.55;color:var(--dcf-soft);max-width:34ch;margin-top:14px}
.dcf-views{margin-top:18px}
.dcf-cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 20px}
@media (min-width:768px){.dcf-cols{grid-template-columns:repeat(4,minmax(0,1fr))}}
.dcf-coltitle{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:12px}
.dcf-cols li{margin:0 0 7px}
.dcf-link{position:relative;display:inline-block;font-size:14px;font-weight:550;color:var(--dcf-soft);padding:2px 0;transition:color .2s}
.dcf-link:hover{color:var(--color-foreground)}
.dcf-squiggle{position:absolute;left:-2px;right:-2px;bottom:-4px;width:calc(100% + 4px);height:7px;pointer-events:none}
.dcf-squiggle path{fill:none;stroke:var(--dcf-accent);stroke-width:2.2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .35s cubic-bezier(.4,0,.2,1)}
.dcf-link:hover .dcf-squiggle path,.dcf-link:focus-visible .dcf-squiggle path{stroke-dashoffset:0}
/* world */
.dcf-world{position:relative;padding-top:clamp(18px,3vw,30px)}
.dcf-cta{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:20px;padding:clamp(20px,3vw,34px) var(--dcf-pad) clamp(30px,4vw,48px);text-align:center}
.dcf-tagline{font-family:var(--dcf-serif);font-size:clamp(17px,1.9vw,22px);line-height:1.4;letter-spacing:-.005em;max-width:44ch;text-wrap:balance;color:var(--color-foreground)}
.dcf-word{display:inline-block;white-space:pre}
.dcf-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.dcf-btn{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 20px 0 16px;border-radius:999px;border:2px solid var(--color-foreground);font-size:14.5px;font-weight:750;letter-spacing:-.01em;box-shadow:0 3px 0 var(--color-foreground);transition:transform .18s cubic-bezier(.3,1.4,.5,1),box-shadow .18s cubic-bezier(.3,1.4,.5,1)}
.dcf-btn.is-outline{background:var(--color-background);color:var(--color-foreground)}
.dcf-btn.is-solid{background:var(--color-foreground);color:var(--color-background);box-shadow:0 3px 0 var(--dcf-accent)}
.dcf-btn.is-solid .fdd-icon{stroke:var(--color-background)}
.dcf-btn:hover{transform:translateY(-2px) rotate(-1.2deg);box-shadow:0 5px 0 var(--color-foreground)}
.dcf-btn.is-solid:hover{box-shadow:0 5px 0 var(--dcf-accent)}
.dcf-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--color-foreground);transition-duration:.06s}
.dcf-btn.is-solid:active{box-shadow:0 1px 0 var(--dcf-accent)}
.dcf-btn:hover .fdd-icon{animation:dcf-wiggle .5s ease-in-out}
/* bottom bar */
.dcf-barwrap{border-top:1.5px dashed var(--dcf-line)}
.dcf-bar{display:flex;flex-wrap:wrap;align-items:center;gap:12px 26px;padding-top:18px;padding-bottom:22px;font-size:13px}
.dcf-pill{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 12px;margin-right:auto;border:1px solid var(--color-border);border-radius:999px;background:color-mix(in srgb,var(--color-background) 85%,transparent);padding:8px 16px;box-shadow:0 1px 2px rgb(0 0 0/.05);backdrop-filter:blur(4px);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:var(--color-muted-foreground)}
.dcf-sep{color:var(--color-border)}
.dcf-inline{display:flex;flex-wrap:wrap;gap:4px 18px}
.dcf-inline .dcf-link{font-size:13px}
.dcf-totop{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;padding:6px 12px;border-radius:999px;border:1.5px solid var(--color-foreground);margin-left:auto;transition:transform .2s cubic-bezier(.3,1.5,.5,1)}
.dcf-totop svg{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.dcf-totop:hover{transform:translateY(-2px)}
.dcf-totop:hover svg{animation:dcf-up .6s ease-in-out infinite}
/* storyboard: hidden until each trigger fires, then each piece runs at its own --d */
.dcf[data-top='0'] .dcf-rise{opacity:0}
.dcf[data-top='1'] .dcf-rise{animation:dcf-fadeup .7s cubic-bezier(.2,.8,.3,1) var(--d,0ms) both}
.dcf[data-world='0'] .dcf-word,.dcf[data-world='0'] .dcf-pop,.dcf[data-world='0'] .dcf-barwrap{opacity:0}
.dcf[data-world='1'] .dcf-word{animation:dcf-word .6s cubic-bezier(.2,.8,.3,1) var(--d) both}
.dcf[data-world='1'] .dcf-pop{animation:dcf-popin .55s cubic-bezier(.3,1.6,.5,1) var(--d) both}
.dcf[data-world='1'] .dcf-barwrap{animation:dcf-fadeup .7s cubic-bezier(.2,.8,.3,1) var(--d) both}
@keyframes dcf-fadeup{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes dcf-word{from{opacity:0;transform:translateY(.6em) rotate(3deg)}to{opacity:1;transform:none}}
@keyframes dcf-popin{0%{opacity:0;transform:translateY(10px) scale(.6) rotate(-4deg)}100%{opacity:1;transform:none}}
@keyframes dcf-wiggle{0%,100%{transform:none}30%{transform:rotate(-14deg) scale(1.15)}60%{transform:rotate(10deg)}}
@keyframes dcf-up{0%,100%{transform:none}50%{transform:translateY(-3px)}}
@media (max-width:640px){.dcf-pill{width:100%;justify-content:flex-start;margin-right:0}.dcf-totop{margin-left:0}}
@media (prefers-reduced-motion:reduce){.dcf *,.dcf *::before,.dcf *::after{animation:none!important;transition:none!important}.dcf .dcf-rise,.dcf .dcf-word,.dcf .dcf-pop,.dcf .dcf-barwrap{opacity:1!important}}
@media (scripting:none){.dcf .dcf-rise,.dcf .dcf-word,.dcf .dcf-pop,.dcf .dcf-barwrap{opacity:1!important}}
`;
