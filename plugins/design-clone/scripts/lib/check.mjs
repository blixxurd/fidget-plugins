// The self-check, run before a section is shown to the user and again at the end: the clone
// screenshotted at the same width as the original, a pixel-diff score per section (and per
// slice of a tall section), the measured values compared, and the brand and code scan over
// the deliverables. Each section gets one picture to look at: original | clone | diff.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { VIEWPORT_HEIGHT, WIDTHS, call, launch, settle, shoot } from "./browser.mjs";
import { compare } from "./diff.mjs";
import { compareProfiles } from "./measure.mjs";
import { besides, crop, decode, encode, shrink } from "./png.mjs";
import { ALLOWABLE, formatFindings, scanFolder, textShingles } from "./scan.mjs";
import { verify } from "./seal.mjs";
import { staticServer } from "./serve.mjs";
import { loadSession, paths, readJson, writeJson } from "./session.mjs";

// What the scanner needs: brand.json plus the source's text, CSS and HTML, read from reference/.
export function brandFor(out) {
  const P = paths(out);
  const brand = readJson(P.brand, {});
  const s = readJson(P.session, {});
  const sourceCss = [], sourceHtml = [], sourceText = [];
  for (const pg of s.pages || []) {
    if (existsSync(P.sourceHtml(pg.id))) sourceHtml.push(readFileSync(P.sourceHtml(pg.id), "utf8"));
    if (existsSync(P.sourceText(pg.id))) sourceText.push(readFileSync(P.sourceText(pg.id), "utf8"));
    const dir = P.sourceCss(pg.id);
    if (existsSync(dir)) for (const f of readdirSync(dir)) sourceCss.push(readFileSync(join(dir, f), "utf8"));
  }
  // The pages discovery read: a few thousand characters of each.
  const discovery = readJson(P.discovery, {});
  for (const p of discovery.pages || []) {
    const f = readJson(P.sampled(p.id));
    if (f?.text) sourceText.push(f.text);
  }
  return { ...brand, sourceCss, sourceHtml, sourceText };
}

// The user's exceptions: findings they looked at and said are not copies (dc allow).
export function allowList(out) {
  return readJson(join(paths(out).ref, "allow.json"), []);
}

const allowed = (list, f) => list.some((a) => a.kind === f.kind && a.match.toLowerCase() === String(f.match).toLowerCase().replace(/^--/, "") && ALLOWABLE.has(f.kind));

// scan(out) -> findings: the deliverables scanned, minus the user's exceptions, plus any change
// to reference/ that the scripts didn't make.
export function scan(out) {
  const brand = brandFor(out);
  brand.textShingles = textShingles(brand.sourceText || []);
  const list = allowList(out);
  const findings = scanFolder(paths(out).root, brand).filter((f) => !allowed(list, f));
  for (const p of verify(out)) findings.push({ file: p.file, line: 0, kind: "reference-changed", match: p.problem });
  return findings;
}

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
  const pg = (s.pages || []).find((p) => p.id === pageId) ?? (pageId ? null : s.pages?.[0]);
  if (!pg) throw new Error(`no chosen page "${pageId}"; chosen: ${(s.pages || []).map((p) => p.id).join(", ")}`);
  const ext = readJson(P.extract(pg.id));
  if (!ext || ext.problem) throw new Error(`no extraction for ${pg.id}; run extract first`);
  const skipped = s.skipped?.[pg.id] || {};
  let server = null;
  let base = s.cloneUrl;
  if (!base) {
    server = await staticServer(P.root);
    base = server.url;
  }
  const url = new URL(String(pg.clonePath || "").replace(/^\//, ""), base.endsWith("/") ? base : base + "/").toString();
  const b = await launch(s);
  const prev = readJson(P.checks(pg.id), {});
  const result = { at: new Date().toISOString(), page: pg.id, url: pg.clonePath, section: section || null, widths: { ...(prev.widths || {}) } };
  try {
    for (const w of WIDTHS.filter((x) => !width || x === Number(width))) {
      const orig = ext.widths?.[w];
      if (!orig) continue;
      const ctx = await b.contextFor(w);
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
        if (section && !wanted.length) throw new Error(`the original has no section "${section}"; it has: ${orig.sections.map((x) => x.name).join(", ")}`);
        for (const sec of wanted) {
          const twin = cloneSecs.find((c) => c.name === sec.name);
          if (skipped[sec.name]) {
            entry.sections[sec.name] = { skipped: true, reason: skipped[sec.name].reason, differences: [] };
            continue;
          }
          if (sec.hidden) {
            entry.sections[sec.name] = { hidden: true, differences: twin && !twin.hidden ? ["hidden in the original at this width, shown in the clone"] : [] };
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
          const d = compare(a, c);
          const files = { compare: P.checkSection(pg.id, w, sec.name, "compare"), clone: P.checkSection(pg.id, w, sec.name, "clone"), diff: P.checkSection(pg.id, w, sec.name, "diff"), original: P.sectionShot(pg.id, w, sec.name) };
          writeFileSync(files.clone, encode(c));
          writeFileSync(files.diff, encode(d.image));
          writeFileSync(files.compare, composite(a, c, d.image));
          const x = { score: d.score, coarse: d.coarse, heightDelta: d.heightDelta, area: w * sec.box.h, cloneBox: twin.box, files };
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
          x.differences = compareProfiles(orig.profiles?.[sec.name], profile);
          entry.sections[sec.name] = x;
        }
        // The page's score is the built sections' scores weighed by their size; sections not
        // built yet are left out, and the count says how much of the page it covers.
        const all = orig.sections.filter((x) => !x.hidden && !skipped[x.name]);
        const built = all.filter((x) => entry.sections[x.name]?.score !== undefined);
        const area = built.reduce((t, x) => t + entry.sections[x.name].area, 0);
        entry.page.score = area ? Math.round((built.reduce((t, x) => t + entry.sections[x.name].score * entry.sections[x.name].area, 0) / area) * 10) / 10 : null;
        entry.page.built = built.length;
        entry.page.total = all.length;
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
  writeJson(P.checks(pg.id), result);
  return result;
}

const signed = (n) => `${n > 0 ? "+" : ""}${n}`;

export function pageLine(e) {
  const p = e.page;
  const score = p.score === null || p.score === undefined ? "nothing built yet" : `${p.score}%${p.built < p.total ? ` over the ${p.built} of ${p.total} sections built` : ""}`;
  return `whole page ${score}${p.heightDelta ? `, height ${signed(p.heightDelta)}px` : ""}`;
}

export function summarize(r, { section } = {}) {
  const lines = [`check ${r.page} (${r.url})`];
  for (const [w, e] of Object.entries(r.widths)) {
    if (e.at !== r.at) continue;
    lines.push(`  ${w}px: ${pageLine(e)}`);
    for (const [name, x] of Object.entries(e.sections)) {
      if (section && name !== section) continue;
      if (x.skipped) lines.push(`    ${name}: skipped (${x.reason})`);
      else if (x.hidden) lines.push(`    ${name}: hidden in the original at this width${x.differences.length ? `; ${x.differences.join("; ")}` : ""}`);
      else if (x.unbuilt) lines.push(`    ${name}: not built yet`);
      else if (x.missing) lines.push(`    ${name}: MISSING, ${x.differences.join("; ")}`);
      else {
        lines.push(`    ${name}: ${x.score}% match (coarse ${x.coarse}%)${x.heightDelta ? `, ${signed(x.heightDelta)}px tall` : ""}`);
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
  lines.push(formatFindings(r.findings));
  return lines.join("\n");
}
