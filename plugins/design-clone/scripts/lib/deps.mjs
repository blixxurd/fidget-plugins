// Where the npm packages live and how they get there. The plugin's persistent data directory
// (${CLAUDE_PLUGIN_DATA}, kept across plugin updates) when the skill passes one; otherwise
// $DESIGN_CLONE_DEPS, otherwise a cache folder. Inside it the packages go into folders of
// their own ("design-clone-packages" for the browser driver, "design-clone-react" for Vite and
// React), and a folder the plugin didn't make is never replaced. Each set is pinned by a
// lockfile the plugin ships and installed with npm ci, lifecycle scripts off, into a fresh
// folder that is then renamed into place: two first runs at once can't leave a half install.
//
// Nothing here is ever taken from a folder the agent may write to, or from the session file:
// code loaded from there could be code the agent wrote. See agentWritable() and depsHome().
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { UsageError } from "./session.mjs";
import { fileURLToPath } from "node:url";

const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), "..");
export const SHIPPED = join(SCRIPTS, "deps");
export const STACKS = join(SCRIPTS, "stacks");
// Measured for playwright-core 1.65.1, its only package: a 3.2 MB download, 14 MB on disk.
export const DOWNLOAD_MB = 3.2;
export const DISK_MB = 14;
// Measured for the react stack (vite 8.3.8, react 19.3.1): about 39 MB on disk.
export const REACT_DISK_MB = 39;

// The real path, also for a path that doesn't exist yet: its deepest existing folder,
// resolved, plus the rest (macOS's /var is a link to /private/var).
const real = (p) => {
  const full = resolve(p);
  try {
    return realpathSync(full);
  } catch {
    const up = dirname(full);
    return up === full ? full : join(real(up), basename(full));
  }
};
const inside = (p, dir) => {
  const r = relative(real(dir), real(p));
  return r === "" || (!r.startsWith("..") && !r.startsWith(sep) && !/^[a-z]:/i.test(r));
};

// Directories whose edits always ask, even in acceptEdits mode or with an allow rule (Claude
// Code's protected paths), so a folder under one of them can hold packages even inside the
// working directory.
const PROTECTED = new Set([".claude", ".git"]);

// Folders the agent may be able to write to without asking: the output folder, and anything
// under the working directory (in acceptEdits mode every edit there is accepted, and the skill
// pre-approves edits in clone-* folders), except under a protected directory. Code is never
// loaded from them.
export function agentWritable(p, out) {
  if (out && inside(p, out)) return true;
  const r = relative(real(process.cwd()), real(p));
  if (r === "") return true;
  if (r.startsWith("..") || isAbsolute(r)) return false;
  const segs = r.split(sep);
  return !segs.some((x, k) => PROTECTED.has(x) && !(x === ".claude" && segs[k + 1] === "worktrees"));
}

// The packages' home, worked out afresh by every command and never read from the session,
// which anything may edit: the --data folder (the skill passes ${CLAUDE_PLUGIN_DATA}, which is
// not in the environment of Bash commands, so it has to be passed each time), else
// $DESIGN_CLONE_DEPS, else a cache folder. An unfilled ${...} placeholder (the skill copied
// out of its plugin) counts as no --data. Whichever it is must lie outside every folder the
// agent may write to.
let DATA = null;
export const useData = (data) => {
  DATA = data ?? null;
};

export function depsHome(data = DATA, out) {
  let pick;
  if (data && !/\$\{/.test(data) && String(data).trim()) pick = { dir: resolve(String(data)), kind: "plugin data directory", flag: "--data" };
  else if (process.env.DESIGN_CLONE_DEPS) pick = { dir: resolve(process.env.DESIGN_CLONE_DEPS), kind: "DESIGN_CLONE_DEPS", flag: "DESIGN_CLONE_DEPS" };
  else pick = { dir: join(process.env.XDG_CACHE_HOME || join(homedir(), ".cache"), "design-clone"), kind: "cache folder", flag: "the cache folder" };
  if (agentWritable(pick.dir, out)) throw new UsageError(`${pick.flag} ${pick.dir} is inside the working directory or the output folder, where files may be written without asking; the packages the scripts run must live outside it (pass --data with a folder elsewhere)`);
  return { dir: pick.dir, kind: pick.kind };
}

export const homeDir = (out) => depsHome(DATA, out).dir;

// Folder names no project would have, so a home that is some project's folder is never
// touched outside them; and inside them the plugin replaces only what it put there.
const SETS = {
  packages: { shipped: SHIPPED, folder: "design-clone-packages" },
  react: { shipped: join(STACKS, "react"), folder: "design-clone-react" },
};
const MARKER = ".design-clone-install";
const pinned = (set) => JSON.parse(readFileSync(join(SETS[set].shipped, "package.json"), "utf8"));
export const setDir = (home, set = "packages") => join(home, SETS[set].folder);

export function depsStatus(home, set = "packages") {
  const dir = setDir(home, set);
  const want = pinned(set).dependencies;
  const missing = [];
  for (const [name, version] of Object.entries(want)) {
    const p = join(dir, "node_modules", name, "package.json");
    let v = null;
    try {
      v = JSON.parse(readFileSync(p, "utf8")).version;
    } catch {}
    if (v !== version) missing.push(`${name}@${version}`);
  }
  return { dir, installed: missing.length === 0, missing, packages: want };
}

// May the plugin replace this folder? Only when it is empty or is one of its own installs.
function replaceable(dir, set) {
  let names;
  try {
    names = readdirSync(dir).filter((n) => n !== ".DS_Store");
  } catch {
    return false;
  }
  if (!names.length || names.includes(MARKER)) return true;
  try {
    return JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name === pinned(set).name;
  } catch {
    return false;
  }
}

const npmCi = (cwd) => {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  return spawnSync(npm, ["ci", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"], { cwd, encoding: "utf8", shell: process.platform === "win32" });
};

export function installDeps(home, set = "packages", { run = npmCi } = {}) {
  const final = setDir(home, set);
  if (existsSync(final) && !replaceable(final, set)) return { ok: false, message: `${final} holds files the plugin didn't put there; refusing to replace it` };
  mkdirSync(dirname(final), { recursive: true });
  const tmp = mkdtempSync(join(dirname(final), ".install-"));
  try {
    for (const f of ["package.json", "package-lock.json"]) copyFileSync(join(SETS[set].shipped, f), join(tmp, f));
    const r = run(tmp);
    if (r.error) return { ok: false, message: `could not run npm: ${r.error.message}` };
    if (r.status !== 0) return { ok: false, message: (r.stderr || r.stdout || "npm ci failed").trim().split("\n").slice(-5).join("\n") };
    writeFileSync(join(tmp, MARKER), "Installed by the design-clone plugin from its pinned lockfile. The plugin may replace this folder.\n");
    // Another run may have finished first; its install is as good as this one.
    if (depsStatus(home, set).installed) return { ok: true };
    if (existsSync(final)) {
      if (!replaceable(final, set)) return { ok: false, message: `${final} holds files the plugin didn't put there; refusing to replace it` };
      rmSync(final, { recursive: true, force: true });
    }
    try {
      renameSync(tmp, final);
    } catch (e) {
      if (!depsStatus(home, set).installed) return { ok: false, message: `could not move the install into place: ${e.message}` };
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const s = depsStatus(home, set);
  return s.installed ? { ok: true } : { ok: false, message: `npm ci finished but ${s.missing.join(", ")} is not there` };
}

// Playwright's own Chromium, only when there is no Chrome and the user said yes: a large
// download into Playwright's cache folder.
export function installChromium(home) {
  const cli = join(setDir(home), "node_modules", "playwright-core", "cli.js");
  const r = spawnSync(process.execPath, [cli, "install", "chromium"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return r.status === 0 ? { ok: true } : { ok: false, message: (r.stderr || r.stdout || "").trim().split("\n").slice(-5).join("\n") };
}
