# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

`astro-whono` is a minimal two-column Astro theme for personal writing. It ships as a static site for production, but bundles a **local-only Admin Console** (`/admin`) for managing theme settings, content, and image assets during development. Node `>=22.12.0` is required (`.nvmrc`).

## Commands

```bash
npm run dev            # start dev server (server output, Admin Console enabled) at :4321
npm run dev:clean      # clear Vite cache, then dev
npm run build          # static production build → dist/
npm run preview        # preview the production build
npm run check          # astro check + admin↔content source-boundary check (no full test run)
npm run test           # vitest run (all tests under tests/**/*.test.ts)
npm run verify         # check + test + build — the full pre-release gate (alias: ci, ci:core)
npm run new:bit        # scaffold a new bits draft
```

Run a single test file or filter:

```bash
npx vitest run --config ./vitest.config.ts tests/content.test.ts
npx vitest run --config ./vitest.config.ts -t "draft"
```

Maintainer / boundary checks (only when touching the relevant subsystem — most run inside a temp production build):

```bash
npm run build && npm run check:markdown-smoke   # after changing markdown rendering, article styles, or code-block toolbar
SITE_URL=https://your-domain npm run build && SITE_URL=https://your-domain npm run check:prod-artifacts
npm run check:preview-admin                      # only when changing /admin/** or /api/admin/**
npm run check:admin-editor-emoji-boundary
npm run audit:prod                               # before release / after dependency changes
```

## Critical architecture

### Dev/prod output split — the Admin Console is a development-only surface

`astro.config.mjs` switches `output` based on `NODE_ENV`:
- **Dev (`output: 'server'`)**: the Svelte integration is enabled, `/api/admin/**` endpoints handle reads/writes, and the Admin Console is fully interactive.
- **Production (`output: 'static'`)**: Svelte is dropped, `/admin/` becomes a read-only public Overview (or a hidden-state message, per theme settings), other admin subroutes show a local-dev notice, and `/api/admin/**` is **not** a production API.

When changing admin behavior, always consider both modes. `import.meta.env.DEV` guards exist throughout (e.g. the `existsSync` content-presence filter in `src/lib/content.ts`).

### Admin ↔ public-content source boundary (enforced by `npm run check`)

This is the single most important invariant. There are **two parallel content layers** that must not cross:
- **Public content layer** — `src/lib/content.ts`, `src/lib/bits.ts`, and `astro:content` collection queries (`getPublished`, `getSortedEssays`, `getBitSlug`, `CollectionEntry`, etc.). Used by public pages.
- **Admin content layer** — `src/lib/admin-console/**` and `src/pages/api/admin/content/**`, which read/write content **source files directly** via a source-file index (`content-source-index.ts`), not via `astro:content`.

`scripts/check-admin-content-source-boundary.mjs` fails the build if admin-console or admin-content-API files import the public content modules or reference public content query/entry symbols. Do **not** wire admin code through `astro:content`; use the admin source-index layer instead.

### Dual markdown rendering pipeline (public build vs. admin live preview)

Two renderers must stay behaviorally aligned and share the same sanitize schema:
- **Public**: configured via `markdown:` in `astro.config.mjs` → `createPublicMarkdownConfig` in `src/plugins/markdown-pipeline.mjs` (uses Astro's built-in GFM/Smartypants + project remark/rehype plugins + Shiki).
- **Preview**: `src/lib/admin-console/preview.ts` builds a standalone `unified` pipeline (explicit `remark-gfm`/`remark-smartypants`/`@shikijs/rehype`) reusing the **same** `createProjectMarkdown*Plugins` and `sanitize-schema.mjs`.

`src/plugins/markdown-pipeline.mjs` declares the contract explicitly: `markdownFeatureContract`, `previewMarkdownRehypeSegments`, and `markdownRenderingDifferences` document every feature (callout, math, about-directives, code-block, gfm, smartypants) and the small accepted public/preview differences (e.g. heading-id vs `data-admin-outline-key`). The contract is asserted by `tests/markdown-pipeline-contract.test.ts`; the rendered-output contract by `npm run check:markdown-smoke` against `/checks/markdown-smoke*` pages. **Touching markdown rendering means updating both renderers, the contract object, and these checks together.**

Custom markdown plugins live in `src/plugins/`: `remark-callout.mjs`, `about-directives.mjs` (about-page-only `:::` directives), `rehype-markdown-math-boundary.mjs` (protects math nodes across `rehype-raw`/sanitize), `sanitize-schema.mjs` (shared allowlist), `shiki-toolbar.mjs` (code-block copy toolbar).

### Content collections & routing

Collections are defined in `src/content.config.ts` with Zod schemas: `essay`, `bits`, `memo` (single page), `about` (single page). Key rules:
- **Slugs**: `src/utils/slug-rules.ts` governs the public slug. Default slug is the flattened content path (`2024/my-post` → `2024-my-post`); a frontmatter `slug` overrides it. Slug uniqueness is enforced at build time (`assertUniqueEssaySlugs`); reserved slugs colliding with static routes are a second defense in `getVisibleEssays`/`getArchiveEssays`.
- **Canonical detail route** is `/archive/[slug]`; `/essay/[slug]` is a compatibility redirect.
- **Archive** is derived from essays (`archive: true` frontmatter, default true). `draft: true` hides an entry from lists/RSS in production but keeps it visible in local preview.
- Essay dates are validated/normalized in the schema `transform` (`src/utils/date-only.ts`): `date`, optional `publishedAt`, optional `updatedAt` (must be ≥ `date`).
- **Bits image sources** (`images[].src`) and avatars are normalized/validated to relative `public/**` paths or `https://` URLs only — see `src/lib/bits-image-source.ts` and `normalizeBitsAvatarPath` in `src/utils/format.ts`.

### Theme settings (layered config)

`src/lib/theme-settings.ts` resolves settings with a `new > legacy > default` precedence. The "new" source is `src/data/settings/*.json` (`site`, `ui`, `shell`, `home`, `page`), written by `/admin/theme/` saves. "Legacy" falls back to `site.config.mjs`. These JSON files do **not** exist until the first save, so forks keep working without migration. `site.config.mjs` also holds `SITE_URL` handling and page-size constants.

### `SITE_URL` and base path

`site.config.mjs` reads `SITE_URL` (trailing slash stripped); when unset it falls back to `example.invalid` and **skips sitemap generation + the robots `Sitemap:` line**, and omits canonical/og URLs. Always set `SITE_URL=https://your-domain` for production builds. `ASTRO_WHONO_BASE_PATH` sets a deployment sub-path (normalized to `/segment/`). `trailingSlash: 'always'`.

### Motion & animation (public surfaces)

Public motion is **restrained/editorial** and **CSS-first with zero animation dependencies**. Do not add Framer Motion (React-only; the prod site is React-less `static`) or Motion One / any JS animation runtime. Scroll reveals use a hand-rolled `IntersectionObserver` (same pattern as `scripts/lightbox.ts`, `bits-search.ts`, `sidebar-floating-actions.ts`), not a library.

Non-negotiable invariants:
- **No-JS / crawler safety.** Reveal hidden start-states (`opacity:0` + `translateY`) must be scoped under `html.js`. The `js` class is set pre-paint by the existing inline script in `BaseLayout.astro` (alongside `data-theme`). No `js` class ⇒ content is always visible. Never ship a reveal that hides content by default.
- **Reduced-motion.** A single `@media (prefers-reduced-motion: reduce)` block in `global.css` resets all reveal states to visible and removes entrance movement. Honor it for every new animation.
- **Prose is never revealed.** No per-paragraph/scroll reveal inside article body, the About page, or memo prose. Memo/home use a one-shot on-load group reveal of the header region only.
- **Timing tokens.** Durations/easings are CSS custom properties in `global.css` (`--motion-duration-*`, `--motion-ease`); reference them rather than hardcoding.
- **Theme-switch transition** is scoped via a `.theme-transition` class toggled only during a theme change — never a global `transition: all`.

Reveal scope by surface: home hero (CSS on-load) · archive index/tag/paginated + essay index + bits + projects grid (JS scroll reveal per card) · memo (CSS on-load group reveal, prose static) · article body + about (no reveal). Hover/focus/active micro-interactions are pure CSS, always-on (not `js`-gated).

## Layout of `src/`

- `pages/` — routes. `pages/api/admin/**` are dev-only endpoints. `pages/checks/**` are markdown-smoke fixture pages.
- `components/` — Astro components; `components/admin/**` is the Admin Console UI, with Svelte editors under `components/admin/editor/**` (essay/bits/fixed-page/emoji/markdown).
- `lib/` — public domain logic; `lib/admin-console/**` — admin domain logic (the source-boundary layer).
- `scripts/` — **client-side** TS modules (sidebar, lightbox, search, theme toggle, admin console clients). Not to be confused with repo-root `scripts/` (Node build/check tooling).
- `plugins/` — markdown pipeline + custom remark/rehype plugins.
- `utils/`, `data/settings/`, `styles/`, `layouts/` (`BaseLayout`, `ArticleLayout`).

## Conventions

- TypeScript extends `astro/tsconfigs/strictest`. Import alias `@/*` → `src/*`.
- Tests live in top-level `tests/`, run on Node environment via Vitest. They test `lib/`, `plugins/`, `utils/`, and admin-console logic directly — there are no browser/E2E tests; the smoke and preview-admin boundary scripts cover rendered output and dev/prod admin behavior.
- The README (`README.md` / `README.en.md`) is the user-facing source of truth for content authoring (frontmatter fields, image placement, deployment); consult it before changing content-authoring contracts.
