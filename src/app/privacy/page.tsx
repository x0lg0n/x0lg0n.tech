import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import { DATA } from "@/data/resume";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What x0lg0n.tech collects — anonymous analytics, the live visitor facepile, and local storage — and what it never does.",
  alternates: {
    canonical: "/privacy",
  },
};

const EFFECTIVE_DATE = "December 26, 2026";

export default function PrivacyPage() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["privacy"]}
        title="Privacy Policy"
        description="The short version: no cookies, no accounts, no selling data — and this page spells out the rest."
      />
      <div className="prose max-w-full dark:prose-invert leading-relaxed pb-20">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground not-prose">
          Effective {EFFECTIVE_DATE}
        </p>

        <p>
          This site ({DATA.url.replace(/\/$/, "")}) is a personal portfolio
          operated by Siddhartha Kunwar. It is built to work without accounts,
          without cookies, and without tracking you across other websites.
          This policy explains the small amount of information that is
          involved in simply visiting.
        </p>

        <h2>What is collected</h2>

        <h3>Anonymous analytics</h3>
        <p>
          The site uses OpenPanel and Vercel Web Analytics to count visits and
          page views in aggregate. Both are cookieless: they record things
          like which page was opened and roughly what browser was used, tied
          to a rotating identifier rather than to you. The live view counters
          in the footer and analytics section are served from these tools.
        </p>

        <h3>The live visitor facepile</h3>
        <p>
          The site shows a small row of avatars for people (and crawlers)
          currently viewing the site. For each active visitor it publishes,
          to other visitors:
        </p>
        <ul>
          <li>
            an anonymous identifier and a randomly generated avatar (or the
            favicon of the bot&apos;s domain for crawlers);
          </li>
          <li>browser and operating system, derived from the request;</li>
          <li>
            approximate country and city, derived from the network address at
            the hosting edge — never a precise or persistent location;
          </li>
          <li>the referrer host (which site sent the visitor, if any);</li>
          <li>how many times that browser has visited before.</li>
        </ul>
        <p>
          This presence is ephemeral: it disappears within a couple of minutes
          of inactivity, no history of it is kept, and nothing is joined to an
          identity. Faces are visible on desktop only.
        </p>

        <h3>Local storage on your device</h3>
        <p>
          The site stores a few preferences in your browser&apos;s local
          storage instead of cookies: your visit count, the first referrer
          that brought you here, which projects you have liked, and short-lived
          caches for view counts and contribution data. None of it leaves your
          device except the anonymous counters mentioned above.
        </p>

        <h3>Newsletter</h3>
        <p>
          The footer links out to this site&apos;s Substack publication; the
          link opens in a new tab and you subscribe on Substack, where
          handling of your address is governed by{" "}
          <a
            href="https://substack.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            their privacy policy
          </a>
          . Nothing on this site collects or stores an email address.
        </p>

        <h3>Server logs</h3>
        <p>
          Like most hosting providers, Vercel keeps standard request logs
          (including IP addresses) for a limited time for security and abuse
          prevention.
        </p>

        <h2>What is never done</h2>
        <ul>
          <li>No personal data is sold or shared with advertisers.</li>
          <li>No accounts, no profiles, no dossiers — the site cannot identify you beyond the anonymous signals above.</li>
          <li>No cross-site tracking or advertising cookies are set.</li>
          <li>Nothing here is used to make decisions about you.</li>
        </ul>

        <h2>Your choices</h2>
        <ul>
          <li>
            To reset the anonymous counters, clear this site&apos;s data in
            your browser settings — the site keeps working normally afterwards.
          </li>
          <li>
            Blocking scripts entirely removes analytics and the live facepile;
            all content stays readable.
          </li>
          <li>
            To ask a question or request deletion of anything tied to you,{" "}
            <a href={`mailto:${DATA.contact.email}`}>email {DATA.contact.email}</a>.
          </li>
        </ul>

        <h2>Changes</h2>
        <p>
          If the site&apos;s data practices change, this page will be updated
          and the update will be listed on the{" "}
          <a href="/changelog">changelog</a>.
        </p>
      </div>
    </main>
  );
}
