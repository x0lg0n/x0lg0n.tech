import Link from "next/link";
import { ViewTransition } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const cardVariants = cva(
  "group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card/70 shadow-sm backdrop-blur-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary hover:shadow-md",
  {
    variants: {
      variant: {
        default: "",
        featured: "md:flex-row",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BlogPostCardProps extends VariantProps<typeof cardVariants> {
  tag: string;
  date: string;
  title: string;
  description: string;
  href: string;
  imageUrl?: string;
  titleTransitionId?: string;
  className?: string;
}

export function BlogPostCard({
  variant,
  tag,
  date,
  title,
  description,
  href,
  imageUrl,
  titleTransitionId,
  className,
}: BlogPostCardProps) {
  const words = title.split(" ");

  const titleText = titleTransitionId ? (
    words.map((word, i) => (
      <ViewTransition
        key={`${titleTransitionId}-${i}`}
        name={`post-${titleTransitionId}-w-${i}`}
      >
        <span className="whitespace-pre-wrap">
          {word}
          {i < words.length - 1 ? " " : ""}
        </span>
      </ViewTransition>
    ))
  ) : (
    title
  );

  return (
    <div className={cn(cardVariants({ variant, className }))}>
      <Link
        href={href}
        className="absolute inset-0 z-10"
        aria-label={`Read more about ${title}`}
      />
      <div className="relative z-0 flex h-full w-full flex-col md:flex-row">
        { imageUrl && (
          <div className="relative w-full overflow-hidden md:w-1/2 lg:w-3/5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt=""
              className="h-full w-full object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col justify-between p-6 md:p-8">
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-4 text-xs font-semibold uppercase text-muted-foreground">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                {tag}
              </span>
              <span>{date}</span>
            </div>

            <h3 className="mb-3 font-heading text-xl font-bold leading-tight text-foreground lg:text-2xl">
              <span className="bg-linear-to-r from-primary to-primary bg-no-repeat [background-position:left_bottom] [background-size:0%_2px] transition-[background-size] duration-500 group-hover:[background-size:100%_2px]">
                {titleText}
              </span>
            </h3>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
