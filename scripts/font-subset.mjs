/**
 * font-subset.mjs — RETIRED (no subsetting step required)
 *
 * The site self-hosts pre-subsetted (latin) woff2 files from @fontsource, so
 * there is nothing to subset at build time:
 *
 *   public/fonts/hanken-grotesk-latin-wght-normal.woff2   — Hanken Grotesk, variable (UI + headings)
 *   public/fonts/hanken-grotesk-latin-wght-italic.woff2   — Hanken Grotesk Italic, variable
 *   public/fonts/source-serif-4-latin-wght-normal.woff2   — Source Serif 4, variable (prose)
 *   public/fonts/source-serif-4-latin-wght-italic.woff2   — Source Serif 4 Italic, variable
 *   public/fonts/ibm-plex-mono-400.woff2                  — IBM Plex Mono Regular (code)
 *
 * Sources (jsDelivr):
 *   https://cdn.jsdelivr.net/npm/@fontsource-variable/hanken-grotesk@5/files/
 *   https://cdn.jsdelivr.net/npm/@fontsource-variable/source-serif-4@5/files/
 *   https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-mono@5/files/
 * License: SIL Open Font License 1.1 — see public/fonts/LICENSE-fonts.txt.
 *
 * To update, re-download the woff2 files above and replace them in public/fonts/.
 * The npm scripts font:subset / font:build still exist in package.json but are
 * no-ops — running them prints this notice and exits cleanly.
 */

console.log('[font:subset] Skipped — fonts are pre-subsetted @fontsource woff2 files.');
console.log('  See scripts/font-subset.mjs for details on the current font set.');
