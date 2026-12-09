import AboutSection from "@/components/section/about-section";
import BlogSection from "@/components/section/blog-section";
import ContactSection from "@/components/section/contact-section";
import ContributionsSection from "@/components/section/contributions-section";
import EducationSection from "@/components/section/education-section";
import ExperienceSection from "@/components/section/experience-section";
import HeroSection from "@/components/section/hero-section";
import HolopinSection from "@/components/section/holopin-section";
import ProjectsSection from "@/components/section/projects-section";
import SkillsSection from "@/components/section/skills-section";
import SocialSection from "@/components/section/social-section";
import { TechStack01 } from "@/components/tech-stack-01";

export default function Page() {
  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <HolopinSection />
      <HeroSection />
      <AboutSection />
      <ExperienceSection limit={3} />
      <EducationSection />
      <SkillsSection />
      <TechStack01 />
      <ProjectsSection limit={4} />
      <ContributionsSection />
      <BlogSection />
      <SocialSection />
      <ContactSection />
    </main>
  );
}