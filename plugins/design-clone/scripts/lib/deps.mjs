// Where the npm packages live and how they get there. The plugin's persistent data directory
// (${CLAUDE_PLUGIN_DATA}, kept across plugin updates) when the skill passes one; otherwise
// $DESIGN_CLONE_DEPS, otherwise a cache folder. The packages are pinned by the lockfile in
// scripts/deps/ and installed with npm ci, lifecycle scripts off.
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const SHIPPED = join(dirname(fileURLToPath(import.meta.url)), "..", "deps");
// Measured for playwright-core 1.65.1, its only package: a 3.2 MB download, 14 MB on disk.
export const DOWNLOAD_MB = 3.2;
export const DISK_MB = 14;

const pinned = () => JSON.parse(readFileSync(join(SHIPPED, "package.json"), "utf8")).dependencies;

// A data directory the skill passed, unless it is an unfilled ${...} placeholder (the skill
// was copied out of its plugin).
export function depsHome(data) {
  if (data && !/\$\{/.test(data) && data.trim()) return { dir: resolve(data), kind: "plugin data directory" };
  if (process.env.DESIGN_CLONE_DEPS) return { dir: resolve(process.env.DESIGN_CLONE_DEPS), kind: "DESIGN_CLONE_DEPS" };
  const base = process.env.XDG_CACHE_HOME || join(homedir(), ".cache");
  return { dir: join(base, "design-clone"), kind: "cache folder" };
}

export function depsStatus(dir) {
  const want = pinned();
  const missing = [];
  for (const [name, version] of Object.entries(want)) {
    const p = join(dir, "node_modules", name, "package.json");
    if (!existsSync(p) || JSON.parse(readFileSync(p, "utf8")).version !== version) missing.push(`${name}@${version}`);
  }
  return { dir, installed: missing.length === 0, missing, packages: want };
}

export function installDeps(dir) {
  mkdirSync(dir, { recursive: true });
  for (const f of ["package.json", "package-lock.json"]) copyFileSync(join(SHIPPED, f), join(dir, f));
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const r = spawnSync(npm, ["ci", "--ignore-scripts", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: dir, encoding: "utf8", shell: process.platform === "win32" });
  if (r.error) return { ok: false, message: `could not run npm: ${r.error.message}` };
  if (r.status !== 0) return { ok: false, message: (r.stderr || r.stdout || "npm ci failed").trim().split("\n").slice(-5).join("\n") };
  const s = depsStatus(dir);
  return s.installed ? { ok: true } : { ok: false, message: `npm ci finished but ${s.missing.join(", ")} is not there` };
}

// Playwright's own Chromium, only when there is no Chrome and the user said yes: a large
// download into Playwright's cache folder.
export function installChromium(dir) {
  const cli = join(dir, "node_modules", "playwright-core", "cli.js");
  const r = spawnSync(process.execPath, [cli, "install", "chromium"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  return r.status === 0 ? { ok: true } : { ok: false, message: (r.stderr || r.stdout || "").trim().split("\n").slice(-5).join("\n") };
}
