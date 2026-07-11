---
name: entry-search-dom-gate
description: entry-search.ts filters by intersecting matchedSlugs with rendered DOM items, so per-page scoping is inherent
metadata:
  type: project
---

`src/scripts/entry-search.ts` loads the FULL `/archive/index.json` (all essays) but only ever toggles visibility on `items` = the `[data-entry-item]` elements actually rendered in the DOM. matchedSlugs is computed from the full index, then `for (const item of items)` intersects.

Consequence: any per-page filtering (tag route, new pillar route) is automatically scoped because non-rendered slugs can't be shown. The `activeTagKey`/`activePillarKey` index gates are belt-and-suspenders (correct result counts / status text), not the primary scoping mechanism.

Filter axes compose via early-`continue` in the match loop: hay(query) AND activeTagKey AND activePillarKey. All read from `data-active-*-key` on the search root. Current routes never set both tag and pillar simultaneously.

**How to apply:** When reviewing a new filter axis, verify (1) the index-gate mirrors an existing axis, (2) the null-coalesce default is chosen so absent metadata doesn't accidentally match, and (3) the DOM already renders the correctly-scoped subset.
