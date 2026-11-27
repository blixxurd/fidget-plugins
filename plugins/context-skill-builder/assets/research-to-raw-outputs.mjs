#!/usr/bin/env node
// Map one theme's verified research report into a context-skill's raw_outputs/ evidence tier.
//
// The report is what assemble-report.mjs writes after the skeptics have voted on a
// researcher's claims (see pipeline.md, step 2). Run this once per theme:
//
//   node research-to-raw-outputs.mjs <report.json> <target-repo-dir> [--theme "Name"]
//
// It writes / merges:
//   <repo>/raw_outputs/sources/sources.json   (key ↔ id ↔ file ↔ url crosswalk)
//   <repo>/raw_outputs/sources/INDEX.md        (human projection of the crosswalk)
//   <repo>/raw_outputs/sources/source-NN.md    (stub per source — header only; run the
//                                               WebFetch enrichment pass to fill the body)
//   <repo>/raw_outputs/claims/verified-claims.json  (survivors ← findings, dropped ← refuted)
//   <repo>/raw_outputs/synthesis/findings-digest.md (one section per theme: summary + caveats
//                                               + per-finding block; a re-run replaces that
//                                               theme's section)
//
// It also prints, to stdout, a ready-to-paste `sources` array for index.json.
//
// Additive across themes: pass the reports one per theme in sequence; sources are
// de-duplicated by URL and keep their assigned id/key, claims accumulate. Run it once per
// theme: a second run of the same report adds its claims to the ledger again.
//
// The report's findings have ALREADY survived the skeptics' vote, so survivors come straight
// from report.findings. If you add or reword a claim by hand afterwards, source it to a
// primary URL and quote the supporting text yourself.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname, isAbsolute, resolve } from "node:path";

const [, , reportArg, repoArg, ...rest] = process.argv;
if (!reportArg || !repoArg) {
  console.error('Usage: node research-to-raw-outputs.mjs <report.json> <target-repo-dir> [--theme "Name"]');
  process.exit(1);
}
const themeFlag = rest.indexOf("--theme");
const THEME = themeFlag >= 0 ? rest[themeFlag + 1] : "";

const REPO = isAbsolute(repoArg) ? repoArg : resolve(process.cwd(), repoArg);
const RO = join(REPO, "raw_outputs");
const dirs = ["sources", "claims", "synthesis", "search"].map((d) => join(RO, d));
for (const d of dirs) if (!existsSync(d)) mkdirSync(d, { recursive: true });

const report = JSON.parse(readFileSync(reportArg, "utf8"));
const findings = Array.isArray(report.findings) ? report.findings : [];
const refuted = Array.isArray(report.refuted) ? report.refuted : [];
const reportSources = Array.isArray(report.sources) ? report.sources : [];

const hostname = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const slug = (u) => hostname(u).split(".").slice(0, -1).join("-").replace(/[^a-z0-9-]/gi, "") || "src";

// ── Load (or start) the sources crosswalk; de-dupe by URL across runs ──────────
const sourcesJsonPath = join(RO, "sources", "sources.json");
let sources = [];
if (existsSync(sourcesJsonPath)) {
  try { sources = JSON.parse(readFileSync(sourcesJsonPath, "utf8")); } catch { sources = []; }
}
const byUrl = new Map(sources.map((s) => [s.url, s]));
const usedKeys = new Set(sources.map((s) => s.key));
let nextId = sources.length;

// Every URL that appears in report.sources or in any finding gets a stable id+key.
const urlsInPlay = new Set();
for (const s of reportSources) if (s.url) urlsInPlay.add(s.url);
for (const f of findings) for (const u of f.sources ?? []) urlsInPlay.add(u);

const metaByUrl = new Map(reportSources.map((s) => [s.url, s]));
for (const url of urlsInPlay) {
  if (byUrl.has(url)) {
    // A source an earlier theme already cited: add this theme's claims to its count.
    const known = byUrl.get(url);
    known.claims = (known.claims ?? 0) + (metaByUrl.get(url)?.claimCount ?? 0);
    continue;
  }
  const id = `source-${String(nextId++).padStart(2, "0")}`;
  let key = slug(url), n = 1;
  while (usedKeys.has(key)) key = `${slug(url)}${n++}`;
  usedKeys.add(key);
  const meta = metaByUrl.get(url) ?? {};
  const rec = {
    key,
    id,
    file: `raw_outputs/sources/${id}.md`,
    url,
    title: hostname(url),
    quality: meta.quality ?? "",
    angle: meta.angle ?? THEME,
    claims: meta.claimCount ?? 0,
  };
  sources.push(rec);
  byUrl.set(url, rec);
}

// ── Write source stub files (header only — enrich with a WebFetch pass) ────────
for (const s of sources) {
  const path = join(REPO, s.file);
  if (existsSync(path)) continue; // never clobber an enriched source
  writeFileSync(
    path,
    `# ${s.title}\n\n` +
      `- **URL:** ${s.url}\n` +
      `- **Citation key:** [${s.key}]\n` +
      `- **Quality:** ${s.quality || "unrated"}\n` +
      (s.angle ? `- **Angle/theme:** ${s.angle}\n` : "") +
      `- **Retrieval:** STUB — full primary text not captured yet. ` +
      `Run the WebFetch enrichment pass to paste the extracted source text below.\n\n` +
      `---\n\n_(source text goes here)_\n`
  );
}

// ── verified-claims.json: survivors ← findings, dropped ← refuted ──────────────
const claimsPath = join(RO, "claims", "verified-claims.json");
let ledger = { $comment: "", survivors: [], dropped: [] };
if (existsSync(claimsPath)) {
  try { ledger = JSON.parse(readFileSync(claimsPath, "utf8")); } catch {}
}
ledger.$comment =
  "Claims that survived a 3-vote adversarial check: three independent skeptics each tried to " +
  "refute every claim against its source, and a claim was kept only if fewer than 2 of 3 " +
  "refuted it (survivors). dropped[] are the claims they refuted, with the vote and reasons, " +
  "kept for transparency. Heavy artifact — load for claim-level provenance, not a quick read.";
ledger.survivors ??= [];
ledger.dropped ??= [];

let cN = ledger.survivors.length;
for (const f of findings) {
  const urls = f.sources ?? [];
  const primary = byUrl.get(urls[0]);
  ledger.survivors.push({
    id: `claim-${String(cN++).padStart(3, "0")}`,
    text: f.claim,
    topic: THEME,
    confidence: f.confidence ?? "",
    sourceId: primary?.id ?? "",
    sourceKey: primary?.key ?? "",
    sourceUrl: urls[0] ?? "",
    allSourceUrls: urls,
    sourceQuote: f.evidence ?? "",
    vote: f.vote ?? "",
    verification: f.verification ?? "3-vote adversarial check (survived)",
  });
}
for (const r of refuted) {
  ledger.dropped.push({
    text: r.claim,
    topic: THEME,
    sourceUrl: r.source ?? "",
    vote: r.vote ?? "",
    reasons: r.reasons ?? [],
    verification: "3-vote adversarial check (refuted)",
  });
}
writeFileSync(claimsPath, JSON.stringify(ledger, null, 2) + "\n");

// ── sources.json + INDEX.md ────────────────────────────────────────────────────
writeFileSync(sourcesJsonPath, JSON.stringify(sources, null, 2) + "\n");
const indexMd =
  "# Source index\n\n" +
  "Crosswalk from each citation key to its fetched source file, URL, and claim count. " +
  "Machine-readable twin: [`sources.json`](sources.json). The validator checks these agree with `index.json`.\n\n" +
  "| Key | ID | File | URL | Quality | Claims | Title |\n" +
  "|-----|----|------|-----|---------|--------|-------|\n" +
  sources
    .map((s) => `| \`${s.key}\` | \`${s.id}\` | \`${s.id}.md\` | ${s.url} | ${s.quality || "—"} | ${s.claims} | ${s.title} |`)
    .join("\n") +
  "\n";
writeFileSync(join(RO, "sources", "INDEX.md"), indexMd);

// ── synthesis/findings-digest.md: one section per theme ────────────────────────
// Each theme's section sits between markers, so a run adds its theme's section and a
// re-run replaces it, leaving the other themes' sections alone.
const caveats = Array.isArray(report.caveats) ? report.caveats : report.caveats ? [report.caveats] : [];
const themeId = (THEME || report.question || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const begin = `<!-- theme:${themeId} -->`;
const end = `<!-- /theme:${themeId} -->`;
const section =
  `${begin}\n` +
  `## Theme: ${THEME || report.question || "untitled"}\n\n` +
  (report.question ? `**Research question:** ${report.question}\n\n` : "") +
  (report.summary ? `**Summary.** ${report.summary}\n\n` : "") +
  `### Confirmed findings (survived the 3-vote check)\n\n` +
  findings
    .map((f, i) => {
      const keys = (f.sources ?? []).map((u) => `[${byUrl.get(u)?.key ?? hostname(u)}]`).join(" ");
      return `#### [${i}] ${f.claim}\n` +
        `Confidence: ${f.confidence ?? "—"} · Vote: ${f.vote || "—"} · Sources: ${keys || "—"}\n` +
        (f.evidence ? `Evidence: ${f.evidence}\n` : "");
    })
    .join("\n") +
  (caveats.length ? `\n### Caveats\n\n` + caveats.map((c) => `- ${c}`).join("\n") + "\n" : "") +
  (refuted.length
    ? `\n### Refuted claims (for transparency)\n\n` +
      refuted.map((r) => `- "${r.claim}" (${r.source || "—"}, ${r.vote || "vote —"})`).join("\n") + "\n"
    : "") +
  `${end}\n`;
const digestPath = join(RO, "synthesis", "findings-digest.md");
let digest = existsSync(digestPath) ? readFileSync(digestPath, "utf8") : "";
if (!digest.startsWith("# Findings digest")) digest = `# Findings digest\n\n`;
const at = digest.indexOf(begin);
const until = digest.indexOf(end);
if (at >= 0 && until > at) digest = digest.slice(0, at) + section + digest.slice(until + end.length + 1);
else digest = digest.replace(/\n*$/, "\n\n") + section;
writeFileSync(digestPath, digest);

// ── Print a ready-to-paste index.json sources[] array ──────────────────────────
const indexSources = sources.map((s) => ({
  key: s.key, id: s.id, file: s.file, url: s.url, claims: s.claims, topic: s.angle, title: s.title,
}));
console.log(`\n✓ Wrote raw_outputs/ for ${REPO}`);
console.log(`  sources: ${sources.length} · survivors: ${ledger.survivors.length} · dropped: ${ledger.dropped.length}`);
console.log(`\nPaste into index.json "sources":\n`);
console.log(JSON.stringify(indexSources, null, 2));
console.log(
  `\nNext: (1) enrich each raw_outputs/sources/source-NN.md with a WebFetch pass, ` +
    `(2) write docs/GUIDE.md sections citing [key]s, (3) emit index.json sections, ` +
    `(4) node scripts/validate-index.mjs --fix && node scripts/validate-index.mjs.`
);
