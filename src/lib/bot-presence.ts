import {
  createClient,
  type RealtimeChannel,
  type SupabaseClient,
} from "@supabase/supabase-js";

import type { BotSight, ServerPresence } from "@/lib/presence";

/**
 * Server-side crawler tracking for the live facepile.
 *
 * Bots don't execute JavaScript, so they can't join Realtime presence
 * themselves. Instead src/proxy.ts calls reportBot() on every page
 * request whose user agent looks like a crawler; this module keeps ONE
 * long-lived Realtime connection per server process and publishes the
 * active sightings as a single presence payload. Browser tabs merge
 * that payload with their own presence state, so humans and bots share
 * one facepile.
 *
 * Two Supabase realities shape this module:
 *  - Presence updates are rate-limited per client ("Client presence
 *    rate limit exceeded" closes the channel), so tracks are debounced
 *    to at most one per TRACK_MIN_INTERVAL_MS and skipped entirely
 *    when the payload hasn't changed.
 *  - A rate-limited channel stays dead until it is re-created, so the
 *    subscribe callback and failed tracks both drop the channel and
 *    the next sighting rebuilds it.
 *
 * Privacy: only the bot's display name, favicon domain, page path and
 * coarse country ever leave the server. No IPs, no cookies, and the
 * sightings expire after BOT_TTL_MS of silence. If the Supabase env
 * vars are missing or the socket fails, nothing is published — the
 * facepile simply shows humans (or nothing at all).
 */

const CHANNEL = "site-visitors";
/** A sighting goes stale (and its face disappears) after this long. */
const BOT_TTL_MS = 120_000;
/** How often stale sightings are pruned while any bot is active. */
const PRUNE_MS = 30_000;
/** Minimum gap between presence tracks — bursts of crawler requests
 *  (a bot fetching ten pages in a second) coalesce into one update. */
const TRACK_MIN_INTERVAL_MS = 2_000;
/** Re-announce an unchanged payload at least this often so a silently
 *  rejoined socket restores its presence. */
const REASSERT_MS = 60_000;
/** Never let subscribe/track hang a proxy invocation longer than this. */
const IO_TIMEOUT_MS = 5_000;

interface BotProfile {
  /** Matched against the raw user agent (case-insensitive). */
  re: RegExp;
  /** Display name in the facepile, e.g. "ChatGPT". */
  name: string;
  /** Favicon domain, or null for a monogram avatar. */
  domain: string | null;
}

/**
 * Known crawlers, most specific first. The name doubles as the
 * presence key, so repeat visits from the same bot refresh one face
 * instead of stacking duplicates.
 */
const PROFILES: BotProfile[] = [
  { re: /googlebot|google-extended|storebot-google|google-inspectiontool/i, name: "Google", domain: "google.com" },
  { re: /gptbot|chatgpt-user|oai-searchbot/i, name: "ChatGPT", domain: "openai.com" },
  { re: /claudebot|claude-web|claude-searchbot|anthropic-ai/i, name: "Claude", domain: "anthropic.com" },
  { re: /perplexitybot/i, name: "Perplexity", domain: "perplexity.ai" },
  { re: /bingbot|bingpreview/i, name: "Bing", domain: "bing.com" },
  { re: /baiduspider/i, name: "Baidu", domain: "baidu.com" },
  { re: /duckduckbot/i, name: "DuckDuckGo", domain: "duckduckgo.com" },
  { re: /yandex(bot|images)/i, name: "Yandex", domain: "yandex.ru" },
  { re: /facebookexternalhit|facebot|facebookbot/i, name: "Facebook", domain: "facebook.com" },
  { re: /whatsapp/i, name: "WhatsApp", domain: "whatsapp.com" },
  { re: /twitterbot/i, name: "X", domain: "x.com" },
  { re: /linkedinbot/i, name: "LinkedIn", domain: "linkedin.com" },
  { re: /slackbot/i, name: "Slack", domain: "slack.com" },
  { re: /discordbot/i, name: "Discord", domain: "discord.com" },
  { re: /telegrambot/i, name: "Telegram", domain: "telegram.org" },
  { re: /applebot/i, name: "Apple", domain: "apple.com" },
  { re: /amazonbot/i, name: "Amazon", domain: "amazon.com" },
  { re: /bytespider/i, name: "ByteDance", domain: "bytedance.com" },
  { re: /semrushbot/i, name: "Semrush", domain: "semrush.com" },
  { re: /ahrefsbot/i, name: "Ahrefs", domain: "ahrefs.com" },
  { re: /mj12bot/i, name: "Majestic", domain: "majestic.com" },
  { re: /petalbot/i, name: "Petal Search", domain: "huawei.com" },
  { re: /dotbot/i, name: "DotBot", domain: "moz.com" },
  { re: /sogou\s*web\s*spider/i, name: "Sogou", domain: "sogou.com" },
  { re: /exabot/i, name: "Exabot", domain: "exabot.com" },
  { re: /ia_archiver/i, name: "Wayback Machine", domain: "archive.org" },
  { re: /uptimerobot/i, name: "UptimeRobot", domain: "uptimerobot.com" },
  { re: /chrome-lighthouse/i, name: "Lighthouse", domain: null },
];

/**
 * Generic crawler sniffing for anything not in PROFILES. The negative
 * lookbehind stops "CUBOT" Android phones from being mistaken for
 * bots; "bot/" catches versioned UAs like "SomeBot/1.0".
 */
const GENERIC_RE =
  /(?<!cu)\bbot\b|bot\/|bot-|crawler|spider|scraper|slurp|headless|lighthouse|prerender|feedfetcher|facebookexternalhit|preview|python-|curl\/|wget|httpie|node-fetch|go-http-client|okhttp|axios|libwww|scrapy|robot|monitor/i;

/** Best-effort display name for an unrecognized crawler. */
function genericName(ua: string): string {
  const token = ua.match(/([\w.-]*(?:bot|crawler|spider|scraper)[\w.-]*)/i);
  if (token) {
    return token[1]
      .replace(/[._-]+/g, " ")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join(" ");
  }
  return "Crawler";
}

/** Returns the crawler profile for a user agent, or null for humans. */
export function detectBot(ua: string): { name: string; domain: string | null } | null {
  const profile = PROFILES.find((p) => p.re.test(ua));
  if (profile) return { name: profile.name, domain: profile.domain };
  if (GENERIC_RE.test(ua)) return { name: genericName(ua), domain: null };
  return null;
}

interface BotHub {
  client: SupabaseClient;
  /** Current presence channel; null when not subscribed (recreated on
   *  the next sighting after any failure). */
  channel: RealtimeChannel | null;
  /** Active sightings, keyed by bot name. */
  bots: Map<string, BotSight>;
  /** Serializes subscribe/track so concurrent requests can't race. */
  queue: Promise<void>;
  /** Prune timer, only running while bots are active. */
  timer: ReturnType<typeof setInterval> | null;
  /** Debounced publish, shared by a burst of reports. */
  publishWait: Promise<void> | null;
  publishTimer: ReturnType<typeof setTimeout> | null;
  /** Unique presence key so several server instances coexist. */
  key: string;
  /** Epoch ms of the last track attempt (throttle + re-assert). */
  lastTrackAt: number;
  /** Fingerprint of the last published sighting map. */
  lastFingerprint: string;
}

const HUB_KEY = "__x0lg0n_facepile_bot_hub__";
type GlobalWithHub = typeof globalThis & { [HUB_KEY]?: BotHub | null };

/**
 * Singleton hub on globalThis (survives dev HMR re-evaluations), or
 * null when the Supabase env vars are absent — the same gate the
 * browser side uses, so server and client degrade together.
 */
function getHub(): BotHub | null {
  const g = globalThis as GlobalWithHub;
  if (g[HUB_KEY] !== undefined) return g[HUB_KEY];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let hub: BotHub | null = null;
  if (url && key) {
    hub = {
      client: createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
      channel: null,
      bots: new Map(),
      queue: Promise.resolve(),
      timer: null,
      publishWait: null,
      publishTimer: null,
      key: `server:${crypto.randomUUID()}`,
      lastTrackAt: 0,
      lastFingerprint: "",
    };
  }
  g[HUB_KEY] = hub;
  return hub;
}

/** Queue a sync behind any in-flight one. */
function enqueueSync(hub: BotHub, force = false): Promise<void> {
  hub.queue = hub.queue.then(() => sync(hub, force)).catch(() => {});
  return hub.queue;
}

function startTimer(hub: BotHub): void {
  if (hub.timer) return;
  hub.timer = setInterval(() => {
    void enqueueSync(hub);
  }, PRUNE_MS);
  // Don't keep a bare Node process alive just for pruning.
  hub.timer.unref?.();
}

function stopTimer(hub: BotHub): void {
  if (!hub.timer) return;
  clearInterval(hub.timer);
  hub.timer = null;
}

/** Resolves with null instead of rejecting after `ms`. */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

/** Drop a channel that failed so the next sighting rebuilds it. */
async function resetChannel(hub: BotHub, channel: RealtimeChannel): Promise<void> {
  if (hub.channel !== channel) return;
  hub.channel = null;
  await withTimeout(hub.client.removeChannel(channel), IO_TIMEOUT_MS).catch(
    () => null,
  );
}

/**
 * Debounced publish: a burst of crawler requests (each one a report)
 * coalesces into a single track, keeping us under Supabase's presence
 * rate limit. Returns a promise that settles after the coalesced
 * sync, so event.waitUntil() covers the actual publish.
 */
function schedulePublish(hub: BotHub): Promise<void> {
  if (!hub.publishWait) {
    const wait = Math.max(
      0,
      TRACK_MIN_INTERVAL_MS - (Date.now() - hub.lastTrackAt),
    );
    hub.publishWait = new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        hub.publishTimer = null;
        hub.publishWait = null;
        enqueueSync(hub).then(resolve);
      }, wait);
      timer.unref?.();
      hub.publishTimer = timer;
    });
  }
  return hub.publishWait;
}

/**
 * Prune, connect if needed, and publish the current sighting map.
 * Skips the track when nothing changed (within REASSERT_MS), so an
 * idle-but-connected hub costs zero presence messages.
 */
async function sync(hub: BotHub, force = false): Promise<void> {
  const now = Date.now();
  for (const [key, sight] of hub.bots) {
    if (now - sight.activeAt > BOT_TTL_MS) hub.bots.delete(key);
  }

  // Nothing active: drop the socket entirely so idle servers hold no
  // connections (and the facepile shows no bot faces).
  if (hub.bots.size === 0) {
    stopTimer(hub);
    hub.lastFingerprint = "";
    if (hub.channel) {
      const channel = hub.channel;
      hub.channel = null;
      await withTimeout(hub.client.removeChannel(channel), IO_TIMEOUT_MS);
    }
    return;
  }
  startTimer(hub);

  if (!hub.channel) {
    const channel = hub.client.channel(CHANNEL, {
      config: { presence: { key: hub.key } },
    });
    hub.channel = channel;
    let settled = false;
    const subscribed = await new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(false);
        }
      }, IO_TIMEOUT_MS);
      channel.subscribe((status) => {
        if (!settled) {
          if (status === "SUBSCRIBED") {
            settled = true;
            clearTimeout(timer);
            resolve(true);
          } else if (
            status === "CHANNEL_ERROR" ||
            status === "TIMED_OUT" ||
            status === "CLOSED"
          ) {
            settled = true;
            clearTimeout(timer);
            resolve(false);
          }
        } else if (status === "SUBSCRIBED") {
          // Rejoin after a transport reconnect: re-announce presence
          // (the server dropped it with the old connection).
          void enqueueSync(hub, true);
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          // Channel died after joining — e.g. "Client presence rate
          // limit exceeded" closes it for good. Drop it so the next
          // sighting re-creates and rejoins from scratch.
          void resetChannel(hub, channel);
        }
      });
    });
    if (!subscribed) {
      hub.channel = null;
      await withTimeout(hub.client.removeChannel(channel), IO_TIMEOUT_MS);
      return;
    }
  }

  const payload: ServerPresence = {
    kind: "server",
    bots: Object.fromEntries(hub.bots),
  };
  const fingerprint = JSON.stringify(payload.bots);
  const changed = fingerprint !== hub.lastFingerprint;
  const reasserting = now - hub.lastTrackAt > REASSERT_MS;
  if (!force && !changed && !reasserting) return;

  hub.lastTrackAt = now;
  try {
    const result = await withTimeout(hub.channel.track(payload), IO_TIMEOUT_MS);
    if (result !== "ok") {
      // Timeout or error: the channel is unusable — rebuild next time.
      await resetChannel(hub, hub.channel);
      return;
    }
    hub.lastFingerprint = fingerprint;
  } catch {
    // Socket went bad between subscribe and track — reset and let the
    // next sighting retry from scratch.
    await resetChannel(hub, hub.channel);
  }
}

/**
 * Record a crawler sighting and publish it to the presence channel.
 * Called from src/proxy.ts inside event.waitUntil(), so failures are
 * swallowed — a broken bot face must never affect the page response.
 */
export async function reportBot(sight: {
  ua: string;
  page: string;
  country: string | null;
}): Promise<void> {
  try {
    const profile = detectBot(sight.ua);
    if (!profile) return;
    const hub = getHub();
    if (!hub) return;

    hub.bots.set(profile.name, {
      name: profile.name,
      domain: profile.domain,
      page: sight.page,
      country: sight.country,
      activeAt: Date.now(),
    });
    await schedulePublish(hub);
  } catch {
    // Never let tracking errors escape into the proxy invocation.
  }
}
