# Decisions — Website Polish

Locked Q&A from the grilling session (2026-07-04 → 07-07). Companion to `website-polish.md`.

## Identity values
| Field | Value |
|---|---|
| Name | Edem Dumenu |
| `SITE_URL` | `https://edemdumenu.com` |
| Site title (tab/SEO) | `Edem Dumenu — Engineering` |
| Brand mark (sidebar) | `ED` (initials) |
| Sidebar tagline | "Engineering, coming together" — refine to 2–4 lines at impl |
| Home intro lead | Author-drafted cloud-engineering positioning (editable) |
| Social links | Structure kept; real URLs supplied later. Placeholders must be clearly marked, never ship as dead `yourname` links. Hiring set: GitHub + LinkedIn + email. |
| Footer | `© 2025–2026 Edem Dumenu` (auto-year format kept; template credit removed) |

## Locked decisions + rationale
1. **bits + memo** — keep in place, `visible:false` in nav. Least risk, honors "don't delete"; avoids rewiring routes/collections. Possible future use: bits → TIL/quick tips, memo → "Now" page.
2. **Nav** — Blog · Projects · About. "Blog" points at archive index (tag-filterable, canonical `/archive/[slug]`). `/essay` route stays alive but off-nav. Avoids two identical post lists.
3. **Projects** — Phase 1 config-file card grid (`projects.ts`) linking to GitHub/live. Phase 2 migrate to a `project` content collection with detail/walkthrough pages. Phase-1 card fields deliberately mirror Phase-2 frontmatter to make migration cheap.
4. **Fonts** — swap CJK (`LXGW WenKai Lite`, `Noto Serif SC`) → self-hosted English pairing: **Source Serif 4** body + **Inter** UI, existing mono kept. Wiring lives in `global.css` (`@font-face` + `--font-readable`/`--font-copy`), `about.css` (hardcoded stacks), `index.astro` critical preload, `scripts/font-subset.mjs`. Motive: drop heavy CJK payload + intentional look.
5. **Color** — keep warm off-white (`#fffefc`) base + stone neutrals (premium, non-generic). Shift `--accent` red (`#b91c1c` light / `#f87171` dark) → **deep teal** (light + dark tuned separately). `--accent` propagates through ~14 files automatically.
6. **Taxonomy** — reuse existing free-form tags; canonical list + order/labels in `src/lib/topics.ts`; `badge` frontmatter = primary topic. No Zod enum (would block publish on new topics). Topics: IAM, VPC, EC2, Storage, Containers, Terraform, Study Process.
7. **Demo content** — all template essays/bits → `draft:true`. Hidden from prod + RSS, still visible in local dev/preview as authoring references (esp. `markdown-guide`). Nothing deleted.
8. **Deploy** — AWS S3 + CloudFront + ACM (on-brand dogfood; becomes a showcased project). `SITE_URL` set now for correct canonical/sitemap/RSS; actual deploy wired post-polish. Unset `SITE_URL` → skips sitemap + uses `example.invalid`, so must be set.
9. **Unused folder** — establish `src/components/_unused/` + README convention now; move nothing. Audit confirmed all components (`HeroImage`, `Callout`, `BrandIcon`, `UiIcon`, `EssayCard`, `BitCard`) still referenced; moving in-use files would break imports.
10. **Defaults taken** — dark mode stays on (template supports it); About page rewritten with real-but-placeholder cloud positioning.

## Codebase facts verified
- Working-tree CJK→EN translation committed as `240b765` before planning; tree clean.
- `/essay` = plain paginated list; `/archive` = same essays + tag filter + canonical detail route; `/essay/[slug]` is a compat redirect.
- Colors hardcoded in `global.css` `:root` (light + dark) + `index.astro` critical CSS block — not the settings layer.
- Tags are `z.array(z.string()).default([])` — no validation. Separate `badge` field = single prominent label.
- Theme settings resolve `new (data/settings/*.json) > legacy (site.config.mjs) > default`.
