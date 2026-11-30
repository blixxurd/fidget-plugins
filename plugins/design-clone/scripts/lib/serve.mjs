// The compare server, on 127.0.0.1 only. The clone is served at / exactly as it is on disk
// (or, for a stack with its own dev server, framed from there), and the compare page at
// /__dc/: the original's screenshot and the live clone side by side at the same width, an
// overlay mode with an opacity slider, a section picker, a 1440/390 toggle, and a refresh
// whenever a file of the clone changes. reference/ is never served as part of the clone.
import { spawn } from "node:child_process";
import { createReadStream, existsSync, openSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { paths, readJson, writeJson } from "./session.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".htm": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".webp": "image/webp", ".avif": "image/avif", ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
  ".ttf": "font/ttf", ".otf": "font/otf", ".txt": "text/plain; charset=utf-8", ".md": "text/plain; charset=utf-8",
  ".xml": "application/xml", ".webm": "video/webm", ".mp4": "video/mp4",
};
const WATCH_SKIP = new Set(["reference", "node_modules", ".git"]);

// A file under root for a URL path, or null when it would leave root or names reference/.
export function fileFor(root, urlPath) {
  let p;
  try {
    p = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }
  const full = normalize(join(root, p));
  if (full !== root && !full.startsWith(root + sep)) return null;
  const rel = full.slice(root.length + 1).split(sep);
  if (rel[0] === "reference") return null;
  if (existsSync(full) && statSync(full).isDirectory()) return existsSync(join(full, "index.html")) ? join(full, "index.html") : null;
  if (existsSync(full)) return full;
  if (!extname(full) && existsSync(full + ".html")) return full + ".html";
  return null;
}

export function sendFile(res, file, extraHeaders = {}) {
  res.writeHead(200, { "content-type": TYPES[extname(file).toLowerCase()] || "application/octet-stream", "cache-control": "no-store", ...extraHeaders });
  createReadStream(file).pipe(res);
}

// A browser asks every site for /favicon.ico; a clone without one gets an empty answer, not
// a 404 in the console.
function noFavicon(res) {
  res.writeHead(204, { "cache-control": "no-store" });
  res.end();
}

const NOT_BUILT = (id) => `<!doctype html><meta charset="utf-8"><title>Not built yet</title><body style="margin:0;display:grid;place-items:center;height:100vh;font:15px system-ui,sans-serif;color:#6b7280;background:#f4f5f7"><p>The ${id.replace(/[<>&"]/g, "")} page is not built yet.</p>`;

// Serves root as a static site, for the self-check. Resolves to { url, close }.
export function staticServer(root, { port = 0 } = {}) {
  root = resolve(root);
  const server = createServer((req, res) => {
    const p = new URL(req.url, "http://x").pathname;
    const file = fileFor(root, p);
    if (!file) {
      if (p === "/favicon.ico") return noFavicon(res);
      res.writeHead(404, { "content-type": "text/plain" });
      return res.end("not found");
    }
    sendFile(res, file);
  });
  return new Promise((ok, fail) => {
    server.once("error", fail);
    server.listen(port, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => server.close(r)), server }));
  });
}

// The newest change among the clone's files, polled: works the same on every OS.
function snapshot(root) {
  let newest = 0, count = 0;
  const walk = (dir, depth) => {
    if (depth > 6) return;
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (depth === 0 && WATCH_SKIP.has(e.name)) continue;
      if (e.name === "node_modules" || e.name === ".git") continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) walk(full, depth + 1);
      else if (e.isFile()) {
        count++;
        newest = Math.max(newest, statSync(full).mtimeMs);
      }
    }
  };
  try { walk(root, 0); } catch {}
  return `${newest}:${count}`;
}

export function state(out, s) {
  const P = paths(out);
  const pages = (s.pages || []).map((pg) => {
    const ext = readJson(P.extract(pg.id), {});
    const check = readJson(P.checks(pg.id), {});
    const widths = {};
    for (const w of [1440, 390]) {
      const d = ext.widths?.[w];
      widths[w] = d
        ? {
            shot: existsSync(P.shot(pg.id, w)) ? `/__dc/shot/${encodeURIComponent(pg.id)}/${w}.png` : null,
            height: d.shot?.height ?? null,
            sections: (d.sections || []).map((x) => ({ name: x.name, y: x.box?.y ?? null, h: x.box?.h ?? null, hidden: Boolean(x.hidden), skipped: Boolean(s.skipped?.[pg.id]?.[x.name]) })),
            check: check.widths?.[w] ?? null,
          }
        : null;
    }
    return { id: pg.id, clonePath: pg.clonePath, problem: ext.problem?.reason ?? null, widths };
  });
  return { pages, cloneBase: s.cloneUrl || "/", sameOrigin: !s.cloneUrl, checkedAt: Object.fromEntries((s.pages || []).map((pg) => [pg.id, readJson(P.checks(pg.id), {}).at ?? null])) };
}

export function compareServer(out, s, { port = 0, devUrl } = {}) {
  const root = paths(out).root;
  const P = paths(out);
  if (devUrl) s = { ...s, cloneUrl: devUrl };
  const ui = readFileSync(join(HERE, "compare.html"), "utf8");
  const clients = new Set();
  let snap = snapshot(root);
  const timer = setInterval(() => {
    const now = snapshot(root);
    const checks = JSON.stringify(state(out, s).checkedAt);
    if (now !== snap || checks !== timer.checks) {
      const kind = now !== snap ? "change" : "check";
      snap = now;
      timer.checks = checks;
      for (const c of clients) c.write(`event: ${kind}\ndata: ${Date.now()}\n\n`);
    }
  }, 700);
  timer.checks = JSON.stringify(state(out, s).checkedAt);
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://x");
    const p = url.pathname;
    if (p === "/__dc" || p === "/__dc/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      return res.end(ui);
    }
    if (p === "/__dc/api/state") {
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      return res.end(JSON.stringify(state(out, s)));
    }
    if (p === "/__dc/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
      res.write(": hello\n\n");
      clients.add(res);
      req.on("close", () => clients.delete(res));
      return;
    }
    const shot = p.match(/^\/__dc\/shot\/([^/]+)\/(1440|390)\.png$/);
    if (shot) {
      const id = decodeURIComponent(shot[1]);
      if ((s.pages || []).some((pg) => pg.id === id) && existsSync(P.shot(id, shot[2]))) return sendFile(res, P.shot(id, shot[2]));
    }
    if (p.startsWith("/__dc/")) {
      res.writeHead(404);
      return res.end();
    }
    const file = fileFor(root, p);
    if (!file) {
      if (p === "/favicon.ico") return noFavicon(res);
      // A chosen page with no file yet: say so, rather than a 404 in the frame.
      const want = (s.pages || []).find((pg) => "/" + String(pg.clonePath || "").replace(/^\//, "").replace(/\.html?$/, "").replace(/^index$/, "") === p.replace(/\.html?$/, "").replace(/\/index$/, "/"));
      if (want) {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        return res.end(NOT_BUILT(want.id));
      }
      res.writeHead(404, { "content-type": "text/plain" });
      return res.end("not found");
    }
    sendFile(res, file);
  });
  return new Promise((ok, fail) => {
    server.once("error", fail);
    server.listen(port, "127.0.0.1", () => {
      const base = `http://127.0.0.1:${server.address().port}`;
      const close = () =>
        new Promise((r) => {
          clearInterval(timer);
          for (const c of clients) c.end();
          server.close(r);
          server.closeAllConnections();
        });
      ok({ url: `${base}/__dc/`, base, close, server });
    });
  });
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
    return r.ok;
  } catch {
    return false;
  }
}

// Starts the compare server as its own process, so it outlives this command and the session
// turn that ran it, and records where it is in reference/server.json.
export async function detach(out, { port = 0, devUrl, cli } = {}) {
  const P = paths(out);
  const old = readJson(P.server);
  if (old && !old.stoppedAt && alive(old.pid) && (await responds(old.url))) return { ...old, reused: true };
  const args = [cli, "serve", out, "--port", String(port || 0), "--foreground"];
  if (devUrl) args.push("--dev-url", devUrl);
  const log = openSync(P.serverLog, "a");
  const child = spawn(process.execPath, args, { detached: true, stdio: ["ignore", log, log] });
  child.unref();
  for (let i = 0; i < 50; i++) {
    await new Promise((r) => setTimeout(r, 100));
    const now = readJson(P.server);
    if (now && now.pid === child.pid && (await responds(now.url))) return now;
  }
  throw new Error(`the compare server did not start; see ${P.serverLog}`);
}

// Stops the recorded server and waits, up to 3 s, until its process is gone.
export async function stop(out) {
  const P = paths(out);
  const old = readJson(P.server);
  if (!old || old.stoppedAt) return false;
  if (alive(old.pid)) {
    try { process.kill(old.pid); } catch {}
    for (let i = 0; i < 30 && alive(old.pid); i++) await new Promise((r) => setTimeout(r, 100));
  }
  writeJson(P.server, { ...old, stoppedAt: new Date().toISOString() });
  return true;
}
