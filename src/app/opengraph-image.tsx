import { DATA } from "@/data/resume";
import { OgCard, OG_SIZE } from "@/lib/og";
import { ImageResponse } from "next/og";

export const alt = `${DATA.name} — Backend Engineer`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <OgCard title={DATA.name} kicker="Portfolio" meta={DATA.description} />,
    { ...size }
  );
}
