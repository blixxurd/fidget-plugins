// The self-check, run before a section is shown to the user and again at the end: the clone
// screenshotted at the same width as the original, a pixel-diff score per section, the
// measured values compared, and the brand and code scan over the deliverables.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { WIDTHS, call, launch, settle, shoot } from "./browser.mjs";
import { compare } from "./diff.mjs";
import { compareProfiles } from "./measure.mjs";
import { crop, decode, encode } from "./png.mjs";
import { formatFindings, scanFolder } from "./scan.mjs";
import { staticServer } from "./serve.mjs";
import { loadSession, paths, readJson, writeJson } from "./session.mjs";
import { readdirSync } from "node:fs";
import { join } from "node:path";

// What the scanner needs: brand.json plus the source's CSS and HTML, read from reference/.
export function brandFor(out) {
  const P = paths(out);
  const brand = readJson(P.brand, {});
  const s = readJson(P.session, {});
  const sourceCss = [], sourceHtml = [];
  for (const pg of s.pages || []) {
    if (existsSync(P.sourceHtml(pg.id))) sourceHtml.push(readFileSync(P.sourceHtml(pg.id), "utf8"));
    const dir = P.sourceCss(pg.id);
    if (existsSync(dir)) for (const f of readdirSync(dir)) sourceCss.push(readFileSync(join(dir, f), "utf8"));
  }
  return { ...brand, sourceCss, sourceHtml };
}

export function scan(out) {
  return scanFolder(paths(out).root, brandFor(out));
}

export async function check(out, { page: pageId, section, width } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const pg = (s.pages || []).find((p) => p.id === pageId) ?? (pageId ? null : s.pages?.[0]);
  if (!pg) throw new Error(`no chosen page "${pageId}"; chosen: ${(s.pages || []).map((p) => p.id).join(", ")}`);
  const ext = readJson(P.extract(pg.id));
  if (!ext || ext.problem) throw new Error(`no extraction for ${pg.id}; run extract first`);
  let server = null;
  let base = s.cloneUrl;
  if (!base) {
    server = await staticServer(P.root);
    base = server.url;
  }
  const url = new URL(String(pg.clonePath || "").replace(/^\//, ""), base.endsWith("/") ? base : base + "/").toString();
  const b = await launch(s);
  const prev = readJson(P.checks(pg.id), {});
  const result = { at: new Date().toISOString(), page: pg.id, url: pg.clonePath, widths: { ...(prev.widths || {}) } };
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
        const entry = { at: result.at, page: { score: whole.score, coarse: whole.coarse, heightDelta: whole.heightDelta }, cloneHeight: shot.pageHeight, sections: { ...(result.widths[w]?.sections || {}) }, extra: [] };
        const wanted = orig.sections.filter((x) => !section || x.name === section);
        if (section && !wanted.length) throw new Error(`the original has no section "${section}"; it has: ${orig.sections.map((x) => x.name).join(", ")}`);
        for (const sec of wanted) {
          const twin = cloneSecs.find((c) => c.name === sec.name);
          if (sec.hidden) {
            entry.sections[sec.name] = { hidden: true, differences: twin && !twin.hidden ? ["hidden in the original at this width, shown in the clone"] : [] };
            continue;
          }
          if (!twin || twin.hidden) {
            entry.sections[sec.name] = { missing: true, differences: [twin ? "the clone hides this section at this width" : `no element with data-dc-section="${sec.name}" in the clone`] };
            continue;
          }
          const a = crop(origImg, 0, sec.box.y, w, sec.box.h);
          const c = crop(cloneImg, 0, twin.box.y, w, twin.box.h);
          const d = compare(a, c);
          writeFileSync(P.checkSection(pg.id, w, sec.name, "clone"), encode(c));
          writeFileSync(P.checkSection(pg.id, w, sec.name, "diff"), encode(d.image));
          const profile = await call(page, "profile", { attr: "data-dc-section", name: sec.name });
          entry.sections[sec.name] = {
            score: d.score,
            coarse: d.coarse,
            heightDelta: d.heightDelta,
            cloneBox: twin.box,
            differences: compareProfiles(orig.profiles?.[sec.name], profile),
            files: { original: P.sectionShot(pg.id, w, sec.name), clone: P.checkSection(pg.id, w, sec.name, "clone"), diff: P.checkSection(pg.id, w, sec.name, "diff") },
          };
        }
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

export function summarize(r, { section } = {}) {
  const lines = [`check ${r.page} (${r.url})`];
  for (const [w, e] of Object.entries(r.widths)) {
    if (e.at !== r.at) continue;
    lines.push(`  ${w}px: whole page ${e.page.score}% (coarse ${e.page.coarse}%)${e.page.heightDelta ? `, height ${e.page.heightDelta > 0 ? "+" : ""}${e.page.heightDelta}px` : ""}`);
    for (const [name, x] of Object.entries(e.sections)) {
      if (section && name !== section) continue;
      if (x.hidden) lines.push(`    ${name}: hidden in the original at this width${x.differences.length ? `; ${x.differences.join("; ")}` : ""}`);
      else if (x.missing) lines.push(`    ${name}: MISSING, ${x.differences.join("; ")}`);
      else {
        lines.push(`    ${name}: ${x.score}% match (coarse ${x.coarse}%)${x.heightDelta ? `, ${x.heightDelta > 0 ? "+" : ""}${x.heightDelta}px tall` : ""}`);
        for (const d of x.differences.slice(0, 8)) lines.push(`      - ${d}`);
        if (x.differences.length > 8) lines.push(`      - and ${x.differences.length - 8} more`);
        lines.push(`      images: ${x.files.original} | ${x.files.clone} | ${x.files.diff}`);
      }
    }
    if (e.extra?.length) lines.push(`    in the clone only: ${e.extra.join(", ")}`);
  }
  lines.push(formatFindings(r.findings));
  return lines.join("\n");
}
