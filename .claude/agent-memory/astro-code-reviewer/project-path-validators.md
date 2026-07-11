---
name: project-path-validators
description: image-source vs projects.ts path validators are inverse; projects.ts local validator lacks backslash normalization
metadata:
  type: project
---

Two path-validation regimes exist and are INVERSE:
- `src/utils/image-source.ts` `normalizeContentLocalImageSource`: content images are `public/**`-relative and REJECT leading `/`, `//`, scheme, `..`, `?`, `#`, and normalize backslashes (`.replace(/\\/g,'/')`).
- `src/data/projects.ts` `normalizeArchitecture` (new): architecture diagrams are ROOT-relative and REQUIRE leading `/` (reject `//`), reject `..`, scheme `[A-Za-z]+:`, `?`, `#`. https:// URLs allowed via normalizeProjectUrl→toSafeHttpUrl.

Because the requirements are inverse (leading `/` required vs forbidden), image-source helpers can't be reused for projects — the local validator is justified.

Gap noted (nit, not blocker): projects.ts `normalizeArchitecture` does NOT normalize backslashes before checking, unlike image-source. A value like `/images\..\..\x` is unlikely and these paths are author-controlled build-time constants (not user input), so risk is negligible — but for parity a `.replace(/\\/g,'/')` before the `..` check would close it.

**How to apply:** projects.ts data is build-time author constants, not runtime user input — path-traversal severity is low. Flag missing backslash-normalization only as a nit for parity.
