# PRD — Two-Pillar Taxonomy (Cloud / AI)

> Add a Cloud/AI pillar layer over existing free-form tags, exposed as a Blog filter — not a rewrite. Locked decisions + verified codebase facts: [`two-pillar-taxonomy-decisions.md`](./two-pillar-taxonomy-decisions.md).

## Problem Statement
- Site is a single-pillar cloud blog; PRD-Personal-Website positions it as a *generalized* tech site with two pillars (Cloud, AI).
- No way to group or filter guides by pillar; `topics.ts` curation scaffold exists but is dead code (zero consumers).
- Matters now: launch taxonomy must be right before writing the 7 cloud guides, so content lands classified.

## Location
`Brain/PRDs/07_11_2026/two-pillar-taxonomy/two-pillar-taxonomy.md`
Companion: `two-pillar-taxonomy-decisions.md`.

## Solution
- Blog gains a two-axis filter: **Pillar (All | Cloud | AI) + Topic**, combined live in the existing client filter.
- Pillar is **derived from a guide's `badge`** via a new `pillars.ts` map — no frontmatter/schema change.
- Curated tags (from `pillars.ts`) become ordered topic chips; uncurated tags still work.
- Two crawlable pillar routes `/archive/pillar/cloud|ai/`; existing tag routes untouched.
- Projects grid extended with optional architecture diagram + pillar label.
- Architectural shape: one new curation module (`pillars.ts`) feeding filter UI + index; `topics.ts` rewired to read from it.

## User Stories
1. As a hiring manager, I want to filter Blog to Cloud or AI, so that I see depth in the area I hire for.
2. As a hiring manager, I want a shareable pillar URL, so that I can link a colleague straight to the Cloud guides.
3. As a visitor, I want topic chips scoped to the active pillar, so that filtering stays relevant.
4. As the author, I want pillar to follow `badge` automatically, so that classifying a guide is one field, not two.
5. As the author, I want an un-badged guide to still publish (in "All"), so that nothing blocks a draft going live.
6. As a visitor, I want a Cloud/AI label + architecture diagram on project cards, so that I grasp each project fast.

## Implementation Decisions
**Modules**
- `pillars.ts` (new, `src/lib/`): `pillar → [topic keys]` map; `deriveGuidePillar(badge)`, per-pillar curated-topic ordering. Deep module — filter UI + index + routes read only its simple interface.
- `topics.ts` (existing, `src/lib/`): refactor label/order helpers to derive from `pillars.ts`; kills the dead-code duplication.
- `archive/pillar/[pillar].astro` (new, `src/pages/`): static routes for `cloud`/`ai`, reuse `ArchivePageView`.
- `archive/index.json.ts` (existing, `src/pages/`): add `pillar` field per entry.
- `entry-search.ts` (existing, `src/scripts/`): add pillar axis; combine with topic + search over `index.json`.
- `ArchivePageView.astro` / `TagFilterHeader.astro` (existing, `src/components/`): render pillar chips + curated topic ordering.
- `projects.ts` (existing, `src/data/`): add optional `architecture` (image path) + optional `pillar`; validate like existing fields.
- `projects/index.astro` (existing, `src/pages/`): render diagram + pillar label.

**Key decisions** (full rationale in decisions doc)
- Pillar derived from `badge`, not new field — honors no-Zod-enum decision; one field to author.
- Unmapped/absent badge → unpillared, shows in "All" only, silent — never blocks publish.
- Topic filter = existing tags curated by `pillars.ts` — reuses `collectTagSummary` + tag routes, multi-topic per guide.
- Pillar = filter dimension, not nav — nav stays Blog · Projects · About; no empty "AI" tab.
- Static pillar routes + client filter, not pillar×tag matrix — 2 routes, no combinatorial explosion.

**Schema / dependencies**
- `Project` type: add `architecture?: string` (https/relative image), `pillar?: 'cloud' | 'ai'`.
- No content-collection schema change; no new dependencies.

## Testing Decisions
- **Test**: `pillars.ts` — `deriveGuidePillar` (mapped badge → pillar, unmapped/empty → null), topic ordering. Mirror `tests/topics.test.ts`.
- **Test**: `topics.ts` — update `tests/topics.test.ts` after rewiring to `pillars.ts` (labels/order preserved).
- **Test**: `projects.ts` — extend `tests/projects.test.ts` for `architecture`/`pillar` validation + rejection.
- **Skip**: `entry-search.ts`, `.astro` routes/components — client/render, no unit harness (per CLAUDE.md); build + smoke cover them.
- **Prior art**: `tests/topics.test.ts`, `tests/projects.test.ts`.

## Out of Scope
- Writing the 7 cloud guides (content, not refactor).
- AI-pillar guides (grows post-launch; empty AI filter is expected).
- Phase-2 project walkthrough pages / `project` content collection.
- BuildScript (vault→markdown) and `new:guide` scaffolder — deferred.
- AWS S3/CloudFront deploy (tracked in website-polish PRD).
