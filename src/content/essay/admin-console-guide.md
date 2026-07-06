---
title: Admin Console Quick Guide
description: An overview of the local Admin Console for astro-whono — entry points and page features.
badge: Guide
date: 2026-04-24
tags: [ "Admin Console", "Guide" ]
draft: false
---

The Admin Console at `/admin/` is your local back-end entry point for managing site configuration and content after you fork, clone, or self-host the project.

It is not a standalone CMS. Saving changes writes back to config or content files inside the repository, so it works naturally alongside Git — you can diff changes before and after, and roll back like any other project file.

:::note[Local tool]
The Admin Console only has write access in the development environment.<br>
In production, at most a read-only Site Overview page is retained; `/api/admin/*` routes serve only the local back-end and are not exposed as a public API.
:::

## Quick Access

Start the project locally:

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:4321/` by default. If you changed the port, replace `4321` with your actual port.

| Entry | Page | Primary Purpose |
| :---: | :---: | :--- |
| `/admin/` | Site Overview | View site stats, content structure, recent posts, etc. |
| `/admin/theme/` | Theme Console | Edit site info, sidebar, home page, and inner-page text |
| `/admin/content/` | Content Console | Content management and visual writing |
| `/admin/images/` | Images Console | Browse image assets and copy usable paths |
| `/admin/checks/` | Checks Console | View structured diagnostics for pre-publish checks |
| `/admin/data/` | Data Console | Import and export theme settings for migration and backup |

## Main Pages

### 📈 Site Overview

[Site Overview](/admin/) is the back-end home page. It shows content counts, recent updates, and back-end entry points (entry points are only visible in development).

This page can optionally be made public, controlled by the Admin Overview toggle in the Theme Console.

### 🛠️ Theme Console

Theme Console manages theme-level configuration, making it easy to adjust the site's base settings quickly after forking or cloning.

For details, see the [Theme Console Configuration Guide](/archive/theme-console-guide/).

### 📝 Content Console

Content Console is the content management and visual writing entry point, letting you view and maintain all site writing in one place.

For details, see the [Content Console User Guide](/archive/content-console-guide/).

### 🖼️ Images Console

Images Console lets you browse image assets, review image info, and copy paths for use in config or content fields.

It currently functions as an asset browser and does not support compression, deletion, or file replacement. To swap an image, place the new file in the project's designated directory first, then return to the relevant page to select or enter the path.

### ✅ Checks Console

Checks Console runs pre-publish checks, organizing content, config, image references, and convention risks into structured diagnostic results.

This page does not modify files directly. Once issues are found, return to Theme Console, Content Console, or the source files to fix them.

### 📤 Data Console

Data Console handles importing and exporting theme settings. Exporting is useful for migration or backup; importing runs a pre-flight check before confirming the write.

It handles theme configuration data managed by Theme Console, not post content.

---
These are the current main entry points and features of the Admin Console. If you have ideas or suggestions, feel free to open an Issue.
