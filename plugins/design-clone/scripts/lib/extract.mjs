// Extraction: each chosen page at 1440 and 390 px. A full-page screenshot and one crop per
// section; each section's measurements and a brand-free outline of its content, with each
// image's average color; the hover and focus styles of links and buttons; blank stretches
// (an embed that never loaded); the CSS custom properties and @font-face rules, fetching the
// cross-origin stylesheets the page can't read itself; the page's visible text and the names
// it uses, for the scanner. All of it goes to reference/, sealed (seal.mjs).
import { existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { WIDTHS, call, launch, open, settle, shoot, states } from "./browser.mjs";
import { averageColor, blankRuns, crop, decode, encode } from "./png.mjs";
import { luminance, parseColor } from "./color.mjs";
import { brandTerms, distinctiveNames, properNames, sourceHosts } from "./scan.mjs";
import { checkAddress, sealedPages, sourcePageUrl, trustedSource } from "./net.mjs";
import { startSeal } from "./seal.mjs";
import { backdropOf, copyIcons, inkColor, ownPlatform, socialOf } from "./social.mjs";
import { DEFAULT_DELAY_MS } from "./discover.mjs";
import { jaccard } from "./templates.mjs";
import { loadSession, paths, readJson, writeFile, writeJson } from "./session.mjs";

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

// A stylesheet's text: from Chrome's own response when the page loaded it, which is nearly
// always. Otherwise fetched once more, only from a public address (net.mjs checkAddress) and
// without following redirects, so it can never be steered to this machine or the local
// network.
async function sheetText(ctx, responses, url) {
  try {
    const r = responses.get(url);
    if (r) {
      const body = await r.body();
      return body.length > MAX_CSS_BYTES ? null : body.toString("utf8");
    }
    if (!(await checkAddress(url)).ok) return null;
    const f = await ctx.request.get(url, { timeout: 20000, failOnStatusCode: false, maxRedirects: 0 });
    if (f.status() >= 300) return null;
    const body = await f.body();
    return body.length > MAX_CSS_BYTES ? null : body.toString("utf8");
  } catch {
    return null;
  }
}

// A run stops starting new pages after this long, so one command stays well inside the
// 10-minute limit on a command; the next run carries on with the pages left.
export const EXTRACT_BUDGET_MS = 240000;

// The chosen pages extraction has not reached yet. A page that stopped at a challenge counts
// as reached: it is not tried again unless asked for by name.
export function pagesLeft(out) {
  const s = loadSession(out);
  const P = paths(out);
  return (s.pages || []).filter((pg) => !s.skippedPages?.[pg.id] && !readJson(P.extract(pg.id)));
}

export async function extract(out, { only, delay = DEFAULT_DELAY_MS, log = console.log, budgetMs = EXTRACT_BUDGET_MS } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  if (!s.pages?.length) throw new Error("no pages chosen yet; run choose first");
  // Refuses at once, before the browser starts or an id names a file, when reference/source.json
  // was edited or session.json lists a page it doesn't.
  sealedPages(out, s);
  if (only && !s.pages.some((p) => p.id === only)) throw new Error(`no chosen page "${only}"; chosen: ${s.pages.map((p) => p.id).join(", ")}`);
  const todo = only ? s.pages.filter((p) => p.id === only) : pagesLeft(out);
  const started = Date.now();
  const discovery = readJson(P.discovery, {});
  const b = await launch(s);
  let last = 0;
  const pause = async () => {
    const wait = last + delay - Date.now();
    if (wait > 0) await sleep(wait);
    last = Date.now();
  };
  const results = [];
  // Everything written is sealed even when the run fails or is cut short, page by page and
  // again at the end; an unsealed file would read as an edit made outside the scripts.
  let seal = startSeal(out);
  // Sections named on pages extracted before this run, to keep their names.
  const registry = [];
  for (const pg of s.pages) {
    if (todo.includes(pg)) continue;
    const old = readJson(P.extract(pg.id));
    for (const [name, sig] of Object.entries(old?.widths?.[1440]?.sigs || {})) registry.push({ name, sig: new Set(sig), page: pg.id });
  }
  try {
    for (const pg of todo) {
      if (results.length && Date.now() - started > budgetMs) break;
      // The address comes from the sealed source file, never from the session.
      const url = sourcePageUrl(out, pg.id);
      const record = { id: pg.id, url, at: new Date().toISOString(), widths: {} };
      const pageFacts = { names: [], props: [], assets: [], nameSources: [], title: null, siteName: null };
      let sections1440 = null;
      let stopped = null;
      for (const width of WIDTHS) {
        const ctx = await b.contextFor(width);
        const page = await ctx.newPage();
        // The stylesheets as Chrome loaded them, so none is fetched again from Node: keyed by
        // every address of a redirect chain.
        const sheetResponses = new Map();
        page.on("response", (r) => {
          if (r.request().resourceType() !== "stylesheet" || r.status() >= 300) return;
          for (let q = r.request(); q; q = q.redirectedFrom()) sheetResponses.set(q.url(), r);
        });
        try {
          await pause();
          const res = await open(page, url);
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
          // A section below the part of the page the screenshot holds can't be compared: it is
          // marked as not captured and treated like a hidden one; one cut by the end is trimmed.
          for (const sec of w.sections) {
            if (!sec.box || sec.hidden) continue;
            if (sec.box.y >= w.shot.height) Object.assign(sec, { hidden: true, uncaptured: true });
            else if (sec.box.y + sec.box.h > w.shot.height) sec.box = { ...sec.box, h: w.shot.height - sec.box.y, trimmed: true };
          }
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
          backdropLight(w.stats, img);
          for (const sec of w.sections) {
            if (!sec.box || sec.uncaptured || sec.box.h < 1) continue;
            writeFile(P.sectionShot(pg.id, width, sec.name), encode(crop(img, 0, sec.box.y, width, sec.box.h)));
          }
          // Each image's average color, for its placeholder's fill; each icon's glyph color.
          for (const o of Object.values(w.outlines)) {
            for (const it of o?.items || []) {
              if (!it.box) continue;
              if (it.kind === "icon") it.color = iconColor(img, it.box);
              else it.avg = averageColor(img, it.box.x, it.box.y, it.box.w, it.box.h);
            }
          }
          // Blank stretches: an embed that never loaded, or empty space to ask about.
          const frames = (await call(page, "frames").catch(() => [])).filter((f) => f.visible && f.box);
          w.blanks = blankRuns(img, { minHeight: Math.max(500, Math.round(VIEWPORT[width] * 0.6)) }).map((run) => ({
            ...run,
            section: w.sections.find((x) => x.box && run.y >= x.box.y && run.y < x.box.y + x.box.h)?.name ?? null,
            embed: frames.some((f) => f.box.y < run.y + run.h && f.box.y + f.box.h > run.y),
          }));
          // Rows of images or SVGs the page has but the screenshot shows blank: a carousel, a
          // lazy row, an animation that never ran. The builder makes placeholder boxes there.
          w.unseen = unseenRows(img, w.sections, await call(page, "sectionMedia", { attr: "data-dc-ref" }));
          for (const b of w.blanks) {
            const inside = w.unseen.filter((u) => u.y < b.y + b.h && u.y + u.h > b.y);
            if (inside.length) b.media = inside.reduce((n, u) => n + u.count, 0);
          }
          if (width === 1440) {
            record.states = await states(page);
            const css = await call(page, "cssFacts");
            writeFile(P.sourceHtml(pg.id), res.html);
            mkdirSync(P.sourceCss(pg.id), { recursive: true });
            const crossOrigin = [];
            let n = 0;
            for (const href of css.sheets) {
              const text = await sheetText(ctx, sheetResponses, href);
              if (text == null) continue;
              writeFile(join(P.sourceCss(pg.id), `sheet-${++n}.css`), text);
              if (css.unreadable.includes(href)) crossOrigin.push({ href, ...parseCssText(text) });
            }
            css.inline.forEach((t, i) => t.trim() && writeFile(join(P.sourceCss(pg.id), `inline-${i + 1}.css`), t));
            record.css = { props: css.props, computed: css.computed, fontFaces: css.fontFaces, loaded: css.loaded, crossOrigin, unreadable: css.unreadable };
            for (const sheet of crossOrigin) {
              for (const [k, v] of Object.entries(sheet.props)) (record.css.props[k] ??= []).push(...v.map((x) => ({ ...x, sheet: sheet.href })));
              record.css.fontFaces.push(...sheet.fontFaces.map((f) => ({ ...f, sheet: sheet.href })));
            }
            const facts = await call(page, "facts");
            pageFacts.assets.push(...facts.assets, ...css.sheets);
            pageFacts.names.push(...facts.classes, ...facts.ids);
            pageFacts.props.push(...Object.keys(record.css.props).map((p) => p.replace(/^--/, "")));
            pageFacts.nameSources.push(...(facts.nameSources || []));
            pageFacts.title = facts.title;
            pageFacts.siteName = facts.siteName;
            const text = await call(page, "visibleText");
            writeFile(P.sourceText(pg.id), text);
            record.title = facts.title;
            record.siteName = facts.siteName;
          }
          // Social links: platform, icon size, color and measured hover; never the address.
          w.social = await socialOf(page, w.sections, { states: width === 1440 ? record.states : [], img, own: ownPlatform(pg.url) });
          record.widths[width] = w;
        } catch (e) {
          // A page whose own markup breaks the reading code is left out with a note, and the
          // run goes on with the others.
          stopped = { stop: true, kind: "read-error", reason: `reading ${pg.id} (${url}) at ${width} px failed (${String(e.message || e).split("\n")[0].slice(0, 160)}); left out` };
          break;
        } finally {
          await ctx.close().catch(() => {});
        }
      }
      if (stopped) {
        record.problem = stopped;
        log(`extract: stopped at ${pg.id} (${pg.url}): ${stopped.reason}`);
      } else log(`extract: ${pg.id} done`);
      // The plugin's own icon for each platform found, into the clone's assets/social/.
      record.socialIcons = copyIcons(P.root, Object.values(record.widths).flatMap((w) => Object.values(w.social || {}).flat().map((l) => l.platform)), ownPlatform(pg.url));
      writeJson(P.extract(pg.id), record);
      // What the scanner needs from this page, kept with it, so brand.json can be rebuilt from
      // every page however many runs extraction took.
      writeJson(join(P.page(pg.id), "facts.json"), pageFacts);
      seal();
      seal = startSeal(out);
      results.push(record);
    }
  } finally {
    await b.browser.close().catch(() => {});
    try {
      writeBrand(out);
    } finally {
      seal();
    }
  }
  return results;
}

// An icon's color, read off the screenshot like a social glyph's: the commonest color in its
// box that stands apart from what is round it. An average would blend the glyph into its
// ground. Null when nothing stands out: the icon didn't show.
export function iconColor(img, box) {
  const back = backdropOf(img, box, box, null);
  return back ? inkColor(img, box, back) : null;
}

// Text on a picture (a band with a background image, a hero photo): how light the background
// under it is, read off the screenshot. For each kept box, the pixels that aren't close to the
// text's own color, their median luminance; the color's other text on pictures takes the
// average of its boxes. A box the screenshot doesn't hold falls back to the computed
// background.
export function backdropLight(stats, img) {
  for (const [color, c] of Object.entries(stats?.colors || {})) {
    if (!c.bgSamples?.length) continue;
    const text = parseColor(color);
    let sum = 0, n = 0;
    for (const s of c.bgSamples) {
      const lum = boxLuminance(img, s, text) ?? s.fallback;
      sum += lum * s.chars;
      n += s.chars;
    }
    const avg = n ? sum / n : 1;
    c.bgLum = (c.bgLum || 0) + avg * (c.bgPendingChars || n);
    c.onPicture = c.bgPendingChars || n;
    delete c.bgSamples;
    delete c.bgPendingChars;
  }
  return stats;
}

function boxLuminance(img, box, text) {
  const x0 = Math.max(0, Math.round(box.x)), y0 = Math.max(0, Math.round(box.y));
  const x1 = Math.min(img.width, Math.round(box.x + box.w)), y1 = Math.min(img.height, Math.round(box.y + box.h));
  if (x1 - x0 < 2 || y1 - y0 < 2) return null;
  const step = Math.max(1, Math.round(Math.sqrt(((x1 - x0) * (y1 - y0)) / 6000)));
  const lums = [];
  for (let y = y0; y < y1; y += step) {
    for (let x = x0; x < x1; x += step) {
      const i = (y * img.width + x) * 4;
      const p = { r: img.data[i], g: img.data[i + 1], b: img.data[i + 2] };
      if (text && Math.hypot(p.r - text.r, p.g - text.g, p.b - text.b) < 90) continue;
      lums.push(luminance(p));
    }
  }
  if (lums.length < 20) return null;
  lums.sort((a, b) => a - b);
  return lums[Math.floor(lums.length / 2)];
}

// Rows of a section's images and SVGs (two or more, side by side) where the screenshot is one
// flat color across the section's width: the page has them, the picture doesn't show them.
export function unseenRows(img, sections, media) {
  const rows = [];
  for (const sec of sections || []) {
    if (!sec.box || sec.hidden || sec.uncaptured) continue;
    const list = (media?.[sec.name] || []).filter((m) => m.y >= 0 && m.y + m.h <= img.height).sort((a, b) => a.y + a.h / 2 - (b.y + b.h / 2));
    const groups = [];
    for (const m of list) {
      const cy = m.y + m.h / 2;
      const g = groups.find((q) => Math.abs(q.cy - cy) <= Math.max(12, m.h / 2));
      if (g) g.items.push(m);
      else groups.push({ cy, items: [m] });
    }
    for (const g of groups) {
      if (g.items.length < 2) continue;
      const y = Math.min(...g.items.map((m) => m.y)), y1 = Math.max(...g.items.map((m) => m.y + m.h));
      const x = Math.max(0, sec.box.x), x1 = Math.min(img.width, sec.box.x + sec.box.w);
      const color = flatColor(img, x, y, x1 - x, y1 - y);
      if (!color) continue;
      const sizes = new Map(), kinds = new Set();
      for (const m of g.items) {
        sizes.set(`${m.w}x${m.h}`, (sizes.get(`${m.w}x${m.h}`) || 0) + 1);
        kinds.add(m.kind);
      }
      rows.push({ section: sec.name, x, y, w: x1 - x, h: y1 - y, count: g.items.length, kinds: [...kinds].sort(), sizes: [...sizes].map(([s, n]) => ({ size: s, n })), color });
    }
  }
  return rows;
}

// The color a stretch of the screenshot is, when it is one color throughout; else null.
function flatColor(img, x, y, w, h, tolerance = 8) {
  if (w < 2 || h < 2) return null;
  const at = (px, py) => (py * img.width + px) * 4;
  const o = at(x, y);
  const first = [img.data[o], img.data[o + 1], img.data[o + 2]];
  for (let py = y; py < y + h; py += 2) {
    for (let px = x; px < x + w; px += 2) {
      const i = at(px, py);
      for (let c = 0; c < 3; c++) if (Math.abs(img.data[i + c] - first[c]) > tolerance) return null;
    }
  }
  return "#" + first.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// How extract's summary and dc info put such a row.
export function unseenLine(u) {
  const kinds = u.kinds.map((k) => ({ image: "images", svg: "SVGs", video: "videos", canvas: "canvases" })[k] || k).join(" and ");
  return `UNSEEN: a row of ${u.count} ${kinds} in ${u.section} at y ${u.y} (${u.sizes.map((s) => `${s.size}${s.n > 1 ? ` x${s.n}` : ""}`).join(", ")}) that the screenshot shows as flat ${u.color}: a carousel, lazy loading or an animation that never ran. Build a row of ${u.count} placeholder boxes of those sizes there, and list it in the review.`;
}

// brand.json: what the scanner looks for in the deliverables, from discovery and every
// extracted page together.
export function writeBrand(out) {
  const s = loadSession(out);
  const P = paths(out);
  const discovery = readJson(P.discovery, {});
  const assetUrls = [], names = [], props = [], corpus = [], titles = [], siteNames = [];
  for (const p of discovery.pages || []) {
    const f = readJson(P.sampled(p.id), {});
    names.push(...(f.classes || []), ...(f.ids || []));
    assetUrls.push(...(f.assets || []));
    corpus.push(f.text || "", ...(f.nameSources || []));
    titles.push(p.title);
    siteNames.push(p.siteName);
  }
  const pagesDir = join(P.ref, "pages");
  const ids = existsSync(pagesDir) ? readdirSync(pagesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  for (const id of ids) {
    const f = readJson(join(P.page(id), "facts.json"));
    if (!f) continue;
    names.push(...f.names);
    props.push(...f.props);
    assetUrls.push(...f.assets);
    corpus.push(...f.nameSources);
    titles.push(f.title);
    siteNames.push(f.siteName);
    if (existsSync(P.sourceText(id))) corpus.push(readFileSync(P.sourceText(id), "utf8"));
  }
  // The brand's host from the sealed source, so editing session.json can't steer the scan.
  const host = new URL(trustedSource(out).url).hostname;
  const allNames = [...new Set(names)];
  const allProps = [...new Set(props)];
  const terms = [...new Set([...(discovery.brandTerms || []), ...brandTerms({ host, titles: titles.filter(Boolean), siteNames: siteNames.filter(Boolean) })])];
  writeJson(P.brand, {
    host,
    terms,
    hosts: sourceHosts(host, assetUrls),
    names: distinctiveNames(allNames, terms),
    props: distinctiveNames(allProps, terms),
    properNames: properNames(corpus),
    allNames,
    allProps,
    assetUrls: [...new Set(assetUrls)].slice(0, 5000),
  });
}

export function summarize(results) {
  const lines = [];
  for (const r of results) {
    if (r.problem?.kind === "read-error") {
      // The note names the page and its address, so the failure is never put on another page.
      lines.push(`${r.id}: not read, ${r.problem.reason}. Carry on with the other pages, and report it in the review.`);
    } else if (r.problem) {
      lines.push(`${r.id} (${r.url}): stopped, ${r.problem.reason}. Never try to get past it: carry on with the other pages, and report it in the review.`);
      continue;
    }
    lines.push(`${r.id}:`);
    for (const [w, d] of Object.entries(r.widths)) {
      const secs = d.sections.map((x) => (x.uncaptured ? `${x.name} (below the screenshot, left out)` : x.hidden ? `${x.name} (hidden)` : `${x.name} ${x.box.h}px`)).join(", ");
      lines.push(`  ${w}px: ${secs}${d.shot.truncated ? ` [screenshot cut at ${d.shot.height}px of ${d.shot.pageHeight}px]` : ""}`);
      if (d.hidden.length) lines.push(`    hidden for screenshots: ${d.hidden.map((h) => `${h.reason} ${h.box.w}x${h.box.h}`).join(", ")}`);
      for (const b of d.blanks || []) lines.push(`    BLANK: ${b.h}px of flat ${b.color} at y ${b.y}${b.section ? ` in ${b.section}` : ""}${b.embed ? ", where an embedded frame sits: it may not have loaded" : ""}${b.media ? `, where the page has ${b.media} images or SVGs the screenshot doesn't show. Build the placeholder boxes of the UNSEEN rows below there, on a plain box of that size and color, and list it in the review.` : ". Build a plain box of that size and color in its place, and list it in the review."}`);
      for (const u of d.unseen || []) lines.push(`    ${unseenLine(u)}`);
      if (d.uncovered.length) lines.push(`    not in any section: ${d.uncovered.map((g) => `y ${g.y}-${g.y + g.h}`).join(", ")}`);
    }
    const st = (r.states || []).filter((x) => x.hover && Object.keys(x.hover).length || x.focus && Object.keys(x.focus).length);
    const suspect = (r.states || []).filter((x) => x.hover?.suspect || x.focus?.suspect).length;
    lines.push(`  links and buttons: ${(r.states || []).length} looks, ${st.length} with hover or focus styles${suspect ? ` (${suspect} suspect: they would hide their own text or icon; dc info says so, and build no change for them)` : ""}`);
  }
  return lines.join("\n");
}
