// The output folder's layout. Deliverables sit at its top; everything that names or shows the
// source (its URL, screenshots, extraction data) lives in reference/, which the folder's own
// .gitignore leaves out and which can be deleted once the clone is done.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

export const REF = "reference";

export function paths(out) {
  const root = resolve(out);
  const ref = join(root, REF);
  return {
    root,
    ref,
    session: join(ref, "session.json"),
    discovery: join(ref, "discovery.json"),
    sampled: (id) => join(ref, "discovery", `${id}.json`),
    brand: join(ref, "brand.json"),
    tokens: join(ref, "tokens.json"),
    fonts: join(ref, "fonts.json"),
    page: (id) => join(ref, "pages", id),
    extract: (id) => join(ref, "pages", id, "extract.json"),
    shot: (id, w) => join(ref, "pages", id, String(w), "page.png"),
    sectionShot: (id, w, name) => join(ref, "pages", id, String(w), "sections", `${name}.png`),
    sourceHtml: (id) => join(ref, "pages", id, "source.html"),
    sourceText: (id) => join(ref, "pages", id, "text.txt"),
    scratch: join(ref, "scratch"),
    dev: join(ref, "dev.json"),
    devLog: join(ref, "dev.log"),
    sourceCss: (id) => join(ref, "pages", id, "css"),
    checks: (id) => join(ref, "checks", `${id}.json`),
    checkShot: (id, w) => join(ref, "checks", id, String(w), "clone.png"),
    checkSection: (id, w, name, kind) => join(ref, "checks", id, String(w), `${name}.${kind}.png`),
    server: join(ref, "server.json"),
    serverLog: join(ref, "server.log"),
  };
}

export function readJson(p, fallback = null) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

export function writeJson(p, v) {
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
}

export function loadSession(out) {
  const p = paths(out);
  const s = readJson(p.session);
  if (!s) throw new UsageError(`${out} has no ${REF}/session.json; run init first`);
  return s;
}

export function saveSession(out, s) {
  writeJson(paths(out).session, s);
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
