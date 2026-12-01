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
  // The react stack's Vite settings (the path is from scripts/lib/).
  ["the react stack lets preprocessor files through", "../stacks/react/vite.config.mjs", "export const PREPROCESSOR_FILE = /\\.(?:scss|sass|less|styl|stylus|sss)(?:[?#].*)?$/i;", "export const PREPROCESSOR_FILE = /^$/;", "", "react stack: refuses preprocessor files"],
  ["the react stack installs no module guard", "../stacks/react/vite.config.mjs", "export const guard = (() => {", 'export const guard = (() => { return (globalThis.__designCloneGuard = { kind: "registerHooks" });', "", "react stack: Node never loads a module from the clone"],
  ["the react stack resolves bare imports from anywhere", "../stacks/react/vite.config.mjs", '    const r = await this.resolve(source, join(stack, "package.json"), { ...options, skipSelf: true });', "    return null; const r = null;", "", "react stack: bare imports from the clone resolve only from the stack folder"],
  ["the react dev server serves reference/", "../stacks/react/vite.config.mjs", ', "**/[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]/**"];', "];", "", "react stack: reference/ is never served by the dev server"],
  ["the react dev server starts with a node_modules folder in the clone", "dev.mjs", 'if (existsSync(join(P.root, "node_modules"))) throw new UsageError(', "if (false) throw new UsageError(", "", "dev: refuses to start when the clone has a node_modules folder", "browser", "news"],
  // Round four: packages' home, installs, progress, icons, seal, scanner.
  ["an install replaces a folder the plugin didn't make", "deps.mjs", "function replaceable(dir, set) {", "function replaceable(dir, set) { return true;", "", "never replaces a folder the plugin didn't make"],
  ["packages go into a folder named packages/", "deps.mjs", 'folder: "design-clone-packages"', 'folder: "packages"', "", "packages go into folders no project would have"],
  ["a packages home under the working directory is used", "deps.mjs", "  if (agentWritable(pick.dir, out)) throw new UsageError(", "  if (false) throw new UsageError(", "", "a packages folder anywhere under the working directory is refused"],
  ["the packages home is read from the session", "browser.mjs", "loadPlaywright(homeDir(s.out))", "loadPlaywright(s.deps || homeDir(s.out))", "", "a packages home planted in the session is never loaded", "browser", "site"],
  ["a section unbuilt after the last round stays open", "progress.mjs", 'state = rounds >= PASS.rounds ? "moved on" : rounds ? "in progress" : "unbuilt";', 'state = rounds ? "in progress" : "unbuilt";', "", "a section still unbuilt after the last round is moved on from"],
  ["a platform's own site gets its own icon", "social.mjs", "platform !== own && PLATFORMS[platform]?.icon", "PLATFORMS[platform]?.icon", "", "a clone of a platform's own site gets the generic icon"],
  ["a platform's own icon is exempt on its own site", "check.mjs", 'x.endsWith(".svg") && !isOwn(x.replace(/\\.svg$/, ""))', 'x.endsWith(".svg")', "", "the source's own platform icon is not exempt either"],
  ["the seal hashes the disk when it closes", "seal.mjs", "      if (wrote) seal[rel] = wrote;\n      else if (first) seal[rel] = hashOf(full);", "      seal[rel] = hashOf(full);", "", "an edit made while a command runs is never sealed"],
  ["a sealed file is read without checking it", "seal.mjs", "  if (!seal[rel] || hashOf(full) !== seal[rel]) throw", "  if (false) throw", "", "a sealed file that was edited is refused"],
  ["a stopped command leaves its seal open", "seal.mjs", '    for (const sig of ["SIGTERM", "SIGINT"]) process.once(sig, onSignal);', "", "", "a command stopped by SIGTERM seals what it wrote"],
  ["declarations under renamed selectors pass", "scan.mjs", "      if (!hits.length && bareWindows.size) {", "      if (false) {", "", "copied CSS is found under renamed selectors"],
  ["the plugin's token names used as classes are flagged", "scan.mjs", " && !OWN_TOKEN.test(n)));", "));", "", "utility and plugin token names used as classes are not the source's"],
  ["a font swap counts as a difference", "measure.mjs", " || swaps.get(famKey(orig)) === famKey(clone);", ";", "", "a clone set in the font swap matches the original font it stands for"],
  // Which addresses may be opened, and where they come from.
  ["open() opens any scheme", "browser.mjs", '  if (!/^https?:\\/\\//i.test(String(url))) return { ok: false, problem: { stop: true, kind: "bad-url"', '  if (false) return { ok: false, problem: { stop: true, kind: "bad-url"', "", "open() refuses a non-http(s) or private address without navigating"],
  ["every address passes the check", "net.mjs", "export async function checkAddress(", "async function checkAddressReal(", "\nexport async function checkAddress(u, o) { await checkAddressReal(u, o); return { ok: true, addresses: [] }; }\n", "every loopback, private, link-local, reserved and non-http address is refused"],
  ["source.json is read without its seal", "net.mjs", 'const src = sealedJson(out, "source.json");', 'const src = JSON.parse(readFileSync(join(out, "reference", "source.json"), "utf8"));', '\nimport { readFileSync } from "node:fs";\nimport { join } from "node:path";\n', "page addresses come only from source.json as the scripts sealed it"],
  ["a chosen page may be on another site", "net.mjs", "  for (const p of src.pages || []) if (!sameSite(p.url, src.url)) throw", "  for (const p of src.pages || []) if (false) throw", "", "the sealed source never lists a page of another site"],
  ["extraction opens the session's addresses", "extract.mjs", "const url = sourcePageUrl(out, pg.id);", "const url = pg.url;", "", "an address written into session.json is never opened", "browser", "site"],
  ["discovery has no time budget", "discover.mjs", "if (readThisRun && Date.now() - started > budgetMs) {", "if (false) {", "", "out of time, it stops starting pages", "browser", "site"],
  // One page's own markup never takes a whole command down: names come from the markup, and a
  // page the reading code fails on is left out with a note.
  ["an element's id is read as a property", "inpage.mjs", 'const idOf = (el) => attrOf(el, "id");', "const idOf = (el) => el.id;", "", "reads names from the markup, past a form control named id", "browser", "site"],
  ["one page's failure ends discovery", "discover.mjs", "log(`discover: ${problems[problems.length - 1].reason}`);", "throw e;", "", "discover: a page that breaks the reading code is left out", "browser", "site"],
  ["one page's failure ends extraction", "extract.mjs", 'stopped = { stop: true, kind: "read-error", reason:', 'throw e; stopped = { stop: true, kind: "read-error", reason:', "", "extract: a page that breaks the reading code is left out", "browser", "site"],
  // Text on a picture: how light its background is comes off the screenshot.
  ["text on a picture is taken as on its computed background", "inpage.mjs", "if (imageBehind(el)) {", "if (false) {", "", "kept for the screenshot, not taken as on white", "browser", "site"],
  ["extraction never reads the picture under text", "extract.mjs", "backdropLight(w.stats, img);", "", "", "extract reads the brightness under text on a picture", "browser", "news"],
  // Social glyphs: their own box and color, not the link's.
  ["an unpainted shape stands for a social glyph", "inpage.mjs", "if (fill === null && stroke === null) continue;", "", "", "an SVG glyph's box and fill are its own", "browser", "news"],
  ["the link's size stands for the glyph's", "social.mjs", "glyph: { w: iconBox.w, h: iconBox.h },", "glyph: { w: l.box.w, h: l.box.h },", "", "dc info shows the glyph and the link apart", "browser", "news"],
  ["a glyph's color off the screenshot is its pixels' average", "social.mjs", "return top && top.n >= 4 ? hex(top.sum.map((v) => v / top.n)) : null;", "const all = [...counts.values()], n = all.reduce((s, e) => s + e.n, 0);\n  return n >= 4 ? hex([0, 1, 2].map((c) => all.reduce((s, e) => s + e.sum[c], 0) / n)) : null;", "", "a glyph's box and color off the screenshot"],
  // Scores, icons and the logo placeholder.
  ["the whole-page score is not labelled", "check.mjs", "return `whole page: ${score}", "return `whole page ${p.score}%", "", "the whole-page line leads with the layout score"],
  ["icons are masked out of the layout score", "check.mjs", "(it.kind === \"image\" || it.kind === \"video\")).map(", "(it.kind === \"image\" || it.kind === \"video\" || it.kind === \"icon\")).map(", "", "icons are not"],
  ["an icon's color is its box's average", "extract.mjs", "return back ? inkColor(img, box, back) : null;", "return back ? averageColor(img, box.x, box.y, box.w, box.h) : null;", "", "an icon's color is its glyph's"],
  ["the logo placeholder has a fixed size", "../templates/logo-mark.svg", "width=\"100%\" height=\"100%\" role=\"img\"", "width=\"120\" height=\"32\" role=\"img\"", "", "the mark alone, not stretched", "browser", "site"],
  // A page's note names the page, so a failure is never put on another one.
  ["discovery's note doesn't name the page", "discover.mjs", "reason: `reading ${landed} failed (", "reason: `reading the page failed (", "", "discover: the note names the page's address", "browser", "site"],
  ["extraction's note doesn't name the page", "extract.mjs", "reason: `reading ${pg.id} (${url}) at ${width} px failed (", "reason: `reading the page failed (", "", "the note names the page, its address and the width", "browser", "site"],
  // Hover and focus looks that would hide their own text or icon; an icon's own hover color.
  ["a look that hides its own icon passes", "color.mjs", "if (ratio < 1.5) return", "if (false) return", "", "a look whose text or icon would vanish"],
  ["dc info prints a suspect look's colors", "tools.mjs", "(o?.suspect ? `suspect (${o.suspect}), build no change` : ", "(", "", "a suspect look reads 'suspect, build no change'"],
  ["the link's color stands for its glyph's hover", "social.mjs", '  if ("iconColor" in (st.base || {}) || l.iconKind === "img" || l.iconKind === "css") {', "  if (false) {", "", "an SVG's own hover fill is the glyph's hover color", "browser", "site"],
  ["hover never reads an icon's own color", "inpage.mjs", 'if ((g.kind === "svg" || g.kind === "font") && g.color) out.iconColor = g.color;', "", "", "an SVG's own hover fill is the glyph's hover color", "browser", "site"],
  // Rows of images the screenshot shows blank; looping animations shown in place.
  ["one image makes an unseen row", "extract.mjs", "if (g.items.length < 2) continue;", "", "", "a row of images or SVGs on a flat stretch of the screenshot is unseen"],
  ["unseen rows go unreported", "extract.mjs", 'w.unseen = unseenRows(img, w.sections, await call(page, "sectionMedia", { attr: "data-dc-ref" }));', "w.unseen = [];", "", "a row of images the screenshot shows blank is flagged", "browser", "news"],
  ["a looping animation runs out of sight", "inpage.mjs", "if (a.effect?.getTiming?.().iterations === Infinity) a.cancel();", "", "", "a looping marquee is shown in place", "browser", "news"],
  ["small images and SVGs are photos, not icons", "inpage.mjs", "if (d.tagName !== \"VIDEO\" && !logo && iconSized(r)) items.push", "if (false) items.push", "", "a 24px image and a 20px inline SVG are icons", "browser", "site"],
  ["a wordmark linking home is not the logo", "inpage.mjs", "/^\\/(index\\.\\w+)?$/.test(u.pathname)) return true;", "/^\\/(index\\.\\w+)?$/.test(u.pathname)) {}", "", "an inline wordmark linking home is the logo", "browser", "site"],
  // The news run: rounds by change, pop-ups, and the short name and names in slugs.
  ["a re-check with nothing changed counts as a round", "check.mjs", "result.unchanged = n > 0 &&", "result.unchanged = false &&", "", "a re-check with nothing changed is not a new round", "browser", "site"],
  ["a dialog without aria-modal is left showing", "inpage.mjs", "\"[aria-modal=true], dialog[open], [role=dialog], [role=alertdialog]\"", "\"[aria-modal=true], dialog[open]\"", "", "a promo dialog, its dimming layer and a closeable bar are hidden", "browser", "news"],
  ["a closeable bar at the window's edge is left showing", "inpage.mjs", "else if (edgeBar) hide(el, \"bar\");", "else if (false) hide(el, \"bar\");", "", "a promo dialog, its dimming layer and a closeable bar are hidden", "browser", "news"],
  ["a dimming layer that isn't fixed is left showing", "inpage.mjs", "if (cover >= 0.9 && translucent(cs.backgroundColor)) hide(el, \"overlay\");", "if (false) hide(el, \"overlay\");", "", "a promo dialog, its dimming layer and a closeable bar are hidden", "browser", "news"],
  ["a slug or an e-mail shows a name in lower case", "scan.mjs", "if (NOT_PROSE.test(token)) continue;", "", "", "a name in a slug or an e-mail is still a name"],
  ["a place word is a name alone", "scan.mjs", "if (heads.has(w) || !a || a.heads.size < 2) out.set(w, n);", "if (heads.has(w) || !a || a.heads.size < 99) out.set(w, n);", "", "place words go as phrases"],
  ["a brand's short forms are not brand terms", "scan.mjs", "if (w.length < 3) continue;", "continue;", "", "a brand's short forms and joined forms are brand terms"],
  // The final review: reference/ through the dev server's module pipeline and middleware.
  ["the dev server knows reference/ by no name", "../stacks/react/vite.config.mjs", "rel.split(sep)[0].toLowerCase() === \"reference\"", "rel.split(sep)[0].toLowerCase() === \"no-such-folder\"", "", "reference/ is never loaded, by ?import&raw, ?raw&import"],
  ["the dev server loads a reference/ file asked for with ?import&raw or ?raw&import", "../stacks/react/vite.config.mjs", "    if (inReference(id)) throw", "    if (false) throw", "", "reference/ is never loaded, by ?import&raw, ?raw&import"],
  ["the dev server resolves an import of reference/ … ?raw", "../stacks/react/vite.config.mjs", "if (candidates(source, importer).some(inReference)) throw", "if (false) throw", "", "an import of reference/"],
  ["the dev server serves reference/ through a symlink", "../stacks/react/vite.config.mjs", "if (inReference(file)) {", "if (false) {", "", "a request for reference/, by its path in any case"],
  ["a page can register a service worker", "browser.mjs", 'serviceWorkers: "block",', 'serviceWorkers: "allow",', "", "a page can't register a service worker", "browser", "site"],
  ["any page id becomes a path", "session.mjs", "if (typeof id !== \"string\" || id.length > 64 || !PAGE_ID.test(id)) throw", "if (false) throw", "", "a page id becomes a path only as the scripts make them"],
  ["session.json's pages are trusted as they stand", "net.mjs", "if (!ids.has(pg?.id)) throw", "if (false) throw", "", "a page session.json lists but the sealed source.json doesn't"],
  ["the tools take a page source.json doesn't list", "tools.mjs", "function pageOf(out, s, id) {\n  sealedPages(out, s);", "function pageOf(out, s, id) {", "", "a page session.json lists but the sealed source.json doesn't"],
  // The final real run: stopped pages, the run log, one-width checks, share buttons, the logo.
  ["finish fails on a page that stopped at the source", "../dc.mjs", "    if (gone) {", "    if (false) {", "", "finish: passes with the pages that stopped or were left out on record", "browser", "site"],
  ["a failing finish stops the compare page", "../dc.mjs", "  // The servers stop only when the run is done: until then the compare page stays up.\n  if (ok) {", "  if (await stop(out)) lines.push(\"compare server stopped\");\n  if (ok) {", "", "finish: a finish that fails leaves the compare page up", "browser", "site"],
  ["skip needs a section even for a whole page", "../dc.mjs", "    // A whole page the run leaves out", "    need(section, \"--section\");\n    // A whole page the run leaves out", "", "skip: --page alone leaves a whole page out", "browser", "site"],
  ["stops and failed commands never reach the run log", "../dc.mjs", "  const record = (code, message) => {", "  const record = (code, message) => {\n    return;", "", "next: pages left out are named, and the run log shows", "browser", "site"],
  ["next doesn't name the pages left out", "progress.mjs", "const goneNote = gone.length ?", "const goneNote = false ?", "", "next: pages left out are named", "browser", "site"],
  ["an ad frame's redirect stops the page", "net.mjs", "if (frame && frame !== page.mainFrame()) {", "if (false) {", "", "an ad frame redirected to a host that doesn't resolve", "browser", "site"],
  ["a step whose frame isn't known yet is taken for the page's", "net.mjs", "(page ? o.page === page : o.owns(b))", "(page ? o.page === page : true)", "", "a step whose frame isn't known yet, an ad frame's step and a resource never move the page"],
  ["the guard navigates the page while open() reads it", "net.mjs", "if (owner) b.main = owner.claim(b);\n    else if (page) {", "if (page) {", "", "never navigated by the guard"],
  ["a trip to about:blank isn't waited for", "browser.mjs", "    if (page.url() === mark || (await landed)) return;", "    return;", "", "a trip to about:blank that Playwright calls interrupted is waited for"],
  ["dc exits before its output is out", "../dc.mjs", "    const done = () => --left === 0 && process.exit(code);", "    const done = () => {};\n    process.exit(code);", "", "a reader that takes its time gets the whole of a long review", "browser", "site"],
  ["open() is never told its own redirect was stopped", "browser.mjs", "  ctx.__dcOpens?.add(self);", "", "", "a redirect to a private address is stopped before it is followed", "browser", "site"],
  ["a one-width check leaves the other width as it was", "check.mjs", "if (entry.at === result.at || !x || x.hidden || x.skipped || x.stale) continue;", "continue;", "", "a change checked at one width leaves the other width stale", "browser", "site"],
  ["a stale width counts as checked", "check.mjs", "return !x || x.stale;", "return !x;", "", "passing at the width checked doesn't close a section"],
  ["WordPress share buttons aren't social links", "social.mjs", "if (key && Object.hasOwn(PLATFORMS, key)) return key;", "if (false) return key;", "", "WordPress share buttons"],
  ["the logo mark's color is never compared with the logo's", "check.mjs", "if (o?.ink && contrast(rgb(c.ink), rgb(o.ink)) >= 2.5) return", "if (false) return", "", "a logo mark left grey"],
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
