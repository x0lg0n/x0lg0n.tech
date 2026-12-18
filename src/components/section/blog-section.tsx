import { BlurFade } from "@/components/magicui/blur-fade";
import { BlogPostCard } from "@/components/blog/blog-post-card";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { posts } from "@/data/posts";
import { getExternalPosts } from "@/lib/feeds";

const BLUR_FADE_DELAY = 0.04;

const MAX_POSTS = 5;

interface PostItem {
  title: string;
  slug: string;
  publishedAt: string;
  summary: string;
  tags: string[];
  href: string;
  platform?: string;
  image?: string;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function tagOf(post: PostItem): string {
  return post.tags[0] ?? post.platform ?? "Blog";
}

export default async function BlogSection() {
  const externalPosts = await getExternalPosts();

  const items: PostItem[] = [
    ...posts.map((post) => ({
      title: post.title,
      slug: post.slug,
      publishedAt: post.publishedAt,
      summary: post.summary,
      tags: post.tags,
      href: `/blog/${post.slug}`,
      image: post.image,
    })),
    ...externalPosts.map((post) => ({
      title: post.title,
      slug: post.slug,
      publishedAt: post.publishedAt,
      summary: post.summary,
      tags: post.tags,
      href: `/blog/external/${post.slug}`,
      platform: post.platform,
      image: post.image,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, MAX_POSTS);

  const [featured, ...rest] = items;

  return (
    <section id="blog">
      <div className="flex min-h-0 flex-col gap-y-6">
        <BlurFade delay={BLUR_FADE_DELAY * 18}>
          <div className="flex flex-col gap-y-4 items-center justify-center">
            <div className="flex items-center w-full">
              <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
              <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                <span className="text-background text-sm font-medium">
                  Blog
                </span>
              </div>
              <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
            </div>
            <div className="flex flex-col gap-y-3 items-center justify-center">
              <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
                Latest Writing
              </h2>
              <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
                Tutorials, deep dives, and lessons learned — published here and
                across the web.
              </p>
            </div>
          </div>
        </BlurFade>

        <div className="flex flex-col gap-6 md:gap-8">
          {featured && (
            <BlurFade delay={BLUR_FADE_DELAY * 19}>
              <BlogPostCard
                variant="featured"
                tag={tagOf(featured)}
                date={`ON ${formatDate(featured.publishedAt)}`}
                title={featured.title}
                description={featured.summary}
                href={featured.href}
                imageUrl={featured.image}
                titleTransitionId={featured.slug}
              />
            </BlurFade>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {rest.map((post, index) => (
              <BlurFade
                key={post.href}
                delay={BLUR_FADE_DELAY * 19 + (index + 1) * 0.05}
                className="h-full"
              >
                <BlogPostCard
                  className="h-full"
                  tag={tagOf(post)}
                  date={`ON ${formatDate(post.publishedAt)}`}
                  title={post.title}
                  description={post.summary}
                  href={post.href}
                  titleTransitionId={post.slug}
                />
              </BlurFade>
            ))}
          </div>
        </div>

        <BlurFade delay={BLUR_FADE_DELAY * 20}>
          <div className="flex justify-center">
            <InteractiveHoverButton href="/blog">
              View More
            </InteractiveHoverButton>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
