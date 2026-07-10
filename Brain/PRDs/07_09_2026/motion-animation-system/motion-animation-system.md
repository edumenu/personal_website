# PRD — Public-Surface Motion & Animation System

> Introduce restrained, CSS-first entrance reveals and hover micro-interactions to the public site. Conventions live in `CLAUDE.md` → "Motion & animation (public surfaces)".

## Problem Statement
- Public reading surfaces have essentially zero motion — no base transitions, `@keyframes`, or `prefers-reduced-motion` handling (all existing motion is admin-only, a dev surface).
- The site reads as static/flat; gentle entrance and hover feedback would add polish without competing with reading.
- Must not compromise the theme's minimal identity, no-JS safety, or accessibility.

## Location
`Brain/PRDs/07_09_2026/motion-animation-system/motion-animation-system.md`

## Solution
- **Foundation** in `global.css`: motion timing tokens, reveal base classes, one `prefers-reduced-motion` reset, `.theme-transition` scope.
- **Pre-paint `js` gate** on `<html>` so reveal hidden-states degrade to always-visible without JS.
- **One hand-rolled `IntersectionObserver`** (`reveal.ts`) drives scroll reveals; home/memo use pure-CSS on-load reveals.
- **Hover/focus micro-interactions** (pure CSS, always-on) on cards, links, buttons, chips.
- Restrained/editorial tier: durations 150–400ms ease-out, no library, no scroll-jacking, no reveal in prose.

## User Stories
1. As a reader, I want the first view to ease in gently, so the page feels alive but not busy.
2. As a reader scrolling a list, I want cards to reveal as they enter view, so long lists feel responsive.
3. As a reader hovering a card/link, I want clear feedback, so interactive elements read as interactive.
4. As a no-JS user or crawler, I want all content visible, so nothing is hidden behind animation.
5. As a motion-sensitive user, I want `prefers-reduced-motion` honored, so entrance movement is removed.
6. As a maintainer, I want reveals gated + tokenized, so future motion follows one documented contract.

## Implementation Decisions
**Modules**
- `global.css` (existing): add `--motion-duration-{fast,base,slow}` + `--motion-ease`; `.reveal`/`.is-visible` base classes (hidden-state scoped under `html.js`); single `prefers-reduced-motion: reduce` reset; `.theme-transition` scope.
- `BaseLayout.astro` (existing): add `document.documentElement.classList.add('js')` to the pre-paint inline script (~L96); register `reveal.ts` in the client script block (~L219–223).
- `reveal.ts` (new, `src/scripts/`): IntersectionObserver adding `.is-visible` per element, `unobserve` after first reveal; bail entirely when reduced-motion. Mirrors IO pattern in `lightbox.ts`/`bits-search.ts`.
- `sidebar-theme.ts` (existing): toggle `.theme-transition` on `<html>` during theme change, remove after ~300ms.
- Public surface pages (existing): add reveal classes — `index.astro` (home hero, CSS on-load stagger); archive index/`tag/[tag]`/`page/[page]` + `essay/index` + `bits` + `projects/index.astro` (JS scroll reveal per card); `memo/index.astro` (CSS on-load group reveal of header+`memo-toc`).
- Component stylesheets (existing): hover micro-interactions in `lists.css`, `bit-card.css`, `layout.css` (sidebar nav), `prose.css`, `entry-tags.css`, `home.css`, projects inline styles.

**Key decisions**
- Zero animation deps — Framer Motion is React-only (prod is React-less `static`); Motion One is unneeded JS runtime.
- Reveal hidden-state scoped under `html.js` — no JS ⇒ content always visible (crawler/failure safe).
- Reveals never applied to prose (article body, about, memo body) — protects reading flow.
- About page excluded from reveals; memo body static — decided during grilling.
- Theme transition scoped via `.theme-transition`, never global `transition: all` — avoids bleed into unrelated state changes.
- Card hover = `translateY(-2px)` + soft shadow + teal title (~150ms) — richest of the hover options, but hover-only feedback, not ambient motion.

**Dependencies** — none added.

## Testing Decisions
- **Skip**: unit tests for `reveal.ts` — thin client DOM script; repo has no browser/DOM tests and `lightbox.ts`/`bits-search.ts` are untested (prior art).
- **Test**: none new; rely on `npm run verify` (astro check + build) to catch type/build regressions.
- **Prior art**: client scripts registered like `sidebar-floating-actions.ts`; no test scaffolding for them.
- Markdown-smoke unaffected — no rendering-pipeline change.

## Out of Scope
- Admin console motion (already has its own `@keyframes` + reduced-motion handling).
- Any JS animation library, spring physics, scroll-linked/parallax, or letter-by-letter text effects (expressive tier, rejected).
- Reveals inside article prose / about page.
- Theme-toggle icon crossfade (deferred; not selected).
