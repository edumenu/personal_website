# Verification Report: IBM Plex Mono Typography

**PRD:** [plex-mono-typography.md](./plex-mono-typography.md)
**Date:** 2026-10-29
**Status:** Complete
**Branch:** feature/plex-mono-typography (uncommitted; sits on top of uncommitted article-page WIP)

## What Shipped

- [x] All public surfaces (prose, UI, site title, code) render in IBM Plex Mono. Confirmed via computed styles in the browser.
- [x] Fonts are self-hosted: Plex Mono 400/400i/500/600/700 in `public/fonts/`, all served with 200. Source Serif 4 and Inter files deleted.
- [x] `--font-readable`, `--font-copy` and `--font-mono` all point at Plex Mono. `about.css` uses the tokens instead of hard-coded families.
- [x] The home page's critical preload and `@font-face` use Plex Mono 400/600.
- [x] Hierarchy: titles 700, metadata/captions 13px/400 in `--muted`, prose 400. Uppercase labels removed.
- [x] The Admin Console inherits the change through `--admin-font-*`. No admin edits.
- [x] README, LICENSE-fonts.txt and the `font-subset.mjs` header list Plex Mono.
- [x] `npm run verify` and `check:markdown-smoke` pass. `astro check` reports 0 errors; 361/361 tests pass.
- [x] No old font names remain in `dist/`, `src/` or README.
- [x] Screenshots of the article (light), home (dark) and About (dark) pages look correct. Article prose is about 59 characters per line.

## Files Touched

| File | Change |
| --- | --- |
| public/fonts/* | 5 Plex Mono woff2 added, 6 old files removed, license updated |
| src/styles/global.css | New @font-face rules + three font tokens |
| src/styles/about.css | Hard-coded families → tokens |
| src/pages/index.astro | Critical font list/type, inline families, sidebar title 24px/700 |
| src/styles/components/layout.css | Georgia → token, sidebar title 24px/700 |
| src/styles/article-page.css | Metadata 13px muted, no uppercase, hero title 30–48px |
| src/styles/components/figure.css | Figcaption 13px/400 |
| README.md, scripts/font-subset.mjs | Docs list Plex Mono |

## Issues

- Smaller hero title and sidebar title are agent judgement calls that the PRD didn't specify. They look fine in the screenshots. Kept.
- The code-block language label and badge letter-spacing are still uppercase or tracked. Left alone because they're outside the PRD's scope. Deferred.
- The About page has no width limit, so lines run about 95 characters on wide screens. That's layout, which is out of scope. Deferred.
- Archive index not screenshotted separately. It uses the same list styles as the home page index. Fine.

## Next

Manual review via `npm run dev`, then commit the article-page work and the font swap as separate commits.
