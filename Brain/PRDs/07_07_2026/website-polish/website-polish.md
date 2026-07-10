# PRD — Website Polish (Cloud Portfolio Launch-Ready)

> Convert the `astro-whono` template into Edem Dumenu's personal cloud-engineering site, polished and ready for blog + project authoring. Locked decisions + rationale in [`website-polish-decisions.md`](./website-polish-decisions.md).

## Problem Statement
- Site is an unmodified template: demo copy ("Whono", "cxro"), CJK fonts, template docs shown as posts.
- Positioning target is cloud hiring managers — site must read as an intentional, credible portfolio, not a fork.
- Needed now so blog/project writing starts on a finished shell, not a moving one.

## Location
`Brain/PRDs/07_07_2026/website-polish/website-polish.md`
Companion: `website-polish-decisions.md` (locked Q&A + rationale).
Source PRD (thesis/audience): `Identity/Cloud/PRD-Personal-Website.md` (outside repo).

## Solution
- Rebrand every visible string to Edem Dumenu identity via the theme-settings JSON layer.
- Nav collapses to **Blog · Projects · About**; `bits`/`memo` kept but hidden; `/essay` kept off-nav.
- Blog index = the tag-filterable archive view (canonical URL); topics driven by a canonical list.
- New Projects section: config-file card grid, shaped for later migration to a content collection.
- Typography swaps CJK → self-hosted English pairing; warm palette kept, accent red → teal/indigo.
- Demo content unpublished (`draft:true`), not deleted; `_unused/` convention established.

## User Stories
1. As a hiring manager, I want a coherent branded site, so that I trust the author's craft.
2. As a hiring manager, I want to browse posts by cloud topic (IAM, VPC…), so that I find depth fast.
3. As a visitor, I want a Projects section with repo/live links, so that I see applied work.
4. As the author, I want demo content hidden but recoverable, so that I keep references without shipping them.
5. As the author, I want a topic list in one place, so that tags don't drift.
6. As the author, I want unused parts preserved, so that future sections/pages can reuse them.

## Implementation Decisions
**Modules**
- `theme-settings JSON` (existing, `src/data/settings/*.json`): rewrite `site`/`shell`/`home` — identity, nav (bits/memo `visible:false`), footer, socials (placeholders).
- `Nav → Blog` (existing, `shell.json` nav): "Blog" entry targets archive index; wire the `essay`→`archive` label/route mapping.
- `topics` (new, `src/lib/topics.ts`): canonical topic labels + display order; consumed by tag filter. `badge` = primary topic.
- `projects` (new, `src/data/projects.ts` + `src/pages/projects/index.astro`): typed card data + grid page; card fields mirror future collection frontmatter (name/desc/repo/live/stack/date).
- `Typography` (existing, `src/styles/global.css`, `about.css`, `src/pages/index.astro` critical CSS, `scripts/font-subset.mjs`): replace CJK faces with English pairing; drop CJK `@font-face` + preloads.
- `Palette` (existing, `global.css` + index critical CSS): retune `--accent` light/dark; keep base neutrals.
- `Demo content` (existing, `src/content/**`): `draft:true` on template essays/bits.
- `_unused/` (new, `src/components/_unused/` + README): convention only; move nothing (nothing orphaned).
- `About` (existing, `src/content/about/index.md`): rewrite with real cloud-positioning placeholder copy.
- `SITE_URL` (existing, build env): `https://edemdumenu.com`.

**Key decisions**
- Config-file projects, not collection — no walkthroughs yet; migrate when writing them.
- Reuse tags for topics, no Zod enum — drift control without blocking publish.
- Hide via `visible:false`/`draft:true`, not deletion — reversible, honors "keep for later".
- Blog = archive view, `/essay` kept — one posts list, canonical URL, no duplicate index.
- English fonts self-hosted — perf (drop heavy CJK) + intentional look; exact faces confirmed in impl.

**Dependencies**
- Add self-hosted English font files (body serif + UI sans); remove CJK `.woff2` assets from critical path.

## Testing Decisions
- **Test**: `topics.ts` — canonical list resolves labels/order; unknown tag degrades gracefully.
- **Test**: `projects.ts` — data shape validates (required fields, URL shape) mirroring bits-image-source tests.
- **Skip**: pure copy/settings JSON + CSS color/font swaps — no logic; covered by build + smoke.
- **Prior art**: mirror `tests/tags.test.ts` for topics; `npm run verify` gates the whole change.

## Resolved
- Fonts: **Source Serif 4** (body) + **Inter** (UI), self-hosted; existing mono kept.
- Accent: **deep teal** (light + dark tuned separately).

## Out of Scope
- Writing actual blog posts / real project entries (this readies the shell only).
- Project detail pages + content-collection migration (Phase 2).
- AWS deploy wiring (S3/CloudFront/Terraform) — separate, becomes its own project entry.
- Comments, analytics, newsletter, SEO beyond template defaults.
- Real social URLs (placeholders now, supplied later).
- Moving components into `_unused/` (nothing orphaned yet).

