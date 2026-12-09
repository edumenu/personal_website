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
- **Canonical detail route** is `/blog/[slug]`. The list lives at `/blog/` (tag, pillar and page routes beneath it). `/archive/**` (the theme's original path) and `/essay/[slug]` are compatibility redirects; `/archive/rss.xml` still serves the blog feed. Internal ids stay `archive` (nav id, `page.archive` settings, `TagScope`) — only URLs changed, via `getTagPath` and `SIDEBAR_HREFS`.
- **Archive** is derived from essays (`archive: true` frontmatter, default true). `draft: true` hides an entry from lists/RSS in production but keeps it visible in local preview.
- Essay dates are validated/normalized in the schema `transform` (`src/utils/date-only.ts`): `date`, optional `publishedAt`, optional `updatedAt` (must be ≥ `date`).
- **Bits image sources** (`images[].src`) and avatars are normalized/validated to relative `public/**` paths or `https://` URLs only — see `src/lib/bits-image-source.ts` and `normalizeBitsAvatarPath` in `src/utils/format.ts`.

### Theme settings (layered config)

`src/lib/theme-settings.ts` resolves settings with a `new > legacy > default` precedence. The "new" source is `src/data/settings/*.json` (`site`, `ui`, `shell`, `home`, `page`), written by `/admin/theme/` saves. "Legacy" falls back to `site.config.mjs`. These JSON files do **not** exist until the first save, so forks keep working without migration. `site.config.mjs` also holds `SITE_URL` handling and page-size constants.

### `SITE_URL` and base path

`site.config.mjs` reads `SITE_URL` (trailing slash stripped); when unset it falls back to `example.invalid` and **skips sitemap generation + the robots `Sitemap:` line**, and omits canonical/og URLs. Always set `SITE_URL=https://your-domain` for production builds. `ASTRO_WHONO_BASE_PATH` sets a deployment sub-path (normalized to `/segment/`). `trailingSlash: 'always'`.

### Public layout: the Bento shell

Public pages render in a **Bento shell** (`BaseLayout.astro`, non-admin branch): a top bar (`SiteNav.astro` — brand mark, pill nav Home · Blog · Projects · About, theme toggle), a `.page` frame capped at `--max`, and a footer. The top bar's bottom margin is the `--nav-gap` token (`clamp(32px, 4.5vw, 52px)`, user-approved on 2026-12-08) — change it there, not per page. Every page is composed from `Tile.astro` inside a 12-column `.bento` grid (`span`/`rows`/`tone` props; `index` sets `--i` for the stagger). Home, About and the 404 page use one centered 760px column (`.home-column`) instead of the full grid; on Home only the intro is a tile — the "Latest guides" list below it is plain flow (`.home-guides`, hairline rows, stretched title links, burgundy "All guides" button). **About has no tiles at all** (modelled on aurorascharff.no/about): an "About me" heading, the portrait `src/assets/aboutMe.jpg` rendered through `astro:assets` `<Image>` and floated right beside the prose (stacks above it under 600px), the Markdown body from `src/content/about/index.md` (plain paragraphs: greeting, three paragraphs, a closing invitation — no friend/FAQ/contact directives, though the pipeline still supports them), then a hairline and a GitHub + LinkedIn link row that is hard-coded in `src/pages/about/index.astro` (the home page and footer keep reading the shared social settings). List pages (Blog, tag, pillar, Essays) are a **shelf**: `.shelf` overrides the 12-column grid with its own two columns — the fluid stream on the **left** and a fixed 312px sticky rail on the **right** (`ShelfRail.astro` — title, always-open search, pillar switch, topics with count bars, RSS; it stays first in the DOM and is placed with grid lines, so phones read title → search → list), separated by a 44px column gap (wider than the rail tiles' 26px inset, so the untiled stream reads as its own column; the lead's 28px top padding puts its label on the rail title's first line; below 900px the shelf stacks with a 28px row gap) — the stream being a **plain ordered list** (`<ol class="guide-stream">`) of `GuideCard.astro` entries — not tiles. Entries are hairline-separated `<li>`s whose title link is stretched over the whole item; `variant="lead"` (the newest guide on the unfiltered first page only) is set large with a label, serif standfirst and the page's one primary button, then closes with a heavier rule; `variant="row"` puts topic/date/read time in a fixed left column. Every tag is visible in the rail, so there is no tag picker dialog. The search field has no toggle; `entry-search.ts` treats a toggle-less search as always open. On the article page only the **side column** is tiled: the header (`ArticleHero.astro`, plain `<header>` opening with an arrow-left "All guides" back link to the list) and the prose body (`.article-body`) are ordinary flow in the 8-column half, separated by a hairline. The side column holds a table of contents (built from `render(entry).headings`, h2/h3 only, hidden below 900px), the related list, and prev/next. Shell + tile primitives live in `src/styles/components/bento.css`; page-private tile content in `home.css` / `article-page.css` / `about.css`. Home greeting/focus lines and the guide-list heading live in `src/data/home.ts`; the intro paragraph itself is the Admin Console `home.introLead` setting. The Admin Console keeps the legacy two-column sidebar shell (`body.admin-page`) — `layout.css` / `lists.css` still carry that chrome plus the list-filter and tag-picker UI, so leave them intact.

**Palette ("Deep Teal"):** identity colours Deep Teal `#0b3d3e`, Turquoise `#2ec4b6`, Sky Mist `#e7fbfa`, plus a burgundy scale `--burgundy-900…500` (`#230b06` → `#9a3335`), all as tokens in `global.css` (`:root` light, `:root[data-theme="dark"]` dark). Light: a faint cool **off-white** ground (`#f6f9f8`, user-approved over pure white) under white tiles that carry a resting shadow (`--shadow-rest`) and a quiet hairline (`--border #dde9e8`), Deep Teal text. Dark: `#062b2c` ground, Deep Teal tiles, Sky Mist text, no resting shadow. **Three tile weights** (`Tile.astro` `tone`): standard (white + shadow), `soft` (the one Sky Mist / `#134f4d` hero tile per page: home intro, featured project, 404) and `flat` (tile-2, no border, 12px radius: rail topics, TOC, prev/next). Roles: `--accent` (turquoise) is decorative only in light (favicon disc, 404 numeral); data fills (count bars, progress line) and accent text use `--accent-text`, which is turquoise itself in dark. `--secondary*` (burgundy-600 light / burgundy-500 dark, `--secondary-hover`, `--secondary-fg`, `--secondary-text` = burgundy in light, warm sand `#f0c9a8` in dark) is the **interaction accent**: `--ink`/`--ink-fg`/`--ink-hover` alias it for the primary button (one per page where there is a call to action: Home "All guides", blog lead, featured project, 404; About deliberately has none), `--ring` aliases it for focus, and **every hover state is burgundy** (text hovers → `--secondary-text`; chip/pagination/social-disc hover fills → `--secondary`; hovered linked tiles warm their border to 45% `--secondary`). The article Keep-reading tile is a compact white tile with a burgundy top edge (in dark it sits on `--tile-2`, the same surface as the contents tile, and keeps the edge), not an inverted block. Turquoise is never a hover or focus colour. Rest-state inversions in teal (`--text` on `--bg`) mean "you are here" (active nav pill, active chip, active pillar segment, brand mark) and always pair with a non-colour cue (weight, the active topic's 3px rule); burgundy means "go here". Accessibility floors: `--faint` is real text and holds 4.5:1 (`#587776` / `#86b0ac`); `--control-border` (`#6e908f` / `#5f8f8c`) edges the search field and other interactive boundaries at 3:1 while `--border` stays decorative. Semantic tokens `--warning` (amber), `--info` (blue), `--danger` (burgundy) belong to callouts only; `--highlight` (`#f5d76e` at 35%) is text selection and `<mark>`. Code blocks use the palette-aligned Shiki themes in `src/plugins/shiki-theme-deep-teal.mjs` (burgundy keywords, teal strings, amber numbers), shared by both renderers through `markdownShikiThemes`. No literal colours in component CSS — derive with `color-mix()` from tokens. The full token sheet, contrast pairs, component recipes and the shadcn variable mapping live in the "Deep Teal" Design System artifact (see memory); the page-by-page audit that produced these rules is the "Deep Teal Colour Audit" artifact. `sidebar-theme.ts` syncs the `theme-color` meta to `--bg`.

**Typography:** Hanken Grotesk (variable) for UI, navigation, headings and metadata (`--font-sans`); Source Serif 4 (variable) for long-form prose (`--font-serif`, used by `.prose` and the About body); IBM Plex Mono 400 for code only. All self-hosted from `public/fonts/` (latin subsets from @fontsource). `--font-readable` / `--font-copy` are aliases (serif / sans) kept for the admin console.

### Motion & animation (public surfaces)

Public motion is **restrained and CSS-first with zero animation dependencies**. Do not add Framer Motion (React-only; the prod site is React-less `static`) or Motion One / any JS animation runtime.

Non-negotiable invariants:
- **No-JS / crawler safety.** The only entrance motion is the tile stagger (`html.js .bento--stagger > .tile`, plus the untiled `.article-hero`, `.article-body`, the home page's `.home-guides` and the list page's `.guide-stream`, which each enter as one block; `tile-in` keyframes). Its hidden start state is scoped under `html.js`, which the inline script in `BaseLayout.astro` adds pre-paint (alongside `data-theme`). No `js` class ⇒ content is always visible. Never ship a reveal that hides content by default.
- **Reduced-motion.** A single `@media (prefers-reduced-motion: reduce)` block in `global.css` disables the stagger, the status pulse, and tile/chip/button transitions. Honor it for every new animation.
- **Prose is never revealed.** No per-paragraph/scroll reveal inside article body, the About page, or memo prose. The article page staggers its header, body and side tiles once on load; the prose inside is static.
- **Timing tokens.** Durations/easings are CSS custom properties in `global.css` (`--motion-duration-fast`, `--motion-duration`, `--motion-duration-slow`, `--motion-ease`); reference them rather than hardcoding.

Hover/focus/active micro-interactions (tile lift on `.tile--link`, chip/button inversions) are pure CSS, always-on (not `js`-gated).

**Nav pill glide.** `bento.css` opts public pages into cross-document view transitions (`@view-transition { navigation: auto }`) with the root cross-fade disabled, so the only thing that animates on a same-origin navigation is the active nav pill (`view-transition-name: nav-pill`) sliding to its new item. It is CSS-only and progressive (browsers without the feature just navigate); the reduced-motion block sets `navigation: none`. Keep exactly one `aria-current="page"` nav link per page.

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
