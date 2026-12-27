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
 * Sponsor logo wall. Each entry renders as a tile in row one of the
 * sponsors section (home and /sponsor), ahead of the "+" checkout tile.
 * `logo` is a path under `public/`; omit it to show the name instead.
 */
export const SPONSORS: Sponsor[] = [
  {
    name: "Oreenza",
    url: "https://oreenza.com/",
    logo: "/oreenza.png",
  },
];

/**
 * Where the "+" tile sends visitors — the checkout a sponsor pays through
 * (Polar by default; swap for a Dodo Payments link if preferred).
 */
export const SPONSORSHIP_URL = "https://polar.sh/x0lg0n";

/** Section copy — mirrors the sponsor blurb from the design reference. */
export const SPONSOR_BLURB =
  "Sponsorship helps cover the costs of hosting, domains, and developer tooling, allowing me to keep creating and maintaining open-source projects.";

/**
 * Where "Already paid? Claim it" sends buyers — the page a sponsor claims
 * their tile on after checkout (PLACEHOLDER, same caveat as above).
 */
export const SPONSOR_CLAIM_URL = "https://polar.sh/x0lg0n/claim";

/** /sponsor hero copy. */
export const SPONSOR_HERO = {
  headline: "Sponsor the work.",
  subline: "A little support goes a long way.",
  body: "Everything on this site is built and paid for out of pocket: the components, the case studies, the small experiments. Your support keeps it independent and ad free. Five dollars, once, and your name and logo stay permanently across 4 core surfaces: home, components, testimonials, and this sponsor page.",
  primaryCta: { label: "Take a seat, $5", href: SPONSORSHIP_URL },
  secondaryCta: { label: "Already paid? Claim it", href: SPONSOR_CLAIM_URL },
  footnoteLead: "One payment, no subscription.",
  footnoteQuestion: "Questions?",
  footnoteLinkLabel: "DM me on X",
} as const;

/** Numbered "What a seat does" items on /sponsor. */
export interface SeatBenefit {
  number: string;
  title: string;
  body: string;
}

export const SEAT_BENEFITS: SeatBenefit[] = [
  {
    number: "01",
    title: "Keeps it free",
    body: "The registry, the writeups, the demos. Seats keep all of it open and ad free.",
  },
  {
    number: "02",
    title: "Pays the bills",
    body: "Domain, hosting, and the tools behind the site. Boring costs, covered on time.",
  },
  {
    number: "03",
    title: "Funds the weird stuff",
    body: "Small experiments and useful components exist because someone backed them early.",
  },
];

/** Numbered "How it works" items on /sponsor. */
export interface HowItWorksStep {
  number: string;
  title: string;
  body: string;
}

export const HOW_IT_WORKS: HowItWorksStep[] = [
  {
    number: "01",
    title: "Take a seat",
    body: "Checkout takes about a minute. $5 once, nothing recurring.",
  },
  {
    number: "02",
    title: "Make it yours",
    body: "Right after payment, add your name, link, and logo on the claim page.",
  },
  {
    number: "03",
    title: "Join the supporters",
    body: "One deploy later, your name and logo join the supporters permanently across /, /components, /testimonials, and /sponsor.",
  },
];
