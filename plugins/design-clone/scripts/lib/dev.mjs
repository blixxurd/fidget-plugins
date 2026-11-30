// The clone's dev server.
//
// For the react stack the scripts run it themselves, and the skill pre-approves that, so it
// must never run code the agent wrote. The agent writes only inside the output folder, so
// nothing Node runs may come from there: Vite and React are the pinned packages in the
// plugin's data directory (installed from the plugin's own lockfile, scripts off), and Vite
// starts with the plugin's own settings file (--config), so it never loads a vite.config,
// PostCSS setup, plugin or package from the clone; that file also guards Node against loading
// any module from the clone or any CSS preprocessor (see its header), and a clone holding a
// node_modules folder doesn't start. The clone's files are only transformed and sent to the
// browser, where they run inside Chrome. It listens on 127.0.0.1, on a free port,
// in its own process group so it outlives the command, logged to reference/dev.log and
// recorded in reference/dev.json and as the session's clone address.
//
// Other stacks (Next, Astro, SvelteKit, Vue, Svelte) run the clone's own code in Node, so the
// scripts never start them. The agent starts that server itself, with the user's say, on the
// port `dev OUT --free-port` prints, and `dev OUT --port N` records it.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:net";
import { dirname, join } from "node:path";
import { REACT_DISK_MB, STACKS, depsStatus, homeDir, installDeps, setDir } from "./deps.mjs";
import { commandOf } from "./serve.mjs";
import { UsageError, loadSession, localUrl, paths, readJson, saveSession, writeJson } from "./session.mjs";

const REACT = join(STACKS, "react");
export const REACT_CONFIG = join(REACT, "vite.config.mjs");
const SCAFFOLD = join(REACT, "scaffold");

export function freePort() {
  return new Promise((ok, fail) => {
    const srv = createServer();
    srv.once("error", fail);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => ok(port));
    });
  });
}

export const isReact = (stack) => /^react/i.test(String(stack || ""));

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

async function responds(url) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return r.status < 500;
  } catch {
    return false;
  }
}

// The react stack's starting files, copied into the clone where it has none of its own yet:
// index.html, src/main.jsx, src/App.jsx, and a package.json and vite.config.js for running
// the clone later without the plugin. The scripts' own dev server reads neither of those two.
export function scaffold(root) {
  const made = [];
  const walk = (dir, rel = "") => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const from = join(dir, e.name), to = join(root, rel, e.name);
      if (e.isDirectory()) walk(from, join(rel, e.name));
      else if (!existsSync(to)) {
        mkdirSync(dirname(to), { recursive: true });
        copyFileSync(from, to);
        made.push(join(rel, e.name));
      }
    }
  };
  walk(SCAFFOLD);
  return made;
}

// Is the process at rec.pid the Vite this module started for this clone? dev.json sits in the
// output folder, where anything could have been written, and a pid can belong to another
// program after a restart.
function isOurVite(rec, home) {
  if (!rec || rec.kind !== "react" || !Number.isInteger(rec.pid) || !alive(rec.pid)) return false;
  const cmd = commandOf(rec.pid);
  return Boolean(cmd && cmd.includes(join(setDir(home, "react"), "node_modules", "vite")) && cmd.includes(REACT_CONFIG));
}

export async function startDev(out, { timeoutMs = 90000, install = true } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  if (!isReact(s.stack)) throw new UsageError(`dev starts the react stack's server only. For ${s.stack}, start its dev server yourself (the user approves that) on the port \`dev OUT --free-port\` prints, then run \`dev OUT --port <port>\``);
  // Vite looks for some packages in the clone before its own; the plugin's config refuses
  // them, and a clone with packages of its own doesn't start at all.
  if (existsSync(join(P.root, "node_modules"))) throw new UsageError(`${join(P.root, "node_modules")} exists. The react stack runs only the plugin's own pinned React and Vite, and nothing in a clone is installed with npm: delete that folder, then run dev again`);
  const home = homeDir(out);
  const old = readJson(P.dev);
  if (old && !old.stoppedAt && isOurVite(old, home) && (await responds(old.url))) {
    if (s.cloneUrl !== old.url) {
      s.cloneUrl = old.url;
      saveSession(out, s);
    }
    return { ...old, reused: true };
  }
  let st = depsStatus(home, "react");
  if (!st.installed) {
    if (!install) throw new UsageError(`the react stack's packages are not installed in ${st.dir}`);
    const r = installDeps(home, "react");
    if (!r.ok) throw new Error(`installing the react stack (about ${REACT_DISK_MB} MB) into ${st.dir} failed: ${r.message}`);
    st = depsStatus(home, "react");
  }
  const made = scaffold(P.root);
  const port = await freePort();
  const vite = join(st.dir, "node_modules", "vite", "bin", "vite.js");
  // --configLoader native: Vite imports the plugin's config as it is, with no bundled copy
  // written next to it.
  const args = [vite, "--config", REACT_CONFIG, "--configLoader", "native", "--host", "127.0.0.1", "--port", String(port), "--strictPort"];
  const envDir = join(home, "design-clone-vite", "empty-env");
  mkdirSync(envDir, { recursive: true });
  const log = openSync(P.devLog, "a");
  const child = spawn(process.execPath, args, {
    cwd: P.root,
    detached: true,
    stdio: ["ignore", log, log],
    env: { ...process.env, DC_ROOT: P.root, DC_STACK: st.dir, DC_CACHE: join(home, "design-clone-vite", "cache", createHash("sha256").update(P.root).digest("hex").slice(0, 16)), DC_ENV_DIR: envDir, BROWSER: "none", NODE_OPTIONS: "" },
  });
  child.unref();
  const url = `http://127.0.0.1:${port}/`;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    await new Promise((r) => setTimeout(r, 300));
    if (!alive(child.pid)) break;
    if (await responds(url)) {
      const rec = { kind: "react", pid: child.pid, port, url, command: `node ${args.join(" ")}`, startedAt: new Date().toISOString(), scaffolded: made };
      writeJson(P.dev, rec);
      const fresh = loadSession(out);
      fresh.cloneUrl = url;
      saveSession(out, fresh);
      return rec;
    }
  }
  try { process.kill(-child.pid); } catch {}
  const tail = existsSync(P.devLog) ? readFileSync(P.devLog, "utf8").split("\n").slice(-15).join("\n") : "";
  throw new Error(`the dev server did not answer at ${url}; the end of ${P.devLog}:\n${tail}`);
}

// Records a dev server the agent started itself, for a stack the scripts don't run: only on
// this machine, and only when it answers.
export async function attachDev(out, port) {
  const n = Number(port);
  if (!Number.isInteger(n) || n < 1024 || n > 65535) throw new UsageError("--port takes the dev server's port on 127.0.0.1 (1024-65535)");
  const url = localUrl(`http://127.0.0.1:${n}/`);
  if (!(await responds(url))) throw new UsageError(`nothing answers at ${url}; start the dev server first`);
  const P = paths(out);
  writeJson(P.dev, { kind: "attached", port: n, url, startedAt: new Date().toISOString() });
  const s = loadSession(out);
  s.cloneUrl = url;
  saveSession(out, s);
  return { url };
}

// Stops the dev server this module started (its whole process group), only after making sure
// the process is that server, and serves the clone from the folder again. A server the agent
// started is only forgotten, never killed from here.
export async function stopDev(out) {
  const P = paths(out);
  const old = readJson(P.dev);
  if (!old || old.stoppedAt) return false;
  const s = loadSession(out);
  if (old.kind === "react" && isOurVite(old, homeDir(out))) {
    for (const sig of ["SIGTERM", "SIGKILL"]) {
      if (!alive(old.pid)) break;
      try { process.kill(-old.pid, sig); } catch {
        try { process.kill(old.pid, sig); } catch {}
      }
      for (let i = 0; i < 30 && alive(old.pid); i++) await new Promise((r) => setTimeout(r, 100));
    }
  }
  writeJson(P.dev, { ...old, stoppedAt: new Date().toISOString() });
  const fresh = loadSession(out);
  if (fresh.cloneUrl === old.url) {
    fresh.cloneUrl = null;
    saveSession(out, fresh);
  }
  return true;
}

