# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog, and this project aims to follow Semantic Versioning.


## [Unreleased]

### Added
- Theme switching now supports a "Follow System" mode: the site appearance automatically follows the system's light/dark setting ([PR #35](https://github.com/cxro/astro-whono/pull/35), by [@ZephyrCICD](https://github.com/ZephyrCICD)).

### Fixed
- Fixed an issue where figure image blocks in the local admin editor could incorrectly echo back images containing escaped text or rich-text captions, and where the local image missing check could silently skip some cases.


## [0.5.0] - 2026-06-16

### Added
- Added a friends-link section to `/about/`, supporting a friend list, a link-request entry, and descriptive copy.
- Added a local article management and writing Content Console for browsing, creating essay/bits drafts, editing, exporting, and deleting content in the development environment.
- Content Console supports bulk publish, mark-as-draft, download, and delete operations on currently visible files.
- `essay` content now supports an optional `updatedAt` date; when present, the frontend shows an "Updated on" label. The local admin can edit this field and validates date consistency on save ([PR #36](https://github.com/cxro/astro-whono/pull/36), by [@ZephyrCICD](https://github.com/ZephyrCICD)).
- The article editor now includes a CodeMirror editing area with 5 built-in syntax highlight themes, improving the experience for long-form writing.
- The article editor supports switching between edit/preview layouts, a table-of-contents and syntax sidebar, editor syntax highlighting, line-number options, and writing helpers for common Markdown, math formulas, emoji, images, and galleries.
- Added a bits editing workbench for editing body text, basic metadata, and images in the local admin, with a card preview.
- Added a memo editing workbench for editing `src/content/memo/index.md` body text, inserting inline images, and previewing page content in the local admin.
- Added an about editing workbench for editing `src/content/about/index.md` body text and previewing the full about page in the local admin.
- Added sidebar collapse, narrow-window rail navigation, and UI preference controls to the local admin, making it easier to free up workspace in desktop and narrow-desktop windows.

### Changed
- The default about page is now a site introduction page and no longer shows theme notes, the tech stack, or deployment FAQs by default.
- Improved the local admin layout in narrow-desktop windows, reducing horizontal scrolling, control overlap, and workspace squeeze.
- Content Console now displays the content list directly from source files, improving refresh stability after creating, saving, or deleting articles in the development environment.
- Content Console now shows essay, bits, memo, and about content entries in a unified view; memo and about remain fixed single-page content and do not support creation or deletion.
- The `/memo/` page intro copy can now be maintained in the memo editing page in the local admin. It is recommended to migrate the old intro to the beginning of `src/content/memo/index.md` (before the first H2); sites that have not migrated retain a compatibility display.
- The `/about/` page now supports a `::contact-links` directive in the body to position the contact links; removing the placeholder hides the contact list. Link content still comes from the personal links configuration in Theme Console.

### Fixed
- Fixed an issue where the admin image preview could still attempt to load an image when given an invalid URL; invalid URLs now hide the preview and clear the image source.
- Fixed an issue in Content Console where, after creating, saving, or deleting content locally, a refresh could show an entirely empty list due to the Astro content store sync window.
- Fixed an issue where creating an essay with a Chinese-character title in Content Console without specifying a public URL slug would cause creation to fail.
- Fixed an issue where a very long list title could squeeze and wrap the badge ([PR #32](https://github.com/cxro/astro-whono/pull/32), by [@dodola](https://github.com/dodolalorc)).


## [0.4.1] - 2026-05-03

### Changed
- Image previews in Theme Console and content editing are now shown only after the image metadata endpoint confirms a valid response, with debouncing for manual input.
- Improved the real-time search experience in the image picker.

### Fixed
- Fixed an issue where `essay.date` was no longer accepting ISO 8601 datetime values; existing content can continue to build without bulk migration.
- Fixed an issue where the admin image preview using a form input path directly could trigger security scan warnings.
- Fixed inconsistent validation rules for Hero images, Bits images, and the Bits default avatar when reading metadata; field previews now match the frontend display rules.
- Fixed an issue where the default preview image for the Hero image field in Theme Console might not appear when the path was left blank.

## [0.4.0] - 2026-04-28

This release extends `/admin/` into a local site maintenance console. In the development environment you can view a site overview, manage theme settings, browse image assets, import/export settings, and run pre-release checks. Production builds remain read-only, and admin endpoints are not exposed as a public API.


### Added
- Added `/admin/` Site Overview for a centralized view of content stats, archive tags, year distribution, writing activity, and recent content.
- Added `/admin/images/` Images Console for browsing, searching, and paginating local image assets, with path copy and field backfill support.
- Added a Theme image picker for selecting controlled images for the Hero image and the Bits default avatar.
- Added `/admin/data/` Data Console supporting settings snapshot export, import validation, diff preview, and confirmed write.
- Added `/admin/checks/` Checks Console for centralized checks of settings, slugs, image paths, and tag route keys.
- Added a shared admin shell and navigation so that all Admin pages have a consistent entry point, status indicators, and read-only boundary.

### Changed
- `/admin/` has been changed from the Theme Console to the main admin entry point; Theme Console has moved to `/admin/theme/`. Existing settings data does not need to be migrated.
- When there are unsaved changes in Theme Console, navigating to a real admin route first asks for confirmation, reducing accidental draft loss.
- The development, preview, and production boundaries for `/admin/**` and `/api/admin/**` are now unified: the development mode provides actionable pages or clear placeholders; production-related builds remain read-only or use a non-public-API shell.
- Images Console browsing, search, and pagination now prefer the local index, reducing redundant requests and wait times.
- Introduced `@lucide/astro` as the source for non-brand UI icons; brand and contact icons continue to use the site's built-in icons, and existing icon calls remain compatible.
- Upgraded Astro to `6.1.7` and updated dependency locks and overrides to accommodate Astro 6's output behavior for static API routes in preview/production.

### Upgrade note for fork users

If you started using Theme Console after `0.2.0` and have already modified `src/data/settings/*.json`, it is recommended to export a settings backup before upgrading to this version in order to preserve a pre-upgrade configuration snapshot.

Run in the fork project root. PowerShell users: keep each command on a single line — do not break the `-o` output path across lines.

```powershell
curl.exe -fL "https://raw.githubusercontent.com/cxro/astro-whono/v0.4.0/scripts/export-astro-whono-settings.mjs" -o ".\export-astro-whono-settings.mjs"
node ".\export-astro-whono-settings.mjs"
```

If your project does not have `src/data/settings/*.json` yet and only has the legacy `site.config.mjs`, use instead:

```powershell
node ".\export-astro-whono-settings.mjs" --include-legacy
```

Save the generated `astro-whono-settings-backup-*.json`. After upgrading to this version, use `/admin/data/` in your local development environment to import the file and run a dry-run first. A `compatibility.dataConsoleDryRunCandidate = eligible` value in the backup only means it is a valid dry-run candidate, not that it can be written directly without review.

If the dry-run fails, or the backup is marked `needs-migration` / `legacy-only`, use the `rawFiles` / `legacyRawFiles` fields in the bundle as the basis for a manual migration. This script backs up only Theme Console settings data and does not include `src/content/**`, `public/**`, or `src/assets/**`.

### Fixed
- Corrected the Data Console manifest protocol notes in the documentation, clarifying the current fixed fields.
- Fixed a 404 caused by inconsistent trailing slashes when Theme Console and Images Console called the image endpoint.
- Fixed repeated image-list requests on the first screen and when switching directories in `/admin/images/`, reducing local browsing lag.
- Fixed an overly broad default system-resource filter in the image browser that was accidentally hiding real attachments such as `src/content/**/preview-*.png`.
- Fixed Lightbox pagination buttons being undiscoverable by screen readers.
- Unified `package-lock.json` tarball sources to the official npm registry, preventing CI install from implicitly depending on third-party mirrors.

## [0.3.1] - 2026-03-24

### Changed
- Upgraded Astro to v6 and updated related official packages to continue using the existing theme, content collections, and build pipeline.
- Clarified the production boundary for Theme Console: `/admin/` retains a read-only notice, and `/api/admin/settings/` is for local development only.
- Optimized the loading scope of code block interaction scripts: content pages and the memo page load copy and line-number logic on demand; non-content pages no longer load these scripts.

### Fixed
- Fixed blank space on the mobile home page and abnormal display of article and memo page titles and metadata, improving the mobile browsing experience.
- Fixed `npm run check:preview-admin` failing to execute on Windows.
- Fixed inconsistent validation rules for the Hero image and Bits avatar across different entry points; Theme Console, content config, and frontend display are now consistent.
- Fixed an injection risk in Theme Console when loading the config for the first time in the local development `/admin/` environment.
- Fixed tables in Markdown body content not displaying correctly on the article page.
- Completed the dependency and steps documentation for rebuilding font subsets; when `pyftsubset` is missing, the script now directly shows how to install it.

## [0.3.0] - 2026-03-21

This release focuses on tag browsing, list search, and the `/bits/` browsing experience, and further improves Theme Console stability in local maintenance scenarios.

### Added
- Added a tag entry point in `/archive/` with a static, paginated tag results page.
- The home page intro now supports a direct link into tag browsing. `/bits/` adds year filtering and improved search-result display.
- Theme Console adds an article metadata display option for controlling whether word count and reading time appear on content pages.
- `/bits/` adds year filtering and enhanced search-result display.

### Changed
- List search now interacts with archive tag pages; year groups with no results in the archive page collapse automatically.
- `/archive/` and `/essay/` now include more explicit page descriptions, improving sharing and search engine recognition.
- `/bits/` is now paginated; search supports highlighting, hit snippets, keyboard navigation, and direct scroll-to-match.
- Unified article routing and slug rules to avoid conflicts with `tag/` and `page/` subroutes.
- Adjusted test and CI baselines: the Markdown smoke check now uses a dedicated test page, and `npm test` and lightweight regression tests are added to reduce irrelevant CI failures after forking or replacing sample content.

### Fixed
- Fixed the tag entry point in `/archive/` being inaccessible without JavaScript, and fixed abnormal tag display on the tag results page.
- Fixed list search filtering failures in `/archive/` and `/essay/`, cross-timezone date display issues, and stale index reads in the development environment.
- Fixed `/bits/` search and year-filter results being out of sync, abnormal image preview output for special characters, and slight layout jitter when interacting with the search box.
- Fixed multiple issues in Theme Console related to config caching, validation hints, and sort consistency after manually editing settings JSON.
- Fixed abnormal archive tags potentially generating incorrect routes and stats; the build now aborts immediately with a prompt.


## [0.2.0] - 2026-03-13
This release focuses on the local Theme Console, making it faster to take over site configuration after forking or cloning.

### Added
- Added local Theme Console at `/admin/` for centralized management of site title, default description, footer copyright, home intro, sidebar navigation, social links, inner-page titles and subtitles, and the Bits default author in the development environment.
- Added UI display options to control the reading mode entry, code line numbers, and sidebar divider style.
- Added fine-grained configuration for the home intro and sidebar navigation, supporting independent show/hide, ordering, and accent character settings.
- Added a local config save mechanism; the first save generates `src/data/settings/*.json`, and legacy config continues to be read as a fallback.

### Changed
- Site information for the home page, sidebar, footer, and about page is now unified through Theme Console configuration; admin changes are immediately reflected on the frontend.
- Home Hero and inner-page title configuration is enhanced, supporting a custom Hero image and section main/subtitle.
- Social links support unified ordering of fixed platforms and custom links, with frontend display and admin config kept in sync.
- `/admin/` in production remains read-only and is excluded from the sitemap.
- Adjusted the release baseline and updated some dependencies to secure versions.
- The home page switches to a more compact first-screen rhythm when both Hero and intro are disabled, reducing blank space above the fold.
- Theme Console admin styles are now loaded on demand only on `/admin/` pages; public pages no longer carry admin styles, reducing redundant HTML/CSS in the build output.
- Optimized public page style loading: reduced the HTML size overhead from repeated inline styles during multi-page browsing; the content page and `/bits/` now load styles per page scene for better cache reuse.
- Adjusted the public page style structure: home, about, and memo page styles are now maintained per page; shared styles keep only the common parts, making it easier to locate and modify after forking.
- Optimized the home page above-the-fold load: the home page now loads the above-the-fold styles and font declarations before the shared styles, reducing wait time without changing the existing visual output.
- The bits draft generator ("fragments") on `/bits/` is now loaded on demand; the draft dialog and related scripts no longer load on the first screen and are loaded on first click instead.

### Fixed
- Fixed an issue where `/admin/` might error on first load and occasionally fail to save config in the development environment.
- Fixed a layout shift after hiding the sidebar divider, and improved the error message and API validation feedback when save fails.
- Fixed sort conflicts in Theme Console social links between fixed platforms and custom links; the admin now auto-corrects ordering and restricts the selectable range to avoid duplicate sort values being saved.
- Fixed an issue where saving a custom social link in Theme Console could silently overwrite an existing name; fixed platforms now automatically use the platform name, and the catch-all platform is uniformly labeled "Website."
- Fixed an issue in `/archive/` and `/essay/` where list search on sub-path deployments could double-append the base URL, causing index load failures.
- Fixed an issue where the home page could request incorrect font paths on sub-path deployments; above-the-fold font declarations now follow `BASE_URL` to avoid font 404s, fallback, or a visible second switch.
- Fixed the issue where single-image cards in `/bits/` could not open the image preview; single-image and multi-image cards now share the same Lightbox interaction.
- Fixed accessibility issues in the author settings area of the `/bits/` draft dialog; expanded-state semantics and focus management are now complete.
- Fixed an issue where `/archive/{slug}/`, `/essay/{slug}/`, and their paginated variants could become inaccessible in the development environment after Theme Console switched to `server` output mode.
- Fixed image previews in content pages being inaccessible to keyboard users; the Lightbox can now be opened with the keyboard, and focus returns to the triggering element after closing.
- Fixed Theme Console default language potentially being passed through when the config file contained an illegal manually-written value; it now falls back to a safe default, avoiding an invalid `<html lang>` output.


## [0.1.1] - 2026-02-07
This release focuses on search, image preview, bits multi-image display, and deployment security baselines, further refining the reading experience and static-site deployment details.

### Added
- Added sitemap and build-time `robots.txt`, automatically enabled when `SITE_URL` is set.
- Added unified Lightbox preview: content pages and `/bits/` share the same image preview interaction.
- Added static search to `/archive/` and `/essay/` list pages; the index is loaded on demand for a lighter search experience.
- Added lightweight image preview and Markdown syntax demo to `/bits/`.
- `/bits/` now supports author overrides, with author input added to the draft generator.
- Added basic deployment configs for Cloudflare Pages and Netlify.

### Changed
- The Markdown rendering pipeline now includes security sanitization, strengthening XSS protection while preserving existing writing capabilities.
- `/bits/` list now routes display by content length: short content keeps the original structured rendering; long content shows a summary.
- Added a search box and match hints to `/archive/` and `/essay/` list pages.
- `/bits/` multi-image display and interaction are further refined: thumbnails, mobile grid, and `+N` display are clearer.
- Home Hero image now uses `astro:assets` optimization with LCP control for better above-the-fold performance.
- Fonts are now subsetted and self-hosted, reducing above-the-fold font load.
- Routing and content collections are further consolidated: the archive entry point is unified at `/archive/`, `/essay/` is now a redirect, and `/memo/` replaces `/kids/`.

### Fixed
- Fixed the `+N` click on bits multi-image having no response.
- Fixed lightbox overlay and default exposure issues.
- Fixed a potential 404 caused by inconsistent slug filtering between list and detail pages.
- Fixed a misleading sitemap comment in `robots.txt`.

### Maintenance
- Adjusted deployment and security baselines, including response headers, build parameters, and dependency governance.
- Added `npm run audit:prod` and integrated it into CI.
- Unified some icon, path joining, and content utility implementations to reduce duplicated code.


## [0.1.0] - 2026-01-28 (Pre-release)
This pre-release completes the theme's foundational capabilities, including code blocks, Callout, search, mobile interactions, and the reading experience.

### Added
- Added code block toolbar with language label, line numbers, and copy capability.
- Added Callout writing support, unifying the content structure and style of hint blocks.
- Added Figure/Caption support, completing the image-with-text writing scenario.
- Added `/bits/` search index and search hints.
- Added client-side interaction scripts directory for search, theme, and reading mode frontend interactions.
- Added back-to-top button for mobile/tablet.
- Added previous/next navigation on the article detail page.
- Added local and CI aggregate commands.

### Changed
- Refactored code block structure and variable system, enhancing the line-number and copy-button experience.
- Updated the Markdown guide and README with usage instructions for Callout and Figure.
- Adjusted the global typography and style entry structure, cleaning up import order.
- `/bits/` search switched to JSON lazy-loading with summary information added.
- Theme, reading mode, and search scripts migrated to TS modules.
- Optimized mobile breakpoints and interaction behavior, including navigation, lists, images, and toolbars.
- Adjusted icon usage strategy and documentation structure.

### Fixed
- Fixed code block readability in dark mode for plain-text code blocks.
- Fixed code block language icon clipping.
- Fixed misaligned reading mode exit button.
- Fixed inline code wrapping causing background to break.
- Fixed horizontal scroll caused by long content stretching beyond small-screen width.

### Maintenance
- Added type-checking support and development dependencies.
- Reorganized some style and script entry points to consolidate the structure for future iterations.


## Pre-release (pre-0.1.0 history)
The following entries are early iteration records from before `0.1.0`, organized by theme capability.

### Added
- Established the Astro theme skeleton with a fixed sidebar and content area layout.
- Established initial content collections: `essay`, `bits`, `memo`.
- Added basic routes: `/`, `/archive/`, `/essay/`, `/bits/`, `/memo/`, `/about/`.
- Added RSS feed entry point and `/bits/` draft generation capability.
- Added night mode and reading mode entry points.
- Added a minimal Callout component for a unified output structure.

### Changed
- Progressively consolidated Callout structure, icons, and style behavior.
- Adjusted overall color scheme and base typography styles for blockquotes and code blocks, improving dark mode adaptation.
- Unified list page title structure, forming a main-title-plus-subtitle page header style.
- Optimized inline image display, TOC section spacing, and sidebar interaction details.
- Adjusted navigation and hover feedback, unifying the overall interaction style.

### Fixed
- Fixed early type-checking, documentation path, and blockquote style issues.
- Fixed code block background and highlight issues in dark mode.
- Fixed various leftover unused styles and minor legacy issues.


[Unreleased]: https://github.com/cxro/astro-whono/compare/v0.5.0...HEAD
[0.5.0]: https://github.com/cxro/astro-whono/compare/v0.4.1...v0.5.0
[0.4.1]: https://github.com/cxro/astro-whono/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/cxro/astro-whono/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/cxro/astro-whono/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/cxro/astro-whono/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/cxro/astro-whono/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/cxro/astro-whono/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/cxro/astro-whono/releases/tag/v0.1.0
