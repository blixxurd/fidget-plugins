// The brand and code scanner. A clone may carry measured values only: no brand name, no
// source domain or URL, none of the source's distinctive class names or ids, and no stretch
// of its CSS or markup. This finds each of those in the deliverables, which are every file in
// the output folder outside reference/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

// Words a fresh build may well use for its own class names, so a source name made only of
// these is not evidence of copying.
const GENERIC = new Set(`
a about above accent accordion action actions active add address after alert align all alt anchor
announcement app arrow article aside auto avatar back backdrop background badge banner bar base before
below best bg big block blockquote blog body bold border bottom box brand breadcrumb breadcrumbs btn
button buttons call callout caption card cards caret carousel center chart check checkbox chevron chip
circle clear clearfix close closed code col collapse color column columns comment comments compact
contact container content control controls copy copyright count cover cta current dark data date
default desc description desktop detail details dialog disabled display divider dot dots down drawer
dropdown each email empty end entry error even event expand expanded extra fade faq feature featured
features field fields figure file fill filter first fixed flex float focus footer form full gallery
gap get grid group half header heading headline height help hero hidden hide highlight home horizontal
hover icon icons image images img inline inner input inputs intro is item items js label large last
layout lead left lg light line link links list logo main md media medium menu message meta mobile
modal more muted name nav navbar navigation new news next no none normal note notice number odd off
offset on one open option options order outer outline overlay page pager pagination panel post posts
price pricing primary product products profile progress quote radio rating read related right round
rounded row rows screen scroll search secondary section sections select selected share show sidebar
signup site size slide slider slides sm small social space spacer span split stack start static
status step steps sticky sub subtitle success summary switch tab table tabs tag tags team testimonial
testimonials text thumb thumbnail tile time title toast toggle tooltip top track two u ui up user
video view visible visually warning white wide widget width words wrap wrapper xl xs xxl
gray grey slate zinc neutral stone red orange amber yellow lime green emerald teal cyan sky blue indigo
violet purple fuchsia pink rose black transparent px py pt pb pl pr mx my mt mb ml mr p m w h min max
sr only z opacity shadow ring font leading tracking justify self place gap divide translate rotate scale
origin cursor pointer events resize overflow truncate whitespace break uppercase lowercase capitalize
italic underline decoration antialiased sans serif mono absolute relative contents basis grow shrink
span fit tight snug relaxed loose thin extralight semibold extrabold duration ease transition delay
animate blur sr x y col inset
`.trim().split(/\s+/));

// Hosts any site may load from, which a clone may use too.
const PUBLIC_HOSTS = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|w3\.org|schema\.org|google\.com|googletagmanager\.com|google-analytics\.com|gstatic\.com|youtube\.com|ytimg\.com|vimeo\.com|cloudflare\.com|cloudflareinsights\.com|jquery\.com|bootstrapcdn\.com|fontawesome\.com|typekit\.net|adobe\.com|facebook\.com|facebook\.net|twitter\.com|x\.com|linkedin\.com|instagram\.com|github\.com|apple\.com|microsoft\.com|recaptcha\.net|hcaptcha\.com)$/i;

const TEXT_EXT = /\.(html?|css|scss|sass|less|styl|js|mjs|cjs|jsx|ts|tsx|vue|svelte|astro|md|mdx|json|svg|txt|xml|ya?ml|toml|liquid|njk|hbs|ejs|php|erb|twig)$/i;
const SKIP_FILES = new Set(["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lock", "bun.lockb"]);
const SKIP_DIRS = new Set(["reference", "node_modules", ".git", ".next", ".nuxt", ".svelte-kit", ".astro", ".cache", ".turbo", ".vercel", "coverage"]);

const STOP_TERMS = new Set(["home", "blog", "shop", "store", "news", "about", "the", "and", "app", "inc", "llc", "ltd", "official", "site", "website", "welcome", "page", "online", "www", "co", "com", "net", "org", "io", "dev", "web", "group", "company"]);
const TWO_PART_SUFFIX = /\.(co|com|net|org|gov|ac|edu)\.[a-z]{2}$/i;

// Words of an identifier or a line of text: split on anything not a letter or digit, and at
// camelCase boundaries. "brandLogo_v2" -> ["brand", "logo", "v", "2"].
export function words(s) {
  return String(s)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Za-z])(\d)/g, "$1 $2")
    .replace(/(\d)([A-Za-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

// brandTerms({ host, titles, siteNames }) -> ["acme widgets", "acmewidgets", ...], each
// lowercase, as word sequences to look for.
export function brandTerms({ host = "", titles = [], siteNames = [] } = {}) {
  const terms = new Set();
  const add = (t) => {
    const w = words(t);
    if (!w.length) return;
    const joined = w.join("");
    if (w.length === 1 && (STOP_TERMS.has(joined) || joined.length < 3)) return;
    if (w.length > 6 || joined.length > 40) return;
    terms.add(w.join(" "));
    if (w.length > 1) terms.add(joined);
  };
  const h = host.toLowerCase().replace(/^www\./, "");
  const labels = h.split(".");
  const cut = TWO_PART_SUFFIX.test(h) ? 2 : 1;
  const main = labels.slice(0, Math.max(1, labels.length - cut)).at(-1);
  if (main) add(main);
  for (const n of siteNames) if (n) add(n);
  // The part of the titles that repeats across pages is the site's name.
  const split = (t) => String(t).split(/\s+[|\-–—·:»]\s+|\s*[|–—·»]\s*/).map((x) => x.trim()).filter(Boolean);
  const counts = {};
  for (const t of titles) for (const part of new Set(split(t))) counts[part] = (counts[part] || 0) + 1;
  for (const [part, n] of Object.entries(counts)) {
    if ((titles.length > 1 && n >= Math.max(2, Math.ceil(titles.length / 2))) || (titles.length === 1 && main && words(part).join("").includes(main.replace(/-/g, "")))) add(part);
  }
  return [...terms];
}

// Of the source's class names and ids, the ones that would show copying if they turned up in
// the clone: a brand word, a hash, a namespace that isn't a plain word, or three or more parts
// not all generic. Utility classes and plain names like "header" or "card-title" are left out.
export function distinctiveNames(names, terms = []) {
  const brandWords = new Set(terms.filter((t) => !t.includes(" ")));
  const out = new Set();
  for (const raw of names) {
    const name = String(raw).trim();
    if (name.length < 4 || name.length > 80 || /[^A-Za-z0-9_-]/.test(name)) continue;
    const parts = words(name);
    if (!parts.length) continue;
    const nonGeneric = parts.filter((p) => !GENERIC.has(p) && !/^\d+$/.test(p) && p.length > 1);
    const hashy = /^(css|sc|jsx|svelte|emotion|astro)-/i.test(name) || name.split(/[-_]+/).some((p) => p.length >= 5 && /\d/.test(p) && /[a-z]/i.test(p));
    const branded = parts.some((p) => brandWords.has(p)) || brandWords.has(parts.join(""));
    const structured = /__|--/.test(name) && nonGeneric.length >= 1;
    if (branded || hashy || structured || (nonGeneric.length >= 1 && parts.length >= 2) || (nonGeneric.length >= 1 && name.length >= 10)) out.add(name);
  }
  return [...out].sort();
}

// Hosts the source loaded assets from that a clone has no business using.
export function sourceHosts(host, assetUrls = []) {
  const own = host.toLowerCase().replace(/^www\./, "");
  const hosts = new Set([own, `www.${own}`]);
  for (const u of assetUrls) {
    try {
      const h = new URL(u).hostname.toLowerCase();
      if (!PUBLIC_HOSTS.test(h)) hosts.add(h);
    } catch {}
  }
  return [...hosts].sort();
}

function walk(dir, root = dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (dir === root ? SKIP_DIRS.has(e.name) : SKIP_DIRS.has(e.name) && e.name !== "reference") continue;
      walk(join(dir, e.name), root, out);
    } else if (e.isFile()) out.push(join(dir, e.name));
  }
  return out;
}

const squash = (s) => s.toLowerCase().replace(/\s+/g, " ").replace(/\s*([{}();:,>])\s*/g, "$1").trim();

function stripHtmlBoilerplate(s) {
  return s.replace(/<!doctype[^>]*>|<meta\b[^>]*>|<link\b[^>]*>|<script\b[^>]*src=[^>]*><\/script>/gi, "");
}

// Every window of `len` characters of the source, as a rolling hash, so a copied stretch is
// found without comparing strings until the hashes agree.
const BASE = 257;
function power(len) {
  let p = 1;
  for (let i = 0; i < len - 1; i++) p = Math.imul(p, BASE) >>> 0;
  return p;
}

function eachWindow(text, len, fn) {
  if (text.length < len) return;
  const top = power(len);
  let h = 0;
  for (let i = 0; i < len; i++) h = (Math.imul(h, BASE) + text.charCodeAt(i)) >>> 0;
  if (fn(h, 0)) return;
  for (let i = len; i < text.length; i++) {
    h = (h - Math.imul(text.charCodeAt(i - len), top)) >>> 0;
    h = (Math.imul(h, BASE) + text.charCodeAt(i)) >>> 0;
    if (fn(h, i - len + 1)) return;
  }
}

function windows(text, len) {
  const set = new Set();
  eachWindow(text, len, (h) => void set.add(h));
  return set;
}

export const CSS_COPY_LENGTH = 160;
export const HTML_COPY_LENGTH = 240;

// scanFolder(outDir, brand) -> [{ file, line, kind, match }]
// brand: { terms, hosts, urls, names, sourceCss: [text], sourceHtml: [text] } from reference/brand.json
export function scanFolder(outDir, brand) {
  const findings = [];
  const termWords = (brand.terms || []).map((t) => t.split(" "));
  const hosts = (brand.hosts || []).map((h) => h.toLowerCase());
  const names = new Set(brand.names || []);
  const css = (brand.sourceCss || []).map(squash).filter((t) => t.length >= CSS_COPY_LENGTH);
  const html = (brand.sourceHtml || []).map((t) => squash(stripHtmlBoilerplate(t))).filter((t) => t.length >= HTML_COPY_LENGTH);
  const cssWindows = css.length ? windows(css.join("\u0000"), CSS_COPY_LENGTH) : new Set();
  const htmlWindows = html.length ? windows(html.join("\u0000"), HTML_COPY_LENGTH) : new Set();

  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join("/");
    const base = rel.split("/").at(-1);
    // File and folder names count too: an asset named after the brand is a finding.
    const nameWords = words(rel);
    for (const tw of termWords) if (containsSeq(nameWords, tw)) findings.push({ file: rel, line: 0, kind: "brand", match: tw.join(" "), where: "file name" });
    if (SKIP_FILES.has(base) || !TEXT_EXT.test(base) || statSync(file).size > 5_000_000) continue;
    const text = readFileSync(file, "utf8");
    const lines = text.split("\n");
    lines.forEach((line, i) => {
      const lw = words(line);
      for (const tw of termWords) if (containsSeq(lw, tw)) findings.push({ file: rel, line: i + 1, kind: "brand", match: tw.join(" ") });
      const lower = line.toLowerCase();
      for (const h of hosts) if (lower.includes(h)) findings.push({ file: rel, line: i + 1, kind: "domain", match: h });
      if (names.size) {
        for (const tok of line.match(/[A-Za-z_][A-Za-z0-9_-]{3,}/g) || []) if (names.has(tok)) findings.push({ file: rel, line: i + 1, kind: "source-name", match: tok });
      }
    });
    const isCss = /\.(css|scss|sass|less|styl)$/i.test(base);
    const isMarkup = /\.(html?|vue|svelte|astro|jsx|tsx|liquid|njk|hbs|ejs|php|erb|twig)$/i.test(base);
    if ((isCss || isMarkup) && cssWindows.size) {
      const hit = firstCopy(squash(isMarkup ? styleBlocks(text) : text), cssWindows, CSS_COPY_LENGTH, css);
      if (hit) findings.push({ file: rel, line: 0, kind: "css-copy", match: hit.slice(0, 80) + "…" });
    }
    if (isMarkup && htmlWindows.size) {
      const hit = firstCopy(squash(stripHtmlBoilerplate(text)), htmlWindows, HTML_COPY_LENGTH, html);
      if (hit) findings.push({ file: rel, line: 0, kind: "markup-copy", match: hit.slice(0, 80) + "…" });
    }
  }
  return dedupe(findings);
}

function styleBlocks(text) {
  return (text.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []).join("\n").replace(/<\/?style[^>]*>/gi, "");
}

function firstCopy(text, set, len, sources) {
  let found = null;
  eachWindow(text, len, (h, i) => {
    if (!set.has(h)) return false;
    const piece = text.slice(i, i + len);
    if (sources.some((src) => src.includes(piece))) found = piece;
    return Boolean(found);
  });
  return found;
}

function containsSeq(hay, needle) {
  if (!needle.length || hay.length < needle.length) return false;
  outer: for (let i = 0; i + needle.length <= hay.length; i++) {
    for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

function dedupe(findings) {
  const seen = new Set();
  return findings.filter((f) => {
    const k = `${f.file}:${f.line}:${f.kind}:${f.match}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function formatFindings(findings) {
  if (!findings.length) return "brand and code scan: clean";
  const lines = [`brand and code scan: ${findings.length} finding${findings.length === 1 ? "" : "s"}`];
  const label = { brand: "brand name", domain: "source domain", "source-name": "source class name or id", "css-copy": "copied CSS", "markup-copy": "copied markup" };
  for (const f of findings.slice(0, 50)) lines.push(`  ${f.file}${f.line ? `:${f.line}` : ""}  ${label[f.kind] ?? f.kind}: ${f.match}${f.where ? ` (${f.where})` : ""}`);
  if (findings.length > 50) lines.push(`  … and ${findings.length - 50} more`);
  return lines.join("\n");
}
