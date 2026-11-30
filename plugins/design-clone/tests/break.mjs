#!/usr/bin/env node
// Break-tests: proof that the important checks in tests/run.mjs can fail. Each case copies
// scripts/ to a temporary folder, breaks one thing on purpose, runs the cases against the copy
// (DC_SCRIPTS), and passes only when the named case fails. A check that still passes with its
// subject broken is a check that tests nothing.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { findChrome } = await import(join(PLUGIN, "scripts", "lib", "browser.mjs"));

// [what breaks, file under scripts/lib, the text to replace, its replacement, text to append,
//  the case that must fail, unit|browser, and for a browser case the fixture to run]
const wrap = (name, args, body) => [`export function ${name}(`, `function ${name}Real(`, `\nexport function ${name}(${args}) { ${body} }\n`];
const BREAKS = [
  ["the challenge detector never fires", "challenge.mjs", ...wrap("detect", "x", "detectReal(x); return { challenge: false };"), "is a cloudflare challenge"],
  ["the scanner ignores the brand name", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, terms: [] });"), "scanner finds a planted brand name"],
  ["the scanner ignores the source's class names", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, names: [] });"), "scanner finds a planted class name"],
  ["the scanner never looks for copied CSS", "scan.mjs", "export const CSS_COPY_LENGTH = 160;", "export const CSS_COPY_LENGTH = 1e9;", "", "scanner finds a copied stretch of the source's CSS"],
  ["near-duplicate colors never merge", "tokens.mjs", "export const COLOR_MERGE_DELTA_E = 2.5;", "export const COLOR_MERGE_DELTA_E = 0;", "", "near-duplicate greys merge"],
  ["lengths chain through their neighbours", "tokens.mjs", "const home = clusters.find((c) => close(c.rep, e));", "const home = clusters.find((c) => c.members.some((m) => close(m, e)));", "", "no chaining"],
  ["the diff scores everything 100", "diff.mjs", ...wrap("compare", "a, b, o", "return { ...compareReal(a, b, o), score: 100, coarse: 100 };"), "diff scores a changed region"],
  ["template grouping never groups", "templates.mjs", "export const SAME_PATTERN_SIMILARITY = 0.5;", "export const SAME_PATTERN_SIMILARITY = 1.01;", "", "posts share a template"],
  ["URL shapes collapse nothing", "templates.mjs", ...wrap("patternsFor", "urls", "patternsForReal(urls); return finePatternsFor(urls);"), "siblings under one section share a shape"],
  ["discovery reads the nav first, with no caps per shape", "discover.mjs", ...wrap("nextPick", "pool, visited, shapes", 'for (const t of ["nav", "footer", "sitemap", "body"]) { const u = (pool[t] || []).find((x) => !visited[shapes.get(x)]); if (u) return u; } for (const t of ["nav", "footer", "sitemap", "body"]) if (pool[t]?.length) return pool[t][0]; return null;'), "discovery on a news-shaped site reads articles"],
  ["an empty host from an about:blank frame is kept", "scan.mjs", "if (HOSTNAME.test(own)) hosts.add(own)", "hosts.add(own)", "", "about:blank or data: frame adds no empty host"],
  ["the scanner matches an empty host", "scan.mjs", '.filter((h) => HOSTNAME.test(h));\n  const hostRes', ';\n  const hostRes', "", "an old brand.json with an empty host flags nothing"],
  ["the scanner drops the brand's single word", "scan.mjs", "const addWords = (t) => {", "const addWords = (t) => { return;", "", "the brand's distinctive word alone"],
  ["the scanner ignores names from the source's text", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, properNames: [] });"), "finds a proper name from the source's text in the copy"],
  ["the scanner never looks for copied text", "scan.mjs", "export const TEXT_COPY_WORDS = 6;", "export const TEXT_COPY_WORDS = 1e9;", "", "finds six words in a row of the source's copy"],
  ["the scanner matches class names anywhere on a line", "scan.mjs", "if (names.size) for (const id of parts.idents)", "if (names.size) for (const id of [...text.matchAll(/[A-Za-z_][\\w-]*/g)].map((m) => ({ s: m[0], at: m.index })))", "", "a source class name in prose, a comment or a string value is not code"],
  ["the scanner ignores the source's custom properties", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, props: [] });"), "finds the source's custom property"],
  ["the reference seal reports nothing", "seal.mjs", "  return problems;\n}", "  return [];\n}", "", "an edit, an added file and a deleted file are reported"],
  ["a waiver can be written by hand", "check.mjs", 'for (const p of verify(out)) findings.push', "for (const p of verify(out).filter((x) => !x.file.endsWith(\"allow.json\"))) findings.push", "", "editing the waivers by hand is caught"],
  ["white text on dark bands is called muted", "tokens.mjs", "const onOtherBands = (c) => sitsOn(c) !== null && Math.abs(sitsOn(c) - pageLum) > 0.35;", "const onOtherBands = () => false;", "", "white text on dark bands is inverse"],
  ["token values come from every sampled page", "tokens-run.mjs", "const tokens = buildTokens(list.length ? list : scopePages, { scopePages });", "const tokens = buildTokens([...scopePages, ...list], { scopePages });", "", "news: token values come only from the chosen pages", "browser", "news"],
  ["tokens take values from the scope pages", "tokens.mjs", "  const all = combine(pages);", "  const all = combine([...pages, ...(scopePages || [])]);", "", "values come from the chosen pages only"],
  ["leftover colors get extra-N names", "tokens.mjs", '    const use = c.text >= c.bg && c.text >= c.border ? "text" : c.bg >= c.border ? "background" : "border";', '    give(`--color-extra-${tokens.colors.length}`, c, "used less often"); continue;', "", "no extra-N names"],
  ["a tall section has one score", "check.mjs", ...wrap("chunkScores", "a, c, w", "return chunkScoresReal(a, c, w).slice(0, 1);"), "the worst slice is where it differs"],
  ["a styled wrapper far taller than the window stays one section", "inpage.mjs", "const veryTall = bh > H() * 2.5 && !keep(b) && kids.length >= 3;", "const veryTall = false;", "", "a styled wrapper far taller than the window opens", "browser", "agency"],
  ["a tall page is cut off at 16,000 px", "browser.mjs", "const target = Math.min(height, Math.floor(MAX_SHOT_PIXELS / width));", "const target = Math.min(height, 16000);", "", "captured whole, in stitched tiles", "browser", "agency"],
  ["ads are left in", "inpage.mjs", 'if (isAd(el)) hide(el.tagName === "IFRAME" ? adBox(el) : el, "ad");', "", "", "ad slots are hidden", "browser", "news"],
  ["collapsed and off-canvas menus count as visible", "inpage.mjs", "if (r.right <= 0 || r.left >= W() || clippedAway(el, r)) return false;", "", "", "links of an off-canvas menu are not measured", "browser", "news"],
  ["the footer is whatever band comes last", "inpage.mjs", "if (footerAt < 0 && blocks.length >= 3) {", "if (footerAt < 0) footerAt = blocks.length - 1; if (false) {", "", "the band of links is the footer", "browser", "news"],
  ["hover and focus stop at 16 looks in page order", "inpage.mjs", "    const queues = [...bySection.values()];", "    const queues = [[...bySection.values()].flat().slice(0, 16)];", "", "hover and focus are read across the page", "browser", "news"],
  ["sections keep their own names on each page", "extract.mjs", "            await call(page, \"renameSections\", rename);", "            for (const k of Object.keys(rename)) rename[k] = k;", "", "a section shared by two pages has one name on both", "browser", "news"],
  ["the user agent says Headless", "browser.mjs", ...wrap("buildUserAgent", "v, os", 'return buildUserAgentReal(v, os).replace("Chrome/", "HeadlessChrome/");'), "the user agent is desktop Chrome"],
  ["the compare server serves reference/", "serve.mjs", 'const intoRef = (rel) => rel.split(sep)[0].toLowerCase() === "reference";', "const intoRef = () => false;", "", "reference/ is never served"],
  ["discovery doesn't wait between pages", "discover.mjs", "export const DEFAULT_DELAY_MS = 1000;", "export const DEFAULT_DELAY_MS = 0;", "", "waits about 1 s between pages"],
  ["hiding a cookie banner clicks its button first", "inpage.mjs", 'el.setAttribute("data-dc-hidden", reason);', 'el.querySelector("button")?.click(); el.setAttribute("data-dc-hidden", reason);', "", "never clicks the cookie banner's accept button", "browser", "site"],
  ["saturated text colors can't be body text", "tokens.mjs", "const byText = [...clusters].filter((c) => c.text > 0 && !(vivid(c) && linky(c)))", "const byText = [...clusters].filter((c) => c.text > 0 && !vivid(c))", "", "navy body text is --color-text"],
  ["a font that couldn't be checked keeps its name", "fonts.mjs", 'status: "unknown",\n    use: genericAlternative(generic, family),', 'status: "unknown",\n    use: onGoogle === false ? genericAlternative(generic, family) : family,', "", "a font that couldn't be checked is swapped, never kept"],
  ["a kept family keeps its paid fallbacks", "tokens-run.mjs", "stack.slice(1).filter((f) => KEYWORD.test(f) || freeToName(f))", "stack.slice(1)", "", "a kept family drops its paid fallbacks"],
  // From the independent review.
  ["brand words are matched on every line, CSS included", "scan.mjs", "const multi = termWords.filter((t) => t.length > 1);", "const multi = termWords;", "", "a brand that is a CSS word (gap.com) is not found"],
  ["links into reference/ are not looked for", "scan.mjs", ...wrap("intoReference", "r", "intoReferenceReal(r); return false;"), "links, sources and url()s into reference/ are found"],
  ["waivers are applied after the per-file cap", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, allow: [] }).filter((f) => !isAllowed(b.allow, f));"), "one waiver hides only its own match"],
  ["copied CSS is compared as written", "scan.mjs", '.replace(/\\s*([{}();:,>~+!])\\s*/g, "$1")', "", "", "copied CSS is found after reformatting"],
  ["CSS in a script is read as prose", "scan.mjs", "  if (looksLikeCss(str.s)) return cssParts(str.s, str.at, out);", "", "", "copied CSS inside a script's template literal is found"],
  ["a missing seal passes", "seal.mjs", "  if (!seal || typeof seal !== \"object\" || Array.isArray(seal) || !Object.keys(seal).length) {", "  if (!seal) return []; if (false) {", "", "an output with no seal is a problem"],
  ["the compare server keeps the session it started with", "serve.mjs", "const s = readJson(P.session, first) || first;", "const s = first;", "", "reads the session afresh for every request"],
  ["stop kills whatever holds the recorded pid", "serve.mjs", "async function isOurServer(rec, out) {", "async function isOurServer(rec, out) { return true;", "", "never kills a process that isn't the compare server"],
  ["the react dev server reads the clone's own config", "dev.mjs", '"--config", REACT_CONFIG,', '"--config", join(P.root, "vite.config.js"),', "", "starts the plugin's pinned Vite", "browser", "news"],
  ["a script check that reloads itself is waited out", "browser.mjs", "export async function open(", "async function openReal(", '\nexport async function open(p, u, o) { const r = await openReal(p, u, o); return r.problem?.kind === "script-check" ? { ...r, ok: true, problem: { stop: false } } : r; }\n', "a page that reloads itself while loading stops", "browser", "site"],
  ["a strip thinner than a block scores as a match", "diff.mjs", "filled[i] = n * 2 >= area ? 1 : 0;", "filled[i] = n * 2 >= size * size ? 1 : 0;", "", "a strip thinner than a block is still compared"],
  ["the standard social icons are not exempt", "check.mjs", ...wrap("exemptions", "b", "exemptionsReal(b); return { words: [], markup: [] };"), "a clone using the standard icons and platform names scans clean"],
  ["a section counts as passed on pixels alone", "check.mjs", "  return (x.layout ?? x.coarse) >= PASS.layout && Math.abs", "  return true || Math.abs", "", "the bar is layout 90%"],
].map(([what, file, from, to, append, mustFail, mode = "unit", part = null]) => ({ what, file, from, to, append, mustFail, mode, part }));

const root = mkdtempSync(join(tmpdir(), "dc-break-"));
const failures = [];
let skipped = 0;
try {
  for (const b of BREAKS) {
    if (b.mode === "browser" && !findChrome()) {
      skipped++;
      continue;
    }
    const copy = join(root, String(BREAKS.indexOf(b)), "scripts");
    cpSync(join(PLUGIN, "scripts"), copy, { recursive: true });
    const file = join(copy, "lib", b.file);
    const src = readFileSync(file, "utf8");
    if (!src.includes(b.from)) {
      failures.push(`${b.what}: ${b.file} no longer contains the text this break-test replaces; update tests/break.mjs`);
      continue;
    }
    writeFileSync(file, src.replace(b.from, b.to) + (b.append || ""));
    const r = spawnSync(process.execPath, [join(PLUGIN, "tests", "run.mjs"), `--${b.mode}`, ...(b.part ? ["--part", b.part] : [])], { encoding: "utf8", env: { ...process.env, DC_SCRIPTS: copy }, timeout: 600000 });
    const failed = r.status !== 0 && r.stderr.split("\n").some((l) => l.startsWith("  - ") && l.includes(b.mustFail));
    if (!failed) failures.push(`${b.what}: the case "${b.mustFail}" should fail and didn't (exit ${r.status})\n      ${(r.stderr || r.stdout).trim().split("\n").slice(0, 6).join("\n      ")}`);
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}

const ran = BREAKS.length - skipped;
if (failures.length) {
  console.error(`break-tests: ${failures.length} of ${ran} broken copies went unnoticed:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
console.log(`break-tests: all ${ran} broken copies were caught${skipped ? ` (${skipped} skipped: no Chrome)` : ""}`);
