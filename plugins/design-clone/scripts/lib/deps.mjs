// Where the npm packages live and how they get there. The plugin's persistent data directory
// (${CLAUDE_PLUGIN_DATA}, kept across plugin updates) when the skill passes one; otherwise
// $DESIGN_CLONE_DEPS, otherwise a cache folder. Inside it the packages go into folders of
// their own ("packages" for the browser driver, "stacks/react" for Vite and React), so a
// folder that already holds something else is never overwritten. Each set is pinned by a
// lockfile the plugin ships and installed with npm ci, lifecycle scripts off, into a fresh
// folder that is then renamed into place: two first runs at once can't leave a half install.
//
// Nothing here is ever taken from the output folder. The skill pre-approves file edits there,
// so code loaded from it would be code the agent wrote; see trustedHome().
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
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

// Folders the agent may write to without asking: the output folder, and any folder at the
// top of the working directory with "clone" in its name (the skill pre-approves edits there).
// Code is never loaded from them.
export function agentWritable(p, out) {
  if (out && inside(p, out)) return true;
  const r = relative(real(process.cwd()), real(p));
  if (r.startsWith("..") || r.startsWith(sep)) return false;
  return /clone/i.test(r.split(sep)[0] || "");
}

// A data directory the skill passed, unless it is an unfilled ${...} placeholder (the skill
// was copied out of its plugin) or a folder the agent can write to.
export function depsHome(data, out) {
  if (data && !/\$\{/.test(data) && String(data).trim()) {
    const dir = resolve(String(data));
    if (agentWritable(dir, out)) throw new Error(`--data ${dir} is inside a folder the clone writes to; packages the scripts run must live outside it`);
    return { dir, kind: "plugin data directory" };
  }
  if (process.env.DESIGN_CLONE_DEPS) return { dir: resolve(process.env.DESIGN_CLONE_DEPS), kind: "DESIGN_CLONE_DEPS" };
  const base = process.env.XDG_CACHE_HOME || join(homedir(), ".cache");
  return { dir: join(base, "design-clone"), kind: "cache folder" };
}

// The home recorded in a session, if it can be trusted: outside every folder the agent may
// write to. Otherwise the default home, as if none had been recorded.
export function trustedHome(recorded, out) {
  if (recorded && !agentWritable(recorded, out)) return resolve(recorded);
  return depsHome(null, out).dir;
}

const SETS = {
  packages: { shipped: SHIPPED, folder: "packages" },
  react: { shipped: join(STACKS, "react"), folder: join("stacks", "react") },
};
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

export function installDeps(home, set = "packages") {
  const final = setDir(home, set);
  const own = pinned(set).name;
  const pj = join(final, "package.json");
  if (existsSync(pj)) {
    let name = null;
    try {
      name = JSON.parse(readFileSync(pj, "utf8")).name;
    } catch {}
    if (name !== own) return { ok: false, message: `${final} holds another project's package.json; refusing to install over it` };
  }
  mkdirSync(dirname(final), { recursive: true });
  const tmp = mkdtempSync(join(dirname(final), ".install-"));
  try {
    for (const f of ["package.json", "package-lock.json"]) copyFileSync(join(SETS[set].shipped, f), join(tmp, f));
    const npm = process.platform === "win32" ? "npm.cmd" : "npm";
    const r = spawnSync(npm, ["ci", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: tmp, encoding: "utf8", shell: process.platform === "win32" });
    if (r.error) return { ok: false, message: `could not run npm: ${r.error.message}` };
    if (r.status !== 0) return { ok: false, message: (r.stderr || r.stdout || "npm ci failed").trim().split("\n").slice(-5).join("\n") };
    // Another run may have finished first; its install is as good as this one.
    if (depsStatus(home, set).installed) return { ok: true };
    if (existsSync(final)) rmSync(final, { recursive: true, force: true });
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
