// The clone's own dev server, for a stack that has one (Vite, Astro, Next, SvelteKit): started
// on a free port, in its own process group so it outlives the command, logged to
// reference/dev.log, and recorded in reference/dev.json and as the session's clone URL. Never a
// fixed port: another project's server may already hold it. It runs only the stack's own
// installed binary with fixed arguments, never a command it is handed: the skill's one
// pre-approved command line must not become a way to run anything without the user's say.
import { spawn } from "node:child_process";
import { existsSync, openSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { UsageError, loadSession, paths, readJson, saveSession, writeJson } from "./session.mjs";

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

// The dev server for the clone's package.json: the installed binary (run from
// node_modules/.bin, so nothing is ever downloaded) and its arguments, with {port} where the
// port goes.
export function devCommand(root) {
  const pkg = readJson(join(root, "package.json"));
  if (!pkg) return null;
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  if (deps["@sveltejs/kit"]) return ["vite", "dev", "--host", "127.0.0.1", "--port", "{port}", "--strictPort"];
  if (deps.astro) return ["astro", "dev", "--host", "127.0.0.1", "--port", "{port}"];
  if (deps.next) return ["next", "dev", "-H", "127.0.0.1", "-p", "{port}"];
  if (deps.vite) return ["vite", "--host", "127.0.0.1", "--port", "{port}", "--strictPort"];
  return null;
}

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

export async function startDev(out, { timeoutMs = 90000 } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const old = readJson(P.dev);
  if (old && !old.stoppedAt && alive(old.pid) && (await responds(old.url))) return { ...old, reused: true };
  const command = devCommand(P.root);
  if (!command) throw new UsageError("dev starts Vite, Astro, Next and SvelteKit projects, and the clone's package.json names none of them. For another stack, start its dev server yourself on the port `dev OUT --free-port` prints, then run `config OUT --clone-url http://127.0.0.1:<port>/`");
  if (!existsSync(join(P.root, "node_modules", ".bin", command[0]))) throw new UsageError(`the clone's packages are not installed yet (no node_modules/.bin/${command[0]}): run npm install in the output folder first`);
  const port = await freePort();
  const args = command.map((a) => a.replaceAll("{port}", String(port)));
  const bin = join(P.root, "node_modules", ".bin", args[0] + (process.platform === "win32" ? ".cmd" : ""));
  const line = [`node_modules/.bin/${args[0]}`, ...args.slice(1)].join(" ");
  const log = openSync(P.devLog, "a");
  const child = spawn(bin, args.slice(1), { cwd: P.root, detached: true, stdio: ["ignore", log, log], env: { ...process.env, PORT: String(port), BROWSER: "none" } });
  child.unref();
  const url = `http://127.0.0.1:${port}/`;
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    await new Promise((r) => setTimeout(r, 300));
    if (!alive(child.pid)) break;
    if (await responds(url)) {
      const rec = { pid: child.pid, port, url, command: line, startedAt: new Date().toISOString() };
      writeJson(P.dev, rec);
      s.cloneUrl = url;
      saveSession(out, s);
      return rec;
    }
  }
  try { process.kill(-child.pid); } catch {}
  const tail = existsSync(P.devLog) ? readFileSync(P.devLog, "utf8").split("\n").slice(-15).join("\n") : "";
  throw new Error(`the dev server did not answer at ${url}; the end of ${P.devLog}:\n${tail}`);
}

// Stops the recorded dev server (its whole process group) and serves the clone from the
// folder again.
export async function stopDev(out) {
  const P = paths(out);
  const old = readJson(P.dev);
  if (!old || old.stoppedAt) return false;
  for (const sig of ["SIGTERM", "SIGKILL"]) {
    if (!alive(old.pid)) break;
    try { process.kill(-old.pid, sig); } catch {
      try { process.kill(old.pid, sig); } catch {}
    }
    for (let i = 0; i < 30 && alive(old.pid); i++) await new Promise((r) => setTimeout(r, 100));
  }
  writeJson(P.dev, { ...old, stoppedAt: new Date().toISOString() });
  const s = loadSession(out);
  if (s.cloneUrl === old.url) {
    s.cloneUrl = null;
    saveSession(out, s);
  }
  return true;
}
