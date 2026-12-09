# Edem Dumenu — Engineering

[![Node](https://img.shields.io/badge/Node-%3E%3D22.12.0-81A1C1?style=flat&labelColor=2E3440&logo=nodedotjs&logoColor=ECEFF4)](#requirements)&nbsp;&nbsp;[![Astro](https://img.shields.io/github/package-json/dependency-version/astro?style=flat&label=Astro&labelColor=2E3440&color=BC52EE&logo=astro&logoColor=ECEFF4)](https://docs.astro.build/)&nbsp;&nbsp;[![License](https://img.shields.io/badge/License-MIT-4C566A?style=flat&labelColor=2E3440&logo=opensourceinitiative&logoColor=ECEFF4)](LICENSE)

My personal site and engineering notebook — notes, tips, and things worth writing down from building and learning. Built on Astro as a fast, static, two-column reading site.

- Live: <https://edemdumenu.com>
- Source: <https://github.com/edumenu/personal_website>

The site ships as a fully static build for production, and bundles a **local-only Admin Console** (`/admin`) for managing settings, content, and images while writing.


## Requirements

- Node.js `>=22.12.0` (see `.nvmrc`)


## Quick start

```bash
npm install       # or: npm ci   (repeatable install)
npm run dev       # local dev server at http://localhost:4321
npm run build     # static production build → dist/
npm run preview   # preview the production build
```

Common commands:

- `npm run dev` — start the local dev server (Admin Console enabled)
- `npm run build` — generate the static site
- `npm run preview` — preview the production build
- `npm run new:bit` — scaffold a new bits draft
- `npm run verify` — full pre-release gate (`check` + `test` + `build`)


## Admin Console (`/admin`)

A local, development-only surface for running the site — site overview, theme settings, content editing, and image management. It is fully interactive only under `npm run dev`; production builds are static output where `/admin/` is at most a read-only overview and `/api/admin/**` is not a live API.

| Route | Purpose |
| :--- | :--- |
| `/admin/` | Site overview |
| `/admin/theme/` | Site info, sidebar, home, inner-page copy, socials, footer |
| `/admin/content/` | Create/edit essays, bits, memo, and the about page (with live preview) |
| `/admin/images/` | Image browser and path helper |
| `/admin/data/` | Settings snapshot export / import |
| `/admin/checks/` | Diagnostics and pre-release checks |

Theme settings are written to `src/data/settings/*.json` on first save, layered as `settings > legacy (site.config.mjs) > default`. There is no migration step — the JSON files are created on demand.


## Content and writing

### Collections and routes

- **Essay** — `src/content/essay/**`
- **Bits** — `src/content/bits/**` (short-form posts)
- **Memo** — `src/content/memo/index.md` (single page)
- **About** — `src/content/about/index.md` (single page)
- **Archive ("Blog")** — generated from essays via the `archive` field

Nav surfaces **Blog** and **About**. The canonical detail route is `/blog/[slug]` (`/archive/**` and `/essay/[slug]` stay as compatibility redirects). Free-form tags drive the blog's tag filter; the canonical topic order lives in `src/lib/topics.ts`.

Draft rules:

- `draft: true` on an essay/bit is visible locally but excluded from production builds, RSS, and public lists.
- `src/content/memo/index.md` must not be a draft — a draft memo aborts the build to avoid rendering an empty `/memo/`.

### Image assets

- **In-article images** — prefer `src/content/**` or `src/assets/**` so Astro optimizes them at build.
- **Bits images** — place under `public/bits/**`, reference by path, e.g. `bits/demo-01.webp`.
- **Avatars** — place under `public/author/**`, reference by path, e.g. `author/avatar.webp`.
- **Home hero** — accepts `src/assets/**`, `public/**`, or an `https://` URL.
- Use `public/**` for anything that needs a direct public URL or should skip Astro processing.

### Essay frontmatter

```yaml
title: My Post
date: 2026-01-01        # YYYY-MM-DD, drives archive grouping/ordering/display
draft: false            # hidden from lists/RSS in production (visible locally); default false
archive: true           # false excludes it from /archive and the archive feed; default true
slug: optional          # defaults to the flattened path (2024/my-post → 2024-my-post)
badge: optional         # list badge; primary topic works well here
tags: [aws, terraform]  # free-form
publishedAt: optional   # precise publish time, e.g. 2026-01-01T12:00:00Z
updatedAt: 2026-01-02    # optional; must be ≥ date; shows an "Updated on" label when set
description: optional    # SEO/OG meta description only — does not affect list excerpts
```

- List excerpts are generated from content; use `<!-- more -->` to set the split point.
- Legacy ISO 8601 datetimes are accepted and normalized to `YYYY-MM-DD` for display.

### Bits frontmatter

```yaml
date: 2026-01-01T12:00:00Z   # generator outputs local timezone
tags:
  - loc:Accra                # location tag (loc:<place>); only the first is shown
  - reading
images:
  - src: bits/demo-01.webp   # bits/... path or https:// URL
    width: 800               # optional; helps reduce layout shift
    height: 800
# author:                    # optional per-bit override of the default author
#   name: Edem Dumenu
#   avatar: author/avatar.webp
```

The default bits author/avatar come from Theme Console (`page.bits.defaultAuthor`), falling back to `site.author` / `site.authorAvatar` in `site.config.mjs`.

### Writing conventions

- **Callout** — `:::note[Title] … :::` (`note` / `tip` / `info` / `warning`); `data-icon="none"` hides the icon.
- **Figure** — `figure.figure > (img|picture) + figcaption.figure-caption?`; size/align modifiers `figure--sm/md/lg/full`, `figure--left/center/right`.
- **Gallery** — `ul.gallery > li > figure > …`; optional `cols-2` / `cols-3`.
- **Math** — double-dollar only: inline `$$x$$`, block `$$ … $$`.
- **Quote / pullquote** — standard `blockquote` (optional `cite`); `blockquote.pullquote` for emphasis.
- **Code blocks** — copy toolbar and line numbers are added at build time.


## Fonts

Self-hosted, pre-subsetted WOFF2 (latin) from [`@fontsource`](https://fontsource.org/), licensed under the SIL Open Font License 1.1 (see `public/fonts/LICENSE-fonts.txt`):

- **IBM Plex Mono** (400 / 400 italic / 500 / 600 / 700) — the single face for prose, UI chrome, and code

No font build step is required — the files ship in `public/fonts/`. The `npm run font:*` scripts are retired no-ops kept for compatibility. To update a face, re-download the woff2 from the jsDelivr `@fontsource` CDN and replace the file (details in `scripts/font-subset.mjs`).


## RSS

- `/rss.xml` — default feed (same items as the blog feed)
- `/blog/rss.xml` — blog feed (`/archive/rss.xml` serves the same feed for existing subscribers)
- `/essay/rss.xml` — essay feed


## Deployment

Any static host works — the production build is plain `dist/`. Target host: **AWS S3 + CloudFront** (served over HTTPS via ACM).

```bash
SITE_URL=https://edemdumenu.com npm run build
```

Always set `SITE_URL` (no trailing slash) for production. Astro uses it for canonical / Open Graph `og:url` / RSS links, and it gates sitemap generation and the `robots.txt` `Sitemap:` line — when unset, those are skipped and links fall back to placeholder values.

`ASTRO_WHONO_BASE_PATH` sets a deployment sub-path if needed. Post-deploy, sanity-check that home/list/detail pages and the RSS endpoints resolve, and that canonical/`og:url` point to the real domain.


## Acknowledgements

- Built on the [astro-whono](https://github.com/cxro/astro-whono) theme by [cxro](https://github.com/cxro), inspired by [elizen/elizen-blog](https://github.com/elizen/elizen-blog) and the Hugo theme [yihui/hugo-ivy](https://github.com/yihui/hugo-ivy).
- Fonts: IBM Plex Mono (Copyright IBM Corp.), SIL OFL 1.1.


## License

MIT — see [LICENSE](LICENSE).
