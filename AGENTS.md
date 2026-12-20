<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Sathira's Grotto

This repository rebuilds Sathira's Grotto: a light-only, statically exported Next.js blog for https://sathirak.com. Keep the public site the same product as before: home, bio, devlog, MDX posts, RSS, sitemap, and Open Graph images.

Work in `/Users/sathira/Projects/sathirak-new-rewrite` on branch `new-rewrite`. Leave the original checkout at `/Users/sathira/Projects/sathirak` alone.

## Development

Run the dev server from the Nix flake:

```bash
nix develop --command bash -lc 'npm run dev'
```

The flake uses `nixos-26.11` and Node 26. The app uses npm. The dev server is `http://localhost:3000`.

Use these commands:

- `npm run check` — lint, typecheck, and format check
- `npm run build` — static export to `out/`
- `npm start` — serve `out/`

Do not open Safari. The site owner checks the running app in Helium.

## Structure

Pages, components, and data each have their own place.

```
app/                      pages, layouts, metadata, and route handlers
  layout.tsx
  page.tsx
  globals.css
  fonts.ts
  bio/page.tsx
  devlog/page.tsx
  devlog/[slug]/page.tsx
  feed.xml/route.ts
  robots.ts
  sitemap.ts
  opengraph-image.tsx
  creator/                local writing pages, excluded from the public export

components/               reusable UI only
  layout/                 Header, Footer
  home/                   homepage pieces such as FeaturedPost and PostCard
  bio/
  devlog/                 post pieces such as ContentHeader
  mdx/                    MDX renderers
  icons/                  UI icon exports
  creator/                local writing UI

lib/                      non-UI code
  posts.ts                load posts, slugs, dates, reading time
  format.ts

public/
  content/<slug>/         main.mdx and post assets
  favicon/                favicon set and manifest
  assets/                 logo and other site images

mdx-components.tsx        required at the repo root by @next/mdx
```

Rules:

- Put every route in `app/`. A `page.tsx` owns that page's metadata, data loading, and composition.
- Put reusable UI in `components/`, grouped by the area that owns it.
- Put content loading and formatting in `lib/`.
- Keep page-only markup in the page file until a second page needs the same UI.
- Import component and lib files directly. Skip barrel `index.ts` files.
- Keep the repository root limited to files that tools load by convention.
- Keep Server Components as the default. Add `"use client"` only for interaction.

## Skills

Read the matching skill before doing that kind of work.

Use these:

- Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code
- `vercel-react-best-practices` when writing or reviewing React and Next.js code
- `vercel-composition-patterns` when designing reusable component APIs
- `web-design-guidelines` when reviewing UI, accessibility, or interaction
- `writing-guidelines` when reviewing docs or site prose
- `next-performance` and `next-bundle-optimizer` when diagnosing slow loads or heavy client JavaScript
- `vercel-react-view-transitions` only when adding route or UI transitions
- `frontend-design` only when inventing a new visual direction; this site already has a brand
- `improve` only when asked for an audit or implementation plan

Do not use these on this static export:

- `next-cache-components-adoption`
- `next-cache-components-optimizer`
- `next-partial-prefetching-adoption`
- `next-partial-prefetching-optimizer`

Cache Components and Partial Prefetching are unsupported with `output: "export"`.

`next-dev-loop` expects `agent-browser`. Prefer the Next.js MCP tools on the running dev server. Do not open Safari.

`storm-concurrency` is for the Next.js test harness, not this site.

## Packages

Install the latest stable release and pin the exact version. Keep `@types/node` on major 26.

Already in use:

- `next`, `react`, `react-dom`
- `react-useanimations`
- `tailwindcss`, `@tailwindcss/turbopack`
- `typescript`, `oxlint`, `oxfmt`, `tsrs`
- `simple-git-hooks`, `serve`

Add these when rebuilding the blog:

- `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`
- `shiki` for code highlighting
- `katex`, `remark-math`, `rehype-katex` for math
- `@phosphor-icons/react` for UI icons
- Red Hat Text and Red Hat Mono, through `next/font`, on every OS
- `date-fns` for dates
- `@tailwindcss/typography` if post prose needs it
- `@next/third-parties` only if Google Tag Manager stays

Add TipTap packages only when rebuilding the local creator.

Do not add:

- ESLint, Biome, or pnpm
- Lucide or Apple SF Symbols
- dark-mode tooling

Add `@phosphor-icons/react` when the site needs UI icons, and import those through `components/icons`. The GitHub and X links use hover-animated icons from `react-useanimations`. The site uses Red Hat Text for UI and body text, and Red Hat Mono for code, on every OS. Site PNG icons, including the logo and favicons, are circles.

## Code quality

- Use the latest stable version of every tool and package.
- Use NixOS 26.11. Never use `nixos-unstable`.
- Keep the site light-only.
- Keep the public site a static export: `output: "export"`, `trailingSlash: true`, and unoptimized images.
- Prefer the smallest design that still rebuilds the existing site.
- Name things for the page, component, or lib file that owns them.
- Keep functions and components focused on one job.
- Derive state during render. Do not mirror props into state.
- Fetch and read content on the server.
- Keep client JavaScript limited to real interaction.
- Make invalid states unrepresentable with TypeScript.
- Handle missing posts and empty lists explicitly.
- Run `npm run check` before considering a change done.
- Do not commit unless asked. Commit only as `Sathira Kulathunga <sathira@getren.xyz>`.
