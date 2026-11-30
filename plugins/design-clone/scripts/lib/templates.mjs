// Which pages share a template, judged by URL pattern and DOM structure together, and the
// three build sizes offered after discovery.

const TRACKING = /^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$|ref$|_hs)/i;
const SKIP_EXT = /\.(pdf|zip|gz|dmg|exe|jpg|jpeg|png|gif|webp|avif|svg|ico|mp4|webm|mov|mp3|wav|xml|json|rss|atom|txt|csv|woff2?|ttf|otf|css|js)$/i;
// Pages with side effects or behind a login: never visited.
const SKIP_PATH = /(^|\/)(log-?out|sign-?out|log-?in|sign-?in|sign-?up|register|account|my-account|cart|basket|checkout|wp-admin|wp-login|admin|auth|oauth|unsubscribe|password|wishlist|search)(\/|$|\?|\.)/i;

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
  const { pathname } = new URL(url);
  return !SKIP_EXT.test(pathname) && !SKIP_PATH.test(pathname);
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

// Patterns for a set of URLs: as urlPattern, and a last segment that varies among pages
// under the same parent becomes :slug, so /blog/a and /blog/b share /blog/:slug.
export function patternsFor(urls) {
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

export const SAME_PATTERN_SIMILARITY = 0.55;
export const OTHER_PATTERN_SIMILARITY = 0.8;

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
    } else {
      templates.push({ id: `t${templates.length + 1}`, sig, patterns: new Set([p.pattern]), pages: [p.id], representative: p.id });
    }
  }
  return templates.map(({ sig, patterns, ...t }) => ({ ...t, patterns: [...patterns] }));
}

// home, listing, detail or page: a generic word for what a template is, never its URL.
export function templateKind(template, allPatterns) {
  const ps = template.patterns;
  if (ps.includes("/")) return "home";
  if (ps.some((p) => /:(slug|id|date)/.test(p)) || template.pages.length > 1 && ps.length === 1 && ps[0].split("/").length > 2) return "detail";
  if (ps.some((p) => allPatterns.some((q) => q !== p && q.startsWith(p + "/")))) return "listing";
  return "page";
}

// Page ids are generic too (home, listing, detail, page, page-2, ...), since they show up in
// the clone's file names and notes.
export function nameTemplates(templates) {
  const all = templates.flatMap((t) => t.patterns);
  const used = {};
  return templates.map((t) => {
    const kind = templateKind(t, all);
    used[kind] = (used[kind] || 0) + 1;
    return { ...t, kind, name: used[kind] === 1 ? kind : `${kind}-${used[kind]}` };
  });
}

// small: the page given. medium: that page plus 2-3 key pages of other kinds, listing and
// detail first. large: one page per template, up to 8.
export function proposeSizes(templates, startTemplateId) {
  const start = templates.find((t) => t.id === startTemplateId) ?? templates[0];
  if (!start) return { small: [], medium: [], large: [] };
  const others = templates.filter((t) => t !== start);
  const rank = { listing: 0, detail: 1, page: 2, home: 3 };
  const key = [...others].sort((a, b) => (rank[a.kind] ?? 9) - (rank[b.kind] ?? 9) || b.pages.length - a.pages.length);
  const pick = (ts) => ts.map((t) => ({ template: t.id, name: t.name, kind: t.kind, page: t.representative }));
  return {
    small: pick([start]),
    medium: pick([start, ...key.slice(0, 3)]),
    large: pick([start, ...others].slice(0, 8)),
  };
}

