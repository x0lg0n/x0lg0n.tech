import { ArrowUpRightIcon } from "lucide-react";

import { DATA, type SocialLink } from "@/data/resume";

const SOCIAL_LINKS: SocialLink[] = [
  DATA.contact.social.GitHub,
  DATA.contact.social.LinkedIn,
  DATA.contact.social.X,
  DATA.contact.social.Youtube,
];

export function SocialLinks01() {
  return (
    <div className="relative overflow-hidden rounded-xl border border-border">
      {/*
        Hairline column separators. Each track mirrors the grid's own
        breakpoints, so the borders always land exactly between columns:
        1 line at sm (2 cols), 3 lines at md+ (4 cols), none at base.
      */}
      <div className="pointer-events-none absolute inset-0 hidden sm:grid sm:grid-cols-2 md:grid-cols-4">
        <div className="border-r border-border" />
        <div className="border-r border-border max-md:border-r-0" />
        <div className="max-md:hidden border-r border-border" />
        <div className="max-md:hidden" />
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        {SOCIAL_LINKS.map((social) => (
          <li key={social.name}>
            <SocialLinkItem social={social} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLinkItem({ social }: { social: SocialLink }) {
  const Icon = social.icon;
  return (
    <a
      href={social.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full items-center gap-3 p-4 text-muted-foreground transition-colors hover:bg-accent/50 hover:text-link dark:hover:bg-accent/20"
    >
      <Icon className="size-5 shrink-0" />
      <span className="flex-1 text-sm font-medium text-foreground">
        {social.name}
      </span>
      <ArrowUpRightIcon
        aria-hidden
        className="size-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
