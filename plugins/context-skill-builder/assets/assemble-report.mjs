#!/usr/bin/env node
// Tally the skeptics' votes on one theme's claims into the report that
// research-to-raw-outputs.mjs reads.
//
//   node assemble-report.mjs <claims.json> <votes-1.json> <votes-2.json> <votes-3.json> [-o report.json]
//
// claims.json is a researcher's output (assets/research/researcher.md); each votes file is
// one skeptic's (assets/research/skeptic.md). A claim survives only if fewer than a
// majority of the skeptics refuted it: with three, fewer than two. A skeptic that cast no
// vote on a claim counts as refuting it, so a skipped check can never let a claim through.
//
// Writes the report to -o (or stdout) and a one-line tally to stderr.

import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const outIdx = args.indexOf("-o");
const outPath = outIdx >= 0 ? args[outIdx + 1] : null;
if (outIdx >= 0) args.splice(outIdx, 2);
const [claimsPath, ...votePaths] = args;

if (!claimsPath || votePaths.length < 1) {
  console.error("Usage: node assemble-report.mjs <claims.json> <votes-1.json> [votes-2.json …] [-o report.json]");
  process.exit(1);
}

const load = (p) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    console.error(`FATAL: cannot read ${p}: ${e.message}`);
    process.exit(1);
  }
};

const research = load(claimsPath);
const claims = Array.isArray(research.claims) ? research.claims : [];
if (!claims.length) {
  console.error(`FATAL: ${claimsPath} has no claims[]`);
  process.exit(1);
}
const ids = claims.map((c) => c.id);
const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
if (dupes.length) {
  console.error(`FATAL: duplicate claim ids in ${claimsPath}: ${[...new Set(dupes)].join(", ")}`);
  process.exit(1);
}

const skeptics = votePaths.map((p) => {
  const votes = load(p).votes;
  if (!Array.isArray(votes)) {
    console.error(`FATAL: ${p} has no votes[]`);
    process.exit(1);
  }
  return new Map(votes.map((v) => [v.id, v]));
});
const n = skeptics.length;
const majority = Math.floor(n / 2) + 1;

const findings = [];
const refuted = [];
for (const c of claims) {
  const reasons = [];
  let against = 0;
  skeptics.forEach((votes, i) => {
    const v = votes.get(c.id);
    if (!v || v.refuted !== false) {
      against++;
      reasons.push(`skeptic ${i + 1}: ${v ? v.reason || "refuted" : "no vote (counted as refuted)"}`);
    }
  });
  const vote = `${against} of ${n} refuted`;
  const sources = Array.isArray(c.sources) ? c.sources : [];
  if (against < majority) {
    findings.push({
      claim: c.claim,
      confidence: c.confidence ?? "",
      sources,
      evidence: c.evidence ?? "",
      vote,
      verification: `${n}-vote adversarial check: ${vote} (survived)`,
    });
  } else {
    refuted.push({ claim: c.claim, source: sources[0] ?? "", vote, reasons });
  }
}

// Count surviving claims per source so the source index shows what each one backs.
const claimCount = new Map();
for (const f of findings) for (const u of f.sources) claimCount.set(u, (claimCount.get(u) ?? 0) + 1);
const sources = (Array.isArray(research.sources) ? research.sources : []).map((s) => ({
  url: s.url,
  title: s.title ?? "",
  quality: s.quality ?? "",
  angle: s.angle ?? "",
  claimCount: claimCount.get(s.url) ?? 0,
}));

const report = {
  question: research.question ?? "",
  summary: research.summary ?? "",
  caveats: research.caveats ?? [],
  findings,
  refuted,
  sources,
  stats: { claims: claims.length, survived: findings.length, refuted: refuted.length, skeptics: n },
};

const json = JSON.stringify(report, null, 2) + "\n";
if (outPath) writeFileSync(outPath, json);
else process.stdout.write(json);
console.error(`${claims.length} claims, ${findings.length} survived, ${refuted.length} refuted (${n} skeptics)`);
