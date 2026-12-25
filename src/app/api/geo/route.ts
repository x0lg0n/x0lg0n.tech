import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Visitor geography for the live facepile tooltip ("from Singapore").
 * Vercel injects these headers at the edge; elsewhere (local dev) they
 * are absent and the facepile simply omits the location.
 */
interface GeoResponse {
  country: string | null;
  city: string | null;
}

export async function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country");
  const rawCity = request.headers.get("x-vercel-ip-city");
  const city = rawCity ? decodeURIComponent(rawCity) : null;

  const body: GeoResponse = { country, city };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store" },
  });
}
