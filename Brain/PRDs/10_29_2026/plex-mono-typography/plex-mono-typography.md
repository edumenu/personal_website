# PRD — IBM Plex Mono Typography

> Replace the Source Serif 4 + Inter pairing with a single self-hosted IBM Plex Mono face across the whole site, modeled on aurorascharff.no.

## Problem Statement
- Current serif + sans pairing reads as a generic editorial blog, not a cloud/infra engineer's portfolio.
- Owner wants the technical, single-face monospace feel of aurorascharff.no and accepts the large visual change.

## Location
`Brain/PRDs/10_29_2026/plex-mono-typography/plex-mono-typography.md`

## Solution
- Every public surface (prose, UI chrome, site title, code) renders in IBM Plex Mono.
- Shape: font swap at the token layer — the three existing font tokens all resolve to Plex Mono; no new token system.
- Hierarchy previously carried by serif-vs-sans contrast moves to weight, size, and muted color.
- Font files stay self-hosted from `@fontsource`; old Source Serif 4 and Inter files are removed.

## User Stories
1. As a visitor, I want a consistent technical typeface, so that the site reads as an engineer's portfolio.
2. As a reader, I want titles, metadata, and body text clearly distinguishable, so that articles stay scannable in one face.
3. As a visitor on a slow connection, I want the font served first-party and preloaded, so that pages render without third-party requests or layout shift.
4. As the site owner, I want admin previews to match the public typography, so that drafts look like published posts.

## Implementation Decisions
**Modules**
- Font assets (existing, `public/fonts/`): Plex Mono woff2 at 400, 400 italic, 500, 600, 700 (latin subset); delete Source Serif 4 + Inter files; update `LICENSE-fonts.txt`.
- Global type tokens (existing, `src/styles/global.css`): replace `@font-face` rules; point `--font-readable`, `--font-copy`, `--font-mono` at Plex Mono with a `ui-monospace` fallback stack.
- About page styles (existing, `src/styles/about.css`): replace ~10 hard-coded font families with the tokens.
- Home critical font head (existing, `src/pages/index.astro`): switch inline `@font-face`/preload list and family union type to Plex Mono.
- Article hierarchy (existing, `src/styles/article-page.css` + shared components): titles 600–700; metadata/dates/tags/captions ~13px, weight 400, `--muted`; prose 400.
- Docs (existing, `README.md`, `scripts/font-subset.mjs` header): list Plex Mono as the current font set and license.

**Key decisions**
- Plex Mono everywhere, including prose — owner accepted the long-form readability trade-off.
- Self-host via `@fontsource`, not Google Fonts — no third-party requests; fits S3 + CloudFront deploy.
- Site title in Plex Mono, no script logo face — avoids cloning the reference site.
- Keep three tokens rather than collapsing to one — cheap to diverge or revert later.
- Weight + muted color for hierarchy, no uppercase labels — closest to the reference, minimal CSS.
- Admin Console inherits via `--admin-font-*` → public tokens — no admin-specific change.

**Dependencies**
- None added; woff2 files fetched once from the `@fontsource/ibm-plex-mono@5` CDN path.

## Testing Decisions
- **Test**: none new — change is CSS tokens and static assets; Vitest suite covers no typography.
- **Verify**: `npm run verify` passes (check + test + build).
- **Verify**: `npm run build && npm run check:markdown-smoke` — article styles change.
- **Verify**: screenshots of home, article, About, archive in light + dark; prose line length stays readable, metadata visibly subordinate to titles.
- **Verify**: built CSS and HTML contain no `Source Serif 4` / `Inter` references and no 404s under `/fonts/`.

## Out of Scope
- Color, accent, spacing, or layout changes beyond font-related size/weight tweaks.
- Adding a script or display face for the logo.
- Admin Console UI font (`--admin-font-ui`) restyling.
- Motion/animation changes.
- Retiring the `font:subset` / `font:build` npm scripts.
