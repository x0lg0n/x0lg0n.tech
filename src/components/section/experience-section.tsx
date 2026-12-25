"use client";

import { CodeXmlIcon, ShieldCheckIcon } from "lucide-react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { SectionHeader } from "@/components/ui/section-header";
import type { ExperienceItemType } from "@/components/resume/work-experience";
import { WorkExperience } from "@/components/resume/work-experience";
import { DATA } from "@/data/resume";

const BLUR_FADE_DELAY = 0.04;

const MONTHS: Record<string, string> = {
  Jan: "01",
  Feb: "02",
  Mar: "03",
  Apr: "04",
  May: "05",
  Jun: "06",
  Jul: "07",
  Aug: "08",
  Sep: "09",
  Oct: "10",
  Nov: "11",
  Dec: "12",
};

/** "Jan 2026" → "01.2026"; "Present"/null → undefined (renders as ongoing). */
function toPeriod(date?: string | null): string | undefined {
  if (!date || date === "Present") return undefined;
  const [month, year] = date.split(" ");
  return month && year && MONTHS[month] ? `${MONTHS[month]}.${year}` : date;
}

/**
 * Multi-point descriptions per company. The DATA.work paragraphs stay as
 * prose for the /work page; this section lists them as collapsible bullets.
 */
const BULLETS: Record<string, string[]> = {
  RiseIn: [
    "Built and launched full-stack products through the Stellar Journey to Mastery and Midnight programs — Orka, RemitFlow and Wrangler.",
    "Owned end-to-end product development: backend architecture, API integration, frontend implementation and deployment.",
    "Developed blockchain-integrated applications using Stellar SDK, Soroban and Midnight technologies.",
  ],
  "Independent Freelance Developer": [
    "Delivered web projects for clients — landing pages, dashboards, and full-stack applications.",
    "Focused on clean UI, performant frontend, and reliable backend implementations.",
  ],
  "Sen4a Recruiters": [
    "Designed and built scalable NestJS microservices and GraphQL APIs for a recruitment platform.",
    "Optimized complex queries and improved backend performance and reliability for production workflows.",
  ],
  Ceeras: [
    "Conducted penetration testing and security assessments against client systems.",
    "Prepared detailed vulnerability reports and helped implement remediations.",
  ],
  "Edunet Foundation": [
    "Hands-on offensive security fundamentals: reconnaissance, enumeration, and vulnerability scanning.",
    "Practiced through guided lab environments.",
  ],
  "Asterics Compute": [
    "Developed and maintained a containerized Node.js microservices architecture on AWS for a production ticketing system.",
    "Improved reliability and reduced response times through load balancing and database optimization.",
  ],
};

type WorkEntry = (typeof DATA.work)[number];

function toExperience(work: WorkEntry, index: number): ExperienceItemType {
  const isSecurity = work.title.includes("Security");

  return {
    id: work.company,
    companyName: work.company,
    companyLogo: work.logoUrl,
    companyWebsite: work.href,
    isCurrentEmployer: !work.end,
    positions: [
      {
        id: `${work.company}-position`,
        title: work.title,
        employmentPeriod: {
          start: toPeriod(work.start) ?? "",
          end: toPeriod(work.end),
        },
        description: (BULLETS[work.company] ?? [])
          .map((point) => `- ${point}`)
          .join("\n"),
        icon: isSecurity ? <ShieldCheckIcon /> : <CodeXmlIcon />,
        skills: work.badges,
        // Open the most recent role so the bullets are visible at a glance.
        isExpanded: index === 0,
      },
    ],
  };
}

export default function ExperienceSection({
  limit,
  showViewMore = true,
  showHeader = true,
}: {
  limit?: number;
  /** Hidden on the /work page, where the button would link to itself. */
  showViewMore?: boolean;
  /** Hidden on the /work page, which has its own PageHeader. */
  showHeader?: boolean;
}) {
  const entries = limit ? DATA.work.slice(0, limit) : DATA.work;
  const experiences = entries.map(toExperience);

  return (
    <section id="work">
      <div className="flex min-h-0 flex-col gap-y-6">
        {showHeader && (
          <SectionHeader
            label="My Experience"
            title="Work Experience"
            description="Roles across product, backend and security — expand any entry to see what I shipped."
            delay={BLUR_FADE_DELAY * 6}
          />
        )}
        <BlurFade delay={BLUR_FADE_DELAY * 7}>
          {/* Borderless like the old work page: entries are separated by
              hairline dividers, no outer box. */}
          <WorkExperience
            className="bg-transparent px-0 divide-y divide-border"
            experiences={experiences}
          />
        </BlurFade>
        {showViewMore && (
          <div className="flex justify-center">
            <InteractiveHoverButton href="/work">
              View More
            </InteractiveHoverButton>
          </div>
        )}
      </div>
    </section>
  );
}
