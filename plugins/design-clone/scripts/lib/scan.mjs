// The brand and code scanner. A clone may carry measured values only. This looks through the
// deliverables, every text file in the output folder outside reference/ (and outside
// node_modules, .git and build caches), for:
//   brand          the brand's name or its distinctive word ("Acme" of "Acme Games"). A name of
//                  several words counts anywhere; one word counts in prose, class names, ids,
//                  custom property names, links, script identifiers and file names, never in
//                  CSS declarations; one that is also an ordinary or CSS word ("Gap", "Linear")
//                  counts only in prose, written with a capital.
//   domain         the source's domain, or a host it loaded assets from
//   proper-name    a name from the source's own text (a product, person or place), in prose
//   text-copy      six words in a row from the source's visible text, in prose
//   source-name    a distinctive class name or id of the source, as a class, id or selector
//   source-prop    a distinctive custom property name of the source, as a custom property
//   css-copy       a 160-character stretch of the source's CSS, once both are normalized
//   markup-copy    a 240-character stretch of the source's markup
//   reference-link a link, src or import that points into reference/
// Prose is text a reader sees or reads: text between tags, alt and title text, comments,
// strings, Markdown. Class names, attribute names and CSS properties are not prose.
import { openSync, readSync, closeSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { CLASS_ALTERNATIVE, OPEN, PAID_ALTERNATIVES, SYSTEM } from "./fonts.mjs";
import { COMMON, isCommon } from "./words.mjs";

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

// The words CSS itself is written in: property names, keywords and functions. A source name
// made of these is a utility class ("justify-between", "object-cover"), and a brand that is one
// of them ("gap", "box", "linear") can't be looked for in CSS, where every clone writes it.
export const CSS_WORDS = new Set(`
in out balance pretty stable step words manual mandatory proximity geometric precision crisp edges pixelated down
align items content self justify place gap row column columns order grow shrink basis flex grid
template area areas auto fr span dense subgrid masonry inline block flow root contents table list
item caption cell cells absolute relative fixed sticky static inset top right bottom left center start
end baseline stretch between around evenly wrap nowrap reverse space spacing normal none hidden visible
clip scroll overflow ellipsis text decoration underline overline through thickness offset indent
transform uppercase lowercase capitalize letter word break keep all anywhere hyphens white whitespace
pre line height width min max fit available size sizing border box padding margin outline radius
collapse separate solid dashed dotted double groove ridge outset style color colors background image
position repeat attachment origin cover contain fill stroke object aspect ratio opacity visibility
display float clear z index shadow drop filter backdrop blur brightness contrast grayscale invert
saturate sepia hue rotate scale skew translate matrix perspective backface preserve flat transition
animation duration delay timing function ease linear cubic bezier steps infinite alternate forwards
backwards both running paused iteration count direction play state will change cursor pointer events
user select resize appearance accent caret font family weight bold bolder lighter italic oblique
variant numeric tabular nums smoothing antialiased subpixel optimize legibility rendering mix blend
mode isolation isolate mask url var calc clamp min max rgb rgba hsl hsla hwb lab lch oklab oklch
srgb gradient radial conic currentcolor transparent inherit initial unset revert important media query
screen print hover focus active visited within checked disabled before after first last child nth type
not has is where placeholder selection marker scrollbar thumb track snap smooth behavior touch action
manipulation zoom quotes counter increment reset tab writing vertical horizontal lr rl tb orientation
landscape portrait prefers reduced motion dark light scheme forced dir ltr rtl em rem px vh vw dvh svh
deg ms
`.trim().split(/\s+/));
// Accessibility helpers every site names the same way: "skip-link", "screen-reader-text",
// "visually-hidden".
const A11Y_WORDS = new Set("skip skiplink reader screen assistive focusable visually hidden sr only to main content text link".split(" "));
const plainWord = (p) => GENERIC.has(p) || CSS_WORDS.has(p) || A11Y_WORDS.has(p) || /^\d+$/.test(p) || p.length <= 1;

// The custom properties the plugin's own tokens.css defines: a source that happens to use
// --color-surface or --space-3 has not been copied when the clone uses them too.
export const OWN_TOKEN = /^(color-(bg|text|heading|muted|inverse|accent|on-accent|surface|border|focus|link|hover)(-[a-z0-9]+)*|font-(body|heading|mono|sans|serif|slab|display|script)(-\d+)?|font-size-[a-z0-9]+|leading-\d+|weight-[a-z0-9]+|space-\d+|radius-(\d+|full)|shadow-\d+|border-\d+)$/;

// Hosting platforms that give every site a subdomain: the site's name is the label before
// the platform's, so jane-doe.vercel.app is "jane-doe", never "vercel".
const HOSTING = /\.(vercel\.app|github\.io|gitlab\.io|netlify\.app|netlify\.com|pages\.dev|workers\.dev|herokuapp\.com|web\.app|firebaseapp\.com|onrender\.com|fly\.dev|railway\.app|surge\.sh|glitch\.me|azurewebsites\.net|azurestaticapps\.net|amplifyapp\.com|cloudfront\.net|wordpress\.com|blogspot\.com|wixsite\.com|squarespace\.com|webflow\.io|framer\.website|framer\.app|carrd\.co|substack\.com|medium\.com|tumblr\.com|myshopify\.com|notion\.site|ghost\.io|replit\.app|repl\.co|deno\.dev|neocities\.org|bitbucket\.io|readthedocs\.io|super\.site|webnode\.page|weebly\.com|strikingly\.com|godaddysites\.com|hubspotpagebuilder\.com|bubbleapps\.io|lovable\.app|bolt\.host|stackblitz\.io|codesandbox\.io|ngrok\.io|ngrok-free\.app)$/i;

// Hosts any site may load from, which a clone may use too.
const PUBLIC_HOSTS = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|unpkg\.com|w3\.org|schema\.org|google\.com|googletagmanager\.com|google-analytics\.com|gstatic\.com|youtube\.com|ytimg\.com|vimeo\.com|cloudflare\.com|cloudflareinsights\.com|jquery\.com|bootstrapcdn\.com|fontawesome\.com|typekit\.net|adobe\.com|facebook\.com|facebook\.net|twitter\.com|x\.com|linkedin\.com|instagram\.com|github\.com|apple\.com|microsoft\.com|recaptcha\.net|hcaptcha\.com)$/i;

const TEXT_EXT = /\.(html?|css|scss|sass|less|styl|js|mjs|cjs|jsx|ts|tsx|vue|svelte|astro|md|mdx|json|svg|txt|xml|ya?ml|toml|liquid|njk|hbs|ejs|php|erb|twig)$/i;
const BINARY_EXT = /\.(png|jpe?g|gif|webp|avif|ico|bmp|tiff?|heic|woff2?|ttf|otf|eot|mp4|webm|mov|mp3|wav|ogg|pdf|zip|gz|tgz|br|zst|7z|wasm|bin|exe|dylib|so|node)$/i;
// Every text file counts, whatever its extension: a binary file has a NUL byte in its first
// 8 KB.
function isText(file, base) {
  if (TEXT_EXT.test(base)) return true;
  if (BINARY_EXT.test(base)) return false;
  const buf = Buffer.alloc(8192);
  let n = 0;
  try {
    const fd = openSync(file, "r");
    n = readSync(fd, buf, 0, buf.length, 0);
    closeSync(fd);
  } catch {
    return false;
  }
  return !buf.subarray(0, n).includes(0);
}
const SKIP_FILES = new Set(["package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lock", "bun.lockb"]);
const SKIP_DIRS = new Set(["reference", "node_modules", ".git", ".next", ".nuxt", ".svelte-kit", ".astro", ".cache", ".turbo", ".vercel", "coverage"]);

const STOP_TERMS = new Set(["home", "blog", "shop", "store", "news", "about", "the", "and", "app", "inc", "llc", "ltd", "official", "site", "website", "welcome", "page", "online", "www", "co", "com", "net", "org", "io", "dev", "web", "group", "company"]);
// Words that say what kind of business a name belongs to, not whose it is: "Acme Games" is
// "Acme". Dropped when the brand's own word is picked out of its name.
const BRAND_GENERIC = new Set(["games", "game", "gaming", "news", "media", "studio", "studios", "inc", "llc", "ltd", "co", "corp", "company", "group", "the", "official", "online", "digital", "labs", "lab", "interactive", "entertainment", "publishing", "press", "magazine", "daily", "network", "agency", "global", "international", "systems", "solutions", "technologies", "technology", "tech", "software", "app", "apps", "hq", "shop", "store", "club", "co", "and", "of", "for", "partners", "ventures", "collective", "works", "design", "creative", "consulting", "marketing", "foundation", "institute", "museum", "radio", "tv", "times", "post", "journal", "tribune", "herald", "review", "weekly"]);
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
  // The distinctive word of a longer name: "Acme Games" -> "acme". Common English words are
  // left out, since a lone "block" or "club" would turn up in any clone.
  const addWords = (t) => {
    for (const w of words(t)) if (w.length >= 4 && !BRAND_GENERIC.has(w) && !STOP_TERMS.has(w) && !isCommon(w)) terms.add(w);
  };
  const h = host.toLowerCase().replace(/^www\./, "");
  const labels = h.split(".");
  const hosted = h.match(HOSTING);
  const cut = hosted ? hosted[1].split(".").length : TWO_PART_SUFFIX.test(h) ? 2 : 1;
  const main = labels.slice(0, Math.max(1, labels.length - cut)).at(-1);
  if (main) {
    add(main);
    // "acmegames" -> "acme": a domain written as one word, with a business word on the end.
    for (const g of BRAND_GENERIC) {
      const stem = main.replace(/-/g, "");
      if (g.length >= 3 && stem.length > g.length + 3 && stem.endsWith(g)) addWords(stem.slice(0, -g.length));
    }
    for (const part of main.split("-")) addWords(part);
  }
  for (const n of siteNames) if (n) {
    add(n);
    addWords(n);
  }
  // The part of the titles that repeats across pages is the site's name.
  const split = (t) => String(t).split(/\s+[|\-–—·:»]\s+|\s*[|–—·»]\s*/).map((x) => x.trim()).filter(Boolean);
  const counts = {};
  for (const t of titles) for (const part of new Set(split(t))) counts[part] = (counts[part] || 0) + 1;
  for (const [part, n] of Object.entries(counts)) {
    if ((titles.length > 1 && n >= Math.max(2, Math.ceil(titles.length / 2))) || (titles.length === 1 && main && words(part).join("").includes(main.replace(/-/g, "")))) {
      add(part);
      addWords(part);
    }
  }
  // A domain written as one word, cut into words when no name gave them: "cornerhousekelvale"
  // -> "corner house kelvale".
  if (main && ![...terms].some((t) => t.includes(" ") && t.replace(/ /g, "") === main.replace(/-/g, ""))) {
    const cut = segment(main.replace(/-/g, ""));
    if (cut.length >= 2) add(cut.join(" "));
  }
  // The short forms of a longer name, which titles and copy use too: "Lantern Row" and
  // "LanternRow" of "Lantern Row Ledger". Every run of two or more of its words with one that
  // isn't a business or filler word, spaced and joined.
  for (const t of [...terms]) {
    const w = t.split(" ");
    if (w.length < 3) continue;
    for (let i = 0; i < w.length; i++) {
      for (let j = i + 2; j <= w.length; j++) {
        if (i === 0 && j === w.length) continue;
        const sub = w.slice(i, j);
        if (FUNCTION_WORDS.has(sub[0]) || FUNCTION_WORDS.has(sub.at(-1)) || sub.every((x) => BRAND_GENERIC.has(x) || STOP_TERMS.has(x) || FUNCTION_WORDS.has(x))) continue;
        add(sub.join(" "));
      }
    }
  }
  return [...terms];
}

// A run of letters cut into words from the common-word list, with at most one unknown piece:
// "cornerhousekelvale" -> ["corner", "house", "kelvale"]. Each known word costs 1 (3 for a
// three-letter one, which turns up inside everything); an unknown piece 2 plus a third of its
// length, so a long unknown name beats a string of short words. No cut is better than a poor one.
function segment(s) {
  const n = s.length;
  const best = Array.from({ length: n + 1 }, () => null);
  best[0] = { cost: 0, unknown: 0, pieces: [] };
  for (let i = 0; i < n; i++) {
    if (!best[i]) continue;
    for (let j = i + 1; j <= n; j++) {
      const piece = s.slice(i, j);
      const known = piece.length >= 3 && isCommon(piece);
      const cost = best[i].cost + (known ? (piece.length === 3 ? 3 : 1) : 2 + piece.length / 3);
      const next = { cost, unknown: best[i].unknown + (known ? 0 : 1), pieces: [...best[i].pieces, piece] };
      if (!best[j] || cost < best[j].cost) best[j] = next;
    }
  }
  const b = best[n];
  return b && b.pieces.length >= 2 && b.unknown <= 1 ? b.pieces : [s];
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
    const nonGeneric = parts.filter((p) => !plainWord(p));
    const hashy = /^(css|sc|jsx|svelte|emotion|astro)-/i.test(name) || name.split(/[-_]+/).some((p) => p.length >= 5 && /\d/.test(p) && /[a-z]/i.test(p));
    const branded = parts.some((p) => brandWords.has(p)) || brandWords.has(parts.join(""));
    const structured = /__|--/.test(name) && nonGeneric.length >= 1;
    if (branded || hashy || structured || (nonGeneric.length >= 1 && parts.length >= 2) || (nonGeneric.length >= 1 && name.length >= 10)) out.add(name);
  }
  return [...out].sort();
}

// Hosts the source loaded assets from that a clone has no business using. Only real host
// names: an about:blank frame or a data: URL has no host, and an empty host would match
// every line.
const HOSTNAME = /^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
export function sourceHosts(host, assetUrls = []) {
  const hosts = new Set();
  const own = String(host || "").toLowerCase().replace(/^www\./, "");
  if (HOSTNAME.test(own)) hosts.add(own).add(`www.${own}`);
  for (const u of assetUrls) {
    let h = "";
    try {
      h = new URL(u).hostname.toLowerCase();
    } catch {
      continue;
    }
    if (HOSTNAME.test(h) && !PUBLIC_HOSTS.test(h)) hosts.add(h);
  }
  return [...hosts].sort();
}

// Names in the source's own words: capitalized words of its visible text, titles, headings and
// navigation that are never written in lower case there and are not common English words.
// "Hades", "Bastion", "Wrigleyville", "Cardona". Matched as written, in prose only.
const FILLER = new Set("lorem ipsum dolor sit amet consectetur adipiscing elit sed eiusmod tempor incididunt labore dolore magna aliqua enim minim veniam quis nostrud exercitation ullamco laboris nisi aliquip commodo consequat duis aute irure reprehenderit voluptate velit esse cillum fugiat nulla pariatur".split(" "));
const WORD = /[A-Za-z\u00C0-\u024F][A-Za-z\u00C0-\u024F'’]*/g;
// Names a clone's own notes may use whatever the source says: the tools and free fonts the
// clone is built with.
const TOOL_WORDS = new Set([
  "react", "vite", "tailwind", "next", "nuxt", "astro", "svelte", "sveltekit", "vue", "angular", "node", "npm", "typescript", "javascript",
  "html", "css", "svg", "png", "jpeg", "webp", "json", "markdown", "chrome", "chromium", "safari", "firefox", "google", "fonts", "github",
  "wordpress", "playwright", "figma", "lorem", "ipsum", "flexbox", "grid", "unicode", "emoji", "utf", "http", "https", "localhost",
  // The style guide names the fonts the clone uses: system, open and free fonts.
  ...[...Object.values(CLASS_ALTERNATIVE), ...Object.values(PAID_ALTERNATIVES), ...SYSTEM, ...OPEN].flatMap((f) => f.toLowerCase().split(/\s+/)),
]);

// A word is taken as written in lower case only from prose: never from an address, a slug, an
// e-mail, a handle or a file name ("author-dalia-venhorst", "dalia@…" say nothing).
const NOT_PROSE = /[/@_#=]|\w[.-]\w/;
// Runs of capitalized words: "Kettle Square", "Wenzel Marrock".
const CAP_RUN = /[A-Z\u00C0-\u00DE][a-z\u00DF-\u024F][A-Za-z\u00C0-\u024F'’]*(?:[ \u00A0]+[A-Z\u00C0-\u00DE][a-z\u00DF-\u024F][A-Za-z\u00C0-\u024F'’]*)*/g;
const bare = (w) => w.replace(/['’]s$/, "").replace(/['’]$/, "");

export function properNames(texts, { limit = 4000 } = {}) {
  const lower = new Set();
  const capital = new Map();
  // Words seen leading a run (or alone), and for each word seen only after another, the words
  // it followed and the runs. A word that follows several (Square after Kettle and Marlow)
  // is a place word: the names are the runs, "Kettle Square", never "Square" alone.
  const heads = new Set();
  const after = new Map();
  for (const t of texts) {
    const text = String(t || "");
    for (const token of text.split(/\s+/)) {
      if (NOT_PROSE.test(token)) continue;
      for (const m of token.matchAll(WORD)) if (/^[a-z\u00DF-\u00FF]/.test(m[0])) lower.add(bare(m[0]).toLowerCase());
    }
    for (const m of text.matchAll(CAP_RUN)) {
      const ws = m[0].split(/[ \u00A0]+/).map(bare);
      // A sentence's first word or a title's ("By", "Visit", "The") leads no name.
      while (ws.length > 1 && (FUNCTION_WORDS.has(ws[0].toLowerCase()) || isCommon(ws[0].toLowerCase()))) ws.shift();
      ws.forEach((w, i) => {
        capital.set(w, (capital.get(w) || 0) + 1);
        if (i === 0) heads.add(w);
        else {
          const a = after.get(w) || { heads: new Set(), runs: new Set() };
          a.heads.add(ws[0]);
          if (ws.length <= 4) a.runs.add(ws.join(" "));
          after.set(w, a);
        }
      });
    }
  }
  const out = new Map();
  for (const [w, n] of capital) {
    const l = w.toLowerCase();
    if (w.length < 4 || lower.has(l) || isCommon(l) || GENERIC.has(l) || FILLER.has(l) || TOOL_WORDS.has(l)) continue;
    const a = after.get(w);
    if (heads.has(w) || !a || a.heads.size < 2) out.set(w, n);
    else for (const run of a.runs) out.set(run, Math.max(out.get(run) || 0, n));
  }
  return [...out].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([w]) => w).sort();
}

// Six words in a row, lower case, as the unit of copied text. A run made mostly of short
// function words ("one of the best ways to") or of placeholder Latin doesn't count.
export const TEXT_COPY_WORDS = 6;
const FUNCTION_WORDS = new Set("a an the of to and or but in on at by for from with as is are was were be been it its this that these those we you they he she his her our your their my me us them i not no so if do does did has have had will would can could should may might all any more most some such than then there here up out about into over also just only very".split(" "));
const textWords = (s) => (String(s).toLowerCase().replace(/[’`]/g, "'").match(/[a-z0-9\u00df-\u024f]+(?:'[a-z\u00df-\u024f]+)*/g) || []);
function meaningful(ws) {
  let content = 0, latin = 0;
  for (const w of ws) {
    if (FILLER.has(w)) latin++;
    else if (!FUNCTION_WORDS.has(w) && w.length >= 3) content++;
  }
  return content >= 3 && latin * 2 < ws.length;
}
export function textShingles(texts, n = TEXT_COPY_WORDS) {
  const set = new Set();
  for (const t of texts) {
    const ws = textWords(t);
    for (let i = 0; i + n <= ws.length; i++) {
      const g = ws.slice(i, i + n);
      if (meaningful(g)) set.add(g.join(" "));
    }
  }
  return set;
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

// Text reduced to what a copy keeps when it is reformatted: no comments, one case, no
// spacing around punctuation, no last ";" before "}", one kind of quote, no leading zero.
// "A { Color: #FFF; opacity: 0.5 }" and "a{color:#fff;opacity:.5;}" read the same.
const squash = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").toLowerCase().replace(/\s+/g, " ")
  .replace(/\s*([{}();:,>~+!])\s*/g, "$1").replace(/;+}/g, "}").replace(/'/g, '"')
  .replace(/(^|[^0-9a-z.#-])0+\.(\d)/g, "$1.$2").trim();

// Squashed CSS with its selectors (and at-rule preludes) taken out: "{a:1;b:2}{c:3}".
const unselect = (t) => t.replace(/[^{};]*\{/g, "{");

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

// ---- reading a deliverable: prose, identifiers, CSS ----------------------------------------

const MARKUP_EXT = /\.(html?|vue|svelte|astro|jsx|tsx|liquid|njk|hbs|ejs|php|erb|twig|svg|xml)$/i;
const COMPONENT_EXT = /\.(vue|svelte|astro|jsx|tsx)$/i;
const CSS_EXT = /\.(css|scss|sass|less|styl)$/i;
const SCRIPT_EXT = /\.(js|mjs|cjs|ts)$/i;
const IDENT_ATTR = /^(class|classname|:class|v-bind:class|class:list|id|for|htmlfor)$/i;
const PROSE_ATTR = /^(alt|title|aria-label|aria-description|aria-roledescription|placeholder|label|content|value|summary|data-title|data-label)$/i;

const blank = (m) => m.replace(/[^\n]/g, " ");
// Quoted strings stay on one line; a template literal may run over several.
const stringsIn = (code, at) => [...code.matchAll(/(["'])((?:\\.|(?!\1)[^\\\n])*)\1|`((?:\\.|[^\\`])*)`/g)].map((m) => ({ s: m[2] ?? m[3], at: at + m.index + 1 }));
const commentsIn = (code, at) => [...code.matchAll(/\/\*([\s\S]*?)\*\/|(?<![:"'\w])\/\/([^\n]*)/g)].map((m) => ({ s: m[1] ?? m[2], at: at + m.index + 2 }));

const URL_ATTR = /^(href|src|srcset|poster|action|formaction|data|xlink:href|cite|background|data-src|data-srcset|data-href)$/i;
const newParts = () => ({ prose: [], idents: [], props: [], refs: [], code: [], css: [] });

// CSS inside a script: a template literal or string with declarations in it (styled
// components, css``, a <style> written from JSX). It is read as CSS, not prose.
const looksLikeCss = (s) => (s.match(/(^|[;{\s])-?[a-z][a-z-]*\s*:\s*[^;{}\n]+;/g) || []).length >= 2 || /[.#]?[\w-]+\s*\{[^{}]*:[^{}]*\}/.test(s);
// A string that is a path or URL rather than words.
const looksLikeRef = (s) => !/\s/.test(s) && s.length < 2048 && (/[\/\\]/.test(s) || /\.[a-z0-9]{1,5}([?#]|$)/i.test(s));

// Selectors of CSS text: the text before each "{" back to the last "}", ";" or "{".
function cssParts(css, at, out) {
  out.css.push(css);
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, (m, i) => {
    out.prose.push({ s: m.slice(2, -2), at: at + i + 2 });
    return blank(m);
  });
  let last = 0;
  for (let i = 0; i < noComments.length; i++) {
    const ch = noComments[i];
    if (ch === "{") {
      const sel = noComments.slice(last, i);
      if (!/^\s*@/.test(sel)) for (const m of sel.matchAll(/[.#](-?[_a-zA-Z][\w-]*)/g)) out.idents.push({ s: m[1], at: at + last + m.index + 1 });
      last = i + 1;
    } else if (ch === "}" || ch === ";") last = i + 1;
  }
  for (const m of noComments.matchAll(/--([A-Za-z_][\w-]*)/g)) out.props.push({ s: m[1], at: at + m.index + 2 });
  for (const m of noComments.matchAll(/url\(\s*(["']?)([^"')]*)\1\s*\)|@import\s+(["'])([^"']*)\3/g)) out.refs.push({ s: m[2] ?? m[4], at: at + m.index });
}

// A string of a script: CSS, a path, or prose.
function stringPart(str, out) {
  if (looksLikeCss(str.s)) return cssParts(str.s, str.at, out);
  if (looksLikeRef(str.s)) out.refs.push(str);
  out.prose.push(str);
  for (const m of str.s.matchAll(/--([A-Za-z_][\w-]*)/g)) out.props.push({ s: m[1], at: str.at + m.index + 2 });
}

// Identifiers of code, with its strings and comments blanked out: variable, function and
// component names.
function codeIdents(code, at, out) {
  const bare = code.replace(/\/\*[\s\S]*?\*\/|(?<![:"'\w])\/\/[^\n]*/g, blank).replace(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g, blank);
  for (const m of bare.matchAll(/[A-Za-z_$][\w$]*/g)) out.code.push({ s: m[0], at: at + m.index });
}

function scriptParts(code, at, out) {
  out.prose.push(...commentsIn(code, at));
  for (const str of stringsIn(code, at)) stringPart(str, out);
  codeIdents(code, at, out);
  for (const m of code.matchAll(/(?:className|class)\s*[:=]\s*(["'`])([^"'`]*)\1|classList\.(?:add|remove|toggle)\(([^)]*)\)/g)) {
    const list = m[2] ?? (m[3] || "").replace(/["'`,]/g, " ");
    for (const t of list.matchAll(/[A-Za-z_][\w-]*/g)) out.idents.push({ s: t[0], at: at + m.index + t.index });
  }
}

function markupParts(text, { component }) {
  const out = newParts();
  let rest = text.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m, body, i) => {
    cssParts(body, i + m.indexOf(body), out);
    return blank(m);
  });
  rest = rest.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (m, body, i) => {
    scriptParts(body, i + m.indexOf(body), out);
    return blank(m);
  });
  rest = rest.replace(/<!--([\s\S]*?)-->/g, (m, body, i) => {
    out.prose.push({ s: body, at: i + 4 });
    return blank(m);
  });
  let last = 0;
  const textRun = (from, to) => {
    const s = rest.slice(from, to);
    if (!s.trim()) return;
    // In a component file the text between tags can be code (imports, functions); only plain
    // text counts as prose there.
    if (component && /[{};=]|=>|\bimport\b|\bexport\b/.test(s)) {
      for (const str of stringsIn(s, from)) stringPart(str, out);
      codeIdents(s, from, out);
      return;
    }
    out.prose.push({ s, at: from });
  };
  for (const tag of rest.matchAll(/<[^<>]*>/g)) {
    textRun(last, tag.index);
    last = tag.index + tag[0].length;
    // A component's own tag name (<AcmeHero />) is code.
    const tagName = tag[0].match(/^<\/?([A-Za-z][\w.]*)/);
    if (component && tagName && /^[A-Z]/.test(tagName[1])) out.code.push({ s: tagName[1], at: tag.index + 1 });
    for (const a of tag[0].matchAll(/([:@\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^{}]*)\})/g)) {
      const name = a[1];
      const value = a[2] ?? a[3] ?? a[4] ?? "";
      const at = tag.index + a.index + a[0].indexOf(value);
      if (IDENT_ATTR.test(name)) {
        const pieces = a[4] !== undefined ? stringsIn(value, at) : [{ s: value, at }];
        for (const p of pieces) for (const t of p.s.matchAll(/[A-Za-z_][\w-]*/g)) out.idents.push({ s: t[0], at: p.at + t.index });
      } else if (PROSE_ATTR.test(name)) out.prose.push({ s: value, at });
      else if (URL_ATTR.test(name)) {
        const pieces = a[4] !== undefined ? stringsIn(value, at) : [{ s: value, at }];
        for (const p of pieces) for (const u of p.s.split(/,\s+/)) out.refs.push({ s: u.trim().split(/\s+/)[0], at: p.at });
      } else if (/^style$/i.test(name)) {
        for (const m of value.matchAll(/--([A-Za-z_][\w-]*)/g)) out.props.push({ s: m[1], at: at + m.index + 2 });
        for (const m of value.matchAll(/url\(\s*(["']?)([^"')]*)\1\s*\)/g)) out.refs.push({ s: m[2], at: at + m.index });
      }
    }
  }
  textRun(last, rest.length);
  return out;
}

export function partsOf(file, text) {
  if (CSS_EXT.test(file)) {
    const out = newParts();
    cssParts(text, 0, out);
    return out;
  }
  if (MARKUP_EXT.test(file)) return markupParts(text, { component: COMPONENT_EXT.test(file) });
  if (SCRIPT_EXT.test(file)) {
    const out = newParts();
    scriptParts(text, 0, out);
    return out;
  }
  if (/\.json$/i.test(file)) {
    const out = newParts();
    for (const x of stringsIn(text, 0)) {
      if (looksLikeRef(x.s)) out.refs.push(x);
      if (!/^[\w./@:-]*$/.test(x.s) || /[A-Z]/.test(x.s)) out.prose.push(x);
    }
    return out;
  }
  // Markdown and other text: all prose, and its links.
  const out = newParts();
  out.prose.push({ s: text, at: 0 });
  for (const m of text.matchAll(/\]\(\s*<?([^)\s>]+)>?[^)]*\)|\b(?:src|href)\s*=\s*["']([^"']+)["']/g)) out.refs.push({ s: m[1] ?? m[2], at: m.index });
  return out;
}

// Does a link, src or import point into reference/? Read the way a browser or bundler would:
// percent-decoded, either slash, any case ("/%52eference/session.json"). A full URL counts
// only when it is local (the compare server).
export function intoReference(ref) {
  let s = String(ref || "").trim();
  for (let i = 0; i < 3; i++) {
    try {
      const d = decodeURIComponent(s);
      if (d === s) break;
      s = d;
    } catch {
      break;
    }
  }
  s = s.replace(/\\/g, "/");
  const full = s.match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)(.*)$/i);
  if (full) {
    if (!/^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?$/i.test(full[1])) return false;
    s = full[2];
  } else if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return false;
  return s.split(/[?#]/)[0].split("/").some((seg) => seg.toLowerCase() === "reference");
}

function lineAt(starts, at) {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= at) lo = mid;
    else hi = mid - 1;
  }
  return lo + 1;
}

// A finding the user waived (dc allow): same kind and match, and the same file when the
// waiver names one. Applied as findings are made, so one waiver never hides others.
export function isAllowed(allow, f) {
  if (!ALLOWABLE.has(f.kind)) return false;
  const m = String(f.match).toLowerCase().replace(/^--/, "");
  return (allow || []).some((a) => a.kind === f.kind && String(a.match).toLowerCase().replace(/^--/, "") === m && (!a.file || a.file === f.file));
}

// Copies reported per file and kind; the rest are counted.
const PER_FILE = 5;

// scanFolder(outDir, brand) -> [{ file, line, kind, match }]
// brand: from reference/brand.json, plus the source's text, CSS and HTML read from reference/:
//   { terms, hosts, names, props, properNames, sourceText: [text], sourceCss: [text],
//     sourceHtml: [text], allow: [{ kind, match, file? }], exempt: { words: [...], markup: [text] } }
export function scanFolder(outDir, brand) {
  const findings = [];
  const allow = brand.allow || [];
  const extra = {};
  const add = (f) => {
    if (isAllowed(allow, f)) return;
    const key = `${f.file}|${f.kind}`;
    if (["text-copy", "css-copy", "markup-copy"].includes(f.kind)) {
      extra[key] = (extra[key] || 0) + 1;
      if (extra[key] > PER_FILE) return;
    }
    findings.push(f);
  };
  const exemptWords = new Set((brand.exempt?.words || []).map((w) => String(w).toLowerCase()));
  const termWords = (brand.terms || []).map((t) => t.split(" ")).filter((t) => t.length && t.every(Boolean));
  const multi = termWords.filter((t) => t.length > 1);
  const ordinary = (w) => isCommon(w) || CSS_WORDS.has(w) || GENERIC.has(w) || STOP_TERMS.has(w);
  const single = termWords.filter((t) => t.length === 1).map((t) => t[0]);
  const strong = new Set(single.filter((w) => !ordinary(w)));
  const weak = new Set(single.filter((w) => ordinary(w)));
  const hosts = (brand.hosts || []).map((h) => String(h).toLowerCase()).filter((h) => HOSTNAME.test(h));
  const hostRes = hosts.map((h) => [h, new RegExp(`(?<![a-z0-9-])${h.replace(/[.]/g, "\\.")}(?![a-z0-9-])`)]);
  const names = new Set((brand.names || []).filter((n) => !words(n).every(plainWord) && !OWN_TOKEN.test(n)));
  const props = new Set((brand.props || []).filter((p) => !OWN_TOKEN.test(p)));
  const proper = new Set((brand.properNames || []).filter((w) => !w.includes(" ") && !exemptWords.has(w.toLowerCase())));
  // Names of more than one word ("Kettle Square"), matched as written, any spacing between.
  const properRuns = (brand.properNames || []).filter((w) => w.includes(" ")).map((w) => [w, new RegExp(`(?<![A-Za-z\\u00C0-\\u024F])${w.split(" ").map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+")}(?![a-z\\u00DF-\\u024F])`, "g")]);
  const shingles = brand.textShingles instanceof Set ? brand.textShingles : textShingles(brand.sourceText || []);
  // Markup the plugin itself supplies (the standard social icons) is taken out of the
  // source's markup first: a site that uses the same icon has not been copied by a clone
  // that uses ours.
  const exemptMarkup = (brand.exempt?.markup || []).map((t) => squash(t)).filter((t) => t.length >= 40);
  const unexempt = (t) => exemptMarkup.reduce((x, e) => x.split(e).join(" "), t);
  const css = (brand.sourceCss || []).map(squash).filter((t) => t.length >= CSS_COPY_LENGTH);
  const html = (brand.sourceHtml || []).map((t) => unexempt(squash(stripHtmlBoilerplate(t)))).filter((t) => t.length >= HTML_COPY_LENGTH);
  const cssWindows = css.length ? windows(css.join("\u0000"), CSS_COPY_LENGTH) : new Set();
  // The same CSS with every selector taken out, so declarations copied under renamed classes
  // still match.
  const bare = (brand.sourceCss || []).map((t) => unselect(squash(t))).filter((t) => t.length >= CSS_COPY_LENGTH);
  const bareWindows = bare.length ? windows(bare.join("\u0000"), CSS_COPY_LENGTH) : new Set();
  const htmlWindows = html.length ? windows(html.join("\u0000"), HTML_COPY_LENGTH) : new Set();
  const singleIn = (ws) => ws.find((w) => strong.has(w)) ?? (strong.has(ws.join("")) ? ws.join("") : null);

  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join("/");
    const base = rel.split("/").at(-1);
    // File and folder names count too: an asset named after the brand is a finding.
    const nameWords = words(rel);
    for (const tw of multi) if (containsSeq(nameWords, tw)) add({ file: rel, line: 0, kind: "brand", match: tw.join(" "), where: "file name" });
    for (const w of nameWords) if (strong.has(w)) add({ file: rel, line: 0, kind: "brand", match: w, where: "file name" });
    if (SKIP_FILES.has(base) || statSync(file).size > 5_000_000 || !isText(file, base)) continue;
    const text = readFileSync(file, "utf8");
    const starts = [0];
    for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
    const at = (i) => lineAt(starts, i);
    text.split("\n").forEach((line, i) => {
      const lw = words(line);
      for (const tw of multi) if (containsSeq(lw, tw)) add({ file: rel, line: i + 1, kind: "brand", match: tw.join(" ") });
      const lower = line.toLowerCase();
      for (const [h, re] of hostRes) if (lower.includes(h) && re.test(lower)) add({ file: rel, line: i + 1, kind: "domain", match: h });
    });
    const parts = partsOf(base, text);
    // One-word brand terms: in prose, names, links and identifiers, never in CSS values.
    if (strong.size) {
      for (const seg of [...parts.idents, ...parts.props, ...parts.refs, ...parts.code]) {
        const hit = singleIn(words(seg.s));
        if (hit) add({ file: rel, line: at(seg.at), kind: "brand", match: hit });
      }
    }
    if (strong.size || weak.size) {
      for (const seg of parts.prose) {
        for (const m of seg.s.matchAll(WORD)) {
          const w = m[0].toLowerCase().replace(/['’]s$/, "").replace(/['’]$/, "");
          if (strong.has(w) || (weak.has(w) && /^[A-Z]/.test(m[0]))) add({ file: rel, line: at(seg.at + m.index), kind: "brand", match: w });
        }
      }
    }
    for (const r of parts.refs) if (intoReference(r.s)) add({ file: rel, line: at(r.at), kind: "reference-link", match: r.s.slice(0, 120) });
    if (names.size) for (const id of parts.idents) if (names.has(id.s)) add({ file: rel, line: at(id.at), kind: "source-name", match: id.s });
    if (props.size) for (const p of parts.props) if (props.has(p.s)) add({ file: rel, line: at(p.at), kind: "source-prop", match: `--${p.s}` });
    if (proper.size) {
      for (const seg of parts.prose) {
        for (const m of seg.s.matchAll(WORD)) {
          const w = m[0].replace(/['’]s$/, "").replace(/['’]$/, "");
          if (proper.has(w)) add({ file: rel, line: at(seg.at + m.index), kind: "proper-name", match: w });
        }
        for (const [phrase, re] of properRuns) for (const m of seg.s.matchAll(re)) add({ file: rel, line: at(seg.at + m.index), kind: "proper-name", match: phrase });
      }
    }
    if (shingles.size) {
      // The prose of the file as one run of words, each word remembering where it came from.
      const stream = [];
      for (const seg of parts.prose) {
        for (const m of seg.s.toLowerCase().replace(/[’`]/g, "'").matchAll(/[a-z0-9\u00df-\u024f]+(?:'[a-z\u00df-\u024f]+)*/g)) stream.push([m[0], seg.at + m.index]);
      }
      for (let i = 0; i + TEXT_COPY_WORDS <= stream.length; i++) {
        const ws = stream.slice(i, i + TEXT_COPY_WORDS).map((x) => x[0]);
        const g = ws.join(" ");
        if (!shingles.has(g)) continue;
        // Platform names are the plugin's to use: "follow us on Facebook, Instagram, TikTok"
        // says nothing of the source once they are taken out.
        if (exemptWords.size && !meaningful(ws.map((w) => (exemptWords.has(w) ? "the" : w)))) continue;
        const f = { file: rel, line: at(stream[i][1]), kind: "text-copy", match: g };
        if (isAllowed(allow, f)) continue;
        add(f);
        i += TEXT_COPY_WORDS - 1;
      }
    }
    if (parts.css.length && cssWindows.size) {
      const mine = squash(parts.css.join("\n"));
      const hits = copies(mine, cssWindows, CSS_COPY_LENGTH, css);
      for (const hit of hits) add({ file: rel, line: 0, kind: "css-copy", match: hit.slice(0, 80) + "…" });
      if (!hits.length && bareWindows.size) {
        for (const hit of copies(unselect(mine), bareWindows, CSS_COPY_LENGTH, bare)) add({ file: rel, line: 0, kind: "css-copy", match: `declarations copied under other selectors: ${hit.slice(0, 70)}…` });
      }
    }
    if (MARKUP_EXT.test(base) && htmlWindows.size) {
      for (const hit of copies(unexempt(squash(stripHtmlBoilerplate(text))), htmlWindows, HTML_COPY_LENGTH, html)) add({ file: rel, line: 0, kind: "markup-copy", match: hit.slice(0, 80) + "…" });
    }
  }
  const out = dedupe(findings);
  for (const [key, n] of Object.entries(extra)) {
    if (n <= PER_FILE) continue;
    const [file, kind] = key.split("|");
    out.push({ file, line: 0, kind, match: `and ${n - PER_FILE} more like these`, more: true });
  }
  return out;
}

// Every copied stretch, each one past the last: the windows of text that are windows of a
// source too.
function copies(text, set, len, sources) {
  const found = [];
  let next = 0;
  eachWindow(text, len, (h, i) => {
    if (i < next || !set.has(h)) return false;
    const piece = text.slice(i, i + len);
    if (sources.some((src) => src.includes(piece))) {
      found.push(piece);
      next = i + len;
    }
    return found.length > PER_FILE * 4;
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

// Kinds a user may waive, one match at a time, when the scanner is wrong. The brand and the
// source's domain can't be waived.
export const ALLOWABLE = new Set(["proper-name", "text-copy", "source-name", "source-prop", "css-copy", "markup-copy"]);

export function formatFindings(findings) {
  if (!findings.length) return "brand and code scan: clean";
  const real = findings.filter((f) => !f.more);
  const lines = [`brand and code scan: ${real.length} finding${real.length === 1 ? "" : "s"}${real.length < findings.length ? " (and more of the same kinds)" : ""}`];
  const label = { brand: "brand name", domain: "source domain", "proper-name": "a name from the source's text", "text-copy": "copied text", "source-name": "source class name or id", "source-prop": "source custom property", "css-copy": "copied CSS", "markup-copy": "copied markup", "reference-link": "points into reference/", "reference-changed": "reference/ changed outside the scripts" };
  // Each line carries its kind's key, the one `dc allow --kind` takes.
  for (const f of findings.slice(0, 50)) lines.push(`  ${f.file}${f.line ? `:${f.line}` : ""}  ${label[f.kind] ?? f.kind} [${f.kind}]: ${f.match}${f.where ? ` (${f.where})` : ""}`);
  if (findings.length > 50) lines.push(`  … and ${findings.length - 50} more`);
  return lines.join("\n");
}
