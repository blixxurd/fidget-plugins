// A record of what the scripts wrote into reference/, so an edit made any other way shows up.
// The scanner reads its brand terms and the source's text from reference/; editing them to
// get past a finding would hide the very thing it looks for. Each command that writes source
// data seals the files it wrote (reference/seal.json: path -> sha256), and verify() lists
// every sealed file that has changed or gone, and every file added outside the free areas.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { paths, readJson, writeJson } from "./session.mjs";

// Written by commands that run often (check, serve, skip, allow, choose) or kept for the
// agent's own work, so they are not sealed.
const FREE = [/^session\.json$/, /^seal\.json$/, /^checks\//, /^scratch\//, /^server\.(json|log)$/, /^dev\.(json|log)$/];
const isFree = (rel) => FREE.some((re) => re.test(rel));

function files(ref) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.isFile()) out.push(relative(ref, full).split(sep).join("/"));
    }
  };
  if (existsSync(ref)) walk(ref);
  return out.filter((r) => !isFree(r));
}

const hashOf = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");

// Call before a command writes; returns a function to call after it, which seals every file
// written in between and drops entries for files the command removed. Files changed before
// the command started and not rewritten by it stay unsealed, so verify() still reports them.
// The first seal of an output made before sealing existed takes in everything already there.
export function startSeal(out) {
  const P = paths(out);
  const since = Date.now() - 1000;
  const before = new Set(files(P.ref));
  const first = !existsSync(join(P.ref, "seal.json"));
  return () => {
    const file = join(P.ref, "seal.json");
    const seal = readJson(file, {});
    const now = files(P.ref);
    for (const rel of now) {
      const full = join(P.ref, rel);
      if (first || statSync(full).mtimeMs >= since || !seal[rel] && !before.has(rel)) seal[rel] = hashOf(full);
    }
    for (const rel of Object.keys(seal)) if (before.has(rel) && !now.includes(rel)) delete seal[rel];
    writeJson(file, seal);
  };
}

// verify(out) -> [{ file, problem }] for each sealed file changed or missing and each file
// added outside the free areas. Every output has a seal from init on, so a missing or empty
// one is a problem too, never a pass.
export function verify(out) {
  const P = paths(out);
  if (!existsSync(P.ref)) return [];
  const seal = readJson(join(P.ref, "seal.json"));
  if (!seal || typeof seal !== "object" || Array.isArray(seal) || !Object.keys(seal).length) {
    return [{ file: "reference/seal.json", problem: existsSync(join(P.ref, "seal.json")) ? "unreadable or empty" : "missing" }];
  }
  const problems = [];
  const now = new Set(files(P.ref));
  for (const [rel, hash] of Object.entries(seal)) {
    if (!now.has(rel)) problems.push({ file: `reference/${rel}`, problem: "deleted" });
    else if (hashOf(join(P.ref, rel)) !== hash) problems.push({ file: `reference/${rel}`, problem: "changed" });
  }
  for (const rel of now) if (!(rel in seal)) problems.push({ file: `reference/${rel}`, problem: "added (scratch work goes in reference/scratch/)" });
  return problems;
}
