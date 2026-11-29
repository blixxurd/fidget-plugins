#!/usr/bin/env node
// Validate the code_samples/ against structural rules for each format, so the
// samples are *checked*, not merely illustrative. Zero-dependency; run from repo root.
//
//   node scripts/validate-samples.mjs        # exit 0 if all samples pass
//
// What it checks (structural / spec-shape validation — NOT a live Rich Results Test
// or a running server; those require Google's tools and are called out per sample):
//   - structured-data.jsonld : valid JSON; @context resolves to schema.org; @type set;
//                              declared required properties present for the type.
//   - robots.txt             : every non-blank/comment line is a known directive;
//                              at least one User-agent group; Sitemap is absolute.
//   - canonical-and-noindex  : has a robots meta (noindex) and a rel=canonical link.
//   - hreflang.html          : has >=2 rel="alternate" hreflang links incl x-default;
//                              each hreflang code is well-formed (lang[-REGION]|x-default).
//   - on-page-meta.html      : has a non-empty <title> and a meta description.
//   - redirects.conf         : nginx-ish `return 30x https://...` uses a permanent code
//                              (301/308) and an absolute target; flags 302/307.
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const S = (p) => resolve(ROOT, "code_samples", p);
let errors = 0;
const err = (f, m) => { errors++; console.error(`✗ ${f}: ${m}`); };
const read = (p) => readFileSync(S(p), "utf8");

// ── structured-data.jsonld ───────────────────────────────────────────────────
function checkJsonLd() {
  const f = "structured-data.jsonld";
  let obj;
  try { obj = JSON.parse(read(f)); }
  catch (e) { return err(f, `invalid JSON: ${e.message}`); }
  const ctx = JSON.stringify(obj["@context"] ?? "");
  if (!ctx.includes("schema.org")) err(f, `@context must reference schema.org (got ${ctx || "none"})`);
  // support a single node or an @graph of nodes
  const nodes = Array.isArray(obj["@graph"]) ? obj["@graph"] : [obj];
  const required = { Product: ["name"], Article: ["headline"], BreadcrumbList: ["itemListElement"] };
  for (const node of nodes) {
    if (!node["@type"]) { err(f, "a node is missing @type"); continue; }
    for (const k of required[node["@type"]] ?? []) if (!(k in node)) err(f, `@type ${node["@type"]} missing required property "${k}"`);
    if (node["@type"] === "Product" && node.offers && !node.offers.price && !node.offers.priceSpecification)
      err(f, "Product.offers should carry a price or priceSpecification");
    if (node["@type"] === "BreadcrumbList") {
      const items = node.itemListElement ?? [];
      if (items.length < 2) err(f, "BreadcrumbList needs >=2 ListItems");
      for (const it of items) if (typeof it.position !== "number" || !it.name) err(f, "each ListItem needs an integer position and a name");
    }
  }
}

// ── robots.txt ───────────────────────────────────────────────────────────────
function checkRobots() {
  const f = "robots.txt";
  const known = new Set(["user-agent", "disallow", "allow", "sitemap", "crawl-delay", "host", "clean-param"]);
  let sawUA = false;
  read(f).split(/\r?\n/).forEach((line, i) => {
    const t = line.trim();
    if (!t || t.startsWith("#")) return;
    const m = t.match(/^([a-z-]+)\s*:/i);
    if (!m) return err(f, `line ${i + 1}: not a directive → "${t}"`);
    const key = m[1].toLowerCase();
    if (!known.has(key)) err(f, `line ${i + 1}: unknown directive "${m[1]}"`);
    if (key === "user-agent") sawUA = true;
    if (key === "sitemap" && !/:\s*https?:\/\//i.test(t)) err(f, `line ${i + 1}: Sitemap must be an absolute URL`);
  });
  if (!sawUA) err(f, "no User-agent group");
}

// ── HTML samples ─────────────────────────────────────────────────────────────
function checkCanonicalNoindex() {
  const f = "canonical-and-noindex.html", h = read(f);
  if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(h)) err(f, "missing <meta name=robots ... noindex>");
  if (!/<link\s+rel=["']canonical["']\s+href=["']https?:\/\//i.test(h)) err(f, "missing absolute rel=canonical link");
}
function checkHreflang() {
  const f = "hreflang.html", h = read(f);
  const links = [...h.matchAll(/<link\s+rel=["']alternate["']\s+hreflang=["']([^"']+)["']/gi)].map((m) => m[1]);
  if (links.length < 2) err(f, `expected >=2 hreflang alternates, found ${links.length}`);
  if (!links.includes("x-default")) err(f, "missing hreflang=x-default");
  for (const code of links) {
    if (code === "x-default") continue;
    if (!/^[a-z]{2,3}(-[a-z]{4})?(-[a-z]{2})?$/i.test(code)) err(f, `malformed hreflang code "${code}"`);
  }
}
function checkOnPageMeta() {
  const f = "on-page-meta.html", h = read(f);
  const title = h.match(/<title>([^<]*)<\/title>/i);
  if (!title || !title[1].trim()) err(f, "missing non-empty <title>");
  if (!/<meta\s+name=["']description["']\s+content=["'][^"']+["']/i.test(h)) err(f, "missing non-empty meta description");
}

// ── sitemap.xml ──────────────────────────────────────────────────────────────
function checkSitemap() {
  const f = "sitemap.xml", h = read(f);
  if (!/xmlns\s*=\s*["']http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9["']/.test(h))
    err(f, "missing sitemaps.org 0.9 namespace on <urlset>");
  const locs = [...h.matchAll(/<loc>\s*(https?:\/\/[^<\s]+)\s*<\/loc>/gi)];
  if (!locs.length) err(f, "no <loc> URLs found");
  // rough well-formedness: every opened non-self-closing tag is closed
  for (const tag of ["urlset", "url", "loc"]) {
    const open = (h.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length;
    const close = (h.match(new RegExp(`</${tag}>`, "g")) || []).length;
    if (open !== close) err(f, `unbalanced <${tag}> (${open} open / ${close} close)`);
  }
  for (const m of h.matchAll(/<lastmod>([^<]*)<\/lastmod>/gi))
    if (!/^\d{4}-\d{2}-\d{2}([T ].*)?$/.test(m[1].trim())) err(f, `lastmod not W3C date: "${m[1]}"`);
}

// ── redirects.conf ───────────────────────────────────────────────────────────
function checkRedirects() {
  const f = "redirects.conf";
  read(f).split(/\r?\n/).forEach((line, i) => {
    const m = line.trim().match(/^return\s+(\d{3})\s+(\S+)/i);
    if (!m) return;
    const [, code, target] = m;
    if (!["301", "308"].includes(code)) err(f, `line ${i + 1}: migration redirect should be 301/308, got ${code}`);
    if (!/^https?:\/\/|\$/.test(target)) err(f, `line ${i + 1}: redirect target should be absolute (got "${target}")`);
  });
}

const checks = [
  ["structured-data.jsonld", checkJsonLd],
  ["robots.txt", checkRobots],
  ["canonical-and-noindex.html", checkCanonicalNoindex],
  ["hreflang.html", checkHreflang],
  ["on-page-meta.html", checkOnPageMeta],
  ["redirects.conf", checkRedirects],
  ["sitemap.xml", checkSitemap],
];
for (const [file, fn] of checks) {
  if (!existsSync(S(file))) { err(file, "sample file missing"); continue; }
  fn();
}
if (errors) { console.error(`\n✗ ${errors} sample validation error(s).`); process.exit(1); }
console.log(`✓ all ${checks.length} samples pass structural validation.`);
