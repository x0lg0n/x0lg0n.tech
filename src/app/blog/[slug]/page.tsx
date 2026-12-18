import { BlurFade } from "@/components/magicui/blur-fade";
import MarkdownContent from "@/components/blog/markdown-content";
import { PageHeader } from "@/components/blog/page-header";
import { PostNav } from "@/components/blog/post-nav";
import { Tag } from "@/components/ui/tag";
import { posts, readingTime } from "@/data/posts";
import { DATA } from "@/data/resume";
import { getPostNav } from "@/lib/post-nav";
import { Tags } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import rehypeRaw from "rehype-raw";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    return {};
  }

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: {
      canonical: `${DATA.url}/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url: `${DATA.url}/blog/${post.slug}`,
      siteName: DATA.name,
      publishedTime: post.publishedAt,
      authors: [DATA.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.summary,
      datePublished: post.publishedAt,
      dateModified: post.publishedAt,
      inLanguage: "en",
      author: {
        "@type": "Person",
        name: DATA.name,
        url: DATA.url,
      },
      publisher: {
        "@type": "Person",
        name: DATA.name,
        url: DATA.url,
        image: {
          "@type": "ImageObject",
          url: `${DATA.url}${DATA.avatarUrl}`,
        },
      },
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${DATA.url}/blog/${post.slug}`,
      },
      ...(post.image ? { image: `${DATA.url}${post.image}` } : {}),
      keywords: post.tags.join(", "),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: DATA.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: `${DATA.url}/blog`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: `${DATA.url}/blog/${post.slug}`,
        },
      ],
    },
  ];

  const { newer, older } = await getPostNav(slug);

  return (
    <article className="flex flex-col gap-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHeader
        crumbs={[{ label: "blog", href: "/blog" }, { label: post.title }]}
        title={post.title}
        titleViewTransitionId={post.slug}
      />
      {post.image && (
        <BlurFade delay={0.06}>
          <div className="overflow-hidden rounded-xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image}
              alt={post.title}
              className="w-full object-cover"
            />
          </div>
        </BlurFade>
      )}
      <BlurFade delay={0.04}>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <time className="text-xs text-muted-foreground">
              {post.publishedAt}
            </time>
            {post.author && (
              <span className="text-xs text-muted-foreground">
                by <span className="text-link">{post.author}</span>
              </span>
            )}
            <span className="text-xs text-muted-foreground/70">
              · {readingTime(post.content)}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70 border border-border rounded px-1.5 py-0.5">
              blog
            </span>
          </div>
          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <Tags
                className="size-3.5 text-muted-foreground shrink-0"
                aria-hidden
              />
              {post.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          )}
        </div>
      </BlurFade>
      <BlurFade delay={0.08}>
        <div className="prose max-w-full dark:prose-invert leading-relaxed">
          <MarkdownContent content={post.content} rehypePlugins={[rehypeRaw]} />
        </div>
      </BlurFade>
      <BlurFade delay={0.1}>
        <PostNav newer={newer} older={older} />
      </BlurFade>
    </article>
  );
}