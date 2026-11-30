// Which pages share a template, judged by URL pattern and DOM structure together, and the
// three build sizes offered after discovery.

const TRACKING = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|_hs)/i;
const SKIP_EXT = /\.(pdf|zip|gz|dmg|exe|jpg|jpeg|png|gif|webp|avif|svg|ico|mp4|webm|mov|mp3|wav|xml|json|rss|atom|txt|csv|woff2?|ttf|otf|css|js)$/i;
// Pages with side effects or behind a login: never visited.
const SKIP_PATH = /(^|\/)(log-?out|sign-?out|log-?in|sign-?in|sign-?up|register|account|my-account|cart|basket|checkout|wp-admin|wp-login|admin|auth|oauth|unsubscribe|password|wishlist|search|feed|amp)(\/|$|\?|\.)/i;
// The second and later pages of an archive add nothing a first page doesn't show: /page/2
// and ?page=2. Not /p/123 or ?p=42, which are posts on many blogs.
const PAGINATION = /(^|\/)page\/\d+\/?$/i;
const PAGE_PARAM = /^(page|paged|pg|offset|start)$/i;

export const hostKey = (host) => String(host).toLowerCase().replace(/^www\./, "");

export function sameSite(a, b) {
  try {
    return hostKey(new URL(a).hostname) === hostKey(new URL(b).hostname);
  } catch {
    return false;
  }
}

// One spelling per page: no hash, no tracking parameters, sorted query, no trailing slash
// except the root, no index.html.
export function normalizeUrl(input, base) {
  let u;
  try {
    u = new URL(input, base);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  u.hash = "";
  const params = [...u.searchParams.entries()].filter(([k]) => !TRACKING.test(k)).sort(([a], [b]) => a.localeCompare(b));
  u.search = params.length ? "?" + new URLSearchParams(params).toString() : "";
  u.pathname = u.pathname.replace(/\/index\.html?$/i, "/");
  if (u.pathname.length > 1) u.pathname = u.pathname.replace(/\/+$/, "");
  return u.toString();
}

// A same-site link written the way the start page is: its scheme and host, so http:// and
// www. copies of one page are one page.
export function onStart(url, start) {
  if (!url || !sameSite(url, start)) return url;
  const u = new URL(url), s = new URL(start);
  u.protocol = s.protocol;
  u.host = s.host;
  return u.toString();
}

// A page worth visiting: same site, an HTML page, nothing with side effects.
export function visitable(url, start) {
  if (!url || !sameSite(url, start)) return false;
  const u = new URL(url);
  if ([...u.searchParams.entries()].some(([k, v]) => PAGE_PARAM.test(k) && /^\d+$/.test(v))) return false;
  return !SKIP_EXT.test(u.pathname) && !SKIP_PATH.test(u.pathname) && !PAGINATION.test(u.pathname);
}

// The shape of a URL, for sampling and grouping: what kind of address it is, not which one.
//   /                                 -> /
//   /about, /elections, /careers      -> /*            (top-level pages)
//   /category/a, /category/a/b        -> /category/*   (everything under one section)
//   /2026/11/20/some-story            -> /:yyyy/*      (dated posts)
//   /en-us/products/x                 -> /en-us/products/*  (a locale prefix is kept)
//   /en-us                            -> /en-us/       (a locale's home page)
const LOCALE = /^[a-z]{2}([-_][a-z]{2})?$/i;
let languages = null;
// A path segment that is a locale: "en", "en-us", "pt_BR". Checked against the language
// names Node knows, so "/ai" or "/tv" is a page, not a locale.
export function isLocale(seg) {
  if (!LOCALE.test(seg || "")) return false;
  try {
    languages ??= new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });
    return Boolean(languages.of(seg.slice(0, 2).toLowerCase()));
  } catch {
    return true;
  }
}
// The path's segments after a locale prefix: "/en-us/blog/x" -> ["blog", "x"].
export function pathSegments(url) {
  const segs = new URL(url).pathname.split("/").filter(Boolean);
  return segs.length && isLocale(segs[0]) ? segs.slice(1) : segs;
}
export function urlShape(url) {
  const segs = new URL(url).pathname.split("/").filter(Boolean).map((x) => x.replace(/\.html?$/i, "").toLowerCase());
  const prefix = segs.length && isLocale(segs[0]) ? `/${segs.shift()}` : "";
  if (!segs.length) return prefix + "/";
  if (/^(19|20)\d\d$/.test(segs[0])) return `${prefix}/:yyyy/*`;
  if (segs.length === 1) return `${prefix}/*`;
  return `${prefix}/${segs[0]}/*`;
}

function segmentKind(seg) {
  if (/^\d+$/.test(seg)) return ":id";
  if (/^[0-9a-f]{8,}$/i.test(seg) || /^[0-9a-f-]{20,}$/i.test(seg)) return ":id";
  if (/^(19|20)\d\d(-\d\d){0,2}$/.test(seg)) return ":date";
  if (seg.split(/[-_]/).length >= 3 || seg.length > 24 || /\d/.test(seg) && seg.length > 6) return ":slug";
  return seg.toLowerCase();
}

// "/blog/2024/my-first-post" -> "/blog/:date/:slug". The first segment is always kept as
// written, since it usually names the section of the site.
export function urlPattern(url) {
  const { pathname } = new URL(url);
  const segs = pathname.split("/").filter(Boolean).map((s) => s.replace(/\.html?$/i, ""));
  if (!segs.length) return "/";
  return "/" + segs.map((s, i) => (i === 0 && segs.length > 1 ? s.toLowerCase() : segmentKind(s))).join("/");
}

// Shapes for a set of URLs (see urlShape), as a Map.
export function patternsFor(urls) {
  return new Map(urls.map((u) => [u, urlShape(u)]));
}

// The older, finer patterns: a last segment that varies among pages under the same parent
// becomes :slug. Kept for reading old discovery files.
export function finePatternsFor(urls) {
  const parts = urls.map((u) => new URL(u).pathname.split("/").filter(Boolean).map((s) => s.replace(/\.html?$/i, "")));
  const siblings = {};
  for (const segs of parts) {
    if (segs.length < 2) continue;
    const parent = segs.slice(0, -1).join("/").toLowerCase();
    (siblings[parent] ??= new Set()).add(segs.at(-1).toLowerCase());
  }
  const out = new Map();
  urls.forEach((u, i) => {
    const segs = parts[i];
    let p = urlPattern(u);
    if (segs.length >= 2 && siblings[segs.slice(0, -1).join("/").toLowerCase()].size >= 2) {
      const ps = p.split("/");
      if (!ps.at(-1).startsWith(":")) ps[ps.length - 1] = ":slug";
      p = ps.join("/");
    }
    out.set(u, p);
  });
  return out;
}

export function jaccard(a, b) {
  const A = a instanceof Set ? a : new Set(a);
  const B = b instanceof Set ? b : new Set(b);
  if (!A.size && !B.size) return 1;
  let both = 0;
  for (const x of A) if (B.has(x)) both++;
  return both / (A.size + B.size - both);
}

export const SAME_PATTERN_SIMILARITY = 0.5;
export const OTHER_PATTERN_SIMILARITY = 0.75;

// Pages share a template when their structure is alike: a little alike will do when their
// URLs follow one pattern, and very alike is needed when they don't.
// pages: [{ id, url, pattern, signature: [shingle...] }] -> [{ id, pattern, patterns, pages, representative }]
export function groupTemplates(pages) {
  const templates = [];
  for (const p of pages) {
    const sig = new Set(p.signature || []);
    let best = null;
    for (const t of templates) {
      const sim = jaccard(sig, t.sig);
      const need = t.patterns.has(p.pattern) ? SAME_PATTERN_SIMILARITY : OTHER_PATTERN_SIMILARITY;
      if (sim >= need && (!best || sim > best.sim)) best = { t, sim };
    }
    if (best) {
      best.t.pages.push(p.id);
      best.t.patterns.add(p.pattern);
      if (p.url) best.t.urls.push(p.url);
    } else {
      templates.push({ id: `t${templates.length + 1}`, sig, patterns: new Set([p.pattern]), pages: [p.id], urls: p.url ? [p.url] : [], representative: p.id, signature: p.signature || [] });
    }
  }
  return templates.map(({ sig, patterns, ...t }) => ({ ...t, patterns: [...patterns] }));
}

// What a template is, in a generic word, never its URL: home, article, category, listing,
// detail or page.
const CATEGORY_SEG = /^(category|categories|tag|tags|topic|topics|section|sections|collections?|author|authors|archive|archives|series|neighborhoods?|regions?)$/;
const ARTICLE_SEG = /^(blog|blogs|news|post|posts|article|articles|stories|story|journal|insights?|press|updates|resources|guides?|podcasts?|episodes?|webinars?|events?|case-studies|work)$/;
export function templateKind(template, allUrls = []) {
  const urls = template.urls || [];
  const shapes = template.patterns;
  if (shapes.some((p) => p === "/" || /^\/[a-z]{2}([-_][a-z]{2})?\/$/.test(p))) return "home";
  // A locale prefix (/en-us/) says nothing about the page: /en-us/blog/x is an article.
  const firstSegs = urls.map((u) => pathSegments(u)[0]?.toLowerCase() || "");
  const depth = Math.max(0, ...urls.map((u) => pathSegments(u).length));
  if (urls.length && urls.every((u) => !pathSegments(u).length)) return "home";
  const sig = new Set(template.signature || []);
  if (firstSegs.some((x) => CATEGORY_SEG.test(x))) return "category";
  if (shapes.some((p) => p.includes(":yyyy"))) return "article";
  const articleLike = sig.has("has:article:1") || sig.has("has:time:1") || [...sig].some((x) => /^has:time:/.test(x)) && sig.has("has:h1:1");
  // A page other pages sit under (/blog when /blog/a exists) lists them.
  const parent = urls.some((u) => {
    const path = new URL(u).pathname.replace(/\/$/, "");
    return path && allUrls.some((o) => o !== u && new URL(o).pathname.startsWith(path + "/"));
  });
  if (parent && depth <= 1) return "listing";
  // A page of many posts lists them, wherever it sits.
  if (sig.has("has:article:many") || sig.has("has:time:many")) return "listing";
  if (depth >= 2 && (articleLike || firstSegs.some((x) => ARTICLE_SEG.test(x)))) return "article";
  if (depth >= 2) return "detail";
  return "page";
}

// Page ids are generic too (home, article, category, listing, page, page-2, ...), since they
// show up in the clone's file names and notes.
export function nameTemplates(templates, allUrls = []) {
  const used = {};
  return templates.map((t) => {
    const kind = templateKind(t, allUrls);
    used[kind] = (used[kind] || 0) + 1;
    return { ...t, kind, name: used[kind] === 1 ? kind : `${kind}-${used[kind]}` };
  });
}

// small: the page given. medium: that page plus up to three key pages of other kinds, one
// per kind, articles and listings first (never three articles). large: one page per template,
// up to 8.
export function proposeSizes(templates, startTemplateId) {
  const start = templates.find((t) => t.id === startTemplateId) ?? templates[0];
  if (!start) return { small: [], medium: [], large: [] };
  const others = templates.filter((t) => t !== start);
  const rank = { article: 0, category: 1, listing: 1, detail: 2, page: 3, home: 4 };
  const key = [...others].sort((a, b) => (rank[a.kind] ?? 9) - (rank[b.kind] ?? 9) || b.pages.length - a.pages.length);
  const pick = (ts) => ts.map((t) => ({ template: t.id, name: t.name, kind: t.kind, page: t.representative }));
  return {
    small: pick([start]),
    medium: pick([start, ...key.filter((t, i) => t.kind !== start.kind && key.findIndex((o) => o.kind === t.kind) === i).slice(0, 3)]),
    large: pick([start, ...others].slice(0, 8)),
  };
}

