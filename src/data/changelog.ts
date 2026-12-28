/**
 * Site changelog, rendered at `/changelog`.
 *
 * Lives in `src/data/` beside the other content files: the page is a server
 * component and entries are plain data, so anyone can append one without
 * touching a component. Newest entries first is the page's job — the array
 * order here does not matter.
 *
 * `blocks` and `changes` follow the renderer's types (`ReleaseBlock` /
 * `ChangeGroup`); `date` stays ISO so the page can turn it into a CalVer
 * badge and a `<time>` element.
 */
import type {
  ChangeGroup,
  ReleaseBlock,
} from "@/components/changelog/timeline-05";

export interface ChangelogEntry {
  /** ISO date (`YYYY-MM-DD`), used for the visible date and `<time>`. */
  date: string;
  title: string;
  summary?: string;
  blocks?: ReleaseBlock[];
  changes?: ChangeGroup[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-27",
    title: "A hand-drawn footer",
    summary:
      "The footer became four bare columns — Intro, Info, Legal, Social — over one boxed newsletter link, and X0LG0N is now brushed on by hand with the sticker crew living on the letters.",
    blocks: [
      {
        type: "list",
        title: "Now you can",
        items: [
          "Read the footer top to bottom: Intro with About and views, Info and Legal link columns, Social, one boxed newsletter, then the giant wordmark.",
          "Watch the storyboard play as it scrolls into view — letters stamp in, the ground line inks itself, the crew arrives by seat.",
          "Click any sticker living on the wordmark to make it hop and say its name.",
        ],
      },
    ],
    changes: [
      {
        kind: "updates",
        defaultOpen: true,
        items: [
          "Footer rebuilt as four bare columns — Intro, Info, Legal, Social — with the webring kept as a text line and one boxed newsletter link out to Substack.",
          "X0LG0N hand-lettered: per-glyph tilt, size and weight jitter under a dry-ink displacement filter, over a wobbly ground line the whole crew stands on.",
          "The status pill sits above the wordmark — content unchanged.",
          "The Beehiiv email form is gone; the one newsletter is a boxed link out to Substack.",
        ],
        tags: ["footer", "design"],
      },
    ],
  },
  {
    date: "2026-12-26",
    title: "Admit-one tickets, a privacy policy, and this changelog",
    summary:
      "Education became a fanned stack of dithered admit-one tickets, and the site now states plainly what it collects — and what it never does.",
    blocks: [
      {
        type: "list",
        title: "Shipped",
        items: [
          "Education tickets rebuilt to sit inside the content column on desktop, stacked on mobile.",
          "Ticket small print raised to WCAG AA contrast with a legible minimum size.",
          "A privacy policy written from the actual code, not boilerplate.",
        ],
      },
      {
        type: "code",
        code: `// src/data/changelog.ts — append an entry, nothing else
{
  date: "2026-12-27",
  title: "What changed today",
  changes: [
    { kind: "new", items: ["…"], tags: ["/privacy"] },
  ],
}`,
      },
    ],
    changes: [
      {
        kind: "new",
        defaultOpen: true,
        items: [
          "`/privacy` — analytics, the live facepile, localStorage, the newsletter embed, and Vercel logs, plus what is never done.",
          "`/changelog` — every notable change, newest first, on a release timeline.",
        ],
        tags: ["/privacy", "/changelog", "llms.txt"],
      },
      {
        kind: "updates",
        items: [
          "Ticket stack overlaps at 0.30 and matches the 624px content column exactly — no more breakout past the prose width.",
          "Ticket ink darkened to #2f1608: 11.4:1 on light stock and 5.67:1 on dark, both AA at the 9.5px print floor.",
          "llms.txt lists both new pages so AI readers can find them.",
        ],
        tags: ["WCAG AA", "design"],
      },
      {
        kind: "fixes",
        items: [
          "Long course names no longer overflow the ticket — headline splits are balanced across lines.",
          "Short events and footers fall back to a compact label instead of clipping.",
        ],
      },
    ],
  },
  {
    date: "2026-12-25",
    title: "Live visitors and a tighter About",
    summary:
      "The site started showing who else is here — real people and crawlers, anonymous, desktop-only, never faked.",
    blocks: [
      {
        type: "list",
        title: "Now you can",
        items: [
          "See everyone currently on the site in the top-right corner as an anonymous facepile.",
          "Hover a face for browser, OS, approximate location, referring site, and visit count.",
          "Watch crawlers arrive with their own favicon, tracked server-side.",
        ],
      },
    ],
    changes: [
      {
        kind: "new",
        defaultOpen: true,
        items: [
          "Live visitor facepile over Supabase Realtime presence — no database writes, presence lives in memory and evaporates in about two minutes.",
          "Bot presence published from the server, so crawlers show up beside real visitors.",
          "Highlights grid between the hero and About.",
        ],
        tags: ["presence", "supabase"],
      },
      {
        kind: "updates",
        items: [
          "About merged into a short intro plus a bold bullet grid.",
          "Education moved to boarding-pass ticket cards.",
          "Real view counts replaced the old hit counter.",
        ],
      },
    ],
  },
  {
    date: "2026-12-19",
    title: "Footer rebuild",
    summary:
      "The footer became an editorial grid: about band, newsletter row, and icon'd site links.",
    changes: [
      {
        kind: "new",
        defaultOpen: true,
        items: [
          "Editorial footer grid with an about band and a newsletter row.",
          "Site links carry icons so they scan at a glance.",
        ],
        tags: ["footer"],
      },
      {
        kind: "updates",
        items: [
          "View counts are read from real analytics instead of a client-side hit counter.",
        ],
      },
    ],
  },
  {
    date: "2026-12-18",
    title: "Under the hood",
    summary:
      "A structural pass so features stay findable as the site grows.",
    blocks: [
      {
        type: "code",
        code: `src/components/
├── section/     page sections, one file each
├── layout/      navbar, footer, facepile
├── changelog/   this timeline
└── ui/          shared by two or more features`,
      },
    ],
    changes: [
      {
        kind: "updates",
        defaultOpen: true,
        items: [
          "Components reorganized into feature folders — one folder per feature — with shared pieces in `ui/`.",
          "Dead files removed and icons bundled instead of fetched at runtime.",
        ],
        tags: ["architecture"],
      },
    ],
  },
];
