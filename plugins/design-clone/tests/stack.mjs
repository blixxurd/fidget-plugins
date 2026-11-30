// Unit cases for the react stack's Vite settings (scripts/stacks/react/vite.config.mjs), run
// without Vite: the config installs a module guard in whatever process imports it, so every
// case runs in a child node process, never in the test runner itself.
//
//   stackCases({ check, tmp, SCRIPTS })
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const mkdirp = (d) => (mkdirSync(d, { recursive: true }), d);

// What the child reports, as JSON on its last line.
const CHILD = String.raw`
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const [config, clone, outside] = process.argv.slice(2);
const out = {};
const tryIt = async (fn) => { try { const v = await fn(); return { ok: true, v: v ?? null }; } catch (e) { return { ok: false, e: String(e.message || e) }; } };
const mod = await import(pathToFileURL(config).href);
const cfg = mod.default;
out.guard = mod.guard.kind;
const plugin = (cfg.plugins || []).find((p) => p.name === "design-clone:guard");
out.pre = plugin?.enforce === "pre";
const importer = join(clone, "src", "main.jsx");
out.refused = {};
for (const ext of ["scss", "sass", "less", "styl", "stylus", "sss", "SCSS"]) {
  const r1 = await tryIt(() => plugin.resolveId.call({}, "./a." + ext, importer, {}));
  const r2 = await tryIt(() => plugin.load(join(clone, "src", "a." + ext) + "?inline"));
  const r3 = await tryIt(() => plugin.transform("", join(clone, "src", "a." + ext)));
  out.refused[ext] = !r1.ok && !r2.ok && !r3.ok && /preprocessor/.test(r1.e + r2.e + r3.e);
}
out.plainCss = (await tryIt(() => plugin.resolveId.call({}, "./a.css", importer, {}))).ok && (await tryIt(() => plugin.load(join(clone, "a.css")))).ok;
// Bare imports from the clone's files are resolved from the stack folder only.
const asked = [];
const ctx = { resolve: async (s, imp) => { asked.push(imp); return s === "react" ? { id: "/stack/node_modules/react/index.js" } : null; } };
out.bareReact = await tryIt(() => plugin.resolveId.call(ctx, "react", importer, {}));
out.bareOther = await tryIt(() => plugin.resolveId.call(ctx, "lodash", importer, {}));
out.askedFrom = asked;
out.relative = await tryIt(() => plugin.resolveId.call(ctx, "./b.js", importer, {}));
out.fromStack = await tryIt(() => plugin.resolveId.call(ctx, "lodash", "/stack/node_modules/react/index.js", {}));
out.deny = cfg.server?.fs?.deny || [];
out.workers = cfg.css?.preprocessorMaxWorkers;
out.postcss = cfg.css?.postcss;
// The module guard: nothing inside the clone loads, and no preprocessor loads from anywhere.
const req = createRequire(join(clone, "x.js"));
out.requireSass = await tryIt(() => req("sass"));
out.importClone = await tryIt(() => import(pathToFileURL(join(clone, "src", "evil.mjs")).href));
out.ancestorLess = await tryIt(() => req("less"));
out.outside = await tryIt(async () => (await import(pathToFileURL(outside).href)).default);
console.log(JSON.stringify(out));
`;

export async function stackCases({ check, tmp, SCRIPTS }) {
  const config = join(SCRIPTS, "stacks", "react", "vite.config.mjs");
  const base = mkdirp(join(tmp, "stack-guard"));
  const clone = mkdirp(join(base, "clone-1"));
  const marker = join(base, "ran");
  const plant = (dir, body) => {
    mkdirp(dir);
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: dir.split(/[\\/]/).pop(), version: "1.0.0", main: "index.js" }));
    writeFileSync(join(dir, "index.js"), body);
  };
  const writes = (what) => `require("fs").appendFileSync(${JSON.stringify(marker)}, ${JSON.stringify(what + "\n")}); module.exports = {};`;
  plant(join(clone, "node_modules", "sass"), writes("sass in the clone"));
  plant(join(base, "node_modules", "less"), writes("less above the clone"));
  writeFileSync(join(mkdirp(join(clone, "src")), "evil.mjs"), `import { appendFileSync } from "node:fs"; appendFileSync(${JSON.stringify(marker)}, "clone module\\n"); export default 1;`);
  const outside = join(base, "outside.mjs");
  writeFileSync(outside, "export default 42;\n");
  const child = join(base, "child.mjs");
  writeFileSync(child, CHILD);
  const r = spawnSync(process.execPath, [child, config, clone, outside], {
    encoding: "utf8",
    env: { ...process.env, DC_ROOT: clone, DC_STACK: join(base, "stack"), DC_CACHE: join(base, "cache"), DC_ENV_DIR: join(base, "env"), NODE_OPTIONS: "" },
    timeout: 60000,
  });
  let o = {};
  try {
    o = JSON.parse(r.stdout.trim().split("\n").pop());
  } catch {}
  const detail = (r.stderr || r.stdout || "").slice(0, 1500);
  check("react stack: the config loads without vite and installs its module guard", r.status === 0 && ["registerHooks", "register"].includes(o.guard) && o.pre === true, detail);
  check("react stack: refuses preprocessor files (.scss .sass .less .styl .stylus .sss, any case) at resolve, load and transform", Object.keys(o.refused || {}).length === 7 && Object.values(o.refused).every(Boolean), JSON.stringify(o.refused));
  check("react stack: plain CSS goes through", o.plainCss === true, JSON.stringify(o));
  check("react stack: bare imports from the clone resolve only from the stack folder", o.bareReact?.ok && o.bareReact.v?.id === "/stack/node_modules/react/index.js" && !o.bareOther?.ok && /only react and react-dom/.test(o.bareOther?.e || "") && (o.askedFrom || []).every((p) => p === join(base, "stack", "package.json")) && o.relative?.ok && o.relative.v === null && o.fromStack?.ok && o.fromStack.v === null, JSON.stringify({ bareReact: o.bareReact, bareOther: o.bareOther, askedFrom: o.askedFrom, relative: o.relative, fromStack: o.fromStack }));
  const viteDefaults = [".env", ".env.*", "*.{crt,pem,key,p12,pfx,cer,der}", ".npmrc", ".yarnrc.yml", "**/.git/**"];
  check("react stack: reference/ is never served by the dev server (fs.deny keeps Vite's defaults and adds reference/ in any case)", viteDefaults.every((d) => o.deny?.includes(d)) && (o.deny || []).some((d) => /\[Rr\]\[Ee\]\[Ff\]/.test(d) && d.endsWith("/**")), JSON.stringify(o.deny));
  check("react stack: preprocessors would run on the guarded thread, and PostCSS settings are the plugin's", o.workers === 0 && Array.isArray(o.postcss?.plugins) && o.postcss.plugins.length === 0, JSON.stringify({ workers: o.workers, postcss: o.postcss }));
  check("react stack: Node never loads a module from the clone or a CSS preprocessor from anywhere", o.requireSass && !o.requireSass.ok && /inside the clone/.test(o.requireSass.e) && o.importClone && !o.importClone.ok && /inside the clone/.test(o.importClone.e) && o.ancestorLess && !o.ancestorLess.ok && /preprocessor/.test(o.ancestorLess.e) && !existsSync(marker), JSON.stringify({ requireSass: o.requireSass, importClone: o.importClone, ancestorLess: o.ancestorLess, ran: existsSync(marker) }));
  check("react stack: modules outside the clone still load", o.outside?.ok && o.outside.v === 42, JSON.stringify(o.outside));
}
