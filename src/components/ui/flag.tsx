import { cn } from "@/lib/utils";

/**
 * Tiny inline SVG country flags for chips like "school 🇮🇳".
 *
 * Emoji flags are rendered as bare letter pairs on Windows (no flag
 * font in Segoe UI Emoji), so the few flags this site needs are drawn
 * as SVG instead — identical everywhere, zero network requests.
 * Unknown codes render nothing; add a country here when an entry
 * needs it.
 */
const FLAGS: Record<string, React.ReactNode> = {
  IN: (
    <>
      <rect width="9" height="6" fill="#ffffff" />
      <rect width="9" height="2" fill="#ff9933" />
      <rect y="4" width="9" height="2" fill="#138808" />
      <circle
        cx="4.5"
        cy="3"
        r="0.85"
        fill="none"
        stroke="#000080"
        strokeWidth="0.12"
      />
      {[0, 45, 90, 135].map((angle) => (
        <line
          key={angle}
          x1="3.65"
          y1="3"
          x2="5.35"
          y2="3"
          stroke="#000080"
          strokeWidth="0.06"
          transform={`rotate(${angle} 4.5 3)`}
        />
      ))}
      <circle cx="4.5" cy="3" r="0.14" fill="#000080" />
    </>
  ),
};

export function Flag({
  code,
  className,
}: {
  /** ISO 3166-1 alpha-2 code, e.g. "IN". */
  code: string;
  className?: string;
}) {
  const art = FLAGS[code.toUpperCase()];
  if (!art) return null;
  return (
    <svg
      viewBox="0 0 9 6"
      aria-hidden
      focusable="false"
      className={cn("h-3 w-[18px] shrink-0 rounded-[2px] ring-1 ring-border/60", className)}
    >
      {art}
    </svg>
  );
}
