---
name: pillar-taxonomy
description: Cloud/AI two-pillar taxonomy — single curation source in pillars.ts, topics.ts derives from it
metadata:
  type: project
---

The Cloud/AI pillar taxonomy is layered over free-form tags.

Curation source of truth: `src/lib/pillars.ts` — `PILLAR_TOPICS` (per-pillar labels), `PILLAR_ORDER`, `PILLAR_LABELS`, `getCuratedTopics(pillar?)`, `deriveGuidePillar(badge)` (toTagKey-normalized, cloud-then-ai first-match-wins, never throws, null for empty/unmapped).

`src/lib/topics.ts` `CANONICAL_TOPICS` now DERIVES from `getCuratedTopics()` (combined cloud-then-ai). Consequence: expanding PILLAR_TOPICS changes the canonical tag-chip ordering on ALL archive pages (compareTopicOrder). Only `compareTopicOrder` is consumed by templates (ArchivePageView); other topics helpers (resolveTopicLabel/isCanonicalTopic/findTopic) are currently unused by .astro.

Pillar is derived from an essay's `badge` frontmatter (content.config.ts: `badge: z.string().optional()`), NOT a dedicated field. So an essay only lands in a pillar if its badge exactly matches a curated topic key.

**How to apply:** When reviewing pillar changes, remember `projects.ts` has its OWN independent `Pillar`/`pillar` type — a label field, unrelated to the derived essay pillar. Don't conflate them.
