// ─────────────────────────────────────────────────────────────────────────────
// Sample: WCAG 2.2 contrast ratio, implemented from the formula
// Guide section: #s5 (Color, contrast, text resizing, reflow & motion)
// Thesis: contrast is computed, not eyeballed. Ratio = (L1 + 0.05) / (L2 + 0.05),
//         L1 the lighter relative luminance, L2 the darker; range 1:1 to 21:1.
//         sRGB luminance L = 0.2126 R + 0.7152 G + 0.0722 B, each 8-bit channel
//         divided by 255 and linearized. 1.4.3 (AA) needs 4.5:1, or 3:1 for
//         large-scale text (18pt, or 14pt bold), and the result is never rounded.
// Sources (verified 2026-11):
//   [w3]   https://www.w3.org/TR/WCAG22/
//   [w357] https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
//   [w34]  https://www.w3.org/TR/wcag-3.0/
// Verification: executed in CI. scripts/validate-samples.mjs imports this module
//   (Node 20 or later, standard library only, no dependencies) and asserts
//   black on white = 21, identical colors = 1, symmetry, and that 4.499 fails
//   while 4.5 passes. It also uses it to check every color pair declared in
//   color-and-motion.css. Hex input only (#rgb or #rrggbb); no alpha, no other
//   color spaces.
// FRESHNESS: verified November 2026. As of then no WCAG 3 contrast method is
//   normative [w34], so this WCAG 2.2 formula is the one to measure with.
//   Re-check if this is more than ~12 months old.
// Usage: node code_samples/contrast-ratio.mjs "#767676" "#ffffff"
// ─────────────────────────────────────────────────────────────────────────────

import { pathToFileURL } from "node:url";

/** Parse #rgb or #rrggbb into [r, g, b] 0–255. */
export function parseHex(hex) {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
  if (!m) throw new Error(`not a #rgb or #rrggbb color: ${hex}`);
  let h = m[1];
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

/** Linearize one 8-bit sRGB channel, per WCAG 2.2's relative luminance [w3]. */
function linearize(channel8bit) {
  const v = channel8bit / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** Relative luminance L = 0.2126 R + 0.7152 G + 0.0722 B [w3]. */
export function relativeLuminance(hex) {
  const [r, g, b] = parseHex(hex).map(linearize);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio (L1 + 0.05) / (L2 + 0.05), L1 the lighter [w3]. Unrounded. */
export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [l1, l2] = a >= b ? [a, b] : [b, a];
  return (l1 + 0.05) / (l2 + 0.05);
}

/**
 * 1.4.3 Contrast (Minimum): 4.5:1 for text, 3:1 for large-scale text [w3].
 * Thresholds, not rounded: 4.499 does not meet 4.5 [w357].
 */
export function meetsContrastMinimum(ratio, { largeText = false } = {}) {
  return ratio >= (largeText ? 3 : 4.5);
}

/** Display only. Never compare the rounded string against a threshold [w357]. */
export function formatRatio(ratio) {
  return `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;
}

// CLI: node contrast-ratio.mjs <foreground> <background>
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [fg, bg] = process.argv.slice(2);
  if (!fg || !bg) {
    console.error('usage: node contrast-ratio.mjs "#rrggbb" "#rrggbb"');
    process.exit(2);
  }
  const ratio = contrastRatio(fg, bg);
  console.log(`${fg} on ${bg}: ${formatRatio(ratio)} (unrounded ${ratio})`);
  console.log(`  normal text (4.5:1): ${meetsContrastMinimum(ratio) ? "pass" : "fail"}`);
  console.log(`  large text  (3:1):   ${meetsContrastMinimum(ratio, { largeText: true }) ? "pass" : "fail"}`);
}
