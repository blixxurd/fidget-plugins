// The output folder's layout. Deliverables sit at its top; everything that names or shows the
// source (its URL, screenshots, extraction data) lives in reference/, which the folder's own
// .gitignore leaves out and which can be deleted once the clone is done.
import { createHash } from "node:crypto";
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const REF = "reference";

// A page id as the scripts make them (home, article-2, p3). Ids name folders and files under
// reference/, and session.json is the agent's to edit, so anything else, such as "../x", is
// refused before it becomes a path.
export const PAGE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function pageId(id) {
  if (typeof id !== "string" || id.length > 64 || !PAGE_ID.test(id)) throw new UsageError(`page id ${JSON.stringify(id)} is not one the scripts made (lowercase letters, digits and dashes); run choose`);
  return id;
}

export function paths(out) {
  const root = resolve(out);
  const ref = join(root, REF);
  return {
    root,
    ref,
    session: join(ref, "session.json"),
    discovery: join(ref, "discovery.json"),
    sampled: (id) => join(ref, "discovery", `${pageId(id)}.json`),
    brand: join(ref, "brand.json"),
    tokens: join(ref, "tokens.json"),
    fonts: join(ref, "fonts.json"),
    page: (id) => join(ref, "pages", pageId(id)),
    extract: (id) => join(ref, "pages", pageId(id), "extract.json"),
    shot: (id, w) => join(ref, "pages", pageId(id), String(w), "page.png"),
    sectionShot: (id, w, name) => join(ref, "pages", pageId(id), String(w), "sections", `${name}.png`),
    sourceHtml: (id) => join(ref, "pages", pageId(id), "source.html"),
    sourceText: (id) => join(ref, "pages", pageId(id), "text.txt"),
    scratch: join(ref, "scratch"),
    dev: join(ref, "dev.json"),
    devLog: join(ref, "dev.log"),
    sourceCss: (id) => join(ref, "pages", pageId(id), "css"),
    checks: (id) => join(ref, "checks", `${pageId(id)}.json`),
    checkShot: (id, w) => join(ref, "checks", pageId(id), String(w), "clone.png"),
    checkSection: (id, w, name, kind) => join(ref, "checks", pageId(id), String(w), `${name}.${kind}.png`),
    runLog: join(ref, "run.log"),
    server: join(ref, "server.json"),
    serverLog: join(ref, "server.log"),
  };
}

// The run log: every stop, error and failed command, with its message, so the run never has to
// look for them in its own transcript (dc next and dc review show it). It holds the source's
// addresses, so it lives in reference/. Never fails a command.
export function runLog(out, text) {
  try {
    const P = paths(out);
    if (!existsSync(P.ref)) return;
    const body = String(text).split("\n").map((l) => l.slice(0, 400)).join("\n  ");
    appendFileSync(P.runLog, `${new Date().toISOString()} ${body}\n`);
  } catch {}
}

// The run log's entries, oldest first: each a time and its lines.
export function runLogEntries(out) {
  let text = "";
  try {
    text = readFileSync(paths(out).runLog, "utf8");
  } catch {
    return [];
  }
  return text.split(/\n(?=\d{4}-\d\d-\d\dT)/).map((e) => e.trim()).filter(Boolean);
}

// A line under a heading of NOTES.md, made if it isn't there. Only ever neutral words: NOTES.md
// is part of the clone.
export function noteLine(out, heading, line) {
  const file = join(paths(out).root, "NOTES.md");
  let text = existsSync(file) ? readFileSync(file, "utf8") : "# Notes\n";
  if (text.includes(line)) return;
  const h = `## ${heading}`;
  if (!text.includes(h)) text = text.replace(/\s*$/, "\n\n") + `${h}\n`;
  const at = text.indexOf(h) + h.length;
  const next = text.indexOf("\n## ", at);
  const end = next < 0 ? text.length : next;
  const body = text.slice(at, end).replace(/\s*$/, "");
  text = text.slice(0, at) + (body ? `${body}\n` : "\n\n") + `- ${line}\n` + (next < 0 ? "" : "\n" + text.slice(next + 1));
  writeFileSync(file, text);
}

export function readJson(p, fallback = null) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

// What this process wrote, by full path, as the sha256 of the bytes it wrote. The seal takes
// its hashes from here, never from the disk afterwards, so an edit made by anything else while
// a command runs is never sealed as the command's own.
const WRITTEN = new Map();
export const writtenHash = (p) => WRITTEN.get(resolve(p));

export function writeFile(p, data) {
  mkdirSync(dirname(p), { recursive: true });
  const bytes = typeof data === "string" ? Buffer.from(data) : data;
  writeFileSync(p, bytes);
  WRITTEN.set(resolve(p), createHash("sha256").update(bytes).digest("hex"));
}

export function writeJson(p, v) {
  writeFile(p, JSON.stringify(v, null, 2) + "\n");
}

export function loadSession(out) {
  const p = paths(out);
  const s = readJson(p.session);
  if (!s) throw new UsageError(`${out} has no ${REF}/session.json; run init first`);
  // Where it was read from, for the checks that refuse to load code from the output folder.
  Object.defineProperty(s, "out", { value: p.root, enumerable: false });
  return s;
}

// Written whole or not at all: to a file of its own, then renamed over the old one, so a
// command reading it never sees half a session.
export function saveSession(out, s) {
  const p = paths(out).session;
  const tmp = `${p}.${process.pid}.tmp`;
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(tmp, JSON.stringify(s, null, 2) + "\n");
  renameSync(tmp, p);
}

// One command at a time inside fn, for a read-modify-write of the session or of a page's
// checks: the model runs checks in parallel, and each records its round and its sections. A
// lock file made with O_EXCL beside the session; one older than a minute is a crashed
// command's and is taken over.
export function withLock(out, fn) {
  const lock = paths(out).session + ".lock";
  const until = Date.now() + 60000;
  for (;;) {
    try {
      closeSync(openSync(lock, "wx"));
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
      try {
        if (Date.now() - statSync(lock).mtimeMs > 60000) rmSync(lock, { force: true });
      } catch {}
      if (Date.now() > until) throw new Error(`${lock} stayed locked for a minute; another dc command is still writing`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 25);
    }
  }
  try {
    return fn();
  } finally {
    rmSync(lock, { force: true });
  }
}

// The session, changed under the lock: fn gets the current one and changes it in place.
export function updateSession(out, fn) {
  return withLock(out, () => {
    const s = loadSession(out);
    const r = fn(s);
    saveSession(out, s);
    return r;
  });
}

export class UsageError extends Error {}

// ./clone-1/, or the next number not taken, under dir.
export function suggestOut(dir = ".") {
  const taken = new Set(existsSync(dir) ? readdirSync(dir) : []);
  let n = 1;
  while (taken.has(`clone-${n}`)) n++;
  return `./clone-${n}/`;
}

// Page ids are generic words (home, listing, detail, page-2); the first page is index.html.
export function clonePathFor(id, first, stack) {
  if (stack && !/^(html|plain|static)/i.test(stack)) return first ? "/" : `/${id}`;
  return first ? "index.html" : `${id}.html`;
}

// A clone address the scripts will use: http on this machine only (127.0.0.1, localhost or
// [::1]), so a check can never be pointed at the original site or anywhere else. Anything
// else reads as no address.
export function localUrl(u) {
  if (!u || typeof u !== "string") return null;
  try {
    const x = new URL(u);
    if (!/^https?:$/.test(x.protocol) || !["127.0.0.1", "localhost", "[::1]"].includes(x.hostname) || x.username || x.password) return null;
    return x.toString();
  } catch {
    return null;
  }
}

// A page's path in the clone: relative, inside the clone, with no scheme or host.
export function localPath(p) {
  const s = String(p ?? "");
  if (/^[a-z][a-z0-9+.-]*:|^\/\/|\\/i.test(s) || s.split("/").some((seg) => seg === "..")) return null;
  return s;
}
