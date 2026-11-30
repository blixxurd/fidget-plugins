// style-guide.html: the token part (palette with names, type scale, families, weights, line
// heights, spacing, radii, shadows, borders) is generated from the clone's tokens.css between
// two markers and regenerated on every run; everything outside the markers, where buttons,
// links and the components go, is the build's own and is kept as it is.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { paths } from "./session.mjs";

export const START = "<!-- dc:tokens:start (generated from tokens.css; edits here are replaced) -->";
export const END = "<!-- dc:tokens:end -->";

export function readTokens(css) {
  const out = [];
  for (const m of css.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) out.push({ name: m[1], value: m[2].trim() });
  return out;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const SAMPLE = "Sample heading text";
const PARAGRAPH = "Placeholder copy of an ordinary length, set in this size to show how it reads.";

export function tokenSections(tokens) {
  const by = (prefix) => tokens.filter((t) => t.name.startsWith(prefix));
  const parts = [];
  const colors = by("--color-");
  if (colors.length) {
    parts.push(`<section class="sg-block"><h2>Palette</h2><div class="sg-swatches">${colors
      .map((t) => `<figure class="sg-swatch"><span style="background: var(${t.name})"></span><figcaption><code>${esc(t.name)}</code><small>${esc(t.value)}</small></figcaption></figure>`)
      .join("")}</div></section>`);
  }
  const fams = by("--font-").filter((t) => !t.name.startsWith("--font-size-"));
  if (fams.length) parts.push(`<section class="sg-block"><h2>Font families</h2>${fams.map((t) => `<p class="sg-row" style="font-family: var(${t.name})"><code>${esc(t.name)}</code> <span>${SAMPLE}: Aa Bb Cc 0123</span></p>`).join("")}</section>`);
  const sizes = by("--font-size-");
  if (sizes.length) parts.push(`<section class="sg-block"><h2>Type scale</h2>${[...sizes].reverse().map((t) => `<p class="sg-row"><code>${esc(t.name)} · ${esc(t.value)}</code> <span style="font-size: var(${t.name}); line-height: 1.2">${t.name.endsWith("-base") || t.name.endsWith("-sm") || t.name.endsWith("xs") ? PARAGRAPH : SAMPLE}</span></p>`).join("")}</section>`);
  const weights = by("--weight-");
  if (weights.length) parts.push(`<section class="sg-block"><h2>Font weights</h2>${weights.map((t) => `<p class="sg-row"><code>${esc(t.name)} · ${esc(t.value)}</code> <span style="font-weight: var(${t.name})">${SAMPLE}</span></p>`).join("")}</section>`);
  const leading = by("--leading-");
  if (leading.length) parts.push(`<section class="sg-block"><h2>Line heights</h2>${leading.map((t) => `<div class="sg-row"><code>${esc(t.name)} · ${esc(t.value)}</code> <p style="line-height: var(${t.name}); max-width: 34em; margin: 0">${PARAGRAPH} ${PARAGRAPH}</p></div>`).join("")}</section>`);
  const space = by("--space-");
  if (space.length) parts.push(`<section class="sg-block"><h2>Spacing scale</h2>${space.map((t) => `<div class="sg-row"><code>${esc(t.name)} · ${esc(t.value)}</code> <span class="sg-bar" style="width: var(${t.name})"></span></div>`).join("")}</section>`);
  const radii = by("--radius-");
  if (radii.length) parts.push(`<section class="sg-block"><h2>Radii</h2><div class="sg-tiles">${radii.map((t) => `<figure class="sg-tile" style="border-radius: var(${t.name})"><figcaption><code>${esc(t.name)}</code><small>${esc(t.value)}</small></figcaption></figure>`).join("")}</div></section>`);
  const shadows = by("--shadow-");
  if (shadows.length) parts.push(`<section class="sg-block"><h2>Shadows</h2><div class="sg-tiles">${shadows.map((t) => `<figure class="sg-tile" style="box-shadow: var(${t.name})"><figcaption><code>${esc(t.name)}</code><small>${esc(t.value)}</small></figcaption></figure>`).join("")}</div></section>`);
  const borders = by("--border-");
  if (borders.length) parts.push(`<section class="sg-block"><h2>Border widths</h2><div class="sg-tiles">${borders.map((t) => `<figure class="sg-tile" style="border: var(${t.name}) solid var(--color-border, currentColor)"><figcaption><code>${esc(t.name)}</code><small>${esc(t.value)}</small></figcaption></figure>`).join("")}</div></section>`);
  return parts.join("\n");
}

const GUIDE_CSS = `
  .sg { max-width: 1200px; margin: 0 auto; padding: 48px 24px 96px; }
  .sg > h1 { margin: 0 0 8px; }
  .sg-block { margin: 48px 0; }
  .sg-block > h2 { margin: 0 0 16px; padding-bottom: 8px; border-bottom: 1px solid var(--color-border, #ddd); }
  .sg-swatches, .sg-tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px; }
  .sg-swatch { margin: 0; }
  .sg-swatch span { display: block; height: 72px; border-radius: 8px; border: 1px solid rgb(0 0 0 / 0.1); }
  .sg figcaption { display: flex; flex-direction: column; gap: 2px; margin-top: 8px; font-size: 12px; }
  .sg-tile { margin: 0; min-height: 96px; padding: 12px; background: var(--color-surface, #f6f6f6); display: flex; align-items: flex-end; }
  .sg-row { display: flex; gap: 16px; align-items: baseline; margin: 10px 0; }
  .sg-row > code { flex: 0 0 240px; font-size: 12px; }
  .sg-bar { display: inline-block; height: 12px; background: var(--color-accent, #888); border-radius: 2px; }
  .sg-states { display: flex; flex-wrap: wrap; gap: 24px; align-items: center; }
  @media (max-width: 600px) { .sg-row { flex-direction: column; gap: 4px; } .sg-row > code { flex: none; } }
`;

function stylesheets(root) {
  const css = readdirSync(root).filter((f) => f.endsWith(".css")).sort((a, b) => (a === "tokens.css" ? -1 : b === "tokens.css" ? 1 : a.localeCompare(b)));
  return css.map((f) => `<link rel="stylesheet" href="${esc(f)}">`).join("\n  ");
}

function skeleton(root, generated) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Style guide</title>
  ${stylesheets(root)}
  <style>${GUIDE_CSS}</style>
</head>
<body>
<main class="sg">
  <h1>Style guide</h1>
  <p>Tokens, type, spacing and the components of this build, with placeholder content.</p>
${START}
${generated}
${END}
  <section class="sg-block" id="buttons-and-links">
    <h2>Buttons and links</h2>
    <!-- Each button and link style: live, plus a copy held in its hover and its focus state. -->
  </section>
  <section class="sg-block" id="components">
    <h2>Components</h2>
    <!-- Every component found, with placeholder images, logo and copy. -->
  </section>
</main>
</body>
</html>
`;
}

// Writes or refreshes style-guide.html in the output folder. Returns what it did.
export function styleGuide(out) {
  const P = paths(out);
  const tokensCss = join(P.root, "tokens.css");
  if (!existsSync(tokensCss)) throw new Error("no tokens.css in the output folder yet; run tokens first");
  const generated = tokenSections(readTokens(readFileSync(tokensCss, "utf8")));
  const file = join(P.root, "style-guide.html");
  if (!existsSync(file)) {
    writeFileSync(file, skeleton(P.root, generated));
    return { file, created: true };
  }
  const html = readFileSync(file, "utf8");
  const a = html.indexOf(START), b = html.indexOf(END);
  if (a < 0 || b < a) throw new Error(`style-guide.html has lost its ${START} … ${END} markers; put them back around the token part`);
  writeFileSync(file, html.slice(0, a + START.length) + "\n" + generated + "\n" + html.slice(b));
  return { file, created: false };
}

export function styleGuideProblems(out) {
  const file = join(paths(out).root, "style-guide.html");
  if (!existsSync(file)) return ["style-guide.html is missing"];
  const html = readFileSync(file, "utf8");
  const problems = [];
  if (!html.includes(START)) problems.push("style-guide.html has no generated token part");
  const between = (id) => html.match(new RegExp(`id="${id}"[\\s\\S]*?</section>`))?.[0] ?? "";
  if (!/<(button|a)\b/i.test(between("buttons-and-links"))) problems.push("style-guide.html shows no buttons or links");
  if (!/<(div|section|article|header|footer|nav|figure|ul|form)\b/i.test(between("components").replace(/^[^>]*>/, ""))) problems.push("style-guide.html shows no components");
  return problems;
}
