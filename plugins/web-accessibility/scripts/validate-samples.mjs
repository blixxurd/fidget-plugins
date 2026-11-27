#!/usr/bin/env node
// Validate code_samples/ against structural rules, so the samples are *checked*,
// not merely illustrative. Zero-dependency (Node standard library only); run from
// anywhere:
//
//   node scripts/validate-samples.mjs        # exit 0 if every sample passes
//
// What it checks. This is static, structural validation: NOT a browser render and
// NOT an assistive-technology test. Each sample's header states its own level.
//
//   every sample   : listed in index.json; header carries Sample / Guide section /
//                    Sources / Verification / FRESHNESS; the header's #sN ids match
//                    index.json; every [key] URL in the header matches index.json
//                    sources; every [key] cited in a comment is listed in the header.
//   the guide      : each section's "→ Code:" pointer lists exactly the samples
//                    index.json maps to that section.
//   *.html         : doctype; <html lang>; non-empty <title>; unique ids; every id
//                    reference (for, aria-labelledby, aria-describedby,
//                    aria-controls, href="#…") resolves; <img> has alt, never a
//                    file name, never a duplicate title; no positive tabindex; no
//                    aria-hidden / role=presentation|none on focusable elements;
//                    <a> has href; no onclick on non-interactive elements and no
//                    role=button|link re-creations (F42); headings never skip a
//                    level going down; at most one visible <main>; every <button>
//                    has a name; role="img" and dialogs are named; aria-expanded
//                    is true|false; no aria-live="assertive"; no hard-coded
//                    aria-invalid="true"; every form control has a <label for>;
//                    radios sit in a <fieldset> with a <legend>; <track> states
//                    its kind; autoplaying media is muted.
//   *.css          : balanced braces; a rule that sets color also sets a
//                    background; no outline removal on :focus rules; undersized
//                    targets keep 24 px circles apart. In focus-and-targets.css,
//                    the focus outline each background gets contrasts >= 3:1
//                    with it (computed with contrast-ratio.mjs).
//   contrast-ratio.mjs : imported and EXECUTED against values that follow from the
//                    WCAG 2.2 formula; its CLI is run once.
//   per-sample     : the specific pattern each sample exists to show (below).
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, resolve, basename, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SAMPLES_DIR = resolve(ROOT, "code_samples");
let errors = 0;
let checked = 0;
const err = (f, m) => { errors++; console.error(`✗ ${f}: ${m}`); };
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

const index = JSON.parse(read("index.json"));
const sourceUrl = new Map((index.sources ?? []).map((s) => [s.key, s.url]));
const sampleSections = new Map((index.samples ?? []).map((s) => [s.file, new Set(s.sections ?? [])]));

// ── Shared helpers ───────────────────────────────────────────────────────────
const KEY_RE = /\[([a-z][a-z0-9-]*)\]/g;

function headerOf(file, text) {
  const ext = extname(file);
  if (ext === ".html" || ext === ".txt") {
    const m = text.match(/^\s*<!--([\s\S]*?)-->/);
    return m ? m[1] : null;
  }
  if (ext === ".css") {
    const m = text.match(/^\s*\/\*([\s\S]*?)\*\//);
    return m ? m[1] : null;
  }
  if (ext === ".mjs" || ext === ".js") {
    const lines = [];
    for (const line of text.split("\n")) {
      if (/^\s*\/\//.test(line)) lines.push(line.replace(/^\s*\/\/ ?/, ""));
      else if (lines.length) break;
    }
    return lines.length ? lines.join("\n") : null;
  }
  return null;
}

function jsComments(code) {
  const out = [];
  for (const m of code.matchAll(/\/\*([\s\S]*?)\*\//g)) out.push(m[1]);
  for (const m of code.matchAll(/(?:^|\s)\/\/([^\n]*)/g)) out.push(m[1]);
  return out.join("\n");
}

function commentText(file, text) {
  const ext = extname(file);
  if (ext === ".txt") return text;
  if (ext === ".css") return [...text.matchAll(/\/\*([\s\S]*?)\*\//g)].map((m) => m[1]).join("\n");
  if (ext === ".mjs" || ext === ".js") return jsComments(text);
  if (ext === ".html") {
    const html = [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1]);
    const js = [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => jsComments(m[1]));
    const css = [...text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
      .map((m) => [...m[1].matchAll(/\/\*([\s\S]*?)\*\//g)].map((c) => c[1]).join("\n"));
    return [...html, ...js, ...css].join("\n");
  }
  return "";
}

function checkHeader(file, text) {
  const rel = `code_samples/${file}`;
  const header = headerOf(file, text);
  if (!header) return err(file, "missing the dense header comment at the top of the file");
  for (const label of ["Sample:", "Guide section:", "Sources", "Verification:", "FRESHNESS:"]) {
    if (!header.includes(label)) err(file, `header is missing "${label}"`);
  }
  // Guide section ids: from "Guide section:" up to "Thesis:".
  const secBlock = header.slice(header.indexOf("Guide section:"), header.indexOf("Thesis:") > 0 ? header.indexOf("Thesis:") : undefined);
  const headerSecs = new Set([...secBlock.matchAll(/#(s\d+)/g)].map((m) => m[1]));
  const manifestSecs = sampleSections.get(rel);
  if (!manifestSecs) err(file, "not listed in index.json samples[]");
  else {
    const a = [...headerSecs].sort().join(","), b = [...manifestSecs].sort().join(",");
    if (a !== b) err(file, `header names sections [${a}] but index.json maps it to [${b}]`);
  }
  // Source keys + URLs in the header must match the manifest.
  const headerKeys = new Set();
  for (const m of header.matchAll(/\[([a-z][a-z0-9-]*)\]\s+(https?:\/\/\S+)/g)) {
    headerKeys.add(m[1]);
    if (!sourceUrl.has(m[1])) err(file, `header source key [${m[1]}] is not in index.json sources[]`);
    else if (sourceUrl.get(m[1]) !== m[2]) err(file, `header URL for [${m[1]}] differs from index.json`);
  }
  if (!headerKeys.size) err(file, "header lists no sources");
  // Every key cited anywhere in a comment must be one the header lists.
  for (const m of commentText(file, text).matchAll(KEY_RE)) {
    if (!headerKeys.has(m[1])) err(file, `comment cites [${m[1]}] but the header's Sources list does not`);
  }
  if (!/FRESHNESS:[^\n]*(November 2026|2026-11)/.test(header)) err(file, "FRESHNESS line should state the verification date (November 2026)");
}

// ── HTML helpers ─────────────────────────────────────────────────────────────
function markupOnly(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, (m) => " ".repeat(m.length))
    .replace(/<script\b[\s\S]*?<\/script>/gi, (m) => " ".repeat(m.length))
    .replace(/<style\b[\s\S]*?<\/style>/gi, (m) => " ".repeat(m.length));
}
const scriptsOf = (html) => [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join("\n");
const stylesOf = (html) => [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");

function parseAttrs(str) {
  const a = {};
  for (const m of (str ?? "").matchAll(/([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    a[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  }
  return a;
}
function tagsOf(markup) {
  const re = /<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*\/?>/g;
  return [...markup.matchAll(re)].map((m) => ({ name: m[1].toLowerCase(), attrs: parseAttrs(m[2]), index: m.index }));
}
const elementsOf = (markup, name) =>
  [...markup.matchAll(new RegExp(`<${name}\\b([^>]*)>([\\s\\S]*?)<\\/${name}>`, "gi"))]
    .map((m) => ({ attrs: parseAttrs(m[1]), inner: m[2], index: m.index, end: m.index + m[0].length }));
const textOf = (inner) => inner.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const named = (a) => (a["aria-label"] ?? "").trim() !== "" || (a["aria-labelledby"] ?? "").trim() !== "";

const FOCUSABLE = (t) =>
  (t.name === "a" && "href" in t.attrs) ||
  ["button", "select", "textarea", "summary"].includes(t.name) ||
  (t.name === "input" && t.attrs.type !== "hidden") ||
  "tabindex" in t.attrs || "contenteditable" in t.attrs;
const NON_INTERACTIVE = new Set(["div", "span", "p", "li", "td", "th", "img", "section", "article", "h1", "h2", "h3", "h4", "h5", "h6", "svg"]);
const LABELLABLE_INPUT = (t) => t.name === "input" && !["hidden", "submit", "button", "reset", "image"].includes(t.attrs.type ?? "text");

function checkHtml(file, html) {
  const markup = markupOnly(html);
  const tags = tagsOf(markup);
  const script = scriptsOf(html);

  if (!/<!doctype html>/i.test(markup)) err(file, "missing <!doctype html>");
  const htmlTag = tags.find((t) => t.name === "html");
  if (!htmlTag || !(htmlTag.attrs.lang ?? "").trim()) err(file, "<html> needs a non-empty lang (3.1.1)");
  const title = markup.match(/<title>([^<]*)<\/title>/i);
  if (!title || !title[1].trim()) err(file, "missing a non-empty <title> (2.4.2)");

  // ids unique, references resolve
  const ids = new Map();
  for (const t of tags) if (t.attrs.id) ids.set(t.attrs.id, (ids.get(t.attrs.id) ?? 0) + 1);
  for (const [id, n] of ids) if (n > 1) err(file, `duplicate id "${id}"`);
  for (const t of tags) {
    for (const attr of ["for", "aria-labelledby", "aria-describedby", "aria-controls"]) {
      if (!(attr in t.attrs)) continue;
      for (const ref of t.attrs[attr].split(/\s+/).filter(Boolean)) {
        if (!ids.has(ref)) err(file, `<${t.name} ${attr}="${t.attrs[attr]}"> points at missing id "${ref}"`);
      }
    }
    const href = t.attrs.href;
    if (t.name === "a" && href && href.startsWith("#") && href.length > 1 && !ids.has(href.slice(1))) {
      err(file, `link href="${href}" points at a missing id`);
    }
  }

  // images
  for (const t of tags.filter((x) => x.name === "img")) {
    if (!("alt" in t.attrs)) { err(file, `<img src="${t.attrs.src}"> has no alt attribute (1.1.1)`); continue; }
    const alt = t.attrs.alt;
    if (/\.(png|jpe?g|gif|svg|webp|avif)$/i.test(alt) || /^(image|img|photo|picture|placeholder|graphic)\s*\d*$/i.test(alt)) {
      err(file, `<img> alt "${alt}" is a file name or placeholder (F30)`);
    }
    if ("title" in t.attrs && t.attrs.title.trim() === alt.trim() && alt.trim()) err(file, `<img> title duplicates its alt "${alt}"`);
  }

  for (const t of tags) {
    const ti = t.attrs.tabindex;
    if (ti !== undefined && parseInt(ti, 10) > 0) err(file, `<${t.name}> has positive tabindex="${ti}"`);
    if (FOCUSABLE(t) && (t.attrs["aria-hidden"] === "true" || ["presentation", "none"].includes(t.attrs.role))) {
      err(file, `<${t.name}> is focusable but hidden from assistive technology (aria-hidden/role=presentation)`);
    }
    if (t.name === "a" && !("href" in t.attrs)) err(file, "<a> without href — use a real link or a <button>");
    if ("onclick" in t.attrs && NON_INTERACTIVE.has(t.name)) err(file, `onclick on non-interactive <${t.name}> (F42)`);
    if (["div", "span"].includes(t.name) && ["button", "link"].includes(t.attrs.role)) err(file, `<${t.name} role="${t.attrs.role}">: use the native element`);
    if (t.attrs.role === "main" && t.name === "main") err(file, 'role="main" on <main> is redundant (NOT RECOMMENDED)');
    if ("aria-expanded" in t.attrs && !["true", "false"].includes(t.attrs["aria-expanded"])) err(file, `aria-expanded must be "true" or "false"`);
    if (t.attrs["aria-live"] === "assertive") err(file, 'aria-live="assertive" — use polite unless the interruption is imperative');
    if (t.attrs["aria-invalid"] === "true") err(file, 'aria-invalid="true" hard-coded in markup — set it only after a submit attempt');
    if (t.attrs.role === "img" && !named(t.attrs)) err(file, 'role="img" needs aria-label or aria-labelledby');
    if ((t.name === "dialog" || ["dialog", "alertdialog"].includes(t.attrs.role)) && !named(t.attrs)) err(file, "dialog needs an accessible name");
    if (t.name === "track" && !t.attrs.kind) err(file, "<track> must state kind (it defaults to subtitles)");
    if (["video", "audio"].includes(t.name) && "autoplay" in t.attrs && !("muted" in t.attrs)) err(file, `<${t.name} autoplay> without muted (F93)`);
  }

  // headings never skip a level going down
  let prev = null;
  for (const m of markup.matchAll(/<h([1-6])\b/gi)) {
    const level = Number(m[1]);
    if (prev !== null && level > prev + 1) err(file, `heading jumps from h${prev} to h${level}`);
    prev = level;
  }

  const mains = tags.filter((t) => t.name === "main" && !("hidden" in t.attrs));
  if (mains.length > 1) err(file, `${mains.length} visible <main> elements; at most one`);

  // buttons have a name
  for (const b of elementsOf(markup, "button")) {
    const imgAlt = [...b.inner.matchAll(/<img\b([^>]*)>/gi)].some((m) => (parseAttrs(m[1]).alt ?? "").trim());
    if (!named(b.attrs) && !textOf(b.inner) && !imgAlt) err(file, "a <button> has no accessible name");
  }

  // form controls have a <label for>
  const labelFor = new Set(tags.filter((t) => t.name === "label" && t.attrs.for).map((t) => t.attrs.for));
  for (const t of tags) {
    if (!(LABELLABLE_INPUT(t) || ["select", "textarea"].includes(t.name))) continue;
    if (!t.attrs.id || !labelFor.has(t.attrs.id)) err(file, `<${t.name}${t.attrs.id ? ` id="${t.attrs.id}"` : ""}> has no <label for> (3.3.2)`);
  }

  // radios inside a fieldset with a legend
  const fieldsets = elementsOf(markup, "fieldset");
  for (const t of tags.filter((x) => x.name === "input" && x.attrs.type === "radio")) {
    const fs = fieldsets.find((f) => t.index > f.index && t.index < f.end);
    if (!fs) err(file, `radio "${t.attrs.id}" is not inside a <fieldset>`);
    else if (!/<legend\b/i.test(fs.inner)) err(file, `radio "${t.attrs.id}"'s <fieldset> has no <legend>`);
  }

  return { markup, tags, script, ids, labelFor };
}

// ── Per-sample HTML checks ───────────────────────────────────────────────────
const SPECIFIC = {
  "page-structure.html"(f, { markup, tags }) {
    const firstFocusable = tags.find((t) => FOCUSABLE(t) && t.index > markup.search(/<body\b/i));
    const main = tags.find((t) => t.name === "main");
    if (!firstFocusable || firstFocusable.name !== "a" || !main || firstFocusable.attrs.href !== `#${main.attrs.id}`) {
      err(f, "the first focusable element should be a skip link to the <main> id (G1)");
    }
    for (const name of ["header", "main", "footer"]) if (!tags.some((t) => t.name === name)) err(f, `missing <${name}>`);
    const navs = tags.filter((t) => t.name === "nav");
    if (navs.length < 2) err(f, "expected two <nav> regions to show labelling");
    for (const n of navs) if (!named(n.attrs)) err(f, "with more than one <nav>, each needs a label");
    if (!/<th\b/i.test(markup) || !/<td\b/i.test(markup)) err(f, "data table should use <th> and <td>");
    if (!tags.some((t) => t.name !== "html" && t.attrs.lang)) err(f, "expected a lang attribute on a foreign phrase (3.1.2)");
    if (!tags.some((t) => t.name === "section" && named(t.attrs))) err(f, "expected a named <section> (region landmark)");
  },
  "modal-dialog.html"(f, { markup, tags, script }) {
    const dialogs = elementsOf(markup, "dialog");
    if (!dialogs.length) err(f, "expected a native <dialog>");
    for (const d of dialogs) if (!/\sautofocus\b/i.test(d.inner)) err(f, "a descendant of the <dialog> should carry autofocus");
    if (!/\.showModal\(\)/.test(script)) err(f, "expected the dialog to open with showModal()");
    if (tags.some((t) => t.attrs.role === "dialog")) err(f, 'use <dialog>, not role="dialog", in this sample');
  },
  "dynamic-content.html"(f, { tags, script }) {
    if (!tags.some((t) => t.attrs.role === "status")) err(f, 'expected a role="status" container in the static markup');
    if (/setAttribute\(\s*["']role["']/.test(script)) err(f, "live region must exist before the message, not be created by script");
    if (!/document\.title\s*=/.test(script)) err(f, "route change should update document.title (2.4.2)");
    if (!/\.focus\(\)/.test(script)) err(f, "route change should move focus");
    const toggles = tags.filter((t) => "aria-expanded" in t.attrs);
    if (!toggles.length) err(f, "expected a disclosure button with aria-expanded");
    for (const t of toggles) if (t.name !== "button") err(f, "aria-expanded disclosure control should be a <button>");
  },
  "form-errors.html"(f, { markup, tags, script }) {
    if (!tags.some((t) => t.attrs.role === "alert" && t.attrs.id === "error-summary")) err(f, 'error summary needs role="alert"');
    const labels = elementsOf(markup, "label");
    for (const t of tags.filter((x) => "required" in x.attrs && x.attrs.type !== "radio")) {
      const label = labels.find((l) => l.attrs.for === t.attrs.id);
      if (!label || !/required/i.test(textOf(label.inner))) err(f, `required field "${t.attrs.id}" should say "required" in its visible label`);
    }
    for (const fs of elementsOf(markup, "fieldset")) {
      if (/\srequired\b/.test(fs.inner) && !/<legend\b[^>]*>[^<]*required/i.test(fs.inner)) err(f, "required radio group should say so in its <legend>");
    }
    for (const id of ["full-name", "email", "street", "postcode", "username", "current-password", "one-time-code"]) {
      const t = tags.find((x) => x.attrs.id === id);
      if (!t) err(f, `expected field "${id}"`);
      else if (!(t.attrs.autocomplete ?? "").trim()) err(f, `field "${id}" collects user data and needs autocomplete (1.3.5)`);
    }
    if (/paste/i.test(script) || tags.some((t) => "onpaste" in t.attrs)) err(f, "nothing may touch paste (3.3.8)");
    if (!tags.some((t) => t.name === "form" && "novalidate" in t.attrs)) err(f, "delivery form should use novalidate with its own messages");
    if (/autocomplete=["']off["']/i.test(markup)) err(f, "don't switch autofill off on sign-in or user-data fields");
  },
  "image-alternatives.html"(f, { markup, tags }) {
    if (!tags.some((t) => t.name === "img" && t.attrs.alt === "")) err(f, 'expected a decorative <img alt="">');
    if (!tags.some((t) => t.name === "svg" && t.attrs.role === "img" && named(t.attrs))) err(f, 'expected an informative <svg role="img"> with a label');
    if (!elementsOf(markup, "button").some((b) => (b.attrs["aria-label"] ?? "").trim() && /<svg\b/i.test(b.inner) && !textOf(b.inner)))
      err(f, "expected an icon-only button named with aria-label");
    if (!/<figure\b[\s\S]*?<\/figure>\s*<table\b/i.test(markup)) err(f, "complex image should be followed by its long description");
  },
  "media-alternatives.html"(f, { markup, tags }) {
    for (const v of elementsOf(markup, "video")) {
      const muted = "muted" in v.attrs;
      if (!muted && !/<track\b[^>]*kind=["']captions["']/i.test(v.inner)) err(f, '<video> with sound needs <track kind="captions">');
    }
    if (tags.some((t) => t.name === "video" && "autoplay" in t.attrs) && !elementsOf(markup, "button").some((b) => /pause/i.test(textOf(b.inner))))
      err(f, "auto-playing moving content needs a pause control (2.2.2)");
    for (const a of elementsOf(markup, "audio")) {
      if (!/transcript/i.test(markup.slice(a.end, a.end + 400))) err(f, "audio-only content needs a transcript link next to it (1.2.1)");
    }
    if (!/audio description/i.test(markup)) err(f, "expected an audio-described version (1.2.5)");
  },
};

// ── CSS ──────────────────────────────────────────────────────────────────────
function cssRules(css) {
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules = [];
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const decls = {};
    for (const d of m[2].split(";")) {
      const i = d.indexOf(":");
      if (i > 0) decls[d.slice(0, i).trim().toLowerCase()] = d.slice(i + 1).trim();
    }
    rules.push({ selector: m[1].trim(), decls });
  }
  return { clean, rules };
}
const px = (v) => { const m = /^(-?\d+(?:\.\d+)?)px$/.exec((v ?? "").trim()); return m ? Number(m[1]) : null; };

function checkCss(file, css) {
  const { clean, rules } = cssRules(css);
  const open = (clean.match(/\{/g) || []).length, close = (clean.match(/\}/g) || []).length;
  if (open !== close) err(file, `unbalanced braces (${open} open / ${close} close)`);
  for (const r of rules) {
    if ("color" in r.decls && !("background-color" in r.decls || "background" in r.decls)) {
      err(file, `"${r.selector}" sets color without a background color`);
    }
    if (/:focus/.test(r.selector) && /^(none|0)\b/.test(r.decls.outline ?? "")) err(file, `"${r.selector}" removes the focus outline`);
    // undersized targets: width/height under 24px must keep 24px circles apart (single row)
    const w = px(r.decls.width), h = px(r.decls.height);
    if (w !== null && h !== null && (w < 24 || h < 24) && /button|\ba\b/.test(r.selector)) {
      const margin = (r.decls.margin ?? "0").split(/\s+/).map((v) => px(v) ?? 0);
      const mx = margin.length > 1 ? margin[1] : margin[0];
      if (w + 2 * mx <= 24) err(file, `"${r.selector}" is under 24px and its centers are only ${w + 2 * mx}px apart (2.5.8 spacing)`);
    }
  }
  return { clean, rules };
}

// The focus outline sits on whatever is behind the control (outline-offset), so for
// every rule that paints a background, the outline its descendants get — a
// "<selector> :focus-visible" override if there is one, else the base
// :focus-visible rule — must stand out from that background. 3:1 is this
// validator's threshold (impl.); 2.4.7 itself only requires focus to be visible.
const HEX_RE = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/i;
const hexIn = (v) => (v ?? "").match(HEX_RE)?.[0] ?? null;
const outlineColorOf = (decls) => hexIn(decls["outline-color"]) ?? hexIn(decls.outline);
const selectorList = (sel) => sel.split(",").map((s) => s.trim().replace(/\s+/g, " "));

function checkFocusOutlineContrast(f, rules, contrast) {
  const base = rules.find((r) => selectorList(r.selector).includes(":focus-visible"));
  const baseColor = base ? outlineColorOf(base.decls) : null;
  if (!baseColor) return err(f, "the :focus-visible rule should give its outline a #hex color so its contrast can be checked");
  for (const r of rules) {
    if (/:focus/.test(r.selector)) continue;
    const bg = hexIn(r.decls["background-color"]) ?? hexIn(r.decls.background);
    if (!bg) continue;
    for (const sel of selectorList(r.selector)) {
      const override = rules.find((x) => selectorList(x.selector).includes(`${sel} :focus-visible`) && outlineColorOf(x.decls));
      const color = override ? outlineColorOf(override.decls) : baseColor;
      const ratio = contrast.contrastRatio(color, bg);
      if (ratio < 3) {
        err(f, `focus outline ${color} inside "${sel}" (background ${bg}) is ${contrast.formatRatio(ratio)}, below this validator's 3:1 threshold; add "${sel} :focus-visible { outline-color: … }" (2.4.7)`);
      }
    }
  }
}

async function checkFocusCss(f, { rules }, contrast) {
  if (!rules.some((r) => /:focus-visible/.test(r.selector) && r.decls.outline)) err(f, "expected a :focus-visible rule with an outline (C45)");
  if (!contrast) err(f, "contrast-ratio.mjs is needed to check the focus outline against each background");
  else checkFocusOutlineContrast(f, rules, contrast);
  if (!rules.some((r) => Object.keys(r.decls).some((k) => k.startsWith("scroll-padding")))) err(f, "expected scroll-padding for sticky content (2.4.11)");
  for (const sel of [".icon-button", ".pagination a"]) {
    const r = rules.find((x) => x.selector === sel);
    if (!r) { err(f, `expected a "${sel}" target rule`); continue; }
    if (!(px(r.decls["min-width"]) >= 24 && px(r.decls["min-height"]) >= 24)) err(f, `"${sel}" should set min-width and min-height of at least 24px (2.5.8)`);
  }
}

async function checkColorCss(f, { rules }, raw, contrast) {
  if (!/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(raw)) err(f, "expected @media (prefers-reduced-motion: reduce)");
  const root = rules.find((r) => r.selector === ":root");
  const vars = root ? Object.fromEntries(Object.entries(root.decls).filter(([k]) => k.startsWith("--"))) : {};
  const pairs = [...raw.matchAll(/pair:\s*(--[\w-]+)\s+on\s+(--[\w-]+)\s*>=\s*(\d+(?:\.\d+)?)/g)];
  if (!pairs.length) err(f, "expected at least one `pair:` contrast annotation");
  for (const [, fg, bg, min] of pairs) {
    if (!vars[fg] || !vars[bg]) { err(f, `pair ${fg} on ${bg}: custom property not defined in :root`); continue; }
    const ratio = contrast.contrastRatio(vars[fg], vars[bg]);
    if (!(ratio >= Number(min))) err(f, `pair ${fg} (${vars[fg]}) on ${bg} (${vars[bg]}) is ${ratio.toFixed(3)}:1, below ${min}:1`);
  }
}

// ── contrast-ratio.mjs (executed) ────────────────────────────────────────────
async function checkContrastModule(f) {
  const mod = await import(pathToFileURL(resolve(SAMPLES_DIR, f)).href);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const expect = (cond, msg) => { if (!cond) err(f, msg); };
  expect(near(mod.relativeLuminance("#ffffff"), 1), "white should have relative luminance 1");
  expect(near(mod.relativeLuminance("#000"), 0), "black should have relative luminance 0");
  expect(near(mod.contrastRatio("#000000", "#ffffff"), 21), "black on white should be 21:1 (the formula's maximum)");
  expect(near(mod.contrastRatio("#777777", "#777777"), 1), "identical colors should be 1:1");
  expect(near(mod.contrastRatio("#0b57d0", "#ffffff"), mod.contrastRatio("#ffffff", "#0b57d0")), "ratio should not depend on argument order");
  expect(mod.meetsContrastMinimum(4.499) === false, "4.499 must not meet 4.5:1 (no rounding)");
  expect(mod.meetsContrastMinimum(4.5) === true, "4.5 must meet 4.5:1");
  expect(mod.meetsContrastMinimum(3, { largeText: true }) === true, "3.0 must meet 3:1 for large text");
  expect(mod.meetsContrastMinimum(2.999, { largeText: true }) === false, "2.999 must not meet 3:1");
  expect(mod.formatRatio(4.4999) === "4.49:1", "formatRatio must not round a failing ratio up to 4.50");
  let threw = false;
  try { mod.parseHex("not-a-color"); } catch { threw = true; }
  expect(threw, "parseHex should reject malformed input");
  const cli = spawnSync(process.execPath, [resolve(SAMPLES_DIR, f), "#000000", "#ffffff"], { encoding: "utf8" });
  expect(cli.status === 0 && /21\.00:1/.test(cli.stdout), `CLI run failed or printed unexpected output: ${cli.stderr || cli.stdout}`);
  return mod;
}

// ── TXT samples ──────────────────────────────────────────────────────────────
function checkConformanceClaim(f, t) {
  const body = t.replace(/^\s*<!--[\s\S]*?-->/, "");
  for (const label of ["Date of the claim:", "Guidelines title:", "Guidelines version:", "Guidelines URI:", "Conformance level:", "Pages covered:", "Technologies relied upon:"]) {
    const m = body.match(new RegExp(`${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[ \\t]*(\\S[^\\n]*)`));
    if (!m) err(f, `the claim is missing "${label}" or its value`);
  }
  if (!/Guidelines URI:\s*https:\/\/www\.w3\.org\/TR\/WCAG22\//.test(body)) err(f, "Guidelines URI should be https://www.w3.org/TR/WCAG22/");
  if (!/Conformance level:\s*Level AA/.test(body)) err(f, "this sample claims Level AA");
  for (const s of ["WCAG 2.1", "WCAG 2.0", "WCAG 2.2", "RECENT CHANGE"]) if (!body.includes(s)) err(f, `legal table should mention "${s}"`);
}
function checkChecklist(f, t) {
  for (const s of ["Define the scope", "Explore the product", "Select a representative sample", "Evaluate the sample", "Report the findings",
    "G202", "incomplete", "disabled by default", "Not Evaluated", "JAWS", "NVDA", "VoiceOver", "TalkBack", "Dragon"]) {
    if (!t.includes(s)) err(f, `checklist is missing "${s}"`);
  }
}

// ── Guide "→ Code:" pointers match the manifest ──────────────────────────────
function checkGuidePointers() {
  const guide = read(index.guide).split("\n");
  for (const s of index.sections ?? []) {
    const [start, end] = s.lines ?? [];
    const pointer = guide.slice((start ?? 1) - 1, end).find((l) => l.startsWith("→ Code:"));
    const listed = pointer ? [...pointer.matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort().join(",") : "";
    const manifest = [...(s.samples ?? [])].sort().join(",");
    if (listed !== manifest) err(index.guide, `#${s.id} "→ Code:" lists [${listed}] but index.json has [${manifest}]`);
  }
}

// ── Run ──────────────────────────────────────────────────────────────────────
const onDisk = readdirSync(SAMPLES_DIR).filter((f) => f !== "README.md");
for (const file of onDisk) if (!sampleSections.has(`code_samples/${file}`)) err(file, "on disk but not in index.json samples[]");

let contrastModule = null;
if (existsSync(resolve(SAMPLES_DIR, "contrast-ratio.mjs"))) contrastModule = await checkContrastModule("contrast-ratio.mjs");

for (const rel of sampleSections.keys()) {
  const file = basename(rel);
  if (!existsSync(resolve(ROOT, rel))) { err(file, "sample file missing"); continue; }
  const text = read(rel);
  checked++;
  checkHeader(file, text);
  switch (extname(file)) {
    case ".html": {
      const parsed = checkHtml(file, text);
      const css = stylesOf(text);
      if (css.trim()) checkCss(file, css);
      SPECIFIC[file]?.(file, parsed);
      break;
    }
    case ".css": {
      const parsed = checkCss(file, text);
      if (file === "focus-and-targets.css") await checkFocusCss(file, parsed, contrastModule);
      if (file === "color-and-motion.css") {
        if (!contrastModule) err(file, "contrast-ratio.mjs is needed to check the color pairs");
        else await checkColorCss(file, parsed, text, contrastModule);
      }
      break;
    }
    case ".txt":
      if (file === "conformance-claim.txt") checkConformanceClaim(file, text);
      if (file === "manual-test-checklist.txt") checkChecklist(file, text);
      break;
    case ".mjs":
      break; // executed above
    default:
      err(file, `no validator for ${extname(file)} samples`);
  }
}
checkGuidePointers();

if (errors) { console.error(`\n✗ ${errors} sample validation error(s).`); process.exit(1); }
console.log(`✓ all ${checked} samples pass structural validation (contrast-ratio.mjs executed).`);
