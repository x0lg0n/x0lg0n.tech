import type { Metadata } from "next";

import AboutSection from "@/components/section/about-section";
import BlogSection from "@/components/section/blog-section";
import ContactSection from "@/components/section/contact-section";
import ContributionsSection from "@/components/section/contributions-section";
import EducationSection from "@/components/section/education-section";
import ExperienceSection from "@/components/section/experience-section";
import HeroSection from "@/components/section/hero-section";
import HighlightsSection from "@/components/section/highlights-section";
import HolopinSection from "@/components/section/holopin-section";
import InsightsSection from "@/components/section/insights-section";
import ProjectsSection from "@/components/section/projects-section";
import SkillsSection from "@/components/section/skills-section";
import SocialSection from "@/components/section/social-section";
import SponsorsSection from "@/components/section/sponsors-section";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Page() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <HolopinSection />
      <HeroSection />
      <HighlightsSection />
      <AboutSection />
      <ExperienceSection limit={3} />
      <EducationSection />
      <SkillsSection />
      <ProjectsSection limit={4} />
      <ContributionsSection />
      <InsightsSection />
      <SponsorsSection />
      <BlogSection />
      <SocialSection />
      <ContactSection />
    </main>
  );
}