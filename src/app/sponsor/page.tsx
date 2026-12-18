import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import {
  HowItWorksSection,
  SeatBenefitsSection,
  SponsorHero,
} from "@/components/section/sponsor-section";
import SponsorsSection from "@/components/section/sponsors-section";

export const metadata: Metadata = {
  title: "Sponsor",
  description:
    "Sponsor the work — five dollars, once, and your name and logo stay permanently across the site.",
  alternates: {
    canonical: "/sponsor",
  },
};

export default function SponsorPage() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader path={["sponsor"]} title="Sponsor" />
      <SponsorHero />
      <SponsorsSection />
      <SeatBenefitsSection />
      <HowItWorksSection />
    </main>
  );
}
