// Extraction: each chosen page at 1440 and 390 px. A full-page screenshot and one crop per
// section; each section's measurements and a brand-free outline of its content, with each
// image's average color; the hover and focus styles of links and buttons; blank stretches
// (an embed that never loaded); the CSS custom properties and @font-face rules, fetching the
// cross-origin stylesheets the page can't read itself; the page's visible text and the names
// it uses, for the scanner. All of it goes to reference/, sealed (seal.mjs).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { WIDTHS, call, launch, open, settle, shoot, states } from "./browser.mjs";
import { averageColor, blankRuns, crop, decode, encode } from "./png.mjs";
import { brandTerms, distinctiveNames, properNames, sourceHosts } from "./scan.mjs";
import { startSeal } from "./seal.mjs";
import { DEFAULT_DELAY_MS } from "./discover.mjs";
import { jaccard } from "./templates.mjs";
import { loadSession, paths, readJson, writeJson } from "./session.mjs";

export const SAME_SECTION_SIMILARITY = 0.6;
const SEMANTIC = new Set(["header", "footer", "nav", "hero"]);

// Names for this page's sections that match the sections already named on other pages: the
// footer is "footer" everywhere, a shared band keeps one name. Greedy, most similar first.
// sections: [{ name }], sigs: { name: [shingle] }, registry: [{ name, sig: Set }]
export function matchSectionNames(sections, sigs, registry) {
  const pairs = [];
  for (const sec of sections) {
    const sig = new Set(sigs[sec.name] || []);
    for (const r of registry) {
      const sim = jaccard(sig, r.sig);
      if (sim >= SAME_SECTION_SIMILARITY) pairs.push({ from: sec.name, to: r.name, sim });
    }
  }
  pairs.sort((a, b) => b.sim - a.sim);
  const map = {}, taken = new Set();
  for (const p of pairs) {
    if (p.from in map || taken.has(p.to)) continue;
    map[p.from] = p.to;
    taken.add(p.to);
  }
  // A section that matched nothing keeps its name, unless that name now belongs to another
  // section here or, for a numbered name, to a different section elsewhere.
  const used = new Set([...registry.map((r) => r.name), ...Object.values(map)]);
  let n = Math.max(0, ...[...used, ...sections.map((x) => x.name)].map((x) => Number(x.match(/^section-(\d+)$/)?.[1] || 0)));
  for (const sec of sections) {
    if (sec.name in map) continue;
    const clash = taken.has(sec.name) || (!SEMANTIC.has(sec.name) && used.has(sec.name));
    map[sec.name] = clash ? `section-${++n}` : sec.name;
    taken.add(map[sec.name]);
  }
  return map;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VIEWPORT = { 1440: 900, 390: 844 };
const MAX_CSS_BYTES = 3_000_000;

// Custom properties and @font-face rules in CSS text, for stylesheets the CSSOM can't read.
export function parseCssText(text) {
  const props = {};
  const fontFaces = [];
  const noComments = text.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of noComments.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim();
    const body = m[2];
    if (/@font-face\s*$/i.test(selector)) {
      const get = (prop) => body.match(new RegExp(`${prop}\\s*:\\s*([^;]+)`, "i"))?.[1].trim() ?? "";
      fontFaces.push({ family: get("font-family").replace(/^["']|["']$/g, ""), src: get("src"), weight: get("font-weight"), style: get("font-style") });
      continue;
    }
    for (const d of body.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+)/g)) (props[d[1]] ??= []).push({ value: d[2].trim(), selector });
  }
  return { props, fontFaces };
}

// Vertical stretches of the page that no section covers, which the agent should know about.
export function uncovered(boxes, pageHeight, minGap = 120) {
  const spans = boxes.filter(Boolean).map((b) => [b.y, b.y + b.h]).sort((a, b) => a[0] - b[0]);
  const gaps = [];
  let y = 0;
  for (const [top, bottom] of spans) {
    if (top - y >= minGap) gaps.push({ y, h: top - y });
    y = Math.max(y, bottom);
  }
  if (pageHeight - y >= minGap) gaps.push({ y, h: pageHeight - y });
  return gaps;
}

async function fetchText(ctx, url) {
  try {
    const r = await ctx.request.get(url, { timeout: 20000, failOnStatusCode: false });
    if (r.status() >= 400) return null;
    const body = await r.body();
    return body.length > MAX_CSS_BYTES ? null : body.toString("utf8");
  } catch {
    return null;
  }
}

export async function extract(out, { only, delay = DEFAULT_DELAY_MS, log = console.log } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  if (!s.pages?.length) throw new Error("no pages chosen yet; run choose first");
  const discovery = readJson(P.discovery, {});
  const b = await launch(s);
  let last = 0;
  const pause = async () => {
    const wait = last + delay - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
  };
  const results = [];
  const assetUrls = [];
  const names = [];
  const props = [];
  const corpus = [];
  const seal = startSeal(out);
  // Sections named on pages not extracted in this run, to keep their names.
  const registry = [];
  for (const pg of s.pages) {
    if (only && pg.id === only || !only) continue;
    const old = readJson(P.extract(pg.id));
    for (const [name, sig] of Object.entries(old?.widths?.[1440]?.sigs || {})) registry.push({ name, sig: new Set(sig), page: pg.id });
  }
  try {
    for (const pg of s.pages.filter((p) => !only || p.id === only)) {
      const record = { id: pg.id, url: pg.url, at: new Date().toISOString(), widths: {} };
      let sections1440 = null;
      let stopped = null;
      for (const width of WIDTHS) {
        const ctx = await b.contextFor(width);
        const page = await ctx.newPage();
        try {
          await pause();
          const res = await open(page, pg.url);
          if (!res.ok) {
            stopped = res.problem;
            break;
          }
          const { hidden } = await settle(page);
          const w = { hidden };
          if (width === 1440) {
            sections1440 = await call(page, "findSections");
            const sigs = await call(page, "sectionSigs");
            const rename = matchSectionNames(sections1440, sigs, registry.filter((r) => r.page !== pg.id));
            await call(page, "renameSections", rename);
            sections1440 = sections1440.map((x) => ({ ...x, name: rename[x.name] ?? x.name }));
            w.sigs = Object.fromEntries(Object.entries(sigs).map(([k, v]) => [rename[k] ?? k, v]));
            w.sections = sections1440.map(({ name, box, tag, path }) => ({ name, box, tag, path, hidden: false }));
            for (const [name, sig] of Object.entries(w.sigs)) registry.push({ name, sig: new Set(sig), page: pg.id });
          } else {
            w.sections = await call(page, "resolveSections", sections1440);
          }
          const shotPath = P.shot(pg.id, width);
          mkdirSync(join(P.page(pg.id), String(width), "sections"), { recursive: true });
          w.shot = await shoot(page, shotPath);
          w.profiles = {};
          w.outlines = {};
          for (const sec of w.sections) {
            if (sec.hidden) continue;
            w.profiles[sec.name] = await call(page, "profile", { attr: "data-dc-ref", name: sec.name });
            w.outlines[sec.name] = await call(page, "outline", { attr: "data-dc-ref", name: sec.name });
          }
          w.stats = await call(page, "stats");
          w.uncovered = uncovered(w.sections.map((x) => x.box), Math.min(w.shot.pageHeight, w.shot.height));
          const img = decode(readFileSync(shotPath));
          for (const sec of w.sections) {
            if (!sec.box) continue;
            writeFileSync(P.sectionShot(pg.id, width, sec.name), encode(crop(img, 0, sec.box.y, width, sec.box.h)));
          }
          // Each image's average color, for its placeholder's fill.
          for (const o of Object.values(w.outlines)) for (const it of o?.items || []) if (it.box) it.avg = averageColor(img, it.box.x, it.box.y, it.box.w, it.box.h);
          // Blank stretches: an embed that never loaded, or empty space to ask about.
          const frames = (await call(page, "frames").catch(() => [])).filter((f) => f.visible && f.box);
          w.blanks = blankRuns(img, { minHeight: Math.max(500, Math.round(VIEWPORT[width] * 0.6)) }).map((run) => ({
            ...run,
            section: w.sections.find((x) => x.box && run.y >= x.box.y && run.y < x.box.y + x.box.h)?.name ?? null,
            embed: frames.some((f) => f.box.y < run.y + run.h && f.box.y + f.box.h > run.y),
          }));
          if (width === 1440) {
            record.states = await states(page);
            const css = await call(page, "cssFacts");
            writeFileSync(P.sourceHtml(pg.id), res.html);
            mkdirSync(P.sourceCss(pg.id), { recursive: true });
            const crossOrigin = [];
            let n = 0;
            for (const href of css.sheets) {
              const text = await fetchText(ctx, href);
              if (text == null) continue;
              writeFileSync(join(P.sourceCss(pg.id), `sheet-${++n}.css`), text);
              if (css.unreadable.includes(href)) crossOrigin.push({ href, ...parseCssText(text) });
            }
            css.inline.forEach((t, i) => t.trim() && writeFileSync(join(P.sourceCss(pg.id), `inline-${i + 1}.css`), t));
            record.css = { props: css.props, computed: css.computed, fontFaces: css.fontFaces, loaded: css.loaded, crossOrigin, unreadable: css.unreadable };
            for (const sheet of crossOrigin) {
              for (const [k, v] of Object.entries(sheet.props)) (record.css.props[k] ??= []).push(...v.map((x) => ({ ...x, sheet: sheet.href })));
              record.css.fontFaces.push(...sheet.fontFaces.map((f) => ({ ...f, sheet: sheet.href })));
            }
            const facts = await call(page, "facts");
            assetUrls.push(...facts.assets, ...css.sheets);
            names.push(...facts.classes, ...facts.ids);
            props.push(...Object.keys(record.css.props).map((p) => p.replace(/^--/, "")));
            const text = await call(page, "visibleText");
            writeFileSync(P.sourceText(pg.id), text);
            corpus.push(text, ...(facts.nameSources || []));
            record.title = facts.title;
            record.siteName = facts.siteName;
          }
          record.widths[width] = w;
        } finally {
          await ctx.close().catch(() => {});
        }
      }
      if (stopped) {
        record.problem = stopped;
        log(`extract: stopped at ${pg.id} (${pg.url}): ${stopped.reason}`);
      } else log(`extract: ${pg.id} done`);
      writeJson(P.extract(pg.id), record);
      results.push(record);
    }
  } finally {
    await b.browser.close().catch(() => {});
  }
  // What the scanner looks for in the deliverables, from discovery and extraction together.
  const sampledNames = [];
  for (const p of discovery.pages || []) {
    const f = readJson(P.sampled(p.id), {});
    sampledNames.push(...(f.classes || []), ...(f.ids || []));
    assetUrls.push(...(f.assets || []));
    corpus.push(f.text || "", ...(f.nameSources || []));
  }
  // Text of chosen pages extracted in an earlier run.
  for (const pg of s.pages) {
    if (results.some((r) => r.id === pg.id) || !existsSync(P.sourceText(pg.id))) continue;
    corpus.push(readFileSync(P.sourceText(pg.id), "utf8"));
  }
  const old = readJson(P.brand, {});
  const host = new URL(s.url).hostname;
  const allNames = [...new Set([...(old.allNames || []), ...names, ...sampledNames])];
  const allProps = [...new Set([...(old.allProps || []), ...props])];
  const titles = [...(discovery.pages || []).map((p) => p.title), ...results.map((r) => r.title)].filter(Boolean);
  const siteNames = [...(discovery.pages || []).map((p) => p.siteName), ...results.map((r) => r.siteName)].filter(Boolean);
  const terms = [...new Set([...(discovery.brandTerms || []), ...brandTerms({ host, titles, siteNames })])];
  writeJson(P.brand, {
    host,
    terms,
    hosts: sourceHosts(host, [...assetUrls, ...(old.assetUrls || [])]),
    names: distinctiveNames(allNames, terms),
    props: distinctiveNames(allProps, terms),
    properNames: properNames(corpus),
    allNames,
    allProps,
    assetUrls: [...new Set([...(old.assetUrls || []), ...assetUrls])].slice(0, 5000),
  });
  seal();
  return results;
}

export function summarize(results) {
  const lines = [];
  for (const r of results) {
    if (r.problem) {
      lines.push(`${r.id}: stopped, ${r.problem.reason}. Tell the user; offer another page of the site or skipping this one.`);
      continue;
    }
    lines.push(`${r.id}:`);
    for (const [w, d] of Object.entries(r.widths)) {
      const secs = d.sections.map((x) => (x.hidden ? `${x.name} (hidden)` : `${x.name} ${x.box.h}px`)).join(", ");
      lines.push(`  ${w}px: ${secs}${d.shot.truncated ? ` [screenshot cut at ${d.shot.height}px of ${d.shot.pageHeight}px]` : ""}`);
      if (d.hidden.length) lines.push(`    hidden for screenshots: ${d.hidden.map((h) => `${h.reason} ${h.box.w}x${h.box.h}`).join(", ")}`);
      for (const b of d.blanks || []) lines.push(`    BLANK: ${b.h}px of flat ${b.color} at y ${b.y}${b.section ? ` in ${b.section}` : ""}${b.embed ? ", where an embedded frame sits: it may not have loaded" : ""}. Ask the user how to treat it.`);
      if (d.uncovered.length) lines.push(`    not in any section: ${d.uncovered.map((g) => `y ${g.y}-${g.y + g.h}`).join(", ")}`);
    }
    const st = (r.states || []).filter((x) => x.hover && Object.keys(x.hover).length || x.focus && Object.keys(x.focus).length);
    lines.push(`  links and buttons: ${(r.states || []).length} looks, ${st.length} with hover or focus styles`);
  }
  return lines.join("\n");
}
