import { DATA } from "@/data/resume";

export const dynamic = "force-dynamic";

export interface ContributionItem {
  type: "PR" | "Issue";
  repo: string;
  number: number;
  title: string;
  url: string;
  state: "open" | "closed" | "merged";
  createdAt: string;
  body: string;
}

interface SearchIssueResponse {
  number: number;
  title: string;
  html_url: string;
  state: string;
  created_at: string;
  body: string | null;
  repository_url: string;
  pull_request?: { merged_at?: string | null };
}

const CACHE_TTL = 10 * 60 * 1000;
let cache: { data: ContributionItem[]; at: number } | null = null;
let rateLimited = false;

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function cleanBody(raw: string | null): string {
  if (!raw) return "";
  let text = raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/```[\s\S]*?(?:```|$)/g, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*[-*+]\s*\[[ xX]\]\s*/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/[*_`~]/g, "");

  const markers = [
    "pre-submit checks",
    "type of change",
    "checklist",
    "screenshots",
    "testing",
    "additional context",
    "related issues",
    "linked issues",
    "merge instructions",
  ];
  const lower = text.toLowerCase();
  const cut = markers
    .map((marker) => lower.indexOf(marker))
    .filter((index) => index > 20)
    .sort((a, b) => a - b)[0];
  if (cut !== undefined) text = text.slice(0, cut);

  text = text
    .replace(/closes\s+#?\d*\s*/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.,;:\s-]+$/, "");

  if (/^summary\b/i.test(text)) text = text.replace(/^summary\b\s*/i, "").trim();
  if (/^description\b/i.test(text)) text = text.replace(/^description\b\s*/i, "").trim();
  return text.slice(0, 240);
}

/**
 * One search call per type (PRs / issues) instead of a request per item.
 * Search results already carry `pull_request.merged_at` and `body`, so no
 * follow-up fetches are needed. Unauthenticated search allows 10 req/min —
 * the 10-minute cache above keeps us well under that.
 */
async function searchContributions(
  query: string,
  type: ContributionItem["type"]
): Promise<ContributionItem[]> {
  try {
    const url =
      `https://api.github.com/search/issues?q=${encodeURIComponent(query)}` +
      `&sort=created&order=desc&per_page=100`;
    const res = await fetch(url, {
      headers: githubHeaders(),
      cache: "no-store",
    });
    if (res.status === 403 || res.status === 429 || res.status === 401) {
      rateLimited = true;
      return [];
    }
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: SearchIssueResponse[] };
    return (data.items ?? []).map((item) => ({
      type,
      repo: item.repository_url.replace("https://api.github.com/repos/", ""),
      number: item.number,
      title: item.title,
      url: item.html_url,
      state:
        type === "PR" && item.pull_request?.merged_at
          ? "merged"
          : item.state === "open"
            ? "open"
            : "closed",
      createdAt: item.created_at,
      body: cleanBody(item.body),
    }));
  } catch {
    return [];
  }
}

export async function GET() {
  if (cache && Date.now() - cache.at < CACHE_TTL) {
    return Response.json({ items: cache.data, rateLimited: false });
  }

  rateLimited = false;
  const username = DATA.githubUsername;
  const [prs, issues] = await Promise.all([
    searchContributions(`author:${username} type:pr`, "PR"),
    searchContributions(`author:${username} type:issue`, "Issue"),
  ]);

  // `type:pr` and `type:issue` are disjoint, but dedupe defensively so the
  // same item can never render twice in the grouped list.
  const seen = new Set<string>();
  const items = [...prs, ...issues].filter((item) => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });

  if (items.length === 0 && rateLimited) {
    return Response.json({ items: [], rateLimited: true });
  }

  cache = { data: items, at: Date.now() };
  return Response.json({ items, rateLimited });
}
