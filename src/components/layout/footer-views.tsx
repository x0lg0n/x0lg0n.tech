"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";

const CACHE_KEY = "site-views";

type ViewsScope = "all-time" | "30d";

interface ViewsState {
  views: number;
  scope: ViewsScope;
}

function parseCached(raw: string): ViewsState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as ViewsState).views === "number" &&
      ((parsed as ViewsState).scope === "all-time" ||
        (parsed as ViewsState).scope === "30d")
    ) {
      return parsed as ViewsState;
    }
  } catch {
    // Not JSON (older cache wrote a bare number) — ignore and refetch.
  }
  return null;
}

/**
 * Real page views, from `/api/views`.
 *
 * `hits.sh` is gone: this now reads the all-time Supabase accumulator when it
 * is connected, and the analytics window otherwise. The scope is always shown
 * so a 30-day figure is never mistaken for an all-time total.
 */
export default function FooterViews() {
  const [state, setState] = useState<ViewsState | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/views")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { views: number | null; scope: ViewsScope | null }) => {
        if (cancelled || typeof data.views !== "number" || !data.scope) return;
        const next: ViewsState = { views: data.views, scope: data.scope };
        setState(next);
        localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      })
      .catch(() => {
        if (cancelled) return;
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return;
        const parsed = parseCached(cached);
        if (parsed) setState(parsed);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!state) return null;

  const allTime = state.scope === "all-time";

  return (
    <span
      className="flex items-center gap-1.5 whitespace-nowrap"
      title={
        allTime
          ? "Total page views since tracking began"
          : "Page views over the last 30 days — connect Supabase for an all-time total"
      }
    >
      <Eye size={13} strokeWidth={1.5} className="text-muted-foreground" aria-hidden />
      <span className="text-link">{state.views.toLocaleString()}</span>
      <span className="text-muted-foreground">views</span>
      <span className="text-muted-foreground/60">
        · {allTime ? "all-time" : "30d"}
      </span>
    </span>
  );
}
