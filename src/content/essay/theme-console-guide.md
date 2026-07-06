---
title: Theme Console Configuration Guide
description: A guide to the astro-whono local Theme Console — scope, page groups, configuration targets, and save behavior in the development environment.
badge: Guide
date: 2026-04-26
tags: [ "Theme Console", "Guide"]
draft: false
---

astro-whono includes a local Theme Console for centrally managing theme-level configuration in the development environment.

The Theme Console lives at `/admin/theme/`. It primarily covers site info, the sidebar, the home page, inner-page text, and certain reading and code display options — making it easy to adjust the site's theme settings quickly after forking or cloning.

:::note[Development environment]
`/admin/theme/` is only operational in the development environment. In production, visiting this URL shows a local-only development notice and does not provide write access.
:::

## Starting Locally and Accessing the Console

To start the project locally:

```bash
npm install
npm run dev
```

By default the dev server runs at `http://localhost:4321/`. Once it's running, navigate directly to:

```text
http://localhost:4321/admin/theme/
```

If you changed the dev port, replace `4321` with your actual port.

Note that `/admin/` is the Site Overview entry point for viewing a site snapshot, while Theme Console is at `/admin/theme/`. Keep these two separate.

## Development vs. Production

Theme Console is a configuration tool for local maintainers. Its behavior differs by environment:

- **Development:** `/admin/theme/` can read and save theme configuration
- **Production:** `/admin/theme/` shows only a local development notice; no writable forms are displayed
- **`/api/admin/settings/`:** available in development only and is not a public API

## Scope

Theme Console currently handles the following configuration areas:

- Site title, default language, and default SEO description
- Footer year and copyright text
- Whether `/admin/` Overview is publicly visible, and the text shown when it is hidden
- Social links and their ordering
- Sidebar site name, quote text, navigation order, and visibility
- Sidebar action icons (reading mode / RSS / theme toggle / site overview entry)
- Home page Hero, home page intro text, and home page internal links
- Title and subtitle for `/essay/`, `/archive/`, `/bits/`, `/memo/`, and `/about/`
- Article metadata display options
- Code block line numbers


## Configuration Files

Saved settings are written back to `src/data/settings/` grouped by section:

```text
src/data/settings/
  site.json
  shell.json
  home.json
  page.json
  ui.json
```

> If `src/data/settings/*.json` files don't exist yet, they are created automatically the first time you save in `/admin/theme/`.

Theme Console manages theme configuration inside the repository, so all changes can be tracked and reverted with Git.

The settings read order is fixed: `src/data/settings/*.json` takes priority, followed by legacy configuration, and finally project defaults. Legacy configuration comes mainly from `site.config.mjs` and in-component default constants.<br>
In other words, you can use the defaults right after cloning; once you save anything in Theme Console, a trackable settings JSON is generated.

## Page Groups

`/admin/theme/` is currently split into five groups by editing context.

### Site

`Site` handles site-level basic information:

- Site title
- Default language
- Default SEO description
- Footer year and copyright text
- Whether `/admin/` Overview is publicly visible, and the text shown when hidden
- Social links

> ![Site group screenshot](./theme-console/theme-console-site.webp)

### Sidebar

`Sidebar` handles shell and navigation configuration:

- Sidebar site name
- Sidebar quote text
- Sidebar divider style
- Sidebar action icon visibility (reading mode / RSS / theme toggle / site overview)
- Navigation labels, ordering, ornament characters, and visibility

> ![Sidebar group screenshot](./theme-console/theme-console-sidebar.webp)

### Home

`Home` handles home page display configuration:

- Hero image URL and alt text
- Hero visibility toggle
- Primary home page intro text
- Secondary home page intro text
- Primary and secondary links in the supplementary intro

> ![Home group screenshot](./theme-console/theme-console-home.webp)

The supplementary home page intro uses a fixed sentence structure; the console only exposes the text and link selection to keep the home page layout stable. Currently available link targets are `archive`, `essay`, `bits`, `memo`, `about`, and `tag`.


### Inner Pages

`Inner Pages` handles site-wide text and display settings for inner pages:

- Title and subtitle for `/essay/`
- Title and subtitle for `/archive/`
- Title and subtitle for `/bits/`
- Title and subtitle for `/memo/`
- Title and subtitle for `/about/`
- Whether to show date, tags, word count, and reading time in article metadata
- Default author name and avatar for `/bits/`

> ![Inner Pages group screenshot](./theme-console/theme-console-inner-pages.webp)


### Code

- Whether to show line numbers in code blocks


## Save Behavior

- Saves write back by group (`site / shell / home / page / ui`) without modifying template source code
- Most fields provide instant preview or a clear page mapping
- Fields are validated before saving
- A version fingerprint is attached to saves to prevent silent overwrites from concurrent edits
- The write process includes failure rollback to avoid partial-success states across multiple files

---

This covers the current common configuration entry points and save behavior in Theme Console. If you run into configuration issues or save problems, please open an Issue.
