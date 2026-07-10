/**
 * font-subset.mjs — RETIRED (CJK subsetting no longer required)
 *
 * This script previously used pyftsubset to subset LXGW WenKai Lite and Noto Serif SC
 * into latin / CJK-common / CJK-ext woff2 slices for public/fonts/.
 *
 * As of the website-polish change (2026-07-07), the site switched to self-hosted
 * pre-subsetted @fontsource woff2 files (latin subset, no pyftsubset required):
 *
 *   public/fonts/source-serif-4-400.woff2        — Source Serif 4 Regular
 *   public/fonts/source-serif-4-400-italic.woff2 — Source Serif 4 Regular Italic
 *   public/fonts/source-serif-4-600.woff2        — Source Serif 4 SemiBold
 *   public/fonts/inter-400.woff2                 — Inter Regular
 *   public/fonts/inter-500.woff2                 — Inter Medium
 *   public/fonts/inter-600.woff2                 — Inter SemiBold
 *
 * Source: @fontsource/source-serif-4@5 and @fontsource/inter@5 via jsDelivr CDN.
 * License: SIL Open Font License 1.1 (OFL) — see public/fonts/LICENSE-fonts.txt.
 *
 * To update font files in the future, re-download the woff2 from:
 *   https://cdn.jsdelivr.net/npm/@fontsource/source-serif-4@5/files/
 *   https://cdn.jsdelivr.net/npm/@fontsource/inter@5/files/
 * and replace the corresponding files in public/fonts/.
 *
 * The npm scripts font:subset / font:build still exist in package.json but are
 * now no-ops — running them prints this notice and exits cleanly.
 */

console.log('[font:subset] Skipped — fonts are pre-subsetted @fontsource woff2 files.');
console.log('  See scripts/font-subset.mjs for details on the current font set.');
