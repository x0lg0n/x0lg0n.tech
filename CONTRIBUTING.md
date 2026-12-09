# Contributing

Thanks for your interest in improving this portfolio site! Issues and pull requests are welcome — whether it's a bug fix, a typo, or an idea for a new section.

## Getting Started

Follow the [README](./README.md) to get a local dev server running:

```bash
pnpm install
pnpm dev
```

## Making Changes

- **Content lives in `src/data/`** — most improvements (copy, projects, blog posts, icons) should edit data files, not components.
- **Sections are self-contained** — homepage sections live in `src/components/section/` and are composed in `src/app/page.tsx`.
- **Icons** are bundled Iconify subsets (see the "Customizing It for Yourself" section of the README) — no runtime API calls.

## Before Submitting a PR

Run the checks and make sure they pass:

```bash
pnpm lint
npx tsc --noEmit
pnpm build
```

Keep pull requests focused — one idea per PR — and describe what changed and why.

## Reporting Bugs

Open an issue with:

1. What you expected vs. what happened
2. Steps to reproduce
3. Browser/OS if it's a visual issue (a screenshot helps)

## Code of Conduct

Be respectful and constructive. This is a personal project — let's keep it friendly.
