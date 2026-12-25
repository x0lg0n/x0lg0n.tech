import { BlurFade } from "@/components/magicui/blur-fade";

const BLUR_FADE_DELAY = 0.04;

/**
 * Centered section header: hairline divider — pill label — hairline
 * divider, then a large heading with a one-line description. The
 * pattern from the Featured Projects header, shared by the Work
 * Experience and Education sections so all homepage section tops
 * read the same.
 */
export function SectionHeader({
  label,
  title,
  description,
  delay = BLUR_FADE_DELAY * 6,
}: {
  /** Small text in the centered pill, e.g. "My Projects". */
  label: string;
  /** Large heading below the divider row. */
  title: string;
  /** One-line muted description under the heading. */
  description: string;
  /** BlurFade stagger delay. */
  delay?: number;
}) {
  return (
    <BlurFade delay={delay}>
      <div className="flex flex-col gap-y-4 items-center justify-center">
        <div className="flex items-center w-full">
          <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
          <div className="border bg-primary z-10 rounded-xl px-4 py-1">
            <span className="text-background text-sm font-medium">{label}</span>
          </div>
          <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
        </div>
        <div className="flex flex-col gap-y-3 items-center justify-center">
          <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
            {title}
          </h2>
          <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
            {description}
          </p>
        </div>
      </div>
    </BlurFade>
  );
}
