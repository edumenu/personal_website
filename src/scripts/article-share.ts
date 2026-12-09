/**
 * Article hero share controls.
 *
 * Share anchors are rendered with build-time hrefs when SITE_URL is configured.
 * When it is not, the group is marked `data-share-needs-js` (hidden by CSS until
 * `html.js` is present) and the hrefs are filled in here from the live URL, so a
 * link is never published pointing at the wrong origin.
 */
const COPY_RESET_MS = 1600;

const group = document.querySelector<HTMLElement>('[data-article-share]');

if (group) {
  const pageUrl = () => window.location.href;

  if (group.dataset.shareNeedsJs === 'true') {
    const url = encodeURIComponent(pageUrl());
    const title = encodeURIComponent(document.title);

    for (const anchor of group.querySelectorAll<HTMLAnchorElement>('[data-share-target]')) {
      const target = anchor.dataset.shareTarget;
      if (target === 'linkedin') {
        anchor.href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
      } else if (target === 'x') {
        anchor.href = `https://x.com/intent/tweet?url=${url}&text=${title}`;
      }
    }

    // Reveals the group: the CSS keeps it hidden until the hrefs are real.
    group.dataset.shareReady = 'true';
  }

  const copyButton = group.querySelector<HTMLButtonElement>('[data-share-copy]');

  if (copyButton) {
    let resetTimer: ReturnType<typeof setTimeout> | undefined;

    copyButton.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pageUrl());
        copyButton.dataset.copied = 'true';
        copyButton.setAttribute('title', 'Link copied');
      } catch {
        copyButton.dataset.copied = 'error';
        copyButton.setAttribute('title', 'Copy failed — copy from the address bar');
      }

      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        delete copyButton.dataset.copied;
        copyButton.setAttribute('title', 'Copy link');
      }, COPY_RESET_MS);
    });
  }
}
