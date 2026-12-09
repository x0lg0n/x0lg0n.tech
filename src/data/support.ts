/**
 * Sponsorship + donations content.
 *
 * All URLs ship as PLACEHOLDERS built around the `x0lg0n` handle — replace
 * them with real account links (or a Dodo Payments checkout instead of Polar)
 * before going live. Everything on the site reads from this file.
 */

export interface DonationPlatform {
  id: string;
  name: string;
  /** One-line hint shown in the tile's hover tooltip. */
  description: string;
  /** Icon name inside the bundled `simple-icons` subset (src/lib/iconify.ts). */
  icon: string;
  /** App-icon tile background — the brand color. */
  color: string;
  /** Logo fill that contrasts with `color`. */
  logoColor: string;
  url: string;
}

export const DONATION_PLATFORMS: DonationPlatform[] = [
  {
    id: "buymeacoffee",
    name: "Buy Me a Coffee",
    description: "One-time tips — buy me a coffee",
    icon: "buymeacoffee",
    color: "#FFDD00",
    logoColor: "#000000",
    url: "https://www.buymeacoffee.com/x0lg0n",
  },
  {
    id: "paypal",
    name: "PayPal",
    description: "One-time support via PayPal",
    icon: "paypal",
    color: "#002991",
    logoColor: "#FFFFFF",
    url: "https://www.paypal.me/x0lg0n",
  },
  {
    id: "patreon",
    name: "Patreon",
    description: "Monthly patronage, per-content rewards",
    icon: "patreon",
    color: "#000000",
    logoColor: "#FFFFFF",
    url: "https://www.patreon.com/x0lg0n",
  },
  {
    id: "kofi",
    name: "Ko-fi",
    description: "Tips and monthly memberships",
    icon: "kofi",
    color: "#FF6433",
    logoColor: "#FFFFFF",
    url: "https://ko-fi.com/x0lg0n",
  },
  {
    id: "liberapay",
    name: "Liberapay",
    description: "Recurring donations, fully open source",
    icon: "liberapay",
    color: "#F6C915",
    logoColor: "#000000",
    url: "https://liberapay.com/x0lg0n",
  },
];

export interface Sponsor {
  name: string;
  /** Link opened when the tile is clicked. */
  url: string;
  /** Image path under `public/` (e.g. "/sponsors/acme.png"). Omit to show the name. */
  logo?: string;
}

/**
 * Sponsor logo wall. Empty today — the section renders a "+" placeholder tile
 * (and ghost slots) instead. Once a sponsor pays via Polar/Dodo, add them here
 * (or back-fill from a checkout webhook) and their tile appears automatically.
 */
export const SPONSORS: Sponsor[] = [];

/**
 * Where the "+" tile sends visitors — the checkout a sponsor pays through
 * (Polar by default; swap for a Dodo Payments link if preferred).
 */
export const SPONSORSHIP_URL = "https://polar.sh/x0lg0n";

/** Section copy — mirrors the sponsor blurb from the design reference. */
export const SPONSOR_BLURB =
  "Sponsorship helps cover the costs of hosting, domains, and developer tooling, allowing me to keep creating and maintaining open-source projects.";
