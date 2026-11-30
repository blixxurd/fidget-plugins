// The react stack's dev server settings: the plugin's own file, passed to Vite with --config,
// so Vite never loads a config, PostCSS setup, .env file or package from the clone.
//
// The clone folder is written by the agent without asking, so nothing in it may run in Node.
// Vite's root is the clone, and Vite looks for some packages there before its own: the CSS
// preprocessors (sass, sass-embedded, less, stylus, sugarss), which it loads in Node and which
// can run code of their own (a less @plugin, for one). So, in this order:
//   1. a module guard, installed below before Vite loads anything else: Node refuses to load
//      any module file inside the clone, and any of those preprocessor packages wherever it
//      is, for import() and require() alike. That also covers the CSS @import path, where
//      Vite compiles an imported .scss or .less file without passing through plugin hooks;
//   2. preprocessors run on this thread (preprocessorMaxWorkers 0), so the guard sees them;
//   3. a plugin that refuses preprocessor files by name, with a plain message;
//   4. bare imports from the clone's own files resolve only from the stack folder, so a clone
//      can use react and react-dom and nothing it installed itself.
// The clone's files are only transformed and sent to the browser, where they run inside
// Chrome. reference/ (the source's screenshots and text) is never served: server.fs.deny for
// plain file requests, and the plugin's hooks for the module pipeline.
//
// Nothing here imports vite, so the tests can load this file without the stack installed.
import { realpathSync } from "node:fs";
import module from "node:module";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.DC_ROOT;
const stack = process.env.DC_STACK;
const modules = join(stack, "node_modules");
const pkg = (name) => join(modules, name);

// A preprocessor's file, by extension, with or without a query or hash.
export const PREPROCESSOR_FILE = /\.(?:scss|sass|less|styl|stylus|sss)(?:[?#].*)?$/i;
// A preprocessor package Vite would load in Node.
export const PREPROCESSOR_PACKAGE = /[\\/]node_modules[\\/](?:sass|sass-embedded|less|stylus|sugarss)(?:[\\/]|$)/i;

// The real path, symlinks resolved and, on a disk that ignores case, in the disk's own case.
const real = (p) => {
  try {
    return realpathSync.native(p);
  } catch {
    return resolve(p);
  }
};
const roots = [...new Set([resolve(root), real(root)])];
const insideClone = (file) => roots.some((r) => {
  const rel = relative(r, file);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
});

// Why a module file may not be loaded in Node, or null.
export function refusal(url) {
  if (typeof url !== "string" || !url.startsWith("file:")) return null;
  let file;
  try {
    file = fileURLToPath(url);
  } catch {
    return null;
  }
  if (insideClone(file)) return `${file} is inside the clone, and nothing there runs in Node`;
  if (PREPROCESSOR_PACKAGE.test(file)) return `${file} is a CSS preprocessor; the react stack uses plain CSS only`;
  return null;
}

const HOOK = `
import { fileURLToPath } from "node:url";
import { isAbsolute, relative } from "node:path";
let roots = [];
export async function initialize(data) { roots = data.roots; }
const PRE = ${PREPROCESSOR_PACKAGE};
export async function resolve(specifier, context, next) {
  const r = await next(specifier, context);
  if (typeof r.url === "string" && r.url.startsWith("file:")) {
    const file = fileURLToPath(r.url);
    const inside = roots.some((x) => { const rel = relative(x, file); return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel)); });
    if (inside) throw new Error("design-clone: refused to load " + file + ": it is inside the clone, and nothing there runs in Node");
    if (PRE.test(file)) throw new Error("design-clone: refused to load " + file + ": it is a CSS preprocessor; the react stack uses plain CSS only");
  }
  return r;
}`;

// The guard, once per process. registerHooks (Node 22.15+) runs on this thread and covers
// require() too; register() (Node 20.6+) covers import(), which is how Vite loads them.
export const guard = (() => {
  if (globalThis.__designCloneGuard) return globalThis.__designCloneGuard;
  let kind = "none";
  if (typeof module.registerHooks === "function") {
    module.registerHooks({
      resolve(specifier, context, next) {
        const r = next(specifier, context);
        const why = refusal(r.url);
        if (why) throw new Error(`design-clone: refused to load ${why}`);
        return r;
      },
    });
    kind = "registerHooks";
  } else if (typeof module.register === "function") {
    module.register(`data:text/javascript,${encodeURIComponent(HOOK)}`, { data: { roots } });
    kind = "register";
  }
  return (globalThis.__designCloneGuard = { kind });
})();
if (guard.kind === "none") throw new Error("design-clone: this Node has no module hooks; the react stack needs Node 20.6 or later");

const isBare = (s) => !/^(?:[./\\]|[a-z][a-z0-9+.-]*:|\0|\/@|virtual:)/i.test(s) && !isAbsolute(s);

// reference/ at the clone's root, in any case, after symlinks: never resolved or loaded, by
// any URL form (?raw, ?import&raw, ?raw&import, ?url, ?inline) or import. server.fs.deny
// alone doesn't cover the module pipeline, which serves "/reference/…?import&raw".
const inReference = (file) => {
  const p = String(file).split(/[?#]/)[0].replace(/^\0/, "").replace(/^\/@fs(?=\/)/, "");
  if (!isAbsolute(p)) return false;
  return [p, real(p)].some((f) => roots.some((r) => {
    const rel = relative(r, f);
    return !rel.startsWith("..") && !isAbsolute(rel) && rel.split(sep)[0].toLowerCase() === "reference";
  }));
};
// Where a source could point: a path from the root ("/reference/…"), an absolute file, or a
// path relative to the file importing it.
const candidates = (source, importer) => {
  const s = String(source).split(/[?#]/)[0].replace(/^\0/, "").replace(/^\/@fs(?=\/)/, "");
  const out = [];
  if (isAbsolute(s)) out.push(s, join(root, s));
  else if (/^\.{1,2}[\\/]/.test(s) && importer) {
    const from = String(importer).split(/[?#]/)[0].replace(/^\0/, "");
    if (isAbsolute(from)) out.push(resolve(dirname(from), s));
  }
  return out;
};
const REFERENCE = "is in reference/, the source's screenshots and text, which a clone never uses";

export const guardPlugin = {
  name: "design-clone:guard",
  enforce: "pre",
  // Before Vite's own middleware: a request whose path is in reference/, by its name in any
  // case or through a symlink to it ("/src/link/pages/home/source.html"), is refused whatever
  // serves it, the module pipeline, the HTML middleware or the static files.
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      let path = "";
      try {
        path = decodeURIComponent(String(req.url || "").split(/[?#]/)[0]);
      } catch {}
      const file = path.startsWith("/@fs/") ? path.slice(4) : join(root, path);
      if (inReference(file)) {
        res.statusCode = 403;
        res.end(`design-clone: ${path} ${REFERENCE}`);
        return;
      }
      next();
    });
  },
  async resolveId(source, importer, options) {
    if (PREPROCESSOR_FILE.test(source)) throw new Error(`design-clone: "${source}" is a preprocessor file (.scss, .sass, .less, .styl, .sss); write plain CSS instead`);
    if (candidates(source, importer).some(inReference)) throw new Error(`design-clone: "${source}" ${REFERENCE}`);
    if (!importer || !isBare(source)) return null;
    const from = importer.split("?")[0];
    if (!isAbsolute(from) || !insideClone(from)) return null;
    const r = await this.resolve(source, join(stack, "package.json"), { ...options, skipSelf: true });
    if (!r) throw new Error(`design-clone: "${source}" is not available; a clone can import only react and react-dom, and its own files`);
    return r;
  },
  load(id) {
    if (PREPROCESSOR_FILE.test(id)) throw new Error(`design-clone: ${id} is a preprocessor file; write plain CSS instead`);
    if (inReference(id)) throw new Error(`design-clone: ${id} ${REFERENCE}`);
    return null;
  },
  transform(_code, id) {
    if (PREPROCESSOR_FILE.test(id)) throw new Error(`design-clone: ${id} is a preprocessor file; write plain CSS instead`);
    if (inReference(id)) throw new Error(`design-clone: ${id} ${REFERENCE}`);
    return null;
  },
};

// Vite 8.3.8's own server.fs.deny, written out because setting the option replaces it, plus
// reference/ in any case (the disk may not care about case).
export const FS_DENY = [".env", ".env.*", "*.{crt,pem,key,p12,pfx,cer,der}", ".npmrc", ".yarnrc.yml", "**/.git/**", "**/[Rr][Ee][Ff][Ee][Rr][Ee][Nn][Cc][Ee]/**"];

export default {
  root,
  cacheDir: process.env.DC_CACHE,
  envDir: process.env.DC_ENV_DIR,
  publicDir: join(root, "public"),
  clearScreen: false,
  plugins: [guardPlugin],
  css: { postcss: { plugins: [] }, preprocessorMaxWorkers: 0 },
  resolve: {
    alias: [
      { find: /^react-dom$/, replacement: pkg("react-dom") },
      { find: /^react-dom\/(.*)$/, replacement: `${pkg("react-dom")}/$1` },
      { find: /^react$/, replacement: pkg("react") },
      { find: /^react\/(.*)$/, replacement: `${pkg("react")}/$1` },
    ],
  },
  optimizeDeps: { include: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "react/jsx-dev-runtime"] },
  server: { host: "127.0.0.1", strictPort: true, open: false, fs: { strict: true, allow: [root, modules], deny: FS_DENY } },
};
