// Discovery: from the page given, the same-site links in its nav and footer and the site's
// sitemap.xml, visiting up to about 12 pages, one at a time with a pause between them. Each
// page's structure and styles are read so pages can be grouped by template and global styles
// told from per-page ones. robots.txt is not read (the owner's decision).
import { call, launch, open, settle } from "./browser.mjs";
import { brandTerms } from "./scan.mjs";
import { groupTemplates, nameTemplates, normalizeUrl, onStart, patternsFor, proposeSizes, sameSite, visitable } from "./templates.mjs";
import { loadSession, paths, saveSession, writeJson } from "./session.mjs";
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { trustedSource } from "./net.mjs";
import { sealedJson } from "./seal.mjs";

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

// One run reads pages for at most this long, so a command stays well inside the 10-minute
// limit on a command; the next run carries on from reference/discover-progress.json.
export const DISCOVER_BUDGET_MS = 240000;
const PROGRESS = "discover-progress.json";

export async function discover(out, { max = DEFAULT_MAX_PAGES, delay = DEFAULT_DELAY_MS, log = console.log, budgetMs = DISCOVER_BUDGET_MS } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  // The address comes from the sealed source file, never from the session; so does a run cut
  // short by the time budget.
  const source = trustedSource(out).url;
  const saved = existsSync(join(P.ref, PROGRESS)) ? sealedJson(out, PROGRESS) : null;
  const started = Date.now();
  let readThisRun = 0;
  const b = await launch(s);
  let last = 0;
  const pause = async () => {
    const wait = last + delay - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
  };
  const ctx = await b.contextFor(1440);
  const page = await ctx.newPage();
  const sampled = saved?.sampled || [];
  const problems = saved?.problems || [];
  const seen = new Set(saved?.seen || []);
  const pool = saved?.pool || { nav: [], footer: [], sitemap: [], body: [] };
  let start = saved?.start;
  let sm = saved?.sm;
  let turn = saved?.turn || 0;
  const save = () => writeJson(join(P.ref, PROGRESS), { source, start, sampled, problems, seen: [...seen], pool, turn, sm });
  const addLinks = (tier, list, start) => {
    for (const raw of list) {
      const u = onStart(normalizeUrl(raw), start);
      if (!u || seen.has(u) || !visitable(u, start)) continue;
      seen.add(u);
      pool[tier].push(u);
    }
  };
  try {
    const visit = async (url, res) => {
      await settle(page);
      const facts = await call(page, "facts");
      const id = `p${sampled.length + 1}`;
      writeJson(P.sampled(id), { id, url, ...facts });
      sampled.push({ id, url, title: facts.title, siteName: facts.siteName, signature: facts.signature, sections: facts.sections.map((x) => ({ name: x.name, h: x.box.h })), status: res.status });
      addLinks("nav", facts.links.nav, start);
      addLinks("footer", facts.links.footer, start);
      addLinks("body", facts.links.body, start);
      readThisRun++;
    };
    if (!saved) {
      await pause();
      const first = await open(page, source);
      if (!first.ok) {
        writeJson(P.discovery, { at: new Date().toISOString(), start: source, startProblem: first.problem, pages: [], templates: [], sizes: null, problems: [{ url: source, ...first.problem }] });
        return { ok: false, startProblem: first.problem };
      }
      start = normalizeUrl(first.finalUrl || source);
      seen.add(start);
      seen.add(normalizeUrl(source));
      try {
        await visit(start, first);
      } catch (e) {
        const problem = { stop: true, kind: "read-error", reason: `reading ${start} failed (${String(e.message || e).split("\n")[0].slice(0, 160)})` };
        writeJson(P.discovery, { at: new Date().toISOString(), start: source, startProblem: problem, pages: [], templates: [], sizes: null, problems: [{ url: source, ...problem }] });
        return { ok: false, startProblem: problem };
      }
      log(`discover: read ${start}`);
      const found = await sitemapUrls(page, new URL(start).origin, pause);
      for (const p of found.problems) {
        problems.push(p);
        log(`discover: stopped at ${p.url}: ${p.reason}`);
      }
      addLinks("sitemap", found.urls, start);
      sm = { urls: found.urls.length, notes: found.notes };
      save();
    }
    while (sampled.length + problems.length < max) {
      // Where this run got to, for the next one if this one is cut short; and out of time, stop.
      save();
      if (readThisRun && Date.now() - started > budgetMs) {
        return { ok: true, partial: true, read: sampled.length, left: max - sampled.length - problems.length };
      }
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
      // A page whose own markup breaks the reading code is left out with a note; the others
      // still count.
      try {
        await visit(landed, res);
      } catch (e) {
        problems.push({ url, stop: true, kind: "read-error", reason: `reading ${landed} failed (${String(e.message || e).split("\n")[0].slice(0, 160)}); left out` });
        log(`discover: ${problems[problems.length - 1].reason}`);
        continue;
      }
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
      sitemap: { urls: sm.urls, notes: sm.notes },
      browser: { version: b.version, userAgent: b.ua, locale: b.locale, timezone: b.timezone },
    };
    writeJson(P.discovery, result);
    rmSync(join(P.ref, PROGRESS), { force: true });
    s.discoveredAt = result.at;
    saveSession(out, s);
    return { ok: true, ...result };
  } finally {
    await b.browser.close().catch(() => {});
  }
}

export function summarize(d) {
  if (!d.ok) return `discover: the page given can't be used: ${d.startProblem.reason}.\nStop here and tell the user; offer another page of the site, or stopping.`;
  if (d.partial) return `discover: ${d.read} page${d.read === 1 ? "" : "s"} read so far, up to ${d.left} more: run discover again to carry on`;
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
