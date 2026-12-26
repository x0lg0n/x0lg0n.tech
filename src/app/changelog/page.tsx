import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import { CHANGELOG } from "@/data/changelog";

export const metadata: Metadata = {
  title: "Changelog",
  description:
    "What changed on x0lg0n.tech — redesigns, new sections, and site fixes, newest first.",
  alternates: {
    canonical: "/changelog",
  },
};

/** `2026-12-26` → `Dec 26, 2026` (pinned to UTC so it never drifts a day). */
function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function ChangelogPage() {
  const entries = [...CHANGELOG].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["changelog"]}
        title="Changelog"
        description="What changed on this site — redesigns, new sections, and fixes, newest first."
      />
      <ol className="border-l border-border ml-1.5 pb-20 space-y-10">
        {entries.map((entry) => (
          <li
            key={`${entry.date}-${entry.title}`}
            className="relative pl-6"
          >
            <span
              aria-hidden
              className="absolute -left-[29px] top-1.5 size-2 rounded-full bg-link"
            />
            <time
              dateTime={entry.date}
              className="font-mono text-xs uppercase tracking-widest text-muted-foreground"
            >
              {formatDate(entry.date)}
            </time>
            <h2 className="font-heading text-xl font-semibold tracking-tight mt-1">
              {entry.title}
            </h2>
            <ul className="mt-3 list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              {entry.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </main>
  );
}
