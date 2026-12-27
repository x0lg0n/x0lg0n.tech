import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import ChangelogTimeline from "@/components/changelog/timeline-05";
import type { Release } from "@/components/changelog/timeline-05";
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
  const releases: Release[] = [...CHANGELOG]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((entry) => ({
      // CalVer badge: `2026-12-26` → `v2026.12.26`.
      version: `v${entry.date.replace(/-/g, ".")}`,
      date: formatDate(entry.date),
      isoDate: entry.date,
      title: entry.title,
      summary: entry.summary,
      blocks: entry.blocks,
      changes: entry.changes,
    }));

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["changelog"]}
        title="Changelog"
        description="What changed on this site — redesigns, new sections, and fixes, newest first."
      />
      <ChangelogTimeline releases={releases} />
    </main>
  );
}
