"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, GitCommitHorizontal } from "lucide-react";

import { DATA } from "@/data/resume";

const CACHE_KEY = "open-source-activity-v2";
const CACHE_TTL = 10 * 60 * 1000;

type CommitRow = {
  repo: string;
  sha: string;
  url: string;
  message: string;
  additions: number;
  deletions: number;
};

type LanguageSlice = {
  name: string;
  color: string;
  percent: number;
};

type Activity = {
  commits: CommitRow[];
  languages: LanguageSlice[] | null;
  githubUrl: string;
};

type GitHubEvent = {
  type?: string;
  repo?: { name: string };
  payload?: { head?: string };
};

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  HTML: "#e34c26",
  CSS: "#663399",
  Shell: "#89e051",
  Svelte: "#ff3e00",
  Vue: "#41b883",
  PHP: "#4F5D95",
  Ruby: "#701516",
  "C#": "#178600",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Zig: "#ec915c",
  Dart: "#00B4AB",
  Scala: "#c22d40",
  Elixir: "#6e4a7e",
  Haskell: "#5e5086",
  Lua: "#000080",
  Nix: "#7e7eff",
  Clojure: "#db5855",
  OCaml: "#ef7a08",
  Makefile: "#427819",
  Dockerfile: "#384d54",
  Ziglang: "#ec915c",
};

const UNKNOWN_COLOR = "#8b949e";

function firstName(message: string): string {
  const first = message.split("\n")[0] ?? "";
  return first.length > 70 ? `${first.slice(0, 67)}...` : first;
}

async function fetchActivity(): Promise<Activity | null> {
  const user = DATA.githubUsername;

  const eventsRes = await fetch(
    `https://api.github.com/users/${user}/events/public`,
  );
  if (!eventsRes.ok) return null;
  const events = (await eventsRes.json()) as GitHubEvent[];

  const seen = new Set<string>();
  const pushes: { repo: string; sha: string }[] = [];
  for (const event of events) {
    if (
      event.type !== "PushEvent" ||
      !event.repo?.name ||
      !event.payload?.head ||
      seen.has(event.payload.head)
    ) {
      continue;
    }
    seen.add(event.payload.head);
    pushes.push({ repo: event.repo.name, sha: event.payload.head });
    if (pushes.length === 4) break;
  }
  if (!pushes.length) return null;

  const detailed = await Promise.all(
    pushes.map(async (push) => {
      const detailRes = await fetch(
        `https://api.github.com/repos/${push.repo}/commits/${push.sha}`,
      );
      if (!detailRes.ok) return null;
      const detail = (await detailRes.json()) as {
        html_url?: string;
        commit?: {
          message?: string;
          committer?: { date?: string };
        };
        stats?: { additions?: number; deletions?: number };
      };
      return {
        fullRepo: push.repo,
        repo: push.repo.split("/").pop() ?? push.repo,
        sha: push.sha.slice(0, 7),
        url:
          detail.html_url ??
          `https://github.com/${push.repo}/commit/${push.sha}`,
        message: firstName(detail.commit?.message ?? "No commit message"),
        additions: detail.stats?.additions ?? 0,
        deletions: detail.stats?.deletions ?? 0,
        date: detail.commit?.committer?.date ?? "",
      };
    }),
  );

  const sorted = detailed
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!sorted.length) return null;

  const commits: CommitRow[] = sorted.map((row) => ({
    repo: row.repo,
    sha: row.sha,
    url: row.url,
    message: row.message,
    additions: row.additions,
    deletions: row.deletions,
  }));
  const newestRepo = sorted[0].fullRepo;

  let languages: LanguageSlice[] | null = null;
  const langsRes = await fetch(
    `https://api.github.com/repos/${newestRepo}/languages`,
  );
  if (langsRes.ok) {
    const data = (await langsRes.json()) as Record<string, number>;
    const total = Object.values(data).reduce((sum, n) => sum + n, 0);
    if (total > 0) {
      languages = Object.entries(data)
        .map(([name, bytes]) => ({
          name,
          color: LANGUAGE_COLORS[name] ?? UNKNOWN_COLOR,
          percent: (bytes / total) * 100,
        }))
        .sort((a, b) => b.percent - a.percent)
        .slice(0, 8);
    }
  }

  return {
    commits,
    languages,
    githubUrl: `https://github.com/${user}`,
  };
}

function useActivity() {
  const [activity, setActivity] = useState<Activity | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchActivity()
      .then((data) => {
        if (cancelled || !data) return;
        setActivity(data);
        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data, ts: Date.now() }),
          );
        } catch {
          // ignore quota errors
        }
      })
      .catch(() => {
        const cached = localStorage.getItem(CACHE_KEY);
        if (!cached) return;
        try {
          const { data, ts } = JSON.parse(cached) as {
            data: Activity;
            ts: number;
          };
          if (Date.now() - ts < CACHE_TTL) setActivity(data);
        } catch {
          // ignore corrupt cache
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return activity;
}

function LanguageBar({ languages }: { languages: LanguageSlice[] }) {
  return (
    <div
      className="ml-auto max-w-xs flex-1 sm:max-w-sm md:max-w-md"
      aria-label="Language breakdown"
    >
      <div className="bg-muted h-2 w-full rounded-[3px]">
        <div className="flex h-full w-full">
          {languages.map((lang) => (
            <div
              key={lang.name}
              className="group relative h-full first:rounded-l-[3px] last:rounded-r-[3px]"
              style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
            >
              <div className="border-border bg-card pointer-events-none absolute -top-7 left-1/2 z-10 hidden -translate-x-1/2 rounded border px-2 py-0.5 text-xs whitespace-nowrap opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 sm:block">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded"
                    style={{ backgroundColor: lang.color }}
                  />
                  <span className="text-foreground">{lang.name}</span>
                  <span className="text-border">•</span>
                  <span className="text-muted-foreground">
                    {Math.round(lang.percent)}%
                  </span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CommitsCard() {
  const activity = useActivity();

  return (
    <div className="rounded-xl border border-border bg-card/70 p-4 backdrop-blur-sm">
      <div className="text-foreground mb-3 flex items-center justify-between gap-2 text-sm">
        <h3 className="flex items-center gap-2 font-semibold">
          <GitCommitHorizontal
            className="text-link size-4"
            strokeWidth={1.5}
          />
          <span>Recent Commits</span>
        </h3>
        <a
          href="https://github.com/x0lg0n"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View on GitHub"
          className="text-link/80 hover:text-link text-xs font-medium transition-colors"
        >
          [gh]
        </a>
      </div>

      {activity?.commits.length ? (
        <ul className="space-y-1.5 text-sm">
          {activity.commits.map((commit) => (
            <li key={commit.url}>
              <a
                href={commit.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`${commit.repo}: ${commit.message}`}
                className="text-muted-foreground hover:text-link flex min-w-0 items-center gap-2 transition-colors"
              >
                <span className="text-foreground flex-shrink-0 font-medium">
                  {commit.repo}:
                </span>
                <span className="min-w-0 flex-1 truncate">{commit.message}</span>
                <span className="flex-shrink-0 text-xs whitespace-nowrap">
                  <span className="text-green-600 dark:text-green-500">
                    +{commit.additions}
                  </span>{" "}
                  <span className="text-border">/</span>{" "}
                  <span className="text-red-600 dark:text-red-500">
                    -{commit.deletions}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-1.5 text-sm">
          {[0, 1, 2].map((i) => (
            <li key={i}>
              <div className="bg-muted animate-pulse flex items-center gap-2 rounded py-1">
                <span className="bg-muted h-3 w-10 rounded" />
                <span className="bg-muted h-3 w-1/2 rounded" />
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex items-center gap-3">
        <a
          href={activity?.githubUrl ?? `https://github.com/${DATA.githubUsername}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-link group inline-flex items-center gap-1 text-sm hover:underline"
        >
          <span>View on GitHub</span>
          <ArrowUpRight className="inline-block size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
        {activity?.languages && <LanguageBar languages={activity.languages} />}
      </div>
    </div>
  );
}
