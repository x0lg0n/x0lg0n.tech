import { posts } from "@/data/posts";
import { DATA } from "@/data/resume";
import { OgCard, OG_SIZE } from "@/lib/og";
import { ImageResponse } from "next/og";

export const alt = "Blog post";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  return new ImageResponse(
    <OgCard
      title={post?.title ?? DATA.name}
      kicker={post?.tags[0] ?? "Blog"}
      meta={
        post
          ? `By ${DATA.name} · ${post.publishedAt}`
          : DATA.description
      }
    />,
    { ...size }
  );
}
