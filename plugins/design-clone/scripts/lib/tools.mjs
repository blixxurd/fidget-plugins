// The builder's measuring tools, so the skill never needs a script of its own:
//   info     what extraction recorded about a page or one section, read from reference/
//   pixel    colors at a point, or the runs of color along a row or column of a screenshot
//   measure  boxes, type, colors and line counts of elements, read live from the page
//   shot     a picture of a section, an element or a region: original, clone, or both
// Pictures go to reference/scratch/, never anywhere else.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { WIDTHS, call, launch, open, settle, shoot } from "./browser.mjs";
import { compare } from "./diff.mjs";
import { unseenLine } from "./extract.mjs";
import { sealedPages, sourcePageUrl } from "./net.mjs";
import { besides, crop, decode, encode, shrink } from "./png.mjs";
import { staticServer } from "./serve.mjs";
import { UsageError, loadSession, paths, readJson, localPath, localUrl } from "./session.mjs";

function pageOf(out, s, id) {
  sealedPages(out, s);
  const pg = (s.pages || []).find((p) => p.id === id) ?? (id ? null : s.pages?.[0]);
  if (!pg) throw new UsageError(`no chosen page "${id}"; chosen: ${(s.pages || []).map((p) => p.id).join(", ")}`);
  return pg;
}

function widthOf(w) {
  const n = Number(w || 1440);
  if (!WIDTHS.includes(n)) throw new UsageError(`--width must be ${WIDTHS.join(" or ")}`);
  return n;
}

const hex = (d, o) => "#" + [d[o], d[o + 1], d[o + 2]].map((v) => v.toString(16).padStart(2, "0")).join("");

// ---- info -------------------------------------------------------------------------------------

// A measured hover or focus look as info prints it; one that would hide its own text or icon
// (extraction marks it suspect) is not to be built.
export const stateLook = (o) => (o?.suspect ? `suspect (${o.suspect}), build no change` : Object.entries(o || {}).map(([k, v]) => `${k} ${v}`).join("; ") || "no change");

export function info(out, { page: pageId, section, width } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const pg = pageOf(out, s, pageId);
  const ext = readJson(P.extract(pg.id));
  if (!ext) throw new UsageError(`no extraction for ${pg.id}; run extract first`);
  if (ext.problem) return `${pg.id}: extraction stopped: ${ext.problem.reason}`;
  const lines = [];
  const widths = width ? [widthOf(width)] : WIDTHS;
  const skipped = s.skipped?.[pg.id] || {};
  if (!section) {
    lines.push(`${pg.id} (${pg.clonePath})`);
    for (const w of widths) {
      const d = ext.widths?.[w];
      if (!d) continue;
      lines.push(`  ${w}px: page ${d.shot?.pageHeight ?? "?"}px tall${d.shot?.truncated ? ` (captured to ${d.shot.height}px)` : ""}`);
      for (const x of d.sections) lines.push(`    ${x.name}: ${x.hidden ? "hidden at this width" : `y ${x.box.y}, ${x.box.w}x${x.box.h}`}${skipped[x.name] ? ` (skipped: ${skipped[x.name].reason})` : ""}`);
      for (const g of d.uncovered || []) lines.push(`    (no section covers y ${g.y} to ${g.y + g.h})`);
      for (const b of d.blanks || []) lines.push(`    BLANK ${b.h}px of flat ${b.color} at y ${b.y}${b.section ? ` in ${b.section}` : ""}${b.embed ? " (an embedded frame sits there)" : ""}${b.media ? ` (the page has ${b.media} images or SVGs there the screenshot doesn't show)` : ""}`);
      for (const u of d.unseen || []) lines.push(`    ${unseenLine(u)}`);
      if (d.hidden?.length) lines.push(`    hidden for screenshots: ${d.hidden.map((h) => `${h.reason} ${h.box.w}x${h.box.h} at y ${h.box.y}`).join(", ")}`);
    }
    const st = ext.states || [];
    if (st.length) lines.push(`  hover and focus measured on ${st.length} looks; dc info --section NAME shows a section's`);
    return lines.join("\n");
  }
  for (const w of widths) {
    const d = ext.widths?.[w];
    const sec = d?.sections.find((x) => x.name === section);
    if (!sec) throw new UsageError(`no section "${section}" at ${w}px; there are: ${(d?.sections || []).map((x) => x.name).join(", ")}`);
    if (sec.hidden) {
      lines.push(`${section} at ${w}px: hidden in the original at this width`);
      continue;
    }
    const pr = d.profiles?.[section];
    const ol = d.outlines?.[section];
    lines.push(`${section} at ${w}px: y ${sec.box.y}, ${sec.box.w}x${sec.box.h}; background ${pr?.bg ?? "?"}; padding ${(pr?.padding || []).join(" ")}`);
    lines.push(`  picture: ${P.sectionShot(pg.id, w, section)}`);
    if (pr?.counts) lines.push(`  holds: ${Object.entries(pr.counts).filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(", ") || "nothing counted"}`);
    for (const t of [...(pr?.texts || [])].sort((a, b) => b.chars - a.chars).slice(0, 12)) lines.push(`  ${t.tag}: ${t.size}px/${t.lineHeight ?? "normal"} ${t.weight} ${t.family}, ${t.color}, ${t.chars} chars`);
    if (pr?.radii && Object.keys(pr.radii).length) lines.push(`  radii: ${Object.entries(pr.radii).map(([k, n]) => `${k} x${n}`).join(", ")}`);
    if (pr?.shadows && Object.keys(pr.shadows).length) lines.push(`  shadows: ${Object.keys(pr.shadows).join(" | ")}`);
    if (ol?.row) lines.push(`  widest row: ${ol.row.count} across, ${ol.row.itemWidth}px each, gap ${ol.row.gap}px, ${ol.row.rows} row(s)`);
    for (const u of (d.unseen || []).filter((x) => x.section === section)) lines.push(`  ${unseenLine(u)}`);
    // A social link's own glyph is listed with the link below, not as an icon here.
    const links = (d.social?.[section] || []).map((l) => l.box).filter(Boolean);
    const inLink = (b) => links.some((l) => b.x >= l.x - 1 && b.y >= l.y - 1 && b.x + b.w <= l.x + l.w + 1 && b.y + b.h <= l.y + l.h + 1);
    const items = (ol?.items || []).filter((it) => !(it.kind === "icon" && it.box && inLink(it.box)));
    const logo = (it) => (it.logo ? ` (logo: assets/logo-mark.svg at ${it.w}x${it.h})` : "");
    for (const it of items.slice(0, 40)) {
      const where = it.box ? ` at ${it.box.x},${it.box.y}` : "";
      if (it.kind === "image" || it.kind === "video") lines.push(`  ${it.kind} ${it.w}x${it.h}${where}${it.avg ? `, average ${it.avg}` : ""}${logo(it)}`);
      else if (it.kind === "icon") lines.push(`  icon ${it.w}x${it.h}${where}, ${it.color ? `glyph color ${it.color}: a generic glyph that size and color` : "didn't show in the screenshot: leave its space empty"}`);
      else if (it.kind === "list") lines.push(`  list of ${it.items}`);
      else if (it.kind === "field") lines.push(`  field ${it.type} ${it.w}px wide`);
      else if (it.kind === "graphic") lines.push(`  graphic ${it.w}x${it.h}${where}${logo(it)}`);
      else lines.push(`  ${it.kind}: ${it.chars} chars${it.size ? `, ${it.size}px` : ""}${it.w ? `, ${it.w}x${it.h}` : ""}`);
    }
    if (items.length > 40) lines.push(`  and ${items.length - 40} more items`);
    // Social links: the plugin's standard icon at the measured size and color, linking to "#".
    for (const l of d.social?.[section] || []) {
      const look = l.hover === null ? (w === 1440 ? "hover not measured" : "hover as at 1440") : `hover ${stateLook(l.hover)}; focus ${stateLook(l.focus)}`;
      // The glyph and the link apart: the icon's own box and color, then the link's box and
      // background around it.
      const from = { style: " (its style)", screenshot: " (off the screenshot)" }[l.colorFrom] || "";
      lines.push(`  social ${l.name}: icon ${l.glyph.w}x${l.glyph.h}${l.iconBox ? ` at ${l.iconBox.x},${l.iconBox.y}` : ""}, icon color ${l.color ?? "?"}${from}; link ${l.box.w}x${l.box.h} at ${l.box.x},${l.box.y}${l.bg ? `, background ${l.bg}${l.radius && l.radius !== "0px" ? ` radius ${l.radius}` : ""}` : ", no background"}; ${look}. Use ${l.icon} with href="#"${l.standard ? "" : " (no standard icon for this platform: the generic one)"}`);
    }
    if (w === 1440) {
      const st = (ext.states || []).filter((x) => x.section === section);
      for (const x of st) {
        lines.push(`  ${x.kind} (${x.chars} chars): hover ${stateLook(x.hover)}; focus ${stateLook(x.focus)}`);
      }
      if (!st.length) lines.push("  no hover or focus measured in this section: build none");
    }
  }
  return lines.join("\n");
}

// ---- pixel ------------------------------------------------------------------------------------

function imageFor(out, pg, w, of) {
  const P = paths(out);
  const file = of === "clone" ? P.checkShot(pg.id, w) : P.shot(pg.id, w);
  if (!existsSync(file)) throw new UsageError(of === "clone" ? `no screenshot of the clone at ${w}px yet; run check first` : `no screenshot of ${pg.id} at ${w}px; run extract first`);
  return decode(readFileSync(file));
}

const nums = (v, n, what) => {
  const a = String(v ?? "").split(",").map((x) => Number(x.trim()));
  if (a.length !== n || a.some((x) => !Number.isFinite(x))) throw new UsageError(`${what} takes ${n} numbers separated by commas`);
  return a;
};

// Runs of one color along a line: "0-119 #ffffff | 120-131 #1a1a1a | ...".
function runs(img, { row, col, tolerance = 8 }) {
  const out = [];
  const len = row !== undefined ? img.width : img.height;
  let start = 0, color = null;
  const at = (i) => (row !== undefined ? (row * img.width + i) * 4 : (i * img.width + col) * 4);
  const near = (o, c) => Math.abs(img.data[o] - c[0]) + Math.abs(img.data[o + 1] - c[1]) + Math.abs(img.data[o + 2] - c[2]) <= tolerance * 3;
  for (let i = 0; i <= len; i++) {
    const o = i < len ? at(i) : -1;
    if (i < len && color && near(o, color)) continue;
    if (color) out.push(`${start}-${i - 1} ${hex(img.data, at(start))}`);
    if (i < len) {
      start = i;
      color = [img.data[o], img.data[o + 1], img.data[o + 2]];
    }
  }
  return out;
}

export function pixel(out, { page: pageId, width, of = "original", at, row, col } = {}) {
  const s = loadSession(out);
  const pg = pageOf(out, s, pageId);
  const w = widthOf(width);
  const img = imageFor(out, pg, w, of);
  const lines = [];
  if (at && at !== true) {
    const [x, y] = nums(at, 2, "--at");
    if (x < 0 || y < 0 || x >= img.width || y >= img.height) throw new UsageError(`--at ${x},${y} is outside the ${img.width}x${img.height} screenshot`);
    const o = (Math.round(y) * img.width + Math.round(x)) * 4;
    const area = crop(img, x - 2, y - 2, 5, 5);
    const sum = [0, 0, 0];
    for (let i = 0; i < area.data.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += area.data[i + k];
    const n = area.data.length / 4;
    lines.push(`${of} ${w}px at ${x},${y}: ${hex(img.data, o)} (5x5 average ${"#" + sum.map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("")})`);
  }
  if (row !== undefined && row !== true) {
    const y = Number(row);
    if (!(y >= 0 && y < img.height)) throw new UsageError(`--row ${row} is outside the screenshot (0-${img.height - 1})`);
    const r = runs(img, { row: Math.round(y) });
    lines.push(`${of} ${w}px row ${y}, ${r.length} runs: ${r.slice(0, 60).join(" | ")}${r.length > 60 ? " | ..." : ""}`);
  }
  if (col !== undefined && col !== true) {
    const x = Number(col);
    if (!(x >= 0 && x < img.width)) throw new UsageError(`--col ${col} is outside the screenshot (0-${img.width - 1})`);
    const r = runs(img, { col: Math.round(x) });
    lines.push(`${of} ${w}px column ${x}, ${r.length} runs: ${r.slice(0, 60).join(" | ")}${r.length > 60 ? " | ..." : ""}`);
  }
  if (!lines.length) throw new UsageError("pixel needs --at X,Y, --row Y or --col X");
  return lines.join("\n");
}

// ---- live pages: measure and shot -------------------------------------------------------------

// Opens the original or the clone at a width, with its sections marked, and runs fn(page, attr).
async function live(out, pg, w, of, fn) {
  const s = loadSession(out);
  const P = paths(out);
  const b = await launch(s);
  let server = null;
  try {
    const ctx = await b.contextFor(w, { clone: of === "clone" });
    const page = await ctx.newPage();
    if (of === "clone") {
      // Only ever this machine.
      let base = localUrl(s.cloneUrl);
      if (!base) {
        server = await staticServer(P.root);
        base = server.url;
      }
      const url = new URL(String(localPath(pg.clonePath) ?? "").replace(/^\//, ""), base.endsWith("/") ? base : base + "/").toString();
      const res = await page.goto(url, { waitUntil: "load", timeout: 30000 }).catch((e) => ({ error: e }));
      if (res?.error || (res && res.status() >= 400)) throw new Error(`the clone page ${url} did not load`);
      await settle(page);
      return await fn(page, "data-dc-section");
    }
    const ext = readJson(P.extract(pg.id));
    // The address comes from the sealed source file, never from the session.
    const res = await open(page, sourcePageUrl(out, pg.id));
    if (!res.ok) return { stopped: res.problem };
    await settle(page);
    await call(page, "resolveSections", (ext?.widths?.[1440]?.sections || []).filter((x) => x.path));
    return await fn(page, "data-dc-ref");
  } finally {
    await b.browser.close().catch(() => {});
    if (server) await server.close();
  }
}

export async function measure(out, { page: pageId, width, of = "original", section, selector, limit } = {}) {
  const s = loadSession(out);
  const pg = pageOf(out, s, pageId);
  const w = widthOf(width);
  if (!["original", "clone"].includes(of)) throw new UsageError("--of must be original or clone");
  const r = await live(out, pg, w, of, (page, attr) => call(page, "measureEls", { attr, name: section, selector, limit: Number(limit) || 60 }));
  if (r.stopped) return { code: 3, text: `stopped: ${r.stopped.reason}` };
  if (r.error) throw new UsageError(r.error);
  const lines = [`${of} ${pg.id} ${w}px${section ? ` ${section}` : ""}${selector ? ` "${selector}"` : ""}: ${r.count} visible element${r.count === 1 ? "" : "s"}`];
  for (const e of r.elements) {
    const parts = [`${e.tag} ${e.box.x},${e.box.y} ${e.box.w}x${e.box.h}`];
    if (e.font) parts.push(`${e.font}, ${e.color}${e.lines ? `, ${e.lines} line${e.lines === 1 ? "" : "s"}` : ""}, ${e.chars} chars`);
    if (e.background) parts.push(`bg ${e.background}`);
    if (e.border) parts.push(`border ${e.border}`);
    if (e.radius) parts.push(`radius ${e.radius}`);
    if (e.padding !== "0px 0px 0px 0px") parts.push(`padding ${e.padding}`);
    if (e.margin !== "0px 0px 0px 0px") parts.push(`margin ${e.margin}`);
    if (e.gap) parts.push(e.gap);
    if (e.shadow) parts.push(`shadow ${e.shadow}`);
    lines.push(`  ${parts.join("; ")}`);
  }
  return { code: 0, text: lines.join("\n") };
}

const slug = (x) => String(x).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "x";

export async function shot(out, { page: pageId, width, of = "both", section, selector, region, scale } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const pg = pageOf(out, s, pageId);
  const w = widthOf(width);
  if (!["original", "clone", "both"].includes(of)) throw new UsageError("--of must be original, clone or both");
  if (!section && !region && !selector) throw new UsageError("shot needs --section NAME, --selector CSS or --region X,Y,W,H");
  const ext = readJson(P.extract(pg.id));
  if (!ext?.widths?.[w]) throw new UsageError(`no extraction of ${pg.id} at ${w}px; run extract first`);
  const sides = of === "both" ? ["original", "clone"] : [of];
  const pics = {};
  for (const side of sides) {
    let img, box;
    if (side === "clone") {
      // The clone is captured fresh, so the picture shows the files as they are now.
      const file = join(P.scratch, "shots", `clone-${pg.id}-${w}.png`);
      mkdirSync(dirname(file), { recursive: true });
      const r = await live(out, pg, w, "clone", async (page, attr) => {
        await shoot(page, file);
        return { box: region ? null : await call(page, "boxOf", { attr, name: section, selector }) };
      });
      img = decode(readFileSync(file));
      box = r.box;
      if (!region && !box) throw new UsageError(`the clone has no visible ${selector ? `"${selector}"` : ""}${section ? ` in section ${section}` : ""} at ${w}px`);
    } else {
      img = decode(readFileSync(P.shot(pg.id, w)));
      if (selector) {
        const r = await live(out, pg, w, "original", (page, attr) => call(page, "boxOf", { attr, name: section, selector }));
        if (r?.stopped) return { code: 3, text: `stopped: ${r.stopped.reason}` };
        box = r;
        if (!box) throw new UsageError(`the original has no visible "${selector}"${section ? ` in section ${section}` : ""} at ${w}px`);
      } else if (section) {
        const sec = ext.widths[w].sections.find((x) => x.name === section);
        if (!sec || sec.hidden) throw new UsageError(`no visible section "${section}" in the original at ${w}px`);
        box = sec.box;
      }
    }
    if (region && region !== true) {
      const [x, y, rw, rh] = nums(region, 4, "--region");
      box = { x, y, w: rw, h: rh };
    }
    pics[side] = crop(img, box.x, box.y, box.w, box.h);
  }
  const label = slug([section, selector, region].filter((x) => x && x !== true).join("-"));
  const file = join(P.scratch, "shots", `${pg.id}-${w}-${label}-${of}.png`);
  mkdirSync(dirname(file), { recursive: true });
  let pic;
  if (of === "both") {
    const a = pics.original, c = pics.clone;
    const d = compare(a, c);
    pic = besides([a, c, d.image]);
    const k = Number(scale) || Math.min(1, 1800 / pic.width, 2400 / pic.height);
    writeFileSync(file, encode(shrink(pic, k)));
    return { code: 0, text: `original | clone | diff, ${d.score}% match: ${file}` };
  }
  pic = pics[of];
  const k = Number(scale) || Math.min(1, 1800 / pic.width, 2400 / pic.height);
  writeFileSync(file, encode(shrink(pic, k)));
  return { code: 0, text: `${of}: ${file}` };
}
