import { getProject } from "@/data/projects";
import { DATA } from "@/data/resume";
import { OgCard, OG_SIZE } from "@/lib/og";
import { ImageResponse } from "next/og";

export const alt = "Project";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  const summary = project?.description.split(". ")[0];

  return new ImageResponse(
    <OgCard
      title={project?.title ?? DATA.name}
      kicker="Project"
      meta={
        summary
          ? `${summary}${project?.description.includes(". ") ? "." : ""}`
          : DATA.description
      }
    />,
    { ...size }
  );
}
