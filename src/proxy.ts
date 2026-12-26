import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import { detectBot, reportBot } from "@/lib/bot-presence";

/**
 * Detects crawler user agents on page requests and publishes them to
 * the live facepile's presence channel (see src/lib/bot-presence.ts).
 * Humans pass straight through — this is a UA sniff, nothing else.
 * All tracking runs in event.waitUntil() so the response is never
 * delayed, and any failure degrades to "no bot faces".
 */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const ua = request.headers.get("user-agent");
  if (ua && detectBot(ua)) {
    event.waitUntil(
      reportBot({
        ua,
        page: request.nextUrl.pathname,
        country: request.headers.get("x-vercel-ip-country"),
      }),
    );
  }
  return NextResponse.next();
}

export const config = {
  // Page routes only: skip API routes, build assets, and anything
  // with a file extension (favicons, images, sitemap.xml, …).
  matcher: ["/((?!api|_next/static|_next/image|_next/data|.*\\..*).*)"],
};
