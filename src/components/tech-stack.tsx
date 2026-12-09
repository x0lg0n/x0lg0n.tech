import { cn } from "@/lib/utils";

/**
 * Hairline column separators drawn behind each group's items. The tracks
 * mirror the list's own grid (2 / sm:3 / md:4 columns), so lines always land
 * exactly between columns — even where a group's last row is incomplete.
 */
function GridLines() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
    >
      <div className="border-r border-border" />
      <div className="border-r border-border max-sm:border-r-0" />
      <div className="max-sm:hidden border-border md:border-r" />
      <div className="max-md:hidden" />
    </div>
  );
}

export function TechStack({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tech-stack"
      className={cn(
        "overflow-hidden rounded-xl border border-border",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function TechStackGroup({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tech-stack-group"
      className={cn("border-b border-border last:border-b-0", className)}
      {...props}
    />
  );
}

export function TechStackLabel({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="tech-stack-label"
      className={cn(
        "flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-medium text-foreground",
        className
      )}
      {...props}
    />
  );
}

export function TechStackIndex({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="tech-stack-index"
      className={cn(
        "font-mono text-xs text-muted-foreground/80 select-none",
        className
      )}
      aria-hidden
      {...props}
    />
  );
}

export function TechStackList({
  className,
  children,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <div className="relative">
      <GridLines />
      <ul
        data-slot="tech-stack-list"
        className={cn("grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4", className)}
        {...props}
      >
        {children}
      </ul>
    </div>
  );
}

export function TechStackItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="tech-stack-item"
      className={cn("min-w-0 border-b border-border", className)}
      {...props}
    />
  );
}

export function TechStackBadge({
  className,
  href,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { href?: string }) {
  const base =
    "group flex h-full items-center gap-2.5 px-4 py-3 text-sm text-muted-foreground transition-colors " +
    "[&_svg]:size-5 [&_svg]:shrink-0";

  // Concepts (System Design, REST APIs, …) have no official site to link to.
  if (!href) {
    return (
      <div data-slot="tech-stack-badge" className={cn(base, className)} {...props}>
        {children}
      </div>
    );
  }

  return (
    <a
      data-slot="tech-stack-badge"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        base,
        "hover:bg-accent/50 hover:text-link dark:hover:bg-accent/20",
        className
      )}
      {...props}
    >
      {children}
    </a>
  );
}
