import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import { OpenSourceJourney } from "@/components/section/contributions-section";

export const metadata: Metadata = {
  title: "Open Source",
  description:
    "My full open source journey — every organization, repository, pull request and issue I've worked on.",
  alternates: {
    canonical: "/open-source",
  },
};

export default function OpenSourcePage() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["open-source"]}
        title="Open Source"
        description="My full open source journey — every organization, repository, pull request and issue I've worked on."
      />
      <OpenSourceJourney />
    </main>
  );
}
