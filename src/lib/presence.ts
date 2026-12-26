import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Live-visitor presence (the facepile in the top-right corner).
 *
 * Uses Supabase Realtime Presence: every open tab tracks an anonymous
 * state (device, coarse location, current page) on a public channel and
 * receives everyone else's state back. No cookies, no PII, no database
 * reads — presence lives entirely in Realtime's in-memory fan-out.
 * Crawlers can't run this client code, so src/proxy.ts detects bot user
 * agents server-side and publishes BotSight entries to the same channel
 * (see src/lib/bot-presence.ts).
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL + a key (NEXT_PUBLIC_SUPABASE_ANON_KEY
 * or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY — Supabase's dashboard now
 * labels the anon key "publishable"); without them the facepile renders
 * nothing.
 */

/** What other visitors can see about you. */
export interface VisitorState {
  /** Pathname the visitor is currently on, e.g. "/" or "/blog". */
  page: string;
  browser: string;
  os: string;
  /** ISO country code from the Vercel edge, if available. */
  country: string | null;
  city: string | null;
  /** How many times this browser has visited (localStorage counter). */
  visits: number;
  /** Origin of the first-ever referrer, kept for "via …". */
  referrer: string | null;
  /** Epoch ms of the last heartbeat. */
  activeAt: number;
}

/**
 * A crawler sighting reported server-side (proxy.ts detects bot user
 * agents and publishes them to the same presence channel). Keyed by
 * display name so repeat crawls refresh a single face.
 */
export interface BotSight {
  /** Display name, e.g. "Google" or "ChatGPT". */
  name: string;
  /** Domain used for the favicon avatar; null → monogram fallback. */
  domain: string | null;
  /** Path the crawler last fetched. */
  page: string;
  /** ISO country from the Vercel edge, if available. */
  country: string | null;
  /** Epoch ms of the last sighting. */
  activeAt: number;
}

/** Presence payload published by the server's bot-tracking connection. */
export interface ServerPresence {
  kind: "server";
  bots: Record<string, BotSight>;
}

let client: SupabaseClient | null | undefined;

/** Singleton browser client, or `null` when the env vars are absent. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Supabase's dashboard renamed the anon key "publishable key", so
  // accept either env var name — users paste whichever they copied.
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  client =
    url && key
      ? createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;
  return client;
}

const TAB_KEY = "facepile:tab-id";
const VISITS_KEY = "facepile:visits";
const REFERRER_KEY = "facepile:first-referrer";

/** Stable anonymous id for this tab (presence key). */
export function getTabId(): string {
  let id = sessionStorage.getItem(TAB_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(TAB_KEY, id);
  }
  return id;
}

/** Increments and returns the per-browser visit counter. */
export function bumpVisitCount(): number {
  const next = (Number(localStorage.getItem(VISITS_KEY)) || 0) + 1;
  localStorage.setItem(VISITS_KEY, String(next));
  return next;
}

/** Records the first external referrer once, ever (empty string for
 * direct visits, so a later link-back doesn't masquerade as "first"). */
export function getFirstReferrer(): string | null {
  const stored = localStorage.getItem(REFERRER_KEY);
  if (stored !== null) return stored || null;

  let ref = "";
  try {
    const current = document.referrer;
    if (current && new URL(current).origin !== window.location.origin) {
      ref = current;
    }
  } catch {
    ref = "";
  }
  localStorage.setItem(REFERRER_KEY, ref);
  return ref || null;
}

/** Minimal UA parsing — good enough for a tooltip, no dependency. */
export function parseUserAgent(ua: string): { browser: string; os: string } {
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "a browser";
  const os = /Windows/.test(ua)
    ? "Windows"
    : /iPhone|iPad|iPod/.test(ua)
      ? "iOS"
      : /Mac OS X/.test(ua)
        ? "macOS"
        : /Android/.test(ua)
          ? "Android"
          : /Linux/.test(ua)
            ? "Linux"
            : "an unknown OS";
  return { browser, os };
}

/** ISO country code → "Singapore"-style display name. */
export function countryName(code: string): string | null {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? null;
  } catch {
    return null;
  }
}

/** "34s ago" / "5m ago" / "2h ago" for a heartbeat timestamp. */
export function timeAgo(ts: number, now: number): string {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.round(m / 60)}h ago`;
}
