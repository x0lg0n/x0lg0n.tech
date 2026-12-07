"use client";

import { addCollection, Icon } from "@iconify/react";

import { BlurFade } from "@/components/magicui/blur-fade";
import { LogosSwap } from "@/components/logos-swap";
import { DATA } from "@/data/resume";
import skillIcons from "@/data/skill-icons.json";

const BLUR_FADE_DELAY = 0.04;

// Bundled subset of Iconify's devicon set (colored, square) so icons render
// with no runtime fetch. Regenerate with:
// curl "https://api.iconify.design/devicon.json?icons=<comma-names>" > src/data/skill-icons.json
addCollection(skillIcons);

/** Iconify icon name per skill, keyed by DATA.skills name. */
const SKILL_ICONS: Record<string, string> = {
  React: "devicon:react",
  "Next.js": "devicon:nextjs",
  TypeScript: "devicon:typescript",
  "Node.js": "devicon:nodejs",
  Python: "devicon:python",
  Go: "devicon:go",
  Postgres: "devicon:postgresql",
  Docker: "devicon:docker",
  Kubernetes: "devicon:kubernetes",
  Java: "devicon:java",
  "Tailwind CSS": "devicon:tailwindcss",
  Prisma: "devicon:prisma",
  Git: "devicon:git",
};

const skills = DATA.skills.flatMap((skill) => {
  const icon = SKILL_ICONS[skill.name];
  return icon ? [{ name: skill.name, icon }] : [];
});

export default function SkillsSection() {
  return (
    <section id="skills">
      <div className="flex min-h-0 flex-col gap-y-4">
        <BlurFade delay={BLUR_FADE_DELAY * 10}>
          <h2 className="font-heading text-xl font-bold">Skills</h2>
        </BlurFade>
        <BlurFade delay={BLUR_FADE_DELAY * 11}>
          <div className="relative overflow-hidden rounded-xl border border-border">
            <div className="border-b border-border px-4 py-3 text-center text-sm font-medium text-muted-foreground">
              Languages, frameworks &amp; tools I build with
            </div>

            <div className="relative">
              {/* Hairline separators mirror the swap grid: 2×2 → 1×4. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 md:grid-cols-4 md:grid-rows-1"
              >
                <div className="border-r border-b border-border md:border-b-0" />
                <div className="border-b border-border md:border-r md:border-b-0" />
                <div className="border-r border-border" />
              </div>

              {/* The swap only holds four skills in the DOM; list them all. */}
              <ul className="sr-only">
                {skills.map((skill) => (
                  <li key={skill.name}>{skill.name}</li>
                ))}
              </ul>

              <LogosSwap className="gap-y-6 py-4 [--column-count:2] md:[--column-count:4]">
                {skills.map((skill) => (
                  <span
                    key={skill.name}
                    className="flex items-center justify-center gap-2.5 px-2"
                  >
                    <Icon
                      icon={skill.icon}
                      aria-hidden
                      className="size-8 shrink-0"
                    />
                    <span className="text-sm font-medium text-foreground">
                      {skill.name}
                    </span>
                  </span>
                ))}
              </LogosSwap>
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
