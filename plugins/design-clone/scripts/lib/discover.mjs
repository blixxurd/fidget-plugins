// Discovery: from the page given, the same-site links in its nav and footer and the site's
// sitemap.xml, visiting up to about 12 pages, one at a time with a pause between them. Each
// page's structure and styles are read so pages can be grouped by template and global styles
// told from per-page ones. robots.txt is not read (the owner's decision).
import { call, launch, open, settle } from "./browser.mjs";
import { brandTerms } from "./scan.mjs";
import { groupTemplates, nameTemplates, normalizeUrl, onStart, patternsFor, proposeSizes, sameSite, visitable } from "./templates.mjs";
import { loadSession, paths, saveSession, writeJson } from "./session.mjs";

export const DEFAULT_MAX_PAGES = 12;
export const DEFAULT_DELAY_MS = 1000;
const MAX_SITEMAP_URLS = 500;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function locs(xml) {
  return [...String(xml).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"));
}

// sitemap.xml, or the first few sitemaps a sitemap index lists, opened in the browser page like
// any other page (so a challenge stops it the same way), and only on the site itself: a
// sitemap index can list sitemaps on other hosts, which are not read.
async function sitemapUrls(page, origin, pause) {
  const out = [];
  const notes = [];
  const problems = [];
  const read = async (url) => {
    await pause();
    const res = await open(page, url, { timeout: 20000 });
    if (res.problem?.challenge) problems.push({ url, ...res.problem });
    if (!res.ok || !sameSite(res.finalUrl || url, origin)) return null;
    return /<(urlset|sitemapindex)\b/i.test(res.html || "") ? res.html : null;
  };
  for (const path of ["/sitemap.xml", "/sitemap_index.xml"]) {
    const body = await read(origin + path);
    if (problems.length) break;
    if (!body) continue;
    if (/<sitemapindex\b/i.test(body)) {
      const children = locs(body).filter((u) => sameSite(u, origin));
      if (children.length < locs(body).length) notes.push(`${path}: left out ${locs(body).length - children.length} sitemaps on other hosts`);
      for (const child of children.slice(0, 3)) {
        const r = await read(child);
        if (problems.length) break;
        if (r) out.push(...locs(r));
        if (out.length >= MAX_SITEMAP_URLS) break;
      }
    } else out.push(...locs(body));
    break;
  }
  return { urls: out.slice(0, MAX_SITEMAP_URLS), notes, problems };
}

// How many pages of one URL shape to read: two show whether its pages share a template; the
// top-level pages (/about, /careers, /pricing) are more varied, so three of those.
export const PER_SHAPE = 2;
export const PER_TOP_LEVEL = 3;
const capOf = (shape) => (/^(\/[a-z]{2}([-_][a-z]{2})?)?\/\*$/.test(shape) ? PER_TOP_LEVEL : PER_SHAPE);
const TIERS = ["nav", "body", "footer", "sitemap"];

// The next page to visit: a URL shape read least so far, never past its cap. Within that, the
// link sources take turns (nav, body, footer, sitemap), so a nav of a hundred links can't
// crowd out the articles linked from the page itself. turn: which source goes first.
// relaxed: every shape is at its cap and pages are left to read. Top-level pages (/careers,
// /insights) can each be a template of their own, so more of them are read; other shapes stay
// capped.
export function nextPick(pool, visited, shapes, turn = 0, { relaxed = false } = {}) {
  const level = (url) => visited[shapes.get(url)] || 0;
  const cap = (shape) => (relaxed && capOf(shape) === PER_TOP_LEVEL ? Infinity : capOf(shape));
  const open = (url) => level(url) < cap(shapes.get(url));
  const top = relaxed ? Math.max(PER_TOP_LEVEL, ...Object.values(visited)) + 1 : PER_TOP_LEVEL;
  for (let lv = 0; lv < top; lv++) {
    for (let k = 0; k < TIERS.length; k++) {
      const tier = TIERS[(turn + k) % TIERS.length];
      const url = (pool[tier] || []).find((u) => open(u) && level(u) === lv);
      if (url) return url;
    }
  }
  return null;
}

export async function discover(out, { max = DEFAULT_MAX_PAGES, delay = DEFAULT_DELAY_MS, log = console.log } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const b = await launch(s);
  let last = 0;
  const pause = async () => {
    const wait = last + delay - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
  };
  const ctx = await b.contextFor(1440);
  const page = await ctx.newPage();
  const sampled = [];
  const problems = [];
  const seen = new Set();
  const pool = { nav: [], footer: [], sitemap: [], body: [] };
  const addLinks = (tier, list, start) => {
    for (const raw of list) {
      const u = onStart(normalizeUrl(raw), start);
      if (!u || seen.has(u) || !visitable(u, start)) continue;
      seen.add(u);
      pool[tier].push(u);
    }
  };
  try {
    await pause();
    const first = await open(page, s.url);
    if (!first.ok) {
      writeJson(P.discovery, { at: new Date().toISOString(), start: s.url, startProblem: first.problem, pages: [], templates: [], sizes: null, problems: [{ url: s.url, ...first.problem }] });
      return { ok: false, startProblem: first.problem };
    }
    const start = normalizeUrl(first.finalUrl || s.url);
    seen.add(start);
    seen.add(normalizeUrl(s.url));
    const visit = async (url, res) => {
      await settle(page);
      const facts = await call(page, "facts");
      const id = `p${sampled.length + 1}`;
      writeJson(P.sampled(id), { id, url, ...facts });
      sampled.push({ id, url, title: facts.title, siteName: facts.siteName, signature: facts.signature, sections: facts.sections.map((x) => ({ name: x.name, h: x.box.h })), status: res.status });
      addLinks("nav", facts.links.nav, start);
      addLinks("footer", facts.links.footer, start);
      addLinks("body", facts.links.body, start);
    };
    await visit(start, first);
    log(`discover: read ${start}`);
    const sm = await sitemapUrls(page, new URL(start).origin, pause);
    for (const p of sm.problems) {
      problems.push(p);
      log(`discover: stopped at ${p.url}: ${p.reason}`);
    }
    addLinks("sitemap", sm.urls, start);
    let turn = 0;
    while (sampled.length + problems.length < max) {
      const tried = [start, ...sampled.map((x) => x.url), ...problems.map((x) => x.url)];
      const patterns = patternsFor([...tried, ...Object.values(pool).flat()]);
      const visitedPatterns = {};
      for (const u of tried) visitedPatterns[patterns.get(u)] = (visitedPatterns[patterns.get(u)] || 0) + 1;
      const url = nextPick(pool, visitedPatterns, patterns, turn) ?? nextPick(pool, visitedPatterns, patterns, turn, { relaxed: true });
      turn++;
      if (!url) break;
      for (const tier of Object.keys(pool)) pool[tier] = pool[tier].filter((u) => u !== url);
      await pause();
      const res = await open(page, url);
      if (!res.ok) {
        problems.push({ url, ...res.problem });
        log(`discover: stopped at ${url}: ${res.problem.reason}`);
        continue;
      }
      const landed = onStart(normalizeUrl(res.finalUrl || url), start);
      // A link that redirects to another site is not this site's page.
      if (!sameSite(landed, start)) {
        problems.push({ url, stop: true, kind: "off-site", reason: `it redirects to another site (${new URL(landed).hostname}); not read` });
        log(`discover: ${url} redirects off the site; not read`);
        continue;
      }
      if (landed !== url && sampled.some((x) => x.url === landed)) {
        log(`discover: ${url} is ${landed}, read already`);
        continue;
      }
      seen.add(landed);
      await visit(landed, res);
      log(`discover: read ${url}`);
    }
    const finalPatterns = patternsFor(sampled.map((x) => x.url));
    const pages = sampled.map((x) => ({ ...x, pattern: finalPatterns.get(x.url) }));
    const templates = nameTemplates(groupTemplates(pages), pages.map((p) => p.url).concat(Object.values(pool).flat())).map(({ signature, ...t }) => t);
    for (const t of templates) for (const id of t.pages) pages.find((p) => p.id === id).template = t.id;
    const sizes = proposeSizes(templates, templates[0]?.id);
    // Header and footer that look the same on most pages are global components.
    const globals = {};
    for (const name of ["header", "nav", "footer"]) {
      const hs = pages.map((p) => p.sections.find((x) => x.name === name)?.h).filter(Boolean);
      if (hs.length >= Math.max(1, Math.ceil(pages.length / 2))) globals[name] = { pages: hs.length, heights: [Math.min(...hs), Math.max(...hs)] };
    }
    const terms = brandTerms({ host: new URL(start).hostname, titles: pages.map((p) => p.title).filter(Boolean), siteNames: pages.map((p) => p.siteName).filter(Boolean) });
    const result = {
      at: new Date().toISOString(),
      start,
      pages: pages.map(({ signature, ...rest }) => rest),
      templates,
      sizes,
      globals,
      brandTerms: terms,
      problems,
      sitemap: { urls: sm.urls.length, notes: sm.notes },
      browser: { version: b.version, userAgent: b.ua, locale: b.locale, timezone: b.timezone },
    };
    writeJson(P.discovery, result);
    s.discoveredAt = result.at;
    saveSession(out, s);
    return { ok: true, ...result };
  } finally {
    await b.browser.close().catch(() => {});
  }
}

export function summarize(d) {
  if (!d.ok) return `discover: the page given can't be used: ${d.startProblem.reason}.\nStop here and tell the user; offer another page of the site, or stopping.`;
  const lines = [`discover: ${d.pages.length} pages read, ${d.templates.length} templates`];
  for (const t of d.templates) {
    const urls = t.pages.map((id) => d.pages.find((p) => p.id === id)?.url);
    lines.push(`  ${t.name} (${t.id}): ${t.pages.length} page${t.pages.length === 1 ? "" : "s"}, e.g. ${urls[0]}`);
  }
  if (Object.keys(d.globals).length) lines.push(`global components: ${Object.keys(d.globals).join(", ")}`);
  if (d.problems.length) {
    lines.push("stopped at (challenge, CAPTCHA or error; never retried):");
    for (const p of d.problems) lines.push(`  ${p.url}: ${p.reason}`);
  }
  lines.push("sizes:");
  for (const size of ["small", "medium", "large"]) {
    lines.push(`  ${size}: ${d.sizes[size].map((x) => `${x.name} (${d.pages.find((p) => p.id === x.page)?.url})`).join(", ")}`);
  }
  return lines.join("\n");
}
