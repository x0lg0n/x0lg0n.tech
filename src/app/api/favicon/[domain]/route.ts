import { NextResponse } from "next/server";

/**
 * Favicon proxy for the facepile's bot avatars (matthewtrent.me uses
 * the same trick): crawlers get a real logo instead of a monogram.
 * The domain is allowlisted to the bots src/lib/bot-presence.ts
 * recognizes, so this can never be used to fetch arbitrary URLs.
 * Upstream is Google's favicon service; responses cache for a day.
 */

const ALLOWED = new Set([
  "google.com",
  "openai.com",
  "anthropic.com",
  "perplexity.ai",
  "bing.com",
  "baidu.com",
  "duckduckgo.com",
  "yandex.ru",
  "facebook.com",
  "whatsapp.com",
  "x.com",
  "linkedin.com",
  "slack.com",
  "discord.com",
  "telegram.org",
  "apple.com",
  "amazon.com",
  "bytedance.com",
  "semrush.com",
  "ahrefs.com",
  "majestic.com",
  "huawei.com",
  "moz.com",
  "sogou.com",
  "exabot.com",
  "archive.org",
  "uptimerobot.com",
]);

const DAY_SECONDS = 86_400;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ domain: string }> },
) {
  const { domain } = await params;
  if (!ALLOWED.has(domain)) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const upstream = await fetch(
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
      { next: { revalidate: DAY_SECONDS } },
    );
    if (!upstream.ok || !upstream.body) {
      return new NextResponse(null, { status: 502 });
    }
    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/png",
        "Cache-Control": `public, max-age=${DAY_SECONDS}, s-maxage=${DAY_SECONDS}, stale-while-revalidate=43200`,
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
