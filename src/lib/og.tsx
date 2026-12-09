import type { ReactElement } from "react";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Palette mirrors the site's dark theme: near-black, zinc text, green accent. */
const BG = "#0a0a0b";
const FG = "#fafafa";
const MUTED = "#a1a1aa";
const ACCENT = "#4ade80";
const BORDER = "#27272a";

/**
 * Shared Open Graph card for next/og. Satori renders flexbox only — every
 * child needs explicit styles, and long titles shrink via the length check.
 */
export function OgCard({
  title,
  kicker,
  meta,
}: {
  title: string;
  kicker?: string;
  meta?: string;
}): ReactElement {
  const titleSize = title.length > 46 ? 52 : title.length > 28 ? 60 : 72;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: BG,
        color: FG,
        padding: "72px",
        border: `2px solid ${BORDER}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: 9999,
              backgroundColor: ACCENT,
            }}
          />
          <span style={{ fontSize: 28, color: MUTED, letterSpacing: 3 }}>
            x0lg0n.tech
          </span>
        </div>
        {kicker ? (
          <span
            style={{
              fontSize: 24,
              color: ACCENT,
              border: `1px solid ${BORDER}`,
              borderRadius: 9999,
              padding: "10px 28px",
              textTransform: "uppercase",
              letterSpacing: 3,
            }}
          >
            {kicker}
          </span>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 24,
          maxWidth: 1050,
        }}
      >
        <h1
          style={{
            fontSize: titleSize,
            fontWeight: 700,
            lineHeight: 1.12,
            margin: 0,
          }}
        >
          {title}
        </h1>
        {meta ? (
          <span style={{ fontSize: 30, color: MUTED, lineHeight: 1.4 }}>
            {meta}
          </span>
        ) : null}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ fontSize: 32, fontWeight: 600 }}>
          Siddhartha Kunwar
        </span>
        <span style={{ fontSize: 32, color: BORDER }}>—</span>
        <span style={{ fontSize: 32, color: ACCENT }}>Backend Engineer</span>
      </div>
    </div>
  );
}
