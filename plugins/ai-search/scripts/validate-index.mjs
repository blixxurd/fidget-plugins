#!/usr/bin/env node
// Validates that index.json stays consistent with the files it describes (Pattern 6).
//
// A navigation manifest an agent trusts but that has silently drifted is worse than
// none — it sends the agent to the wrong place confidently. This script turns the
// manifest's invariants into enforced contracts:
//
//   - every section anchor (#sN) exists in the guide, and vice-versa
//   - every section's [startLine, endLine] matches the anchor-derived range
//     (so the line numbers an agent uses for partial reads can never go stale)
//   - every referenced sample / source file exists on disk
//   - section<->sample links are bidirectional and complete (no orphan samples)
//   - every citation key a section uses is defined; defined-but-uncited keys warn
//   - guide prose citation keys are all defined and match the manifest
//   - (optional) index.json and raw_outputs/sources/sources.json agree on key/id/url
//
// Sample directories are DERIVED from the manifest (the parent dirs of samples[].file),
// so this works for any language layout without editing the script.
//
// Hard failures exit 1. Soft drift is a warning and does not fail the build.
//
// Usage:
//   node scripts/validate-index.mjs          # check, exit 1 on any error
//   node scripts/validate-index.mjs --fix    # rewrite stale line ranges, then check

import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative, extname } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIX = process.argv.includes("--fix");

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);
const abs = (p) => join(ROOT, p);

// ---------------------------------------------------------------------------
// Load core files
// ---------------------------------------------------------------------------
const indexPath = abs("index.json");
let index;
try {
  index = JSON.parse(readFileSync(indexPath, "utf8"));
} catch (e) {
  console.error(`FATAL: cannot parse index.json: ${e.message}`);
  process.exit(1);
}

const guideRel = index.guide;
if (!guideRel || !existsSync(abs(guideRel))) {
  console.error(`FATAL: guide not found at ${guideRel ?? "(index.guide unset)"}`);
  process.exit(1);
}
const guideLines = readFileSync(abs(guideRel), "utf8").split("\n");
const guideText = guideLines.join("\n");

// 1. Pointer files listed under index.indexes must exist -----------------------
for (const [name, p] of Object.entries(index.indexes ?? {})) {
  if (!existsSync(abs(p))) err(`indexes.${name} -> "${p}" does not exist`);
}

// 2. Derive section anchors and their line ranges from the guide ---------------
//    Anchor line: <a id="sN"></a>. Range = [anchorLine, nextAnchorLine-1]; the last
//    section stops before the next top-level "## " heading or <a id> anchor after its own heading.
const anchorLineOf = new Map();
guideLines.forEach((line, i) => {
  const m = line.match(/^<a id="(s\d+)"><\/a>\s*$/);
  if (m) anchorLineOf.set(m[1], i + 1);
});
const sortedAnchors = [...anchorLineOf.entries()].sort((a, b) => a[1] - b[1]);
const derivedRange = new Map();
sortedAnchors.forEach(([id, start], idx) => {
  let end;
  if (idx + 1 < sortedAnchors.length) {
    end = sortedAnchors[idx + 1][1] - 1;
  } else {
    let next = guideLines.length;
    for (let ln = start + 1; ln < guideLines.length; ln++) {
      if (/^## /.test(guideLines[ln]) || /^<a id="/.test(guideLines[ln])) { next = ln + 1; break; }
    }
    end = next - 1;
  }
  derivedRange.set(id, [start, end]);
});

// 3. Validate sections: anchors, anchor field, line ranges ---------------------
const sectionIds = new Set();
const sectionsNeedingFix = [];
for (const s of index.sections ?? []) {
  sectionIds.add(s.id);
  if (!anchorLineOf.has(s.id)) {
    err(`section "${s.id}" has no matching <a id="${s.id}"></a> in the guide`);
    continue;
  }
  const expectedAnchor = `${guideRel}#${s.id}`;
  if (s.anchor !== expectedAnchor) {
    err(`section "${s.id}".anchor is "${s.anchor}", expected "${expectedAnchor}"`);
  }
  const [es, ee] = derivedRange.get(s.id);
  const [as, ae] = s.lines ?? [];
  if (as !== es || ae !== ee) {
    if (FIX) sectionsNeedingFix.push({ id: s.id, lines: [es, ee] });
    else err(`section "${s.id}".lines is [${as}, ${ae}] but anchors imply [${es}, ${ee}] (run with --fix)`);
  }
}
for (const id of anchorLineOf.keys()) {
  if (!sectionIds.has(id)) err(`guide anchor "#${id}" has no section in index.json`);
}

// 4. Apply --fix to line ranges (preserves one-entry-per-line formatting) ------
if (FIX && sectionsNeedingFix.length) {
  let raw = readFileSync(indexPath, "utf8");
  for (const { id, lines } of sectionsNeedingFix) {
    const re = new RegExp(`("id":\\s*"${id}"[^\\n]*?"lines":\\s*)\\[\\s*\\d+\\s*,\\s*\\d+\\s*\\]`);
    if (!re.test(raw)) { err(`--fix: could not locate line range for section "${id}"`); continue; }
    raw = raw.replace(re, `$1[${lines[0]}, ${lines[1]}]`);
  }
  writeFileSync(indexPath, raw);
  console.log(`--fix: updated line ranges for ${sectionsNeedingFix.length} section(s).`);
}

// 5. Samples: files exist, links bidirectional, no orphan sample files ---------
const manifestSamplePaths = new Set();
const sampleSectionsOf = new Map();
const sampleDirs = new Set();
const sampleExts = new Set();
for (const sm of index.samples ?? []) {
  manifestSamplePaths.add(sm.file);
  sampleSectionsOf.set(sm.file, new Set(sm.sections ?? []));
  sampleDirs.add(dirname(sm.file));
  if (extname(sm.file)) sampleExts.add(extname(sm.file));
  if (!existsSync(abs(sm.file))) err(`samples entry "${sm.file}" does not exist on disk`);
  for (const sid of sm.sections ?? []) {
    if (!sectionIds.has(sid)) err(`sample "${sm.file}" lists unknown section "${sid}"`);
  }
}
for (const s of index.sections ?? []) {
  for (const p of s.samples ?? []) {
    if (!existsSync(abs(p))) err(`section "${s.id}" references missing sample "${p}"`);
    if (!manifestSamplePaths.has(p)) err(`section "${s.id}" references sample "${p}" absent from samples[]`);
    else if (!sampleSectionsOf.get(p).has(s.id)) err(`section "${s.id}" lists sample "${p}", not reciprocated`);
  }
}
for (const [p, secs] of sampleSectionsOf) {
  for (const sid of secs) {
    const sec = (index.sections ?? []).find((s) => s.id === sid);
    if (sec && !(sec.samples ?? []).includes(p)) err(`sample "${p}" claims section "${sid}", not reciprocated`);
  }
}
// orphan detection: files with a known sample extension in a sample dir, not in manifest
for (const sub of sampleDirs) {
  const dir = abs(sub);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir)) {
    if (!sampleExts.has(extname(f))) continue;
    const relPath = `${sub}/${f}`;
    if (!manifestSamplePaths.has(relPath)) err(`sample file "${relPath}" exists on disk but is not in samples[]`);
  }
}

// 6. Sources: files exist, keys/ids unique, refs resolve ----------------------
const sourceByKey = new Map();
const seenKeys = new Set();
const seenIds = new Set();
for (const src of index.sources ?? []) {
  if (!existsSync(abs(src.file))) err(`source "${src.id}" file "${src.file}" does not exist`);
  if (src.id) { if (seenIds.has(src.id)) err(`duplicate source id "${src.id}"`); seenIds.add(src.id); }
  if (src.key) {
    if (seenKeys.has(src.key)) err(`duplicate source key "${src.key}"`);
    seenKeys.add(src.key); sourceByKey.set(src.key, src);
  }
}
const usedKeys = new Set();
for (const s of index.sections ?? []) {
  for (const k of s.sources ?? []) {
    usedKeys.add(k);
    if (!sourceByKey.has(k)) err(`section "${s.id}" cites unknown source key "${k}"`);
  }
}
for (const src of index.sources ?? []) {
  if (!src.key) continue;
  const uncited = src.claims === 0 || /uncited/i.test(src.title ?? "");
  if (!usedKeys.has(src.key) && !uncited) warn(`source key "${src.key}" (${src.id}) defined but cited by no section`);
}

// 7. Guide prose citation keys -------------------------------------------------
const guideDefKeys = new Map();
const guideUsedKeys = new Set();
guideLines.forEach((line) => {
  const def = line.match(/^\[([a-z0-9-]+)\]:\s+(\S+)/);
  if (def) guideDefKeys.set(def[1], def[2]);
});
for (const m of guideText.matchAll(/\]\[([a-z0-9-]+)\]/g)) guideUsedKeys.add(m[1]);
for (const k of guideUsedKeys) if (!guideDefKeys.has(k)) err(`guide uses citation key [${k}] with no definition`);
for (const k of guideDefKeys.keys()) {
  if (!guideUsedKeys.has(k)) warn(`guide defines citation key [${k}] never used in prose`);
  if (sourceByKey.size && !sourceByKey.has(k)) err(`guide defines citation key [${k}] absent from index.json sources[]`);
}
for (const k of sourceByKey.keys()) if (!guideDefKeys.has(k)) warn(`index.json source key "${k}" has no [${k}]: in the guide`);

// 8. Optional cross-check against raw_outputs/sources/sources.json -------------
const sourcesJsonRel = index.indexes?.sourcesJson;
if (sourcesJsonRel && existsSync(abs(sourcesJsonRel))) {
  let raw = null;
  try { raw = JSON.parse(readFileSync(abs(sourcesJsonRel), "utf8")); }
  catch (e) { err(`cannot parse ${sourcesJsonRel}: ${e.message}`); }
  if (Array.isArray(raw)) {
    const byId = new Map(raw.map((s) => [s.id, s]));
    for (const src of index.sources ?? []) {
      const other = byId.get(src.id);
      if (!other) { err(`source "${src.id}" in index.json but missing from ${sourcesJsonRel}`); continue; }
      if ((other.key ?? "") !== (src.key ?? "")) err(`source "${src.id}" key mismatch index.json vs sources.json`);
      if (other.url !== src.url) err(`source "${src.id}" URL differs index.json vs sources.json`);
    }
    for (const o of raw) if (!(index.sources ?? []).some((s) => s.id === o.id)) err(`source "${o.id}" in ${sourcesJsonRel} but missing from index.json`);
  }
}
for (const [k, url] of guideDefKeys) {
  const src = sourceByKey.get(k);
  if (src && src.url !== url) warn(`citation [${k}] URL differs: guide vs index.json`);
}

// Report -----------------------------------------------------------------------
const rel = (p) => relative(ROOT, p);
if (warnings.length) {
  console.log(`\n⚠  ${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`   - ${w}`);
}
if (errors.length) {
  console.error(`\n✗  ${errors.length} error(s) in ${rel(indexPath)}:`);
  for (const e of errors) console.error(`   - ${e}`);
  process.exit(1);
}
console.log(
  `\n✓  index.json is consistent — ${(index.sections ?? []).length} sections, ` +
    `${(index.samples ?? []).length} samples, ${(index.sources ?? []).length} sources verified.`
);
