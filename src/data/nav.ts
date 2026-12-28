/**
 * Single source of truth for the site's primary navigation.
 *
 * Lives in `src/data/` (not inside a component) because it is consumed by
 * several client components — the palette sidebar, the command palette and
 * the footer — while staying a plain data module: importing it never drags a
 * `"use client"` boundary into server code that also needs these links.
 */
export interface NavLink {
  label: string;
  href: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Projects", href: "/projects" },
  { label: "Open Source", href: "/open-source" },
  { label: "Blog", href: "/blog" },
  { label: "Resume", href: "/resume" },
  { label: "Gallery", href: "/gallery" },
  { label: "Sponsor", href: "/sponsor" },
];

/**
 * The footer's four columns, in the reference's top band: `Info` (the first
 * site destinations), `More` (the rest plus the changelog), `Legal` (policy
 * documents) and `Social` (rendered from `DATA.contact.social` in the footer).
 * Split here so the column order in `footer.tsx` and the links themselves can
 * never drift apart.
 */
const site = NAV_LINKS.filter((link) => link.href !== "/");

export const FOOTER_INFO_LINKS: NavLink[] = site.slice(0, 4);

export const FOOTER_MORE_LINKS: NavLink[] = [
  ...site.slice(4),
  { label: "Changelog", href: "/changelog" },
];

export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
];

export const FOOTER_LINKS: NavLink[] = [
  ...FOOTER_INFO_LINKS,
  ...FOOTER_MORE_LINKS,
  ...FOOTER_LEGAL_LINKS,
];
