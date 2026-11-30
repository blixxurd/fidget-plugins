// Extraction: each chosen page at 1440 and 390 px. A full-page screenshot and one crop per
// section; each section's measurements and a brand-free outline of its content; the hover and
// focus styles of links and buttons; the CSS custom properties and @font-face rules, fetching
// the cross-origin stylesheets the page can't read itself. All of it goes to reference/.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { WIDTHS, call, launch, open, settle, shoot, states } from "./browser.mjs";
import { crop, decode, encode } from "./png.mjs";
import { distinctiveNames, sourceHosts } from "./scan.mjs";
import { DEFAULT_DELAY_MS } from "./discover.mjs";
import { loadSession, paths, readJson, writeJson } from "./session.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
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
            w.sections = sections1440.map(({ name, box, tag }) => ({ name, box, tag, hidden: false }));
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
            names.push(...facts.classes, ...facts.ids, ...Object.keys(record.css.props).map((p) => p.replace(/^--/, "")));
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
  }
  const old = readJson(P.brand, {});
  const host = new URL(s.url).hostname;
  const allNames = [...new Set([...(old.allNames || []), ...names, ...sampledNames])];
  writeJson(P.brand, {
    host,
    terms: discovery.brandTerms || old.terms || [],
    hosts: sourceHosts(host, [...assetUrls, ...(old.assetUrls || [])]),
    names: distinctiveNames(allNames, discovery.brandTerms || []),
    allNames,
    assetUrls: [...new Set([...(old.assetUrls || []), ...assetUrls])].slice(0, 5000),
  });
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
      if (d.uncovered.length) lines.push(`    not in any section: ${d.uncovered.map((g) => `y ${g.y}-${g.y + g.h}`).join(", ")}`);
    }
    const st = (r.states || []).filter((x) => x.hover && Object.keys(x.hover).length || x.focus && Object.keys(x.focus).length);
    lines.push(`  links and buttons: ${(r.states || []).length} looks, ${st.length} with hover or focus styles`);
  }
  return lines.join("\n");
}
