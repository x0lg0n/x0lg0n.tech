"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";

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
  type VisitorState,
} from "@/lib/presence";
import { cn } from "@/lib/utils";

const CHANNEL = "site-visitors";
const MAX_FACES = 4;
const HEARTBEAT_MS = 15_000;

interface Visitor {
  id: string;
  state: VisitorState;
}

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
 * bits), tinted from the seed's hue. Fully local — no avatar service,
 * so visitor ids never leave the realtime channel.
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
 * Live facepile: overlapping identicons of everyone currently on the
 * site (top-right, fixed), with a hover tooltip showing each visitor's
 * device, coarse location, current page and last heartbeat. Renders
 * nothing until a Supabase Realtime connection is established.
 */
export default function VisitorFacepile() {
  const pathname = usePathname();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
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
      const state = channel.presenceState<VisitorState>();
      setVisitors(
        Object.entries(state).flatMap(([id, states]) =>
          states.length > 0 ? [{ id, state: states[0] }] : [],
        ),
      );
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

  if (!joined || visitors.length === 0) return null;

  // Self first, then everyone else; cap the row and count the overflow.
  const ordered = [
    ...visitors.filter((v) => v.id === myId),
    ...visitors.filter((v) => v.id !== myId),
  ];
  const shown = ordered.slice(0, MAX_FACES);
  const extra = visitors.length - shown.length;

  return (
    <div
      className="fixed right-3 top-3 z-40 hidden items-center gap-1.5 sm:flex"
      aria-label={`${visitors.length} live visitor${visitors.length === 1 ? "" : "s"}`}
    >
      {shown.map((v) => {
        const { isYou, place, refHost, activity } = describe(v, myId, syncedAt);
        return (
          <Tooltip key={v.id}>
            <TooltipTrigger
              render={
                <button
                  type="button"
                  aria-label={
                    isYou
                      ? `You, viewing ${v.state.page}`
                      : `A visitor viewing ${v.state.page}`
                  }
                  className="size-7 overflow-hidden rounded-full ring-2 ring-background transition-transform hover:scale-110"
                />
              }
            >
              <Identicon id={v.id} className="size-full" />
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              sideOffset={8}
              className="max-w-64 text-xs font-normal leading-relaxed"
            >
              <span className="flex flex-col gap-0.5">
                <span>
                  <span className="font-medium text-link">
                    {isYou ? "You" : "Visitor"}
                  </span>{" "}
                  {v.state.visits > 1
                    ? `(${v.state.visits}x repeat viewer)`
                    : "(first visit)"}
                </span>
                <span className="opacity-90">
                  using {v.state.os} in {v.state.browser}
                  {place ? ` from ${place}` : ""}
                </span>
                <span className="opacity-90">
                  viewing <span className="font-mono">{v.state.page}</span> ·{" "}
                  {activity}
                </span>
                {refHost && (
                  <span className="opacity-70">first via {refHost}</span>
                )}
              </span>
            </TooltipContent>
          </Tooltip>
        );
      })}
      {extra > 0 && (
        <span className="pl-0.5 font-mono text-[11px] text-muted-foreground">
          +{extra}
        </span>
      )}
    </div>
  );
}
