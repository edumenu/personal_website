---
title: Content Console User Guide
description: A guide to the astro-whono local Content Console — content types, list filtering, editing, preview, download, and deletion in the development environment.
badge: Guide
date: 2026-06-13
tags: [ "Content Console", "Guide" ]
draft: false
---

astro-whono includes a local Content Console for managing your site's written content in the development environment.

The Content Console lives at `/admin/content/`. It covers browsing, searching, editing, and previewing four content types — essays, bits, memo, and about — and supports creating drafts, downloading source files, and deleting entries, making it easy to maintain content without hand-editing frontmatter.

:::note[Development environment]
`/admin/content/` and its editing pages are only operational in the development environment. In production, visiting these URLs shows a local-only development notice and loads neither content data nor the editor. `/api/admin/content/*` routes serve only the local back-end and are not exposed as a public API.
:::

## Starting Locally and Accessing the Console

To start the project locally:

```bash
npm install
npm run dev
```

By default the dev server runs at `http://localhost:4321/`. Once it's running, navigate directly to:

```text
http://localhost:4321/admin/content/
```

If you changed the dev port, replace `4321` with your actual port.

Content Console reads source files directly from `src/content/**` without relying on a database or external service. Creating, saving, and deleting entries all operate on the content files inside the repository, so changes can be tracked and reverted with Git.

## Content Types and Capabilities

Content Console manages four content types, though their capabilities differ:

| Content | Directory | Create | Edit | Delete | List Filters |
| :--- | :--- | :---: | :---: | :---: | :---: |
| Essay | `src/content/essay/` | Yes | Yes | Yes | Yes |
| Bits | `src/content/bits/` | Yes | Yes | Yes | Yes |
| Memo | `src/content/memo/index.md` | — | Yes | — | — |
| About | `src/content/about/index.md` | — | Yes | — | — |

Essays and bits are multi-entry content types — you can create drafts, edit, and delete them individually, and the list provides filtering and pagination. Memo and about are fixed single-page content types that only support editing the existing body; creating or deleting them is not supported.

## Browsing, Filtering, and Searching

Opening `/admin/content/` shows a grouped overview of content across essays, bits, memo, and about by default. The top toolbar provides:

- **Search:** find content by title, tag, or slug across all types
- **Scope:** switch between "All content" and a single content type
- **Status:** All / Published / Drafts only
- **Sort:** Most recently updated / Title A-Z
- **Year:** filter by content year

Status, sort, year, and pagination filters only apply to essays and bits. Memo and about are fixed single pages and do not expose these filters. In the list, drafts are marked `[draft]` and essays with archiving disabled are marked `[archive off]`.

Every entry has an **Edit** button, plus a **More** menu with options for editing metadata, viewing the public page, downloading, and deleting.

## Creating and Editing

### Essays

Click **New Post** in the essay section, fill in the title and other basic info, and a draft is generated — the editor opens automatically.

The essay editor provides:

- A CodeMirror-based body editor with multiple syntax-highlighting themes and a line-number toggle
- Edit / Preview layout switcher (preview is server-side rendered)
- A frontmatter panel: publish date, update date, tags, draft and archive fields
- Table of contents and Markdown syntax reference sidebars
- A toolbar for common Markdown, math, emoji, images, and galleries
- Inline image upload: images are saved to the entry's attachments directory and inserted into the Markdown

### Bits

Click **New Post** in the bits section, choose a publish time, and a draft is created — the editor opens automatically.

The bits editor is a dedicated workspace for editing the body, metadata, and image rows (`images`). It supports image uploads and includes a live card preview that matches the cards shown in the `/bits/` list.

### Memo and About

Memo and about are fixed single-page content types; their editing pages handle only the body:

- **Memo:** edits `src/content/memo/index.md`, supports inline image insertion, page preview, and a body table of contents
- **About:** edits `src/content/about/index.md`; friend links and FAQs render in the preview using the same styles as the public page; the contact links section is controlled with the `::contact-links` placeholder

The page title and subtitle for memo and about are not managed here — adjust them in Theme Console instead.

## Bulk Operations

After selecting entries in the list, the **Bulk Actions** menu lets you:

- **Publish / Set to draft:** toggle the `draft` state in bulk
- **Download:** package the selected source files as a zip download
- **Delete:** bulk-delete selected entries (source files are moved to the trash; a confirmation prompt is shown before deleting)

Bulk operations apply to the currently selected entries in the list. Use filtering or search to narrow the scope first, then act in bulk.

## Download and Delete

- **Download:** click **Download source file** in an entry's More menu to get the corresponding Markdown file
- **Delete:** use the More menu to delete; the source file is moved to the trash rather than permanently erased, and a confirmation prompt is shown before deleting

Download and delete operate on the source files themselves. Deletion is only available for essays and bits; memo and about cannot be deleted.

## Content Fields and Writing Conventions

Content Console handles data entry and maintenance. The specific frontmatter fields, image path rules, and writing conventions (callouts, figures, galleries, math, etc.) are documented in the repository README under "Content and Writing" and are not repeated here.

**Newly created content is a draft by default.** Essay and bits drafts are visible during local development; production builds, RSS feeds, and public listings filter them out automatically. Memo is a single-page content type and should not be marked as a draft.

---

## A Note on Why This Exists

:::info[Why build a local back-end at all?]
Content Console is the most complex and time-intensive part of the entire back-end. Since everything happens locally and the dev server is already running, you could just edit Markdown files directly — so why build a back-end like this?

- astro-whono targets users who may not be comfortable with front-end development. Editing source files directly requires memorizing frontmatter fields, directory structure, and writing conventions; the console moves those into forms and buttons to lower the barrier.
- Writing with the final layout in mind matters. The editor has built-in server-side preview so you can see a near-production rendering of the body, cards, and about page before saving — no more switching back and forth to the browser.
- Common content formats (callouts, images, galleries, math, emoji, etc.) can be inserted directly from the toolbar, saving you from hand-typing markup or consulting documentation.
- Fixed single pages like memo and about previously required editing source files directly; now you can edit the body in the console and preview it in place.

The goal of Content Console is not to replace the command line or a code editor, but to let people without a coding background comfortably maintain their own content. A proper CMS would be ideal, but that's a different order of magnitude of work and is not on the near-term roadmap.
:::

### 🔜 Current Status and Future Plans

Content Console has largely achieved its originally planned feature set. The admin back-end going forward will focus on maintenance and polish rather than adding new features. If you have suggestions or ideas while using it, feel free to share them.

:::tip[Coming later]
Comment support is planned — Waline is the current leading candidate. Integration on essays is relatively straightforward; bits is a short-update page type that will require rethinking comment system layout and adaptation for that style. So while comments are on the roadmap, a formal release may still be some time away.
:::

---

This covers the current content management entry points and common operations in Content Console. If you run into content issues, save problems, or have feature ideas or suggestions, please open an Issue.
