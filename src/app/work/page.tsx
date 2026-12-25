import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import ExperienceSection from "@/components/section/experience-section";
import { TechStack01 } from "@/components/skills/tech-stack-01";
import { DATA } from "@/data/resume";

export const metadata: Metadata = {
  title: "Work Experience",
  description:
    "Work experience of Siddhartha Kunwar — backend and full-stack roles building APIs, payment infrastructure, and production systems for real users.",
  alternates: {
    canonical: "/work",
  },
};

export default function WorkPage() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["work"]}
        title="Work"
        count={DATA.work.length}
        description="Places where I've shipped code and grown as an engineer."
      />
      <ExperienceSection showViewMore={false} showHeader={false} />
      <TechStack01 />
    </main>
  );
}