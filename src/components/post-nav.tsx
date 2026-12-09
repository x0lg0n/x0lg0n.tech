import type { PostNavItem } from "@/lib/post-nav";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

/**
 * Shared prev/next footer for both /blog/[slug] and /blog/external/[slug]
 * so local and syndicated posts navigate identically.
 */
export function PostNav({
  newer,
  older,
}: {
  newer: PostNavItem | null;
  older: PostNavItem | null;
}) {
  return (
    <nav
      aria-label="Post navigation"
      className="flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-start sm:justify-between"
    >
      {older ? (
        <Link
          href={older.href}
          className="group flex max-w-sm flex-col gap-1"
          rel="prev"
        >
          <span className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            <ArrowLeft
              className="size-3.5 transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            />
            Previous post
          </span>
          <span className="text-sm font-medium text-foreground transition-colors group-hover:text-link">
            {older.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden />
      )}
      {newer ? (
        <Link
          href={newer.href}
          className="group flex max-w-sm flex-col gap-1 sm:items-end sm:text-right"
          rel="next"
        >
          <span className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Next post
            <ArrowRight
              className="size-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
          <span className="text-sm font-medium text-foreground transition-colors group-hover:text-link">
            {newer.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden />
      )}
    </nav>
  );
}
