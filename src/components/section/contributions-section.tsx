"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CircleDot,
  GitBranch,
  GitMerge,
  GitPullRequest,
} from "lucide-react";
import ReactMarkdown from "react-markdown";

import type { ContributionItem } from "@/app/api/contributions/route";
import { CommitsCard } from "@/components/contributions/commits-card";
import { type Theme, usePalette } from "@/components/theme/palette-provider";
import { ACCENTS } from "@/components/theme/palette-provider";
import { DATA } from "@/data/resume";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";
import { BlurFade } from "@/components/magicui/blur-fade";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import type { ChevronsUpDownIconHandle } from "@/components/ui/chevrons-up-down-icon";
import { ChevronsUpDownIcon } from "@/components/ui/chevrons-up-down-icon";
import {
  GitHubCalendar,
  type ContributionDay,
} from "@/components/ui/github-map";

const BLUR_FADE_DELAY = 0.04;

/**
 * Homepage teaser: only the top orgs, only a few items each — like the
 * experience section shows a few roles and links to /work for the rest.
 * The full journey lives on /open-source.
 */
const MAX_ORGS = 4;
const MAX_PER_ORG = 4;

/**
 * Per-org item caps for the homepage teaser; orgs not listed fall back to
 * MAX_PER_ORG. Genesis keeps only its two strongest PRs above the fold —
 * the rest live on /open-source.
 */
const ORG_LIMITS: Record<string, number> = { "Genesis-360": 2 };

/** Orgs kept off the site entirely — own company, not shown as open source. */
const HIDDEN_ORGS = new Set(["janvibuilds"]);

/**
 * Orgs where only career highlights render instead of every PR/issue.
 * The featured ids come from DATA.contributions — the curated list with
 * comments in resume.tsx — so editing that list changes what shows here.
 * Everything else in these orgs stays hidden on both views.
 */
const FEATURED_ONLY_ORGS = new Set(["Genesis-360"]);
const FEATURED_ITEMS = new Set(
  DATA.contributions.map((c) => `${c.repo}#${c.number}`)
);

const CALENDAR_CACHE_KEY = "github-calendar-cache";
const CALENDAR_CACHE_TTL = 24 * 60 * 60 * 1000;

type CalendarResponse = {
  contributions: ContributionDay[];
};

const graphColors: Record<Theme, [string, string, string, string, string]> = {
  light: ["#f3f4f6", "#dbe7dd", "#a9cbb2", "#6fa984", "#1a7f37"],
  dark: ["#1c2127", "#24352c", "#2f5240", "#4a7d5c", "#4ade80"],
  latte: ["#eef0f4", "#dbe6dc", "#b8d3bc", "#8cb893", "#40a02b"],
  frappe: ["#383c52", "#3f5147", "#4d6b55", "#6f9677", "#a6d189"],
  macchiato: ["#252839", "#324238", "#45634d", "#689172", "#a6da95"],
  mocha: ["#201f2e", "#2f4036", "#415d47", "#668a71", "#a6e3a1"],
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixHex(base: string, accent: string, t: number): string {
  const a = hexToRgb(base);
  const b = hexToRgb(accent);
  const ch = (i: number) =>
    Math.round(a[i] + (b[i] - a[i]) * t)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(0)}${ch(1)}${ch(2)}`;
}

function buildRamp(
  theme: Theme,
  accent: string | null
): [string, string, string, string, string] {
  const base = graphColors[theme][0];
  if (!accent) return graphColors[theme];
  const isLight = theme === "light" || theme === "latte";
  const entry = ACCENTS.find((a) => a.color === accent);
  const accentColor = entry && isLight ? entry.lightColor : accent;
  return [
    base,
    mixHex(base, accentColor, 0.32),
    mixHex(base, accentColor, 0.58),
    mixHex(base, accentColor, 0.8),
    accentColor,
  ];
}

/**
 * State colors as raw palette vars: Tag paints via inline style, which beats
 * utility classes, so `text-link` etc. would never win on the chip itself.
 */
const STATE_COLORS: Record<ContributionItem["state"], string> = {
  open: "var(--link)",
  merged: "var(--primary)",
  closed: "var(--muted-foreground)",
};

/** DD.MM.YYYY — the dotted period style the experience section uses. */
function formatDay(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day}.${month}.${year}`;
}

type OrgGroup = {
  org: string;
  /** Lowercased org name, safe for `#org-…` anchors on /open-source. */
  slug: string;
  /** Items that render (after the featured filter), newest first. */
  items: ContributionItem[];
  /** How many render. */
  total: number;
  /** How many the org actually has — shown as "6 of 38" for curated orgs. */
  rawTotal: number;
};

/** Round-robin across repos so each repo in the org gets represented. */
function interleaveByRepo(
  items: ContributionItem[],
  max: number
): ContributionItem[] {
  const queues = new Map<string, ContributionItem[]>();
  for (const item of items) {
    const queue = queues.get(item.repo) ?? [];
    queue.push(item);
    queues.set(item.repo, queue);
  }
  const pools = [...queues.values()];
  const out: ContributionItem[] = [];
  let i = 0;
  while (out.length < max && pools.some((pool) => pool.length > 0)) {
    const next = pools[i % pools.length].shift();
    if (next) out.push(next);
    i += 1;
  }
  return out;
}

/** Split newest-first items into repo buckets, keeping both orders. */
function groupByRepo(items: ContributionItem[]): {
  repo: string;
  items: ContributionItem[];
}[] {
  const map = new Map<string, ContributionItem[]>();
  for (const item of items) {
    const list = map.get(item.repo) ?? [];
    list.push(item);
    map.set(item.repo, list);
  }
  return [...map.entries()].map(([repo, list]) => ({ repo, items: list }));
}

/**
 * External orgs only — the user's own repos are covered by the commits card.
 * Orgs sort by most recent contribution, mirroring how the experience
 * section leads with the latest employer.
 */
function groupByOrg(items: ContributionItem[]): OrgGroup[] {
  const username = DATA.githubUsername.toLowerCase();
  const byOrg = new Map<string, ContributionItem[]>();

  for (const item of items) {
    const [owner] = item.repo.split("/");
    if (!owner || owner.toLowerCase() === username) continue;
    if (HIDDEN_ORGS.has(owner)) continue;
    const list = byOrg.get(owner) ?? [];
    list.push(item);
    byOrg.set(owner, list);
  }

  const groups: OrgGroup[] = [];
  for (const [org, list] of byOrg) {
    const rawTotal = list.length;
    // Curated orgs: keep only the career-highlight PRs (DATA.contributions).
    const kept = FEATURED_ONLY_ORGS.has(org)
      ? list.filter((item) => FEATURED_ITEMS.has(`${item.repo}#${item.number}`))
      : list;
    if (kept.length === 0) continue;
    kept.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    groups.push({
      org,
      slug: org.toLowerCase(),
      items: kept,
      total: kept.length,
      rawTotal,
    });
  }

  groups.sort((a, b) => Date.parse(b.items[0].createdAt) - Date.parse(a.items[0].createdAt));
  return groups;
}

function Prose({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "prose max-w-none prose-ncdai prose-zinc dark:prose-invert",
        className
      )}
      {...props}
    />
  );
}

/** One contribution, shaped like an experience position row. */
function ContributionPosition({
  item,
  defaultOpen,
}: {
  item: ContributionItem;
  defaultOpen?: boolean;
}) {
  const chevronsRef = React.useRef<ChevronsUpDownIconHandle>(null);
  const hasBody = item.body.length > 0;
  const repoName = item.repo.split("/")[1] ?? item.repo;

  const handleOpenChange = React.useCallback((open: boolean) => {
    const controls = chevronsRef.current;
    if (!controls) return;
    if (open) {
      controls.startAnimation();
    } else {
      controls.stopAnimation();
    }
  }, []);

  return (
    <Collapsible
      className="relative last:before:absolute last:before:h-full last:before:w-4 last:before:bg-background"
      defaultOpen={defaultOpen && hasBody}
      onOpenChange={handleOpenChange}
      disabled={!hasBody}
    >
      <CollapsibleTrigger className="group/experience-position not-prose block w-full text-left select-none relative before:absolute before:-top-1 before:-right-1 before:-bottom-1.5 before:left-7 before:rounded-lg hover:before:bg-muted/30">
        <div className="relative z-1 mb-1 flex items-start gap-3 text-base">
          <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground border border-muted-foreground/15 ring-1 ring-line ring-offset-1 ring-offset-background [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
            {item.state === "merged" ? (
              <GitMerge />
            ) : item.type === "PR" ? (
              <GitPullRequest />
            ) : (
              <CircleDot />
            )}
          </div>

          <h4 className="flex-1 font-medium text-balance text-foreground">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="transition-colors hover:text-link"
            >
              {item.title}
            </a>
          </h4>

          {hasBody && (
            <div className="shrink-0 text-muted-foreground [&_svg]:h-lh [&_svg]:w-4">
              <ChevronsUpDownIcon ref={chevronsRef} duration={0.15} />
            </div>
          )}
        </div>

        <dl className="relative z-1 flex flex-wrap items-center gap-2 pl-9 text-sm text-muted-foreground">
          <div>
            <dt className="sr-only">Date</dt>
            <dd className="tabular-nums">{formatDay(item.createdAt)}</dd>
          </div>

          <Separator
            className="data-vertical:h-4 data-vertical:self-center"
            orientation="vertical"
            aria-hidden
          />

          <div>
            <dt className="sr-only">Repository</dt>
            <dd className="font-mono">{repoName}</dd>
          </div>
        </dl>
      </CollapsibleTrigger>

      {hasBody && (
        <CollapsibleContent className="overflow-hidden">
          <Prose className="pt-2 pl-9">
            <ReactMarkdown>{item.body}</ReactMarkdown>
          </Prose>
        </CollapsibleContent>
      )}

      <ul className="not-prose flex flex-wrap gap-1.5 pt-3 pl-9">
        <li>
          <Tag color={STATE_COLORS[item.state]}>{item.state}</Tag>
        </li>
        <li>
          <Tag>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {`${item.type} #${item.number}`}
            </a>
          </Tag>
        </li>
      </ul>
    </Collapsible>
  );
}

/**
 * One org, shaped like an experience company row: org header first, then
 * each repo with its own timeline of PRs/issues underneath. `maxPerOrg`
 * caps what the homepage shows; the journey page omits it and renders all.
 */
function OrgGroup({
  group,
  maxPerOrg,
  moreHref,
  openFirst,
}: {
  group: OrgGroup;
  maxPerOrg?: number;
  moreHref?: string;
  openFirst: boolean;
}) {
  const limit = ORG_LIMITS[group.org] ?? maxPerOrg;
  const shown =
    limit !== undefined ? interleaveByRepo(group.items, limit) : group.items;
  const hidden = group.items.length - shown.length;
  const repoGroups = groupByRepo(shown);

  return (
    <div
      id={`org-${group.slug}`}
      className="space-y-4 py-4 scroll-mt-24"
    >
      <div className="not-prose flex items-center gap-3">
        <div className="flex size-6 shrink-0 items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://github.com/${group.org}.png?size=96`}
            alt={group.org}
            className="size-6 rounded-full"
            aria-hidden
          />
        </div>

        <h3 className="text-lg/snug font-semibold">
          <a
            className="link"
            href={`https://github.com/${group.org}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {group.org}
          </a>
        </h3>

        <span className="text-sm text-muted-foreground">
          {group.rawTotal !== group.total
            ? `${group.total} of ${group.rawTotal} contributions`
            : `${group.total} contribution${group.total === 1 ? "" : "s"}`}
        </span>
      </div>

      <div className="space-y-5">
        {repoGroups.map((repoGroup, repoIndex) => (
          <div key={repoGroup.repo} className="space-y-3">
            <div className="not-prose flex items-center gap-2 pl-9">
              <GitBranch
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <a
                href={`https://github.com/${repoGroup.repo}`}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate font-mono text-sm text-muted-foreground transition-colors hover:text-link"
              >
                {repoGroup.repo.split("/")[1] ?? repoGroup.repo}
              </a>
              <span className="text-xs text-muted-foreground/70">
                {repoGroup.items.length}{" "}
                {repoGroup.items.length === 1 ? "contribution" : "contributions"}
              </span>
            </div>

            <div className="relative space-y-4 before:absolute before:left-3 before:h-full before:w-px before:bg-border">
              {repoGroup.items.map((item, itemIndex) => (
                <ContributionPosition
                  key={`${item.repo}-${item.number}`}
                  item={item}
                  defaultOpen={openFirst && repoIndex === 0 && itemIndex === 0}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {hidden > 0 && moreHref && (
        <Link
          href={moreHref}
          className="group/more inline-flex items-center gap-1 pl-9 text-sm text-muted-foreground transition-colors hover:text-link"
        >
          …and {hidden} more
          <ArrowUpRight
            className="size-3.5 transition-transform group-hover/more:-translate-y-0.5 group-hover/more:translate-x-0.5"
            aria-hidden
          />
        </Link>
      )}
    </div>
  );
}

/** Fetch PRs + issues (15-min localStorage cache, 10-min server cache). */
function useContributions(): {
  items: ContributionItem[];
  loaded: boolean;
  rateLimited: boolean;
} {
  const [items, setItems] = React.useState<ContributionItem[]>([]);
  const [loaded, setLoaded] = React.useState(false);
  const [rateLimited, setRateLimited] = React.useState(false);

  React.useEffect(() => {
    const CACHE_KEY = "contributions-cache";
    const CACHE_TTL = 15 * 60 * 1000;
    let cancelled = false;

    const apply = (data: ContributionItem[], limited: boolean) => {
      if (cancelled) return;
      setItems(data);
      setRateLimited(limited);
      setLoaded(true);
    };

    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as {
          data: ContributionItem[];
          ts: number;
        };
        if (Date.now() - parsed.ts < CACHE_TTL && parsed.data.length > 0) {
          apply(parsed.data, false);
          return;
        }
      } catch {
        // ignore corrupt cache
      }
    }

    fetch("/api/contributions")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { items: ContributionItem[]; rateLimited?: boolean }) => {
        apply(data.items ?? [], Boolean(data.rateLimited));
        if (data.items && data.items.length > 0) {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ data: data.items, ts: Date.now() })
          );
        }
      })
      .catch(() => apply([], true));

    return () => {
      cancelled = true;
    };
  }, []);

  return { items, loaded, rateLimited };
}

/** Fetch the contribution calendar (24h localStorage cache). */
function useCalendar(): ContributionDay[] {
  const [days, setDays] = React.useState<ContributionDay[]>([]);

  React.useEffect(() => {
    let cancelled = false;

    const apply = (data: ContributionDay[]) => {
      if (!cancelled) setDays(data);
    };

    const cached = localStorage.getItem(CALENDAR_CACHE_KEY);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { data: ContributionDay[]; ts: number };
        if (Date.now() - parsed.ts < CALENDAR_CACHE_TTL && parsed.data.length > 0) {
          apply(parsed.data);
          return;
        }
      } catch {
        // ignore corrupt cache
      }
    }

    fetch(`https://github-contributions-api.jogruber.de/v4/${DATA.githubUsername}?y=last`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: CalendarResponse) => {
        const contributions = data.contributions ?? [];
        apply(contributions);
        if (contributions.length > 0) {
          localStorage.setItem(
            CALENDAR_CACHE_KEY,
            JSON.stringify({ data: contributions, ts: Date.now() })
          );
        }
      })
      .catch(() => apply([]));

    return () => {
      cancelled = true;
    };
  }, []);

  return days;
}

function ContributionList({
  groups,
  maxPerOrg,
  moreHrefOf,
  loaded,
  rateLimited,
}: {
  groups: OrgGroup[];
  maxPerOrg?: number;
  moreHrefOf?: (group: OrgGroup) => string | undefined;
  loaded: boolean;
  rateLimited: boolean;
}) {
  return (
    <div className="divide-y divide-border">
      {!loaded ? (
        <p className="py-4 text-sm font-mono text-muted-foreground">
          fetching open source activity…
        </p>
      ) : groups.length === 0 ? (
        <p className="py-4 text-sm font-mono text-muted-foreground">
          {rateLimited
            ? "GitHub rate limit reached — contributions will reappear automatically. (Tip: set GITHUB_TOKEN in your env to fix this.)"
            : "no contributions found."}
        </p>
      ) : (
        groups.map((group, index) => (
          <OrgGroup
            key={group.org}
            group={group}
            maxPerOrg={maxPerOrg}
            moreHref={moreHrefOf?.(group)}
            openFirst={index === 0}
          />
        ))
      )}
    </div>
  );
}

/**
 * Homepage teaser: contribution graph, the top orgs with a few contributions
 * each, the commits/languages card, and a button into the full journey —
 * mirroring how the experience section links /work.
 */
export default function ContributionsSection() {
  const { items, loaded, rateLimited } = useContributions();
  const days = useCalendar();
  const { theme, accent } = usePalette();
  const colors = buildRamp(theme, accent);
  const groups = React.useMemo(
    () => groupByOrg(items).slice(0, MAX_ORGS),
    [items]
  );

  return (
    <section id="contributions">
      <BlurFade delay={BLUR_FADE_DELAY * 17}>
        <div className="flex flex-col gap-y-8">
          <div className="flex flex-col gap-y-4 items-center justify-center">
            <div className="flex items-center w-full">
              <div className="flex-1 h-px bg-linear-to-r from-transparent from-5% via-border via-95% to-transparent" />
              <div className="border bg-primary z-10 rounded-xl px-4 py-1">
                <span className="text-background text-sm font-medium">
                  Open Source
                </span>
              </div>
              <div className="flex-1 h-px bg-linear-to-l from-transparent from-5% via-border via-95% to-transparent" />
            </div>
            <div className="flex flex-col gap-y-3 items-center justify-center">
              <h2 className="font-heading text-3xl font-bold tracking-tighter sm:text-4xl">
                Building in public
              </h2>
              <p className="text-muted-foreground md:text-lg/relaxed lg:text-base/relaxed xl:text-lg/relaxed text-balance text-center">
                The organizations and repositories I&apos;ve contributed to — with
                what I actually shipped in each.
              </p>
            </div>
          </div>

          <div className="w-full border border-border rounded-xl p-4 sm:p-6">
            {days.length > 0 ? (
              <GitHubCalendar data={days} colors={colors} />
            ) : (
              <p className="py-4 text-center font-mono text-sm text-muted-foreground">
                fetching contribution graph…
              </p>
            )}
          </div>

          <ContributionList
            groups={groups}
            maxPerOrg={MAX_PER_ORG}
            moreHrefOf={(group) => `/open-source#org-${group.slug}`}
            loaded={loaded}
            rateLimited={rateLimited}
          />

          <CommitsCard />

          <div className="flex justify-center">
            <InteractiveHoverButton href="/open-source">
              View More
            </InteractiveHoverButton>
          </div>
        </div>
      </BlurFade>
    </section>
  );
}

/**
 * The full open source journey for /open-source: contribution calendar,
 * every org with every PR and issue, and the commits/languages card.
 */
export function OpenSourceJourney() {
  const { items, loaded, rateLimited } = useContributions();
  const days = useCalendar();
  const { theme, accent } = usePalette();
  const colors = buildRamp(theme, accent);
  const groups = React.useMemo(() => groupByOrg(items), [items]);

  // Org groups render only after the fetch resolves, so the browser's own
  // `#org-…` hash jump fires before the target exists — replay it once loaded.
  React.useEffect(() => {
    if (!loaded) return;
    const id = window.location.hash.slice(1);
    if (!id || !/^[A-Za-z0-9-]+$/.test(id)) return;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [loaded]);

  return (
    <div className="flex flex-col gap-y-8">
      <div className="w-full border border-border rounded-xl p-4 sm:p-6">
        {days.length > 0 ? (
          <GitHubCalendar data={days} colors={colors} />
        ) : (
          <p className="py-4 text-center font-mono text-sm text-muted-foreground">
            fetching contribution graph…
          </p>
        )}
      </div>

      {/* Same structure as the homepage teaser, but uncapped: every org,
          every PR and issue, in one continuous journey. */}
      <ContributionList
        groups={groups}
        loaded={loaded}
        rateLimited={rateLimited}
      />

      <CommitsCard />
    </div>
  );
}
