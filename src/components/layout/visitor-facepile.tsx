"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";

import { Flag } from "@/components/ui/flag";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  bumpVisitCount,
  countryName,
  getFirstReferrer,
  getSupabase,
  getTabId,
  parseUserAgent,
  timeAgo,
  type BotSight,
  type ServerPresence,
  type VisitorState,
} from "@/lib/presence";
import { cn } from "@/lib/utils";

const CHANNEL = "site-visitors";
const MAX_FACES = 4;
const HEARTBEAT_MS = 15_000;
/** Server-reported bot sightings older than this are dropped locally
 *  too, in case a server instance froze between prunes. */
const BOT_STALE_MS = 150_000;

interface Visitor {
  id: string;
  state: VisitorState;
}

/** One row of the pile: a live tab or a server-reported crawler. */
type Face =
  | { key: string; kind: "human"; visitor: Visitor }
  | { key: string; kind: "bot"; bot: BotSight };

/** Deterministic FNV-1a hash for identicon seeds. */
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * GitHub-style identicon: a 5x5 grid mirrored horizontally (15 random
 * bits), tinted from the seed's hue. Local fallback when the DiceBear
 * avatar image fails to load, so visitor ids never leave the realtime
 * channel.
 */
function Identicon({ id, className }: { id: string; className?: string }) {
  const { cells, hue } = useMemo(() => {
    const hue = hashSeed(id) % 360;
    let x = hashSeed(id + "grid") || 1;
    const nextBit = () => {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      return x & 1;
    };
    const bits: boolean[] = [];
    for (let row = 0; row < 5; row++) {
      const half: boolean[] = [];
      for (let col = 0; col < 3; col++) half.push(nextBit() === 1);
      bits.push(...half, half[1], half[0]);
    }
    return { cells: bits, hue };
  }, [id]);

  return (
    <svg
      viewBox="0 0 5 5"
      className={cn("size-full", className)}
      aria-hidden
      focusable="false"
    >
      <rect width="5" height="5" fill={`hsl(${hue} 30% 18%)`} />
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={(i % 5) + 0.06}
            y={Math.floor(i / 5) + 0.06}
            width={0.88}
            height={0.88}
            rx={0.18}
            fill={`hsl(${hue} 75% 65%)`}
          />
        ) : null,
      )}
    </svg>
  );
}

/**
 * Human avatar: a hand-drawn DiceBear portrait seeded with the tab id
 * (same source matthewtrent.me uses), falling back to the local
 * identicon if the CDN is unreachable.
 */
function Dicebear({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Identicon id={id} />;
  return (
    // 32px dynamic SVG from a third-party CDN — next/image can't
    // optimize remote SVGs without dangerouslyAllowSVG and would only
    // add latency here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(id)}&backgroundColor=transparent`}
      alt=""
      width={32}
      height={32}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className="size-full object-cover"
    />
  );
}

/** Bot avatar: the crawler's real favicon, or a colored monogram. */
function BotAvatar({ bot }: { bot: BotSight }) {
  const [failed, setFailed] = useState(false);
  if (bot.domain && !failed) {
    return (
      // Same as above: a tiny, cached favicon from our own route —
      // raw img, no optimizer hop.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/favicon/${bot.domain}`}
        alt=""
        width={32}
        height={32}
        decoding="async"
        draggable={false}
        onError={() => setFailed(true)}
        className="size-full bg-background object-contain p-0.5"
      />
    );
  }
  const hue = hashSeed(bot.name) % 360;
  return (
    <span
      aria-hidden
      className="grid size-full place-items-center text-[11px] font-semibold text-white"
      style={{ background: `hsl(${hue} 45% 38%)` }}
    >
      {bot.name.charAt(0).toUpperCase()}
    </span>
  );
}

function describe(v: Visitor, myId: string, now: number) {
  const s = v.state;
  const isYou = v.id === myId;

  const place = (() => {
    const country = s.country ? countryName(s.country) : null;
    if (s.city && country && s.city !== country) return `${s.city}, ${country}`;
    return s.city || country;
  })();

  let refHost: string | null = null;
  if (s.referrer) {
    try {
      refHost = new URL(s.referrer).host;
    } catch {
      refHost = null;
    }
  }

  const ago = timeAgo(s.activeAt, now);
  return {
    isYou,
    place,
    refHost,
    activity: ago === "just now" ? "active now" : `active ${ago}`,
  };
}

/**
 * Live facepile: an overlapping stack of avatars in the top-right
 * corner — DiceBear portraits for people, favicons for the crawlers
 * the server spotted — with a hover tooltip showing each visitor's
 * device, coarse location, current page and last heartbeat. Renders
 * nothing until a Supabase Realtime connection is established, so it
 * never shows fake data.
 */
export default function VisitorFacepile() {
  const pathname = usePathname();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [bots, setBots] = useState<Map<string, BotSight>>(new Map());
  const [joined, setJoined] = useState(false);
  const stateRef = useRef<VisitorState | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const joinedRef = useRef(false);
  const [myId, setMyId] = useState("");
  const [syncedAt, setSyncedAt] = useState(0);

  // Join the public presence channel once per mount.
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;

    const { browser, os } = parseUserAgent(navigator.userAgent);
    stateRef.current = {
      page: window.location.pathname,
      browser,
      os,
      country: null,
      city: null,
      visits: bumpVisitCount(),
      referrer: getFirstReferrer(),
      activeAt: Date.now(),
    };

    const tabId = getTabId();

    const channel = supabase.channel(CHANNEL, {
      config: { presence: { key: tabId } },
    });
    channelRef.current = channel;

    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState<VisitorState | ServerPresence>();
      const humans: Visitor[] = [];
      const found = new Map<string, BotSight>();
      const cutoff = Date.now() - BOT_STALE_MS;
      for (const [id, states] of Object.entries(state)) {
        const s = states[0];
        if (!s) continue;
        if ("kind" in s) {
          // Server-published crawler sightings, merged across any
          // number of server instances.
          for (const [key, bot] of Object.entries(s.bots)) {
            if (bot.activeAt >= cutoff) found.set(key, bot);
          }
        } else {
          humans.push({ id, state: s });
        }
      }
      setVisitors(humans);
      setBots(found);
      setMyId(tabId);
      setSyncedAt(Date.now());
    });

    channel.subscribe((status) => {
      joinedRef.current = status === "SUBSCRIBED";
      setJoined(status === "SUBSCRIBED");
      if (status === "SUBSCRIBED" && stateRef.current) {
        void channel.track(stateRef.current);
      }
    });

    // Coarse location ("from Singapore") from the Vercel edge headers.
    fetch("/api/geo")
      .then((r) => r.json())
      .then((geo: { country?: string | null; city?: string | null }) => {
        if (!stateRef.current) return;
        stateRef.current.country = geo.country ?? null;
        stateRef.current.city = geo.city ?? null;
        if (joinedRef.current && channelRef.current) {
          void channelRef.current.track(stateRef.current);
        }
      })
      .catch(() => {});

    // Heartbeat so others see "active now" instead of a stale time.
    const heartbeat = window.setInterval(() => {
      if (!stateRef.current || !joinedRef.current || !channelRef.current) return;
      stateRef.current.activeAt = Date.now();
      void channelRef.current.track(stateRef.current);
    }, HEARTBEAT_MS);

    return () => {
      window.clearInterval(heartbeat);
      void supabase.removeChannel(channel);
      channelRef.current = null;
      joinedRef.current = false;
      setJoined(false);
    };
  }, []);

  // Client-side navigations: announce the page we just moved to.
  useEffect(() => {
    if (!stateRef.current || !joinedRef.current || !channelRef.current) return;
    stateRef.current.page = pathname;
    stateRef.current.activeAt = Date.now();
    void channelRef.current.track(stateRef.current);
  }, [pathname]);

  if (!joined) return null;

  // Self first, then other people, then the crawlers; cap the stack
  // and count the overflow.
  const ordered: Face[] = [
    ...visitors
      .filter((v) => v.id === myId)
      .map((v) => ({ key: v.id, kind: "human" as const, visitor: v })),
    ...visitors
      .filter((v) => v.id !== myId)
      .map((v) => ({ key: v.id, kind: "human" as const, visitor: v })),
    ...[...bots.values()].map((b) => ({
      key: `bot:${b.name}`,
      kind: "bot" as const,
      bot: b,
    })),
  ];
  if (ordered.length === 0) return null;

  const shown = ordered.slice(0, MAX_FACES);
  const extra = ordered.length - shown.length;

  return (
    <div
      role="group"
      className="fixed right-3 top-3 z-40 hidden items-center sm:flex"
      aria-label={`${ordered.length} live viewer${ordered.length === 1 ? "" : "s"} on site`}
    >
      <ul className="flex -space-x-2">
        {shown.map((face, index) => {
          // Earlier faces paint on top, like the reference pile.
          const zIndex = shown.length - index;
          return (
            <li
              key={face.key}
              style={{ zIndex }}
              className="relative hover:z-20!"
            >
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label={
                        face.kind === "bot"
                          ? `${face.bot.name} crawling ${face.bot.page}`
                          : face.visitor.id === myId
                            ? `You, viewing ${face.visitor.state.page}`
                            : `A visitor viewing ${face.visitor.state.page}`
                      }
                      className="size-8 overflow-hidden rounded-full ring-2 ring-background transition-transform hover:scale-110"
                    />
                  }
                >
                  {face.kind === "bot" ? (
                    <BotAvatar bot={face.bot} />
                  ) : (
                    <Dicebear id={face.visitor.id} />
                  )}
                </TooltipTrigger>
                {face.kind === "bot" ? (
                  <TooltipContent
                    side="bottom"
                    sideOffset={8}
                    className="max-w-64 text-xs font-normal leading-relaxed"
                  >
                    <span className="flex flex-col gap-0.5">
                      <span>
                        <span className="font-medium text-link">
                          {face.bot.name}
                        </span>
                        {face.bot.domain
                          ? ` crawling as ${face.bot.domain}`
                          : " crawling"}
                      </span>
                      <span className="opacity-90">
                        fetching <span className="font-mono">{face.bot.page}</span>
                        {face.bot.country ? (
                          <>
                            {" from "}
                            <Flag
                              code={face.bot.country}
                              className="mb-px mr-1 inline-block"
                            />
                            {countryName(face.bot.country)}
                          </>
                        ) : null}
                      </span>
                      <span className="opacity-90">
                        {timeAgo(face.bot.activeAt, syncedAt) === "just now"
                          ? "active now"
                          : `active ${timeAgo(face.bot.activeAt, syncedAt)}`}
                      </span>
                    </span>
                  </TooltipContent>
                ) : (
                  <TooltipContent
                    side="bottom"
                    sideOffset={8}
                    className="max-w-64 text-xs font-normal leading-relaxed"
                  >
                    <HumanTooltip
                      visitor={face.visitor}
                      myId={myId}
                      now={syncedAt}
                    />
                  </TooltipContent>
                )}
              </Tooltip>
            </li>
          );
        })}
      </ul>
      {extra > 0 && (
        <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
          +{extra}
        </span>
      )}
    </div>
  );
}

function HumanTooltip({
  visitor,
  myId,
  now,
}: {
  visitor: Visitor;
  myId: string;
  now: number;
}) {
  const { isYou, place, refHost, activity } = describe(visitor, myId, now);
  const s = visitor.state;
  return (
    <span className="flex flex-col gap-0.5">
      <span>
        <span className="font-medium text-link">{isYou ? "You" : "Visitor"}</span>{" "}
        {s.visits > 1 ? `(${s.visits}x repeat viewer)` : "(first visit)"}
      </span>
      <span className="opacity-90">
        using {s.os} in {s.browser}
        {place ? (
          <>
            {" from "}
            {s.country ? (
              <Flag code={s.country} className="mb-px mr-1 inline-block" />
            ) : null}
            {place}
          </>
        ) : null}
      </span>
      <span className="opacity-90">
        viewing <span className="font-mono">{s.page}</span> · {activity}
      </span>
      {refHost && <span className="opacity-70">first via {refHost}</span>}
    </span>
  );
}
