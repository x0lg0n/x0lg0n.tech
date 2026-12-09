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

| Variable        | Required             | Description                                                                                                                       |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`  | Optional (recommended) | GitHub token for the `/api/contributions` route — avoids rate limits and shows PR/issue data. Public data only; **no scopes needed**: <https://github.com/settings/tokens> |

The site runs with zero env vars — everything else (analytics client ID, etc.) is configured in code.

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
├── components/
│   ├── section/            # one component per homepage section
│   ├── magicui/            # animation primitives (BlurFade, etc.)
│   └── ui/                 # shared UI primitives
├── data/                   # ALL site content — edit these, not the components
│   ├── resume.tsx          #   profile, nav, skills, socials, work & education
│   ├── resume-variants.ts  #   resume variants (headline, summary, projects)
│   ├── projects.ts         #   featured projects
│   ├── posts.ts            #   blog posts (markdown)
│   ├── gallery.ts          #   gallery images
│   ├── feeds.ts            #   external feed items
│   └── *-icons.json        #   bundled Iconify icon subsets
├── lib/                    # helpers (iconify registration, utils)
└── hooks/                  # shared hooks
public/                     # images, resume PDFs, QR code
```

## Customizing It for Yourself

1. **Content** — everything user-facing lives in `src/data/`. Start with `resume.tsx` (name, about, skills, social links, work history), then `projects.ts`, `posts.ts`, `gallery.ts`.
2. **Images & PDFs** — replace the files in `public/` (`me.jpg`, `resume/*.pdf`, `images/`).
3. **Sections** — reorder or remove homepage sections in `src/app/page.tsx`; each one lives in `src/components/section/`.
4. **Icons** — rendered through Iconify from bundled collection subsets (so there are no runtime API fetches). To add one:
   - pick a name on [iconify.design](https://iconify.design) (sets in use: `devicon`, `logos`);
   - regenerate the subset:
     ```bash
     curl "https://api.iconify.design/devicon.json?icons=<name1,name2>" > src/data/devicon-icons.json
     curl "https://api.iconify.design/logos.json?icons=<name1,name2>"   > src/data/logos-icons.json
     ```
   - reference it from the data (see `SKILL_ICONS` in `skills-section.tsx` or the `icon` fields in `tech-stack-01.tsx`).

## Credits

- [Magic UI](https://magicui.design) — animation components
- [shadcn/ui](https://ui.shadcn.com) and the [@ncdai](https://ncdai.com) registry blocks
- [Iconify](https://iconify.design) for the [devicon](https://github.com/devicons/devicon) and [logos](https://icon-sets.iconify.design/logos/) icon sets
- [Lenis](https://lenis.darkroom.engineering/), [cmdk](https://cmdk.paco.me), [react-markdown](https://github.com/remarkjs/react-markdown), [Shiki](https://shiki.style)

## License

MIT — see [LICENSE](./LICENSE). Use it, fork it, make it yours.
