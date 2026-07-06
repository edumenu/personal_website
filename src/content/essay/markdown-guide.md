---
title: Markdown Formatting Guide
description: A showcase of all supported Markdown formatting — headings, lists, code, tables, blockquotes, and more
date: 2026-01-15
badge: Example
tags: [ "Markdown", "Formatting"]
draft: false
---

This post demonstrates all the Markdown formatting supported by this theme.

First paragraph... (used for list preview)
<!-- more -->
Continued body...

## Text Formatting

This is a regular paragraph. **This is bold text**, *this is italic*, and ***this is bold italic***. You can also use ~~strikethrough~~ to mark deprecated content.

Inline code is wrapped in backticks: `const hello = 'world'` — great for variable names or commands.

## Blockquotes

> Good design does not end when construction is complete. Great design endures — retaining its character and usefulness as the years pass.

You can also use multi-paragraph blockquotes:

> First paragraph of the quote.
>
> Second paragraph, demonstrating a multi-paragraph blockquote.

Source attribution (`<cite>` placed as the last line inside the blockquote):

> Good design does not end when construction is complete.
>
> <cite>— Dieter Rams</cite>

Pullquote (using the `blockquote.pullquote` variant):

<blockquote class="pullquote">
  You spent so long hating those people and fighting them, and in the end you became just like them. No ideal in this world is worth that kind of fall.
  <cite>— One Hundred Years of Solitude</cite>
</blockquote>

## Callouts

Four callout types are supported: `note / tip / info / warning`. Below is the minimal syntax; for more precise control, write HTML directly.

~~~md
:::note[Title]
Body text here.
:::
~~~

To write HTML directly (for more precise control):

~~~html
<div class="callout note">
  <p class="callout-title" data-icon="none">Title</p>
  <p>Body text here.</p>
</div>
~~~

Notes:
- The default icon is determined by the callout type — no `<span class="callout-icon">` needed.
- Hide the icon with `data-icon="none"` on `.callout-title`.
- Use a custom icon with `data-icon="✨"` (optional).

### Callout Syntax Variants

This set of examples shows how different types, title forms, and content structures appear in the rendered output.

:::note
No-title example.
:::

:::note[With title]
A regular paragraph body.
:::

:::tip[Tip]
Can contain inline code `npm run dev`, emphasized text, and [links](https://astro.build).
:::

:::info[Info]
```ts
const hello = 'world';
```
:::

:::warning[Warning]
> Can also contain a blockquote.
>
> Or multiple paragraphs.
:::

The basic syntax:

~~~text
:::type[optional title]
Body content
:::
~~~

Only `note / tip / info / warning` are supported. Unrecognized types (e.g. `:::foo[...]`) currently fall back to `note`.

## Lists

### Unordered List

- First item
- Second item
  - Nested item A
  - Nested item B
- Third item

### Ordered List

1. Preparation
2. Install dependencies
3. Run the project
   1. Development mode
   2. Production build

### Task List

- [x] Complete designs
- [x] Build the home page
- [ ] Write documentation
- [ ] Deploy to production

## Code Blocks

The following code blocks demonstrate the toolbar (language / line count / copy button) and line numbers (enabled by default).

### JavaScript

```javascript
// A simple Astro component example
const greeting = 'Hello, World!';

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(10)); // 55
```

### Python

```python
def quick_sort(arr):
    """Quicksort algorithm implementation"""
    if len(arr) <= 1:
        return arr
    
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    return quick_sort(left) + middle + quick_sort(right)

# Usage example
numbers = [3, 6, 8, 10, 1, 2, 1]
print(quick_sort(numbers))
```

### CSS

```css
.card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  border-radius: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
}
```

### Shell

```bash
# Install dependencies and start the dev server
npm install
npm run dev

# Build for production
npm run build
```

## Tables

| Feature | Status | Notes |
|:----:|:----:|:----:|
| Responsive layout | ✅ | Works great on mobile |
| Dark mode | 🚧 | In development |
| RSS feed | ✅ | Multiple feeds supported |
| Internationalization | ❌ | Planned |

## Links and Images

Here is an [external link](https://astro.build) that opens in a new tab.

### Figure / Caption

**Case A: img + figcaption**

<figure class="figure">
  <img src="/images/archive/demo-archive-01.webp" alt="Figure example image 1" />
  <figcaption class="figure-caption">Caption example: descriptive text for the image.</figcaption>
</figure>

**Case B: No figcaption**

<figure class="figure">
  <img src="/images/archive/demo-archive-02.webp" alt="No-caption figure example" />
</figure>

**Case C: picture + figcaption (optional)**

<figure class="figure">
  <picture>
    <source srcset="/images/archive/demo-archive-03.webp" type="image/webp" />
    <img src="/images/archive/demo-archive-02.webp" alt="Figure example image 2" />
  </picture>
  <figcaption class="figure-caption">Caption example: descriptive text for the picture element.</figcaption>
</figure>

> Note: `img` and `picture` are visually identical in the current styles. `picture` is primarily for providing multiple "source alternatives" for the same image — the browser picks the most appropriate one (e.g. a small version for mobile, a large one for desktop, or preferring WebP/AVIF). If you don't need that automatic selection, use `img`.

### Gallery

**Case: two-image layout (with optional figcaption)**

<ul class="gallery">
  <li>
    <figure>
      <img src="/images/archive/demo-archive-01.webp" alt="Gallery example 1" />
      <figcaption>First caption (optional)</figcaption>
    </figure>
  </li>
  <li>
    <figure>
      <img src="/images/archive/demo-archive-02.webp" alt="Gallery example 2" />
      <figcaption>Second caption (optional)</figcaption>
    </figure>
  </li>
</ul>

## Dividers

Content above.

---

Content below.

## Math and Special Characters

Common math symbols: π ≈ 3.14159, e ≈ 2.71828

Special characters: © 2026 · ™ · ® · € · £ · ¥ · → · ← · ↑ · ↓

## English Paragraph

> The best way to predict the future is to invent it. — Alan Kay

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.

## Mixed Formatting

This paragraph combines **bold**, *italic*, `code`, and [links](/) in a single piece of text. You can freely mix these elements within a paragraph to create a rich reading experience.

---

That covers all the Markdown formatting supported by this theme. If you spot any rendering issues, please open an Issue!
