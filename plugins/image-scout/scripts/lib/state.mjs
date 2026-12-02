// A run: one folder, .image-scout/<name>/ in the working directory, holding the slots the agent
// asked for, what each search found and downloaded, and what was picked.
//
//   slots.json        written by the agent: { "slots": [ { id, query, count, minWidth,
//                     minHeight, shape, note } ] }
//   state.json        written by the scripts: per slot its attempts, candidates and picks
//   cache.json        each engine's results per query and filter, so slots sharing a query
//                     search once
//   candidates/<slot>/<n>.<ext>, sheets/<slot>-<attempt>.png, looks/*.png
//   ../.gitignore     "*" in .image-scout/, so nothing here is committed by accident
import { existsSync, readFileSync, realpathSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

export class UsageError extends Error {}

export const MAX_QUERIES = 3; // the first query and two rewordings
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SHAPES = ["any", "wide", "tall", "square"];

// The real path, also for a path that doesn't exist yet: its deepest existing folder, resolved,
// plus the rest (macOS's /var is a link to /private/var, and the working directory comes back
// resolved).
const real = (p) => {
  const full = resolve(p);
  try {
    return realpathSync(full);
  } catch {
    const up = dirname(full);
    return up === full ? full : join(real(up), basename(full));
  }
};

export const inside = (p, dir) => {
  const r = relative(real(dir), real(p));
  return r === "" || (!r.startsWith("..") && !isAbsolute(r) && !r.startsWith(sep));
};

// The run folder: .image-scout/<name> inside the working directory, always, so a mistyped path
// can't make image-scout write into a folder of the project.
export function runDir(arg, cwd = process.cwd()) {
  if (!arg) throw new UsageError("name the run folder, such as .image-scout/blog-post");
  const dir = resolve(cwd, arg);
  if (!inside(dir, cwd) || real(dir) === real(cwd)) throw new UsageError(`the run folder must be a folder inside the working directory, not ${arg}`);
  if (basename(dirname(dir)) !== ".image-scout") throw new UsageError(`the run folder is .image-scout/<name>, such as .image-scout/blog-post, not ${arg}`);
  return dir;
}

// Where image-scout keeps its Chrome profile: the plugin's data folder (--data, which the skill
// passes as ${CLAUDE_PLUGIN_DATA}), else $IMAGE_SCOUT_DATA, else ~/.cache/image-scout. Never
// inside the working directory: the profile holds cookies, which don't belong in a project.
// Started from the home folder (or above it), everything is inside it, so there the rule is
// left out.
export function dataDir(data, cwd = process.cwd()) {
  let dir;
  if (data && !/\$\{/.test(data) && String(data).trim()) dir = resolve(String(data));
  else if (process.env.IMAGE_SCOUT_DATA) dir = resolve(process.env.IMAGE_SCOUT_DATA);
  else dir = join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "image-scout");
  if (inside(dir, cwd) && !inside(homedir(), cwd)) throw new UsageError(`the data folder ${dir} is inside the working directory; image-scout's Chrome profile holds cookies and must live outside the project (pass --data with a folder elsewhere)`);
  return dir;
}
export const profileDir = (data) => join(data, "chrome-profile");

const readJson = (p, fallback) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return fallback;
    throw new UsageError(`${p} is not valid JSON: ${e.message}`);
  }
};
export const writeJson = (p, v) => {
  const tmp = `${p}.tmp-${process.pid}`;
  writeFileSync(tmp, JSON.stringify(v, null, 2) + "\n");
  renameSync(tmp, p);
};

// Checks and normalizes slots.json. Problems are collected and reported together.
export function readSlots(dir) {
  const path = join(dir, "slots.json");
  if (!existsSync(path)) throw new UsageError(`no ${relative(process.cwd(), path)}: write the slots there first`);
  const raw = readJson(path);
  const list = Array.isArray(raw) ? raw : raw?.slots;
  if (!Array.isArray(list) || !list.length) throw new UsageError(`${path} needs a "slots" list with at least one slot`);
  const problems = [];
  const ids = new Set();
  const slots = list.map((s, i) => {
    const where = `slot ${i + 1}${s?.id ? ` (${s.id})` : ""}`;
    if (!s || typeof s !== "object") return problems.push(`${where} is not an object`), null;
    const id = String(s.id ?? "").trim();
    if (!ID.test(id)) problems.push(`${where}: id must be lowercase letters, digits and dashes (it becomes a file name)`);
    if (ids.has(id)) problems.push(`${where}: id ${id} is used twice`);
    ids.add(id);
    const query = String(s.query ?? "").replace(/\s+/g, " ").trim();
    if (!query) problems.push(`${where}: no query`);
    if (query.length > 200) problems.push(`${where}: query longer than 200 characters`);
    const count = s.count === undefined ? 1 : Number(s.count);
    if (!Number.isInteger(count) || count < 1 || count > 12) problems.push(`${where}: count must be 1 to 12`);
    const num = (k) => (s[k] === undefined || s[k] === null ? null : Number(s[k]));
    const minWidth = num("minWidth"), minHeight = num("minHeight");
    for (const [k, v] of [["minWidth", minWidth], ["minHeight", minHeight]]) if (v !== null && (!Number.isInteger(v) || v < 1 || v > 10000)) problems.push(`${where}: ${k} must be a whole number of pixels`);
    const shape = s.shape === undefined ? "any" : String(s.shape);
    if (!SHAPES.includes(shape)) problems.push(`${where}: shape must be one of ${SHAPES.join(", ")}`);
    return { id, query, count, minWidth, minHeight, shape, note: s.note ? String(s.note).slice(0, 300) : "" };
  });
  if (problems.length) throw new UsageError(`slots.json:\n  ${problems.join("\n  ")}`);
  return slots;
}

export function openRun(dir) {
  // slots.json comes first: the agent writes it, which makes the folder.
  const slots = readSlots(dir);
  // A .gitignore of "*" in .image-scout/ keeps the downloads out of git, itself included.
  const ignore = join(dirname(dir), ".gitignore");
  if (!existsSync(ignore)) writeFileSync(ignore, "*\n");
  const state = readJson(join(dir, "state.json"), { version: 1, slots: {} });
  // Slots new in slots.json start pending; a pending slot takes its query from slots.json, a
  // searched one keeps its own (a new query for it goes through retry).
  for (const s of slots) {
    const st = (state.slots[s.id] ??= { status: "pending", queries: [s.query], attempts: [], candidates: [], picks: [], unfilled: null, next: 1 });
    if (st.status === "pending" && st.attempts.length === 0) st.queries = [s.query];
    // A search stopped while downloading (killed, or its tool gave up on it): the slot is
    // searched if that attempt got anything, else pending, so the next search takes it up.
    if (st.status === "downloading") st.status = st.candidates.some((c) => c.attempt === st.attempts.length) ? "searched" : "pending";
  }
  return { dir, state, slots, save: () => writeJson(join(dir, "state.json"), state) };
}

export const readCache = (dir) => readJson(join(dir, "cache.json"), {});
export const writeCache = (dir, cache) => writeJson(join(dir, "cache.json"), cache);
