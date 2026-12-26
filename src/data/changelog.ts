/**
 * Site changelog, rendered at `/changelog`.
 *
 * Lives in `src/data/` beside the other content files: the page is a server
 * component and entries are plain data, so anyone can append one without
 * touching a component. Newest entries first is the page's job — the array
 * order here does not matter.
 */
export interface ChangelogEntry {
  /** ISO date (`YYYY-MM-DD`), used for the visible date and `<time>`. */
  date: string;
  title: string;
  items: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    date: "2026-12-26",
    title: "Admit-one tickets, privacy, and this changelog",
    items: [
      "Education is now three overlapping, dithered admit-one ticket cards — pointer tilt, glare, and a fanned stack that stays inside the content column.",
      "Raised the ticket small print to WCAG AA contrast with a legible minimum size.",
      "Crawlers now appear in the live facepile with their own favicon, tracked server-side.",
      "Added this changelog and the privacy policy; refreshed llms.txt for AI readers.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Live visitors and a tighter About",
    items: [
      "Added the live visitor facepile — real people and bots currently on the site, anonymous and desktop-only.",
      "Education section redesigned as boarding-pass ticket cards.",
      "New highlights bullet grid between the hero and About; About merged into a short intro plus a bold bullet grid.",
    ],
  },
  {
    date: "2026-12-19",
    title: "Footer rebuild",
    items: [
      "Footer rebuilt as an editorial grid: about band, newsletter row, and icon'd site links.",
      "Real view counts replaced the old hit counter.",
    ],
  },
  {
    date: "2026-12-18",
    title: "Under the hood",
    items: [
      "Components reorganized into feature folders — one folder per feature — and dead files removed.",
    ],
  },
];
