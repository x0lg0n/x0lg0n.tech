/**
 * Bullet-point highlights shown between the hero and About sections.
 *
 * Plain strings; `**text**` renders bold, `href` turns the whole bullet
 * into a link (with the ↗ affordance). Keep these short — the layout is
 * a two-column bullet grid, so one or two lines each reads best.
 */
export interface Highlight {
  text: string;
  href?: string;
}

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
