// Compares what was measured in a section of the original with the same section of the clone:
// size, background, text styles, padding, radii, shadows, and how many images, buttons and
// headings it holds. Each difference comes back as a sentence for the self-check summary.
import { deltaE, formatColor, parseColor } from "./color.mjs";

const SIZE_TOLERANCE = 1; // px
const COLOR_TOLERANCE = 3; // CIEDE2000
const PAD_TOLERANCE = 4; // px

const near = (a, b, tol) => Math.abs(a - b) <= tol;
const colorClose = (a, b, tol = COLOR_TOLERANCE) => {
  const x = parseColor(a), y = parseColor(b);
  if (!x || !y) return a === b;
  return Math.abs(x.a - y.a) <= 0.1 && deltaE(x, y) <= tol;
};
const show = (c) => formatColor(parseColor(c)) ?? c;
const styleLabel = (t) => `${t.size}px/${t.weight} ${t.family} ${show(t.color)}`;

// The text styles that carry most of the section's characters, up to 8.
function mainStyles(texts = []) {
  const total = texts.reduce((s, t) => s + (t.chars || 0), 0) || 1;
  return [...texts].sort((a, b) => (b.chars || 0) - (a.chars || 0)).filter((t, i) => i < 8 && (t.chars || 0) / total >= 0.02);
}

function styleDistance(a, b) {
  const x = parseColor(a.color), y = parseColor(b.color);
  return Math.abs(a.size - b.size) * 2 + Math.abs((a.weight || 400) - (b.weight || 400)) / 50 + (x && y ? deltaE(x, y) / 2 : 5) + (a.family?.toLowerCase() === b.family?.toLowerCase() ? 0 : 1);
}

// compareProfiles(original, clone) -> [sentence...]
// A pill or circle is one look however it is written: 50%, 999px and the tokens' 9999px all
// round the whole side.
const fullRadius = (v) => (/%$/.test(String(v)) ? parseFloat(v) >= 50 : parseFloat(v) >= 999);
export const sameRadius = (a, b) => near(parseFloat(a), parseFloat(b), 1) && /%$/.test(String(a)) === /%$/.test(String(b)) || fullRadius(a) && fullRadius(b);

export function compareProfiles(orig, clone) {
  if (!orig) return ["no measurements of the original for this section"];
  if (!clone) return ["the clone has no section with this name"];
  const out = [];
  const oh = Math.round(orig.box?.h ?? 0), ch = Math.round(clone.box?.h ?? 0);
  if (!near(oh, ch, Math.max(8, oh * 0.03))) out.push(`height ${ch}px, original ${oh}px (${ch > oh ? "+" : ""}${ch - oh}px)`);
  if (orig.bg && clone.bg && !colorClose(orig.bg, clone.bg)) out.push(`background ${show(clone.bg)}, original ${show(orig.bg)}`);
  if (orig.padding && clone.padding) {
    const sides = ["top", "right", "bottom", "left"];
    const off = sides.filter((_, i) => !near(orig.padding[i], clone.padding[i], PAD_TOLERANCE));
    if (off.length) out.push(`padding ${clone.padding.map((v) => `${Math.round(v)}px`).join(" ")}, original ${orig.padding.map((v) => `${Math.round(v)}px`).join(" ")}`);
  }
  const cloneStyles = clone.texts || [];
  for (const t of mainStyles(orig.texts)) {
    const exact = cloneStyles.find((c) => near(c.size, t.size, SIZE_TOLERANCE) && (c.weight || 400) === (t.weight || 400) && colorClose(c.color, t.color));
    if (exact) {
      if (t.lineHeight && exact.lineHeight && !near(exact.lineHeight, t.lineHeight, 2)) out.push(`${t.tag || "text"} ${styleLabel(t)}: line height ${exact.lineHeight}px, original ${t.lineHeight}px`);
      if (t.family && exact.family && t.family.toLowerCase() !== exact.family.toLowerCase()) out.push(`${t.tag || "text"} ${t.size}px: font ${exact.family}, original ${t.family}`);
      continue;
    }
    const closest = [...cloneStyles].sort((a, b) => styleDistance(t, a) - styleDistance(t, b))[0];
    out.push(`${t.tag || "text"} ${styleLabel(t)} has no match in the clone${closest ? `; closest is ${styleLabel(closest)}` : ""}`);
  }
  for (const kind of ["radii", "shadows"]) {
    const o = Object.keys(orig[kind] || {}), c = Object.keys(clone[kind] || {});
    const missing = o.filter((v) => !c.some((w) => (kind === "radii" ? sameRadius(v, w) : v === w)));
    if (missing.length) out.push(`${kind === "radii" ? "corner radius" : "shadow"} ${missing.slice(0, 3).join("; ")} not in the clone`);
  }
  const counts = { img: "images", button: "buttons", heading: "headings", link: "links", input: "form fields" };
  for (const [k, label] of Object.entries(counts)) {
    const o = orig.counts?.[k] ?? 0, c = clone.counts?.[k] ?? 0;
    if (o !== c && Math.abs(o - c) >= (k === "link" ? 3 : 1)) out.push(`${c} ${label}, original ${o}`);
  }
  return out;
}
