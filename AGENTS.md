<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project: x0lg0n.tech portfolio

Personal portfolio site of Siddhartha Kunwar. Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4, managed with pnpm.

## Commands

| Command              | Purpose                                    |
| -------------------- | ------------------------------------------ |
| `pnpm dev`           | Dev server on localhost:3000               |
| `pnpm lint`          | ESLint — must pass                         |
| `npx tsc --noEmit`   | Type check — must pass                     |
| `pnpm build`         | Production build — must pass before commit |

## Layout

- `src/app/page.tsx` composes the homepage; each section is one file in `src/components/section/`.
- `src/data/` holds ALL user-facing content (`resume.tsx`, `resume-variants.ts`, `projects.ts`, `posts.ts`, `gallery.ts`, `feeds.ts`). Edit data files, not components, when changing copy or listings.
- `src/lib/iconify.ts` registers bundled Iconify icon collections.

## Conventions & Gotchas

- **`addCollection()` from `@iconify/react` is client-only.** Only import `@/lib/iconify` from components that start with `"use client"` — importing it from a server component crashes SSR ("Attempted to call addCollection() from the server").
- **Icons are bundled, never fetched at runtime.** They live as collection JSON subsets in `src/data/devicon-icons.json`, `src/data/logos-icons.json`, and `src/data/simple-icons-icons.json`. Regenerate with the `curl` commands documented in `src/lib/iconify.ts`, and keep the icon names referenced by `SKILL_ICONS` (skills-section) and the `icon` fields (`tech-stack-01.tsx`) inside those subsets.
- **Dark-mode icon legibility:** black brand logos (Rust, Express, Next.js, AWS) get flipped to white via `darkIconClass()` in `src/lib/iconify.ts`. If you add another black-on-transparent logo, add it to that map.
- Content is configured for the owner (name, links, analytics client ID in `layout.tsx`) — when forking, replace those in `src/data/` and `src/app/layout.tsx`.

