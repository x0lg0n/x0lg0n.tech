"use client";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { BlurFade } from "@/components/magicui/blur-fade";
import { ProjectCard } from "@/components/projects/project-card";
import { SectionHeader } from "@/components/ui/section-header";
import { projects, type Project } from "@/data/projects";
import { useProjectLikes } from "@/hooks/use-project-likes";
import { useMemo } from "react";

const BLUR_FADE_DELAY = 0.04;

export default function ProjectsSection({ limit }: { limit?: number }) {
  const { likeCount } = useProjectLikes();

  const visibleProjects = useMemo((): Project[] => {
    const active = projects.filter((p) => p.active);
    if (!limit) return active;
    const pinned = active
      .filter((p) => typeof p.featuredOrder === "number")
      .sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0));
    if (pinned.length >= limit) return pinned.slice(0, limit);
    return [...active]
      .sort((a, b) => {
        const scoreA = likeCount(a.slug, a.stars ?? 0);
        const scoreB = likeCount(b.slug, b.stars ?? 0);
        if (scoreB !== scoreA) return scoreB - scoreA;
        return b.date.localeCompare(a.date);
      })
      .slice(0, limit);
  }, [limit, likeCount]);

  return (
    <section id="projects">
      <div className="flex min-h-0 flex-col gap-y-8">
        <SectionHeader
          label="My Projects"
          title="Featured Projects"
          description="A curated selection in priority order — tap the heart on any project to show some love, they're ranked by likes below."
          delay={BLUR_FADE_DELAY * 14}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-[800px] mx-auto auto-rows-fr">
          {visibleProjects.map((project, id) => (
            <BlurFade
              key={`${project.slug}-${id}`}
              delay={BLUR_FADE_DELAY * 12 + id * 0.05}
              className="h-full">
              <ProjectCard
                slug={project.slug}
                key={`${project.title}-card-${id}`}
                title={project.title}
                description={project.description}
                dates={project.dates}
                stars={project.stars}
                tags={project.technologies}
                image={project.image}
                video={project.video}
                links={project.links.map((link) => ({
                  ...link,
                  icon: <link.icon className="size-3" />,
                }))}
              />
            </BlurFade>
          ))}
        </div>
        <BlurFade delay={BLUR_FADE_DELAY * 16}>
          <div className="flex justify-center">
            <InteractiveHoverButton href="/projects">
              View More
            </InteractiveHoverButton>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
