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
      "The footer is rebuilt in the DoodleCrew reference's shape — a brand band with titled link columns, a hand-brushed X0LG0N stamped letter by letter with a crew of doodle characters living on the letters, your sticker collection lined along the bottom rule, a tagline with two pill buttons, and a dashed bottom bar.",
    blocks: [
      {
        type: "list",
        title: "Now you can",
        items: [
          "Read the footer top to bottom: brand with About and views, Info / More / Legal / Social columns with squiggly hover underlines, then the giant wordmark with doodles drifting over it.",
          "Watch the storyboard play as it scrolls into view — the band rises, the ground line inks itself, letters stamp in one by one with dust puffs, the crew arrives by seat, then the tagline, buttons and bar land.",
          "Click any doodle crew member living on the wordmark to make it hop and say its line, or catch a falling doodle to pop it.",
        ],
      },
    ],
    changes: [
      {
        kind: "updates",
        defaultOpen: true,
        items: [
          "Footer rebuilt in the reference's image: brand mark + blurb + views on the left, four titled link columns with squiggle-in-on-hover underlines on the right.",
          "Hand-drawn doodles (flames, sandwiches, stars, hearts, bolts, sparkles) fall over the wordmark, scatter from your pointer, and pop when caught.",
          "Under the wordmark: the closing tagline word by word, an outline “See the projects” button and a solid “Get the newsletter” button out to Substack.",
          "Dashed bottom bar: the status pill (content unchanged), social links, and a back-to-top button.",
          "X0LG0N stamped as one SVG stage: measured per-letter advances under a dry-brush ink filter, over a wobbly ground line with tufts and pebbles.",
          "Six hand-drawn doodle characters — Bruno the yeti, Pip the bird, Morel the mushroom, Juno, Boo the ghost and Patch the cat — take the letters' seats, track your pointer, blink, and answer a click with a hop and a speech bubble.",
          "Your 20 manga stickers moved off the letters to a strip standing on the bottom rule, wrapping to two rows on phones.",
          "The Beehiiv email form is gone; the one newsletter is a button out to Substack.",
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
