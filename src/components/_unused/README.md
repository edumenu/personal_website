# `_unused/` — holding area for retired components

This directory is a **holding area** for Astro/Svelte components that have been
temporarily removed from use but are worth keeping for future sections or pages.

## Convention

- Move a component here **only** when it is no longer referenced anywhere in the
  codebase, but you expect to reuse it later (e.g. a card, hero variant, or
  layout fragment shelved between phases).
- The leading underscore keeps the folder out of route generation and signals
  "not wired up" at a glance.
- When you bring a component back into use, move it out of `_unused/` and back
  into its normal `src/components/**` location, then fix imports.
- Prefer this over deleting: it keeps the git history and the component itself
  readily recoverable.

## Current state

**Empty on purpose.** An audit during the website-polish work confirmed that
every component is still referenced (`HeroImage`, `Callout`, `BrandIcon`,
`UiIcon`, `EssayCard`, `BitCard`, and the admin editors). Nothing has been moved
here — moving an in-use file would break its imports. This folder exists to
establish the convention for future use.
