import { posts } from "@/data/posts";
import { getExternalPosts } from "@/lib/feeds";

export interface PostNavItem {
  slug: string;
  title: string;
  publishedAt: string;
  href: string;
}

/**
 * All posts — local + syndicated (dev.to etc.) — sorted newest first.
 * This is the same reading order the blog index uses, so prev/next on any
 * post page matches the list a visitor just clicked through. A dead feed
 * degrades to local-only rather than breaking the page.
 */
export async function getReadingOrder(): Promise<PostNavItem[]> {
  const externalPosts = await getExternalPosts().catch(() => []);

  return [
    ...posts.map((p) => ({
      slug: p.slug,
      title: p.title,
      publishedAt: p.publishedAt,
      href: `/blog/${p.slug}`,
    })),
    ...externalPosts.map((p) => ({
      slug: p.slug,
      title: p.title,
      publishedAt: p.publishedAt,
      href: `/blog/external/${p.slug}`,
    })),
  ].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

/** Resolves prev/next neighbours for a local OR external post slug. */
export async function getPostNav(slug: string): Promise<{
  newer: PostNavItem | null;
  older: PostNavItem | null;
}> {
  const readingOrder = await getReadingOrder();
  const position = readingOrder.findIndex((p) => p.slug === slug);

  return {
    newer: position > 0 ? readingOrder[position - 1] : null,
    older:
      position >= 0 && position < readingOrder.length - 1
        ? readingOrder[position + 1]
        : null,
  };
}
