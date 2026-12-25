/**
 * Content for the About section: the short intro paragraph followed by
 * the bullet-point highlights (styled after matthewtrent.me's list).
 *
 * Highlights are plain strings; `**text**` renders bold, `href` turns
 * the whole bullet into a link (with the ↗ affordance). Keep them to
 * one or two lines each — the layout is a two-column bullet grid.
 */
export interface Highlight {
  text: string;
  href?: string;
}

export const ABOUT_INTRO =
  "A backend engineer who likes the hard parts — APIs, databases, real-time and distributed systems, zero-knowledge apps, blockchains — and ships everything in public. Still shipping, still obsessed.";

export const HIGHLIGHTS: Highlight[] = [
  {
    text: "**Building Orka** — an AI-powered financial OS for freelancers & agencies",
    href: "https://orkahq.vercel.app/",
  },
  {
    text: "**Open-source contributor** — GSSoC 2024, 2025 & 2026",
    href: "https://gssoc.girlscript.org/",
  },
  { text: "Built payment routers, zero-knowledge apps and real-time systems" },
  {
    text: "Backend platforms end to end — APIs, databases and distributed systems",
  },
  {
    text: "**Contributing to Oreenza** — high-performance client websites for real businesses",
    href: "https://oreenza.com/",
  },
  {
    text: "Previously **product & backend infrastructure on Stellar** (Genesis-360)",
    href: "https://stellar.org/",
  },
  {
    text: "Build-in-public developer, going deep on system design and blockchain",
  },
];
