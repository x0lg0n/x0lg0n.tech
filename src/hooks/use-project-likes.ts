"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "portfolio-project-likes";

const EMPTY_LIKES: Record<string, number> = {};
const listeners = new Set<() => void>();
let cachedLikes: Record<string, number> | null = null;

function subscribe(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

function readLikes(): Record<string, number> {
  if (cachedLikes) return cachedLikes;
  let loaded: Record<string, number> = {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) loaded = JSON.parse(raw);
  } catch {
    // ignore corrupted storage
  }
  cachedLikes = loaded;
  return cachedLikes;
}

function getServerSnapshot(): Record<string, number> {
  return EMPTY_LIKES;
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function useProjectLikes() {
  const likes = useSyncExternalStore(subscribe, readLikes, getServerSnapshot);

  const toggleLike = useCallback((slug: string) => {
    const current = readLikes();
    const next = { ...current, [slug]: current[slug] ? 0 : 1 };
    cachedLikes = next;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable — keep in-memory
    }
    notifyListeners();
  }, []);

  const likeCount = useCallback(
    (slug: string, base: number) => base + (likes[slug] ?? 0),
    [likes]
  );

  return { likes, toggleLike, likeCount };
}
