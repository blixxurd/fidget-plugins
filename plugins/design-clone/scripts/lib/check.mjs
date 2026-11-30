// The self-check, run before a section is shown to the user and again at the end: the clone
// screenshotted at the same width as the original, a pixel-diff score per section (and per
// slice of a tall section), the measured values compared, and the brand and code scan over
// the deliverables. Each section gets one picture to look at: original | clone | diff.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { VIEWPORT_HEIGHT, WIDTHS, call, launch, settle, shoot } from "./browser.mjs";
import { compare } from "./diff.mjs";
import { compareProfiles, swapMap } from "./measure.mjs";
import { besides, crop, decode, encode, shrink } from "./png.mjs";
import { formatFindings, scanFolder, textShingles } from "./scan.mjs";
import { ICON_DIR, PLATFORMS, PLATFORM_WORDS, backdropOf, inkColor } from "./social.mjs";
import { contrast, formatColor, parseColor } from "./color.mjs";
import { sealedPages } from "./net.mjs";
import { verify } from "./seal.mjs";
import { staticServer } from "./serve.mjs";
import { loadSession, paths, readJson, saveSession, withLock, writeJson, localPath, localUrl } from "./session.mjs";
import { createHash } from "node:crypto";

// What the scanner needs: brand.json plus the source's text, CSS and HTML, read from every
// page folder in reference/pages/ (not only the pages chosen now: choosing again after an
// extraction must not take pages out of the comparison), and the pages discovery read.
export function brandFor(out) {
  const P = paths(out);
  const brand = readJson(P.brand, {});
  const sourceCss = [], sourceHtml = [], sourceText = [];
  const pagesDir = join(P.ref, "pages");
  const ids = existsSync(pagesDir) ? readdirSync(pagesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name) : [];
  for (const id of ids) {
    if (existsSync(P.sourceHtml(id))) sourceHtml.push(readFileSync(P.sourceHtml(id), "utf8"));
    if (existsSync(P.sourceText(id))) sourceText.push(readFileSync(P.sourceText(id), "utf8"));
    const dir = P.sourceCss(id);
    if (existsSync(dir)) for (const f of readdirSync(dir)) sourceCss.push(readFileSync(join(dir, f), "utf8"));
  }
  const sampledDir = join(P.ref, "discovery");
  if (existsSync(sampledDir)) {
    for (const f of readdirSync(sampledDir).filter((x) => x.endsWith(".json"))) {
      const x = readJson(join(sampledDir, f));
      if (x?.text) sourceText.push(x.text);
    }
  }
  return { ...brand, sourceCss, sourceHtml, sourceText, exempt: exemptions(brand) };
}

// What the plugin itself supplies and a clone may use whatever the source says: the standard
// social icons and the platforms' names. A platform that is the source itself (cloning a
// platform's own site) is not exempt.
export function exemptions(brand = {}) {
  const own = new Set((brand.terms || []).map((t) => t.replace(/\s+/g, "")));
  const isOwn = (key) => {
    const p = PLATFORMS[key];
    return own.has(key) || Boolean(p && (own.has(p.name.toLowerCase().replace(/\s+/g, "")) || p.hosts.some((h) => own.has(h.split(".")[0]))));
  };
  const markup = [];
  if (existsSync(ICON_DIR)) {
    for (const f of readdirSync(ICON_DIR).filter((x) => x.endsWith(".svg") && !isOwn(x.replace(/\.svg$/, "")))) {
      for (const m of readFileSync(join(ICON_DIR, f), "utf8").matchAll(/\sd="([^"]+)"/g)) markup.push(m[1]);
    }
  }
  return { words: PLATFORM_WORDS.filter((w) => !own.has(String(w).toLowerCase().replace(/\s+/g, ""))), markup };
}

// The user's exceptions: findings they looked at and said are not copies (dc allow).
export function allowList(out) {
  return readJson(join(paths(out).ref, "allow.json"), []);
}

// scan(out) -> findings: the deliverables scanned, minus the user's exceptions, plus any change
// to reference/ that the scripts didn't make.
export function scan(out) {
  const brand = brandFor(out);
  brand.textShingles = textShingles(brand.sourceText || []);
  brand.allow = allowList(out);
  const findings = scanFolder(paths(out).root, brand);
  for (const p of verify(out)) findings.push({ file: p.file, line: 0, kind: "reference-changed", match: p.problem });
  return findings;
}

// When a section is done: the bar the self-check holds each section to before the run moves
// on. All four, at both widths:
//   layout      at least 90% of 8x8 blocks match, with the original's photos and videos
//               masked out of both sides. Blocks forgive anti-aliasing, one-pixel shifts and
//               glyph shapes, so placeholder text of the right size and color in the right place
//               passes; photos are masked because their placeholders are flat boxes by design.
//               Icons are not: their glyph placeholders should line up.
//   height      within 3% of the original, or 16 px for a short section.
//   differences at most 2 measured differences left (type styles, radii, counts).
//   rounds      after 4 checks of a section the run moves on whatever the score, and the
//               review says what still differs.
export const PASS = { layout: 90, heightPct: 0.03, heightPx: 16, differences: 2, rounds: 4 };

export function passes(x, origHeight) {
  if (!x || x.score === undefined) return false;
  const tolerance = Math.max(PASS.heightPx, Math.round(origHeight * PASS.heightPct));
  return (x.layout ?? x.coarse) >= PASS.layout && Math.abs(x.heightDelta || 0) <= tolerance && (x.differences || []).length <= PASS.differences;
}

// The original's images, as boxes inside a section, painted the same flat grey on both sides.
function maskImages(img, rects) {
  const out = { width: img.width, height: img.height, data: new Uint8Array(img.data) };
  for (const r of rects) {
    for (let y = Math.max(0, r.y); y < Math.min(img.height, r.y + r.h); y++) {
      for (let x = Math.max(0, r.x); x < Math.min(img.width, r.x + r.w); x++) out.data.set([128, 128, 128, 255], (y * img.width + x) * 4);
    }
  }
  return out;
}

// The boxes masked out of the layout score: the original's photos and videos, whose
// placeholders are flat boxes by design. Icons are not masked: their placeholder is a glyph of
// the same size and color, which should line up.
export const maskRects = (items, top) => (items || []).filter((it) => it.box && (it.kind === "image" || it.kind === "video")).map((it) => ({ x: it.box.x, y: it.box.y - top, w: it.box.w, h: it.box.h }));

// Sections taller than this many windows also get a score per slice, so a long section shows
// where it is off without cropping it by hand.
const CHUNK_OVER = 1.5;
const CHUNK = 600;

export function chunkScores(a, c, width) {
  const out = [];
  const h = Math.max(a.height, c.height);
  for (let y = 0; y < h; y += CHUNK) {
    const ch = Math.min(CHUNK, h - y);
    if (ch < 120 && out.length) {
      out.at(-1).h += ch;
      continue;
    }
    const d = compare(crop(a, 0, y, width, ch), crop(c, 0, y, width, ch), { image: false });
    out.push({ y, h: ch, score: d.score });
  }
  return out;
}

// original | clone | diff, scaled to fit a picture an agent can read in one look.
function composite(a, c, d, { maxWidth = 1800, maxHeight = 2400 } = {}) {
  const scale = Math.min(1, (maxWidth - 24) / (a.width * 3), maxHeight / Math.max(a.height, c.height, 1));
  return encode(besides([a, c, d].map((img) => shrink(img, scale))));
}

export async function check(out, { page: pageId, section, width } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  sealedPages(out, s);
  const pg = (s.pages || []).find((p) => p.id === pageId) ?? (pageId ? null : s.pages?.[0]);
  if (!pg) throw new Error(`no chosen page "${pageId}"; chosen: ${(s.pages || []).map((p) => p.id).join(", ")}`);
  const ext = readJson(P.extract(pg.id));
  if (!ext || ext.problem) throw new Error(`no extraction for ${pg.id}; run extract first`);
  const skipped = s.skipped?.[pg.id] || {};
  let server = null;
  // Only ever this machine: a session edited to point elsewhere is served from the folder.
  let base = localUrl(s.cloneUrl);
  if (!base) {
    server = await staticServer(P.root);
    base = server.url;
  }
  const url = new URL(String(localPath(pg.clonePath) ?? "").replace(/^\//, ""), base.endsWith("/") ? base : base + "/").toString();
  const b = await launch(s);
  const prev = readJson(P.checks(pg.id), {});
  const result = { at: new Date().toISOString(), page: pg.id, url: pg.clonePath, section: section || null, widths: { ...(prev.widths || {}) } };
  // The font swaps the token run made: a section set in the swap matches its original.
  const swaps = swapMap(readJson(P.fonts, []));
  // What the clone drew for the section asked for, per width: a round counts only when it changed.
  const looks = {};
  try {
    for (const w of WIDTHS.filter((x) => !width || x === Number(width))) {
      const orig = ext.widths?.[w];
      if (!orig) continue;
      const ctx = await b.contextFor(w, { clone: true });
      const page = await ctx.newPage();
      try {
        const res = await page.goto(url, { waitUntil: "load", timeout: 30000 }).catch((e) => ({ error: e }));
        if (res?.error || (res && res.status() >= 400)) throw new Error(`the clone page ${url} did not load${res?.error ? `: ${res.error.message.split("\n")[0]}` : ` (HTTP ${res.status()})`}`);
        await settle(page);
        const cloneSecs = await call(page, "cloneSections");
        const shotPath = P.checkShot(pg.id, w);
        mkdirSync(dirname(shotPath), { recursive: true });
        const shot = await shoot(page, shotPath);
        const cloneImg = decode(readFileSync(shotPath));
        const origImg = decode(readFileSync(P.shot(pg.id, w)));
        const whole = compare(origImg, cloneImg, { image: false });
        const entry = { at: result.at, page: { raw: whole.score, coarse: whole.coarse, heightDelta: whole.heightDelta }, cloneHeight: shot.pageHeight, sections: { ...(result.widths[w]?.sections || {}) }, extra: [] };
        const wanted = orig.sections.filter((x) => !section || x.name === section);
        if (section) looks[w] = "not drawn";
        if (section && !wanted.length) throw new Error(`the original has no section "${section}"; it has: ${orig.sections.map((x) => x.name).join(", ")}`);
        for (const sec of wanted) {
          const twin = cloneSecs.find((c) => c.name === sec.name);
          if (skipped[sec.name]) {
            entry.sections[sec.name] = { skipped: true, reason: skipped[sec.name].reason, differences: [] };
            continue;
          }
          if (sec.hidden) {
            entry.sections[sec.name] = { hidden: true, uncaptured: Boolean(sec.uncaptured), differences: twin && !twin.hidden && !sec.uncaptured ? ["hidden in the original at this width, shown in the clone"] : [] };
            continue;
          }
          if (!twin) {
            entry.sections[sec.name] = { unbuilt: true, differences: [`not built yet: no element with data-dc-section="${sec.name}" in the clone`] };
            continue;
          }
          if (twin.hidden) {
            entry.sections[sec.name] = { missing: true, differences: ["the clone hides this section at this width"] };
            continue;
          }
          const a = crop(origImg, 0, sec.box.y, w, sec.box.h);
          const c = crop(cloneImg, 0, twin.box.y, w, twin.box.h);
          if (!a.height) {
            entry.sections[sec.name] = { hidden: true, uncaptured: true, differences: [] };
            continue;
          }
          if (!c.height) {
            entry.sections[sec.name] = { missing: true, differences: [`the clone's section starts at y ${twin.box.y}, below the ${cloneImg.height}px of the clone that was captured`] };
            continue;
          }
          if (section) looks[w] = createHash("sha256").update(`${c.width}x${c.height}`).update(c.data).digest("hex");
          const d = compare(a, c);
          const rects = maskRects(ext.widths[w].outlines?.[sec.name]?.items, sec.box.y);
          const layout = rects.length ? compare(maskImages(a, rects), maskImages(c, rects), { image: false }).coarse : d.coarse;
          const files = { compare: P.checkSection(pg.id, w, sec.name, "compare"), clone: P.checkSection(pg.id, w, sec.name, "clone"), diff: P.checkSection(pg.id, w, sec.name, "diff"), original: P.sectionShot(pg.id, w, sec.name) };
          writeFileSync(files.clone, encode(c));
          writeFileSync(files.diff, encode(d.image));
          writeFileSync(files.compare, composite(a, c, d.image));
          const x = { score: d.score, coarse: d.coarse, layout, heightDelta: d.heightDelta, area: w * sec.box.h, origHeight: sec.box.h, cloneBox: twin.box, files };
          if (sec.box.h > (VIEWPORT_HEIGHT[w] || 900) * CHUNK_OVER) {
            x.chunks = chunkScores(a, c, w);
            // The two worst slices as pictures of their own, at a readable size.
            x.files.worst = [];
            for (const k of [...x.chunks].sort((p, q) => p.score - q.score).slice(0, 2)) {
              if (k.score >= 97) continue;
              const ca = crop(a, 0, k.y, w, k.h), cc = crop(c, 0, k.y, w, k.h);
              const file = P.checkSection(pg.id, w, `${sec.name}.at-${k.y}`, "compare");
              writeFileSync(file, composite(ca, cc, compare(ca, cc).image));
              x.files.worst.push(file);
            }
          }
          const profile = await call(page, "profile", { attr: "data-dc-section", name: sec.name });
          x.differences = compareProfiles(orig.profiles?.[sec.name], profile, { swaps });
          // The logo placeholder left in a color that doesn't show, or far from the logo's own.
          const marks = await call(page, "logoMarks", { attr: "data-dc-section", name: sec.name }).catch(() => []);
          x.logo = logoLook(origImg, cloneImg, (orig.outlines?.[sec.name]?.items || []).filter((it) => it.logo && it.box), marks);
          if (x.logo) x.differences.unshift(x.logo);
          x.pass = passes(x, sec.box.h) && !x.logo;
          entry.sections[sec.name] = x;
        }
        aggregate(entry, orig, skipped);
        entry.extra = cloneSecs.filter((c) => !orig.sections.some((o) => o.name === c.name)).map((c) => c.name);
        result.widths[w] = entry;
      } finally {
        await ctx.close().catch(() => {});
      }
    }
  } finally {
    await b.browser.close().catch(() => {});
    if (server) await server.close();
  }
  result.findings = scan(out);
  // Checks run in parallel, so the page's results and the session change under the lock: a
  // section check keeps the other sections as the latest check of each left them.
  withLock(out, () => {
    if (section) {
      const latest = readJson(P.checks(pg.id), {});
      for (const [w, entry] of Object.entries(result.widths)) {
        if (entry.at !== result.at) {
          if (latest.widths?.[w]) result.widths[w] = latest.widths[w];
          continue;
        }
        entry.sections = { ...(latest.widths?.[w]?.sections || {}), [section]: entry.sections[section] };
        aggregate(entry, ext.widths[w], skipped);
      }
      // Rounds of the self-check, per section, so the run knows when to move on, kept in the
      // session so they survive an interrupted or compacted run. A round is a change: a check
      // of a section the clone draws exactly as at its last check doesn't count.
      const fresh = loadSession(out);
      fresh.rounds ??= {};
      fresh.rounds[pg.id] ??= {};
      fresh.looks ??= {};
      fresh.looks[pg.id] ??= {};
      const before = fresh.looks[pg.id][section] || {};
      const n = fresh.rounds[pg.id][section] || 0;
      result.unchanged = n > 0 && Object.keys(looks).length > 0 && Object.entries(looks).every(([w, h]) => before[w] === h);
      if (!result.unchanged) {
        fresh.rounds[pg.id][section] = n + 1;
        fresh.looks[pg.id][section] = { ...before, ...looks };
        saveSession(out, fresh);
      }
      result.round = fresh.rounds[pg.id][section];
      // A section is done only when every width has been checked since its last change: a
      // check at one width that changed the section leaves the other widths' results stale.
      if (!result.unchanged) {
        for (const [w, entry] of Object.entries(result.widths)) {
          const x = entry.sections?.[section];
          if (entry.at === result.at || !x || x.hidden || x.skipped || x.stale) continue;
          entry.sections[section] = { ...x, pass: false, stale: true, differences: [`not checked at ${w}px since the section last changed; check it without --width`, ...(x.differences || [])] };
        }
      }
      result.behind = staleWidths(result, ext, section);
    }
    writeJson(P.checks(pg.id), result);
  });
  return result;
}

// What is wrong with the clone's logo marks, off the two screenshots, or null: a mark whose color
// has under 1.5:1 contrast with what is behind it, or one 2.5:1 or more from the color of the
// original's nearest logo (the template's grey left on a header whose logo is white). The
// mark's color is the commonest in its square that stands apart from the ring round it.
export function logoLook(origImg, cloneImg, logos, marks) {
  const rgb = (p) => (Array.isArray(p) ? { r: p[0], g: p[1], b: p[2], a: 1 } : parseColor(p));
  const inkOf = (img, box, square) => {
    const back = backdropOf(img, box, box, null);
    if (!back) return null;
    const ink = inkColor(img, square ? { ...box, w: Math.min(box.w, box.h) } : box, back);
    return { back: back[0], ink };
  };
  for (const m of marks || []) {
    const c = inkOf(cloneImg, m, true);
    if (!c) continue;
    if (!c.ink || contrast(rgb(c.ink), rgb(c.back)) < 1.5) return `the logo mark at ${m.x},${m.y} barely shows (${c.ink ?? "the same color"} on ${formatColor(rgb(c.back))}): give it the original logo's color (inline the SVG and set its color)`;
    const near = [...(logos || [])].sort((a, b) => dist(a.box, m) - dist(b.box, m))[0];
    const o = near ? inkOf(origImg, near.box, false) : null;
    if (o?.ink && contrast(rgb(c.ink), rgb(o.ink)) >= 2.5) return `the logo mark is ${c.ink} where the original's logo is ${o.ink}: recolor it (inline the SVG and set its color)`;
  }
  return null;
}
const dist = (a, b) => Math.hypot(a.x + a.w / 2 - (b.x + b.w / 2), a.y + a.h / 2 - (b.y + b.h / 2));

// The widths a section still needs a check at: never checked there, or stale since a check
// at another width changed it. A width where the original hides the section needs none.
export function staleWidths(result, ext, section) {
  return Object.keys(ext.widths || {}).filter((w) => {
    if (ext.widths[w].sections?.find((x) => x.name === section)?.hidden) return false;
    const x = result.widths?.[w]?.sections?.[section];
    return !x || x.stale;
  });
}

// The page's score is the built sections' layout scores (the score the bar and the review use)
// weighed by their size, with the pixel scores alongside; sections not built yet are left out,
// and the count says how much of the page it covers.
function aggregate(entry, orig, skipped) {
  const all = orig.sections.filter((x) => !x.hidden && !skipped[x.name]);
  const built = all.filter((x) => entry.sections[x.name]?.score !== undefined);
  const area = built.reduce((t, x) => t + entry.sections[x.name].area, 0);
  const weigh = (f) => (area ? Math.round((built.reduce((t, x) => t + f(entry.sections[x.name]) * entry.sections[x.name].area, 0) / area) * 10) / 10 : null);
  entry.page.score = weigh((x) => x.layout ?? x.coarse ?? x.score);
  entry.page.pixels = weigh((x) => x.score);
  entry.page.built = built.length;
  entry.page.total = all.length;
}

const signed = (n) => `${n > 0 ? "+" : ""}${n}`;

export function pageLine(e) {
  const p = e.page;
  // Layout first, always labelled: it is the score the bar uses. The pixel match is beside it,
  // named, so nobody reads one for the other.
  const score = p.score === null || p.score === undefined ? "nothing built yet" : `layout ${p.score}%${p.pixels !== undefined && p.pixels !== null ? `, pixels ${p.pixels}%` : ""}${p.built < p.total ? ` over the ${p.built} of ${p.total} sections built` : ""}`;
  return `whole page: ${score}${p.heightDelta ? `, height ${signed(p.heightDelta)}px` : ""}`;
}

export function summarize(r, { section } = {}) {
  const lines = [`check ${r.page} (${r.url})`];
  for (const [w, e] of Object.entries(r.widths)) {
    if (e.at !== r.at) continue;
    lines.push(`  ${w}px: ${pageLine(e)}`);
    for (const [name, x] of Object.entries(e.sections)) {
      if (section && name !== section) continue;
      if (x.skipped) lines.push(`    ${name}: skipped (${x.reason})`);
      else if (x.uncaptured) lines.push(`    ${name}: below the original's screenshot; left out`);
      else if (x.hidden) lines.push(`    ${name}: hidden in the original at this width${x.differences.length ? `; ${x.differences.join("; ")}` : ""}`);
      else if (x.unbuilt) lines.push(`    ${name}: not built yet`);
      else if (x.missing) lines.push(`    ${name}: MISSING, ${x.differences.join("; ")}`);
      else {
        lines.push(`    ${name}: ${x.pass ? "PASS" : "not yet"}, layout ${x.layout ?? x.coarse}%, pixels ${x.score}%${x.heightDelta ? `, ${signed(x.heightDelta)}px tall` : ""}, ${x.differences.length} measured difference${x.differences.length === 1 ? "" : "s"}`);
        if (x.chunks) {
          const worst = [...x.chunks].sort((p, q) => p.score - q.score).slice(0, 3);
          lines.push(`      by slice: ${x.chunks.map((k) => `${k.y}:${k.score}%`).join(" ")}; worst at y ${worst.map((k) => k.y).join(", ")}`);
        }
        // A section asked for by name shows all its differences; a whole-page check, the first few.
        const max = section ? 30 : 4;
        for (const d of x.differences.slice(0, max)) lines.push(`      - ${d}`);
        if (x.differences.length > max) lines.push(`      - and ${x.differences.length - max} more (check --section ${name})`);
        lines.push(`      look: ${x.files.compare}${x.files.worst?.length ? ` | worst slices: ${x.files.worst.join(" | ")}` : ""}`);
      }
    }
    if (e.extra?.length) lines.push(`    in the clone only: ${e.extra.join(", ")}`);
  }
  if (r.round && section) {
    const done = Object.values(r.widths).filter((e) => e.at === r.at).every((e) => e.sections[section]?.pass || e.sections[section]?.skipped || e.sections[section]?.hidden);
    if (done && r.behind?.length) lines.push(`  ${section} passes at ${Object.entries(r.widths).filter(([, e]) => e.at === r.at).map(([w]) => `${w}px`).join(" and ")}, but hasn't been checked at ${r.behind.map((w) => `${w}px`).join(" and ")} since it last changed: check it again without --width before moving on.`);
    else if (done) lines.push(`  ${section} passes at every width (round ${r.round}): move on to the next section.`);
    else if (r.unchanged && r.round < PASS.rounds) lines.push(`  unchanged since the last check: the clone draws ${section} exactly as before, so this is still round ${r.round} of ${PASS.rounds}. Only a change to the build makes a new round; change it, then check again.`);
    else if (r.round >= PASS.rounds) lines.push(`  round ${r.round} of ${PASS.rounds}: move on to the next section; the review will list what still differs.`);
    else lines.push(`  round ${r.round} of ${PASS.rounds}: not yet at the bar (layout ${PASS.layout}%+, height within ${Math.round(PASS.heightPct * 100)}% or ${PASS.heightPx}px, at most ${PASS.differences} measured differences). Fix what the picture and the differences show, then check again.`);
  }
  lines.push(formatFindings(r.findings));
  return lines.join("\n");
}
