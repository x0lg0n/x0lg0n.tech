import type { Metadata } from "next";

import { PageHeader } from "@/components/blog/page-header";
import { ProjectCard } from "@/components/projects/project-card";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Case studies by Siddhartha Kunwar — Stellar apps, payment rails, developer tools, and AI experiments, from architecture through production.",
  alternates: {
    canonical: "/projects",
  },
};

export default function ProjectsPage() {
  const activeProjects = projects.filter((p) => p.active);

  return (
    <main className="min-h-dvh flex flex-col gap-14 relative">
      <PageHeader
        path={["projects"]}
        title="Projects"
        count={activeProjects.length}
        description="A collection of things I've built and shipped."
      />

      {activeProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {activeProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              slug={project.slug}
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
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">
          No projects published yet.
        </p>
      )}
    </main>
  );
}