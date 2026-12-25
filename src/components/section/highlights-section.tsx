import { BlurFade } from "@/components/magicui/blur-fade";
import { HIGHLIGHTS, type Highlight } from "@/data/highlights";

const BLUR_FADE_DELAY = 0.04;

/** Splits `**bold**` runs out of a highlight string. */
function renderText(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function Bullet({ item }: { item: Highlight }) {
  const marker = (
    <span
      aria-hidden
      className="mt-[7px] size-1.5 shrink-0 rounded-full bg-foreground"
    />
  );

  if (item.href) {
    return (
      <li className="flex items-start gap-3">
        {marker}
        <a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group text-sm leading-relaxed text-muted-foreground underline decoration-dotted decoration-muted-foreground/50 underline-offset-4 transition-colors hover:text-link hover:decoration-link"
        >
          {renderText(item.text)}
          <span
            aria-hidden
            className="ml-0.5 inline-block text-xs opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
          >
            ↗
          </span>
        </a>
      </li>
    );
  }

  return (
    <li className="flex items-start gap-3">
      {marker}
      <span className="text-sm leading-relaxed text-muted-foreground">
        {renderText(item.text)}
      </span>
    </li>
  );
}

export default function HighlightsSection() {
  return (
    <section id="highlights" aria-label="Highlights">
      <BlurFade delay={BLUR_FADE_DELAY * 3}>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
          {HIGHLIGHTS.map((item) => (
            <Bullet key={item.text} item={item} />
          ))}
        </ul>
      </BlurFade>
    </section>
  );
}
