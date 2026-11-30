// A record of what the scripts wrote into reference/, so an edit made any other way shows up.
// The scanner reads its brand terms and the source's text from reference/; editing them to
// get past a finding would hide the very thing it looks for. Each command that writes source
// data seals the files it wrote (reference/seal.json: path -> sha256), and verify() lists
// every sealed file that has changed or gone, and every file added outside the free areas.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { paths, readJson, writeJson, writtenHash } from "./session.mjs";

// Written by commands that run often (check, serve, skip, allow, choose) or kept for the
// agent's own work, so they are not sealed.
const FREE = [/^session\.json(\.lock|\.\d+\.tmp)?$/, /^seal\.json$/, /^checks\//, /^scratch\//, /^server\.(json|log)$/, /^dev\.(json|log)$/, /^run\.log$/];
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

// Seals still open in this process. A command stopped by SIGTERM or SIGINT (a Bash timeout, a
// Ctrl-C) skips its finally blocks, so the handlers below close these first.
const OPEN = new Set();
let handlersOn = false;
const onSignal = (sig) => {
  for (const close of [...OPEN]) {
    try {
      close();
    } catch {}
  }
  process.exit(sig === "SIGINT" ? 130 : 143);
};

// Call before a command writes; returns a function to call after it, which seals every file
// the command wrote, with the hash of what it wrote (session.mjs writeFile/writeJson), and
// drops entries for files the command removed. Files it didn't write keep their old entries,
// so verify() still reports anything else that changed, also while the command was running.
// The first seal of an output (init) takes in what is there.
export function startSeal(out) {
  const P = paths(out);
  const before = new Set(files(P.ref));
  const first = !existsSync(join(P.ref, "seal.json"));
  // Callable any number of times (after each page, then in a finally): each call seals what
  // has been written so far. It stays registered for the signal handlers until the process
  // ends.
  const close = () => {
    const file = join(P.ref, "seal.json");
    const seal = readJson(file, {});
    const now = files(P.ref);
    for (const rel of now) {
      const full = join(P.ref, rel);
      const wrote = writtenHash(full);
      if (wrote) seal[rel] = wrote;
      else if (first) seal[rel] = hashOf(full);
    }
    for (const rel of Object.keys(seal)) if (before.has(rel) && !now.includes(rel)) delete seal[rel];
    writeJson(file, seal);
  };
  OPEN.add(close);
  if (!handlersOn) {
    handlersOn = true;
    for (const sig of ["SIGTERM", "SIGINT"]) process.once(sig, onSignal);
  }
  return close;
}

// A sealed JSON file, read only if it is exactly as the scripts wrote it. Commands take the
// source's address and the chosen pages from here, never from session.json, which anything
// may edit.
export function sealedJson(out, rel) {
  const P = paths(out);
  const full = join(P.ref, rel);
  const seal = readJson(join(P.ref, "seal.json"), {});
  if (!existsSync(full)) throw new SealError(`reference/${rel} is missing; run init again in a new folder`);
  if (!seal[rel] || hashOf(full) !== seal[rel]) throw new SealError(`reference/${rel} is not as the scripts wrote it, so it can't be trusted; start again in a new folder`);
  return JSON.parse(readFileSync(full, "utf8"));
}

export class SealError extends Error {}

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
