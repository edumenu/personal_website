# Verification Report: Two-Pillar Taxonomy (Cloud / AI)

**PRD:** [two-pillar-taxonomy.md](./two-pillar-taxonomy.md)
**Date:** 2026-07-11
**Status:** Complete
**Branch:** main (uncommitted)

## What Shipped

- [x] Blog gains Pillar filter (All | Cloud | AI) — chips rendered in archive header as crawlable nav links
- [x] Pillar derived from `badge` via `deriveGuidePillar` — no schema/frontmatter change
- [x] Curated tags become ordered topic chips (`compareTopicOrder`); uncurated tags still work/trail
- [x] Crawlable static routes `/archive/pillar/cloud/` + `/archive/pillar/ai/` built; tag routes untouched
- [x] `topics.ts` rewired to derive from `pillars.ts` (dead-code duplication removed)
- [x] `/archive/index.json` entries carry a `pillar` field; `entry-search.ts` gates live search on active pillar
- [x] Topic chips scoped to active pillar (pillar route passes filtered `tagSummaries`)
- [x] Un-badged/unmapped guide → null pillar, shows in "All" only, never blocks publish
- [x] Projects: optional `architecture` (diagram) + `pillar` label, validated + rendered on cards

## Files Touched

| File | Change |
| --- | --- |
| src/lib/pillars.ts | NEW — curation source: `PILLAR_TOPICS`, `deriveGuidePillar`, `getCuratedTopics`, labels |
| src/lib/topics.ts | Derive `CANONICAL_TOPICS` from `pillars.ts`; exports/behavior preserved |
| src/pages/archive/pillar/[pillar].astro | NEW — prerendered cloud/ai routes, filter by derived pillar |
| src/pages/archive/index.json.ts | Add `pillar` per entry |
| src/scripts/entry-search.ts | Add pillar axis (`activePillarKey` + index gate) |
| src/components/ArchivePageView.astro | `currentPillar` prop, `data-active-pillar-key`, pillar chips, curated ordering |
| src/components/TagFilterHeader.astro | `pillarOptions` chip row (scoped style, pure-CSS, reduced-motion) |
| src/data/projects.ts | Add `architecture` + `pillar`, validators |
| src/pages/projects/index.astro | Render pillar badge + lazy responsive diagram |
| tests/pillars.test.ts / topics.test.ts / projects.test.ts | New + updated coverage |

## Issues

- None. Empty pillar pages / `index.json: []` are expected — essay content was cleared from the working tree (pre-existing, out of scope: "writing the 7 guides").

## Next

Uncommitted — review `git diff`, then commit. Taxonomy classifies content automatically once guides are written.
