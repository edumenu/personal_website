# Decisions — Two-Pillar Taxonomy (Cloud / AI)

Locked Q&A from the grilling session (2026-07-11). Companion to the source PRD at
`/Users/edemdumenu/Documents/Workspace/Identity/Cloud/PRD-Personal-Website.md`.
Builds on `Brain/PRDs/07_07_2026/website-polish/`.

## Locked decisions + rationale

1. **Pillar scope** — Build the full two-pillar (Cloud / AI) system now, but pillar is a
   **filter dimension, not a nav destination**. Refines the PRD's "pillar nav" idea: no empty
   "AI" nav tab on a hiring site; an empty AI filter simply yields zero results until AI guides exist.

2. **Guide IA** — Nav stays **Blog · Projects · About**. "Blog" is the single guide index with two
   filters: **Pillar (All | Cloud | AI)** + **Topic**. Honors website-polish decision #2 (no duplicate
   post lists) — Cloud/AI never become separate lists, only filter chips.

3. **Pillar storage** — **Derived from `badge`**, not a new frontmatter field. `pillars.ts` holds
   `pillar → [topic keys]`; a guide's pillar = the pillar whose list contains `toTagKey(badge)`.
   No schema change; honors no-enum (website-polish #6). One pillar per guide.

4. **Badge role** — Stays **optional, free-form**. A guide with no badge, or a badge not in any
   pillar list, is **unpillared**: shows only under "All", never under a pillar/topic chip. No build
   warning, no publish-blocking. The author owns badging.

5. **Topic filter** — Driven by existing **free-form `tags`**, curated by `pillars.ts`. Curated tags
   are promoted to ordered topic chips (per active pillar); uncurated tags still function (search,
   `/archive/tag/<key>/`) but aren't chips. **Multi-topic per guide** via tag membership
   (`filterEntriesByTag`). Reuses `collectTagSummary` + existing tag routes — nothing breaks.

6. **Filter routing** — **Static pillar routes + client filter**. Add crawlable
   `/archive/pillar/cloud/` and `/archive/pillar/ai/` (2 routes, no combinatorial explosion). Add a
   `pillar` field to `/archive/index.json` entries and a pillar axis to `entry-search.ts` so
   All/Cloud/AI + topic combine live. Existing `/archive/tag/<key>/` untouched; no-JS fallback preserved.

7. **Projects** — Stay **Phase 1 config-file grid** (`src/data/projects.ts`), extended with an
   **optional `architecture`** (diagram image path) and **optional `pillar`** label. Cards still link
   to GitHub/live. Phase-2 walkthrough pages deferred (first candidate: the AWS-deploy dogfood project).

8. **BuildScript** — **Deferred entirely.** No `new:guide` scaffolder, no vault→markdown converter for
   launch. Hand-write the 7 cloud guides + frontmatter (PRD marks BuildScript optional / no hard
   dependency). Revisit only if writing friction is real.

## Defaults taken (flag if wrong)

- `essay` collection kept as-is — it **is** the "guide" collection; routes/infra unchanged. "Guide" is
  UI wording only, not a rename.
- `topics.ts` (currently **dead code** — zero `src/` consumers) refactored to **derive its canonical
  list + label/order helpers from `pillars.ts`**, so there is one curation source. It finally gets wired.
- `pillars.ts` is the new single source: `{ cloud: [...topic keys], ai: [...topic keys] }`. Topic keys
  are `toTagKey`-normalized (`study-process`, `llm-apps`).
- Site config stays `site.config.mjs` + `src/data/settings/*.json`; the PRD's "site.config.ts" refers to
  this existing layered config, not a new file.

## Codebase facts verified (2026-07-11)

- `topics.ts` has **zero consumers** in `src/` (only `tests/topics.test.ts`). The live Blog filter is
  `collectTagSummary` (count-ordered free-form tags), not topic-ordered.
- Archive filter is a **progressive-enhancement hybrid**: static `/archive/tag/[tag]/` routes + a client
  filter (`data-entry-filters` + `/archive/index.json` + `entry-search.ts`).
- `essay` schema: `badge: z.string().optional()`, `tags: z.array(z.string()).default([])`. No
  `topic`/`pillar` field.
- `Project`: `{ slug, name, description, repo, live, stack[], date }` — https-only URLs; no
  architecture/pillar field yet.
- `toTagKey`: NFKC → lowercase → `[\s/\\?#%]+`→`-`, trim dashes; keys must be URL-routable.

## Anticipated implementation touchpoints

- **New**: `src/lib/pillars.ts`; route `src/pages/archive/pillar/[pillar].astro` (+ `/page/[page]` if paginated).
- **Edit**: `topics.ts` (derive from pillars), `entry-search.ts` (+pillar axis), `src/pages/archive/index.json.ts`
  (+pillar field), `ArchivePageView.astro` / `TagFilterHeader.astro` (pillar chips + curated topic ordering),
  `src/data/projects.ts` (+architecture, +pillar), `src/pages/projects/index.astro` (render diagram + label).
- **No change**: `content.config.ts` (badge/tags stay free-form), `/archive/tag/**` routes.
