/**
 * Single source of truth for the site's primary navigation.
 *
 * Lives in `src/data/` (not inside a component) because it is consumed from
 * both sides of the server boundary: the palette sidebar and command palette
 * are client components, while the footer is server-rendered. Importing it
 * from a `"use client"` module would hand the footer a client reference
 * instead of plain data.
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

/** Footer variant: everything except "Home", which is redundant at the bottom of the page. */
const FOOTER_ONLY: NavLink[] = [
  { label: "Changelog", href: "/changelog" },
  { label: "Privacy", href: "/privacy" },
];

export const FOOTER_LINKS: NavLink[] = [
  ...NAV_LINKS.filter((link) => link.href !== "/"),
  ...FOOTER_ONLY,
];

/**
 * The footer's four columns. `Info` carries every site destination (nav plus
 * changelog); `Legal` is the policy documents. Split here so the column order
 * in `footer.tsx` and the links themselves can never drift apart.
 */
export const FOOTER_INFO_LINKS: NavLink[] = [
  ...NAV_LINKS.filter((link) => link.href !== "/"),
  { label: "Changelog", href: "/changelog" },
];

export const FOOTER_LEGAL_LINKS: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
];
