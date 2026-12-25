# x0lg0n.tech

The personal portfolio site of **Siddhartha Kunwar** — a fully data-driven Next.js site with a blog, project showcase, resume variants, GitHub contributions map, gallery, and a command palette. Dark/light themes, smooth scrolling, and a responsive layout out of the box.

> Want a site like this of your own? Fork it, replace the content in `src/data/`, swap the images in `public/`, and deploy — the design system stays, the story becomes yours.

## Features

- **Homepage sections** — hero, about, work experience, education, skills (auto-cycling logo swap), tech stack, featured projects, GitHub contributions, blog, socials, and contact
- **Blog** — markdown posts with syntax highlighting (Shiki), tags, reading time, plus a generated RSS feed and sitemap
- **Projects & gallery** — slugged project pages with like buttons, and an image gallery
- **Resume variants** — switchable resume views (e.g. Full Stack / Backend) with printable PDFs
- **Command palette** — `Cmd/Ctrl+K` for navigation, `K` for the sidebar menu
- **Dark / light theme** — follows `prefers-color-scheme`, toggleable from the dock
- **Smooth scrolling** (Lenis) and blur-fade entrance animations
- **Analytics & view counters** — OpenPanel analytics and per-page view counts
- **Cal.com meeting booking** embedded in the contact section
- **Mobile-first responsive** layout with no horizontal overflow

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router) · [React 19](https://react.dev) · [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS v4](https://tailwindcss.com) with shadcn/ui-style components
- [Iconify](https://iconify.design) icons, bundled as JSON subsets — no runtime API calls
- [Lenis](https://lenis.darkroom.engineering/) smooth scroll · [cmdk](https://cmdk.paco.me) command palette · [react-markdown](https://github.com/remarkjs/react-markdown) + [Shiki](https://shiki.style)
- [pnpm](https://pnpm.io) for package management

## Getting Started

### Prerequisites

- Node.js **20.9+**
- pnpm **10** (pinned via the `packageManager` field — `corepack enable` or `npm i -g pnpm`)

### Setup

```bash
git clone https://github.com/x0lg0n/x0lg0n.tech.git
cd x0lg0n.tech
pnpm install
cp .env.example .env   # Windows: copy .env.example .env
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable                 | Required                | Description |
| ------------------------ | ----------------------- | ----------- |
| `VERCEL_ACCESS_TOKEN`    | Optional (primary)      | Personal access token (<https://vercel.com/account/tokens>) with the **Web Analytics** scope. Enables the primary analytics source, Vercel Web Analytics — read-only, no scopes needed. |
| `VERCEL_PROJECT_ID`      | Optional                | Vercel project id; falls back to `VERCEL_PROJECT_NAME`. |
| `VERCEL_PROJECT_NAME`    | Optional                | Vercel project slug (e.g. `x0lg0n-tech`) when you prefer a name over an id. |
| `VERCEL_TEAM_ID`         | Optional                | Team/slug id if the project belongs to a team. |
| `GITHUB_TOKEN`           | Optional (recommended)  | GitHub token for the `/api/contributions` route — avoids API rate limits and enables authenticated contribution searches. Public data only; **no scopes needed**: <https://github.com/settings/tokens> |
| `OPENPANEL_PROJECT_ID`   | Optional as a set        | OpenPanel project ID used by server-side analytics queries. |
| `OPENPANEL_CLIENT_ID`    | Optional as a set        | OpenPanel read/root API client ID; set this with the project ID and secret. |
| `OPENPANEL_CLIENT_SECRET` | Optional as a set       | OpenPanel read/root API client secret. |
| `SUPABASE_URL`           | Optional                | Supabase project URL. Enables the durable **all-time** counter behind the footer's views figure. |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional             | Supabase service-role key — server-side only, never exposed to the client. Set together with `SUPABASE_URL`. |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional              | Same Supabase project URL, exposed to the browser for **Realtime Presence**. Powers the live visitor facepile. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional         | Supabase anon/public key — safe for the client (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` works too; newer Supabase dashboards use that name). Set together with `NEXT_PUBLIC_SUPABASE_URL`; without both the facepile stays hidden. |
| `BEEHIIV_EMBED_URL`      | Optional                | Beehiiv publication/form URL for the footer's email form — submitting opens it with `?email=` appended. Without it the form shows a "launching soon" notice. |

The site runs with zero environment variables — with none set, the Site Analytics block simply stays hidden. The source chain in `src/lib/stats.ts` is **Vercel Web Analytics first, OpenPanel second**: set `VERCEL_ACCESS_TOKEN` alone for Vercel, or all three `OPENPANEL_*` variables together for the fallback (partial OpenPanel configuration is ignored). The browser-side OpenPanel client ID remains configured in `src/app/layout.tsx`.

#### All-time views (footer counter)

Vercel Web Analytics only keeps a **1-month** reporting window on Hobby (12 months on Pro — [pricing](https://vercel.com/docs/analytics/limits-and-pricing)), so an all-time total cannot be read back from the analytics API; it has to be accumulated somewhere durable. `/api/views` bumps a Supabase row per day and returns the running total, and the footer labels it `all-time`. Without Supabase it falls back to the 30-day analytics window and labels the figure `30d` — real data either way, never a fake number.

Run this once in the Supabase SQL editor to create the store:

```sql
create table if not exists public.site_views (
  day date primary key default now()::date,
  views bigint not null default 1
);

-- Bumps today's row and returns the all-time total in one round trip.
create or replace function public.record_site_view()
returns bigint
language plpgsql
as $$
declare
  total bigint;
begin
  insert into public.site_views (day, views)
  values (now()::date, 1)
  on conflict (day) do update set views = site_views.views + 1;

  select coalesce(sum(views), 0) into total from public.site_views;
  return total;
end;
$$;

-- Service-role key bypasses RLS; this denies anon/public access explicitly.
alter table public.site_views enable row level security;
```

#### Live visitor facepile (top-right corner)

The fixed facepile in the top-right shows identicons for everyone currently on the site; hovering one reveals that visitor's OS, browser, coarse location (`from Singapore`), the page they're viewing, and when they were last active. It runs on **Supabase Realtime Presence** — no tables, no writes: each open tab tracks an anonymous state (random per-tab id, no cookies, no PII) on a public channel and receives everyone else's state back. Copy the project's **Project URL** and **anon/public key** into `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the newer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` name works too); with them unset the widget renders nothing. Note `NEXT_PUBLIC_*` values are inlined at build time — restart `pnpm dev` (or redeploy on Vercel) after changing them. Location comes from Vercel's `x-vercel-ip-country` / `x-vercel-ip-city` edge headers via `/api/geo`, so it's absent in local dev.

### Production Build

```bash
pnpm build
pnpm start
```

## Project Structure

```
src/
├── app/                    # App Router routes
│   ├── page.tsx            #   composes the homepage sections in order
│   ├── blog/ projects/     #   blog + project pages (with [slug] routes)
│   ├── gallery/ work/      #   gallery and full work-history pages
│   ├── resume/             #   printable resume view
│   ├── rss.xml/ sitemap.ts #   generated feed + sitemap
│   └── api/                #   contributions, views, tweet-video endpoints
├── components/             # one folder per feature — no loose files at the root
│   ├── section/            #   page sections (homepage, work, resume…)
│   ├── layout/             #   app shell: navbar, footer, command palette, scroll
│   ├── theme/              #   palette provider/sidebar + light/dark toggle
│   ├── blog/               #   post card, page header, markdown + code block
│   ├── projects/           #   project card + like button
│   ├── resume/             #   variant switcher, work experience, avatar
│   ├── skills/             #   logo marquee + tech-stack grid
│   ├── metrics/            #   Site Analytics block
│   ├── contact/            #   meeting embed + social links
│   ├── gallery/            #   gallery grid
│   ├── contributions/      #   GitHub commits card
│   ├── ui/                 #   shared primitives (tag, kbd, icons, shadcn bits)
│   ├── charts/             #   chart toolkit used by metrics/
│   └── magicui/            #   animation primitives (BlurFade, etc.)
├── data/                   # ALL site content — edit these, not the components
│   ├── resume.tsx          #   profile, nav, skills, socials, work & education
│   ├── resume-variants.ts  #   resume variants (headline, summary, projects)
│   ├── projects.ts         #   featured projects
│   ├── posts.ts            #   blog posts (markdown)
│   ├── gallery.ts          #   gallery images
│   ├── feeds.ts            #   external feed items
│   └── *-icons.json        #   bundled devicon, logos, and simple-icons subsets
├── lib/                    # helpers (iconify registration, utils)
└── hooks/                  # shared hooks
public/                     # images, resume PDFs, QR code
```

## Customizing It for Yourself

1. **Content** — everything user-facing lives in `src/data/`. Start with `resume.tsx` (name, about, skills, social links, work history), then `projects.ts`, `posts.ts`, `gallery.ts`.
2. **Images & PDFs** — replace the files in `public/` (`me.jpg`, `resume/*.pdf`, `images/`).
3. **Sections** — reorder or remove homepage sections in `src/app/page.tsx`; each one lives in `src/components/section/`.
4. **Icons** — rendered through Iconify from bundled collection subsets (so there are no runtime API fetches). To add one:
   - pick a name on [iconify.design](https://iconify.design) (sets in use: `devicon`, `logos`, `simple-icons`);
   - regenerate the subset:
     ```bash
     curl "https://api.iconify.design/devicon.json?icons=<name1,name2>" > src/data/devicon-icons.json
     curl "https://api.iconify.design/logos.json?icons=<name1,name2>"   > src/data/logos-icons.json
     curl "https://api.iconify.design/simple-icons.json?icons=<name1,name2>" > src/data/simple-icons-icons.json
     ```
   - reference it from the data (see `SKILL_ICONS` in `skills-section.tsx` or the `icon` fields in `tech-stack-01.tsx`).

## Credits

- [Magic UI](https://magicui.design) — animation components
- [shadcn/ui](https://ui.shadcn.com) and the [@ncdai](https://ncdai.com) registry blocks
- [Iconify](https://iconify.design) for the [devicon](https://github.com/devicons/devicon) and [logos](https://icon-sets.iconify.design/logos/) icon sets
- [Lenis](https://lenis.darkroom.engineering/), [cmdk](https://cmdk.paco.me), [react-markdown](https://github.com/remarkjs/react-markdown), [Shiki](https://shiki.style)

## License

MIT — see [LICENSE](./LICENSE). Use it, fork it, make it yours.
