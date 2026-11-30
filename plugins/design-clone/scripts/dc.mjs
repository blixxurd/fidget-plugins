#!/usr/bin/env node
// design-clone's command line. The clone skill runs every step through it:
//   node dc.mjs <command> [output folder] [options]
// `node dc.mjs help` lists the commands. Exit codes: 0 done; 1 failed, or the scan found
// something; 2 bad usage; 3 stopped at a challenge, CAPTCHA or error page; 4 needs the user's
// decision first (no Chrome: ask before downloading Chromium).
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DISK_MB, DOWNLOAD_MB, depsHome, depsStatus, installChromium, installDeps } from "./lib/deps.mjs";
import { findChrome, loadPlaywright } from "./lib/browser.mjs";
import { REF, UsageError, clonePathFor, loadSession, paths, readJson, saveSession, suggestOut, writeJson } from "./lib/session.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = fileURLToPath(import.meta.url);

const HELP = `design-clone: rebuild a site's look, visually only.

  setup [--data DIR] [--install] [--chromium]   check Chrome and the npm packages; install them
  suggest-out [--in DIR]                        the next free ./clone-N/ folder name
  init OUT --url URL [--stack NAME] [--data DIR]  make the output folder and its reference/
  discover OUT [--max 12] [--delay 1000]        read up to ~12 pages, group them by template
  choose OUT --size small|medium|large          pick the pages to build (or --pages p1,p3)
  extract OUT [--page ID]                       screenshots, sections, measurements, states
  tokens OUT [--offline]                        merge and name the tokens; draft tokens.css
  styleguide OUT                                write or refresh style-guide.html's token part
  check OUT [--page ID] [--section NAME] [--width 1440|390]   self-check: diff, values, scan
  scan OUT                                      the brand and code scan on its own
  serve OUT [--detach|--stop] [--port N] [--dev-url URL]      the localhost compare page
  config OUT [--clone-url URL|none] [--path ID=PATH]          where the clone's pages are served
  filler CHARS                                  neutral placeholder text of about that length
  finish OUT                                    final scan and checks; stops the compare server`;

function parse(argv) {
  const pos = [], opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split(/=(.*)/s);
      if (v !== undefined) opts[k] = v;
      else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) opts[k] = argv[++i];
      else opts[k] = true;
      if (k === "path") opts.paths = [...(opts.paths || []), opts[k]];
    } else pos.push(a);
  }
  return { pos, opts };
}

const need = (v, what) => {
  if (!v || v === true) throw new UsageError(`missing ${what}`);
  return v;
};

// ---- setup ----------------------------------------------------------------------------------

function browserStatus(deps) {
  const chrome = findChrome();
  if (chrome) return { channel: "chrome", path: chrome };
  try {
    const exe = loadPlaywright(deps).chromium.executablePath();
    if (exe && existsSync(exe)) return { channel: "chromium", path: exe };
  } catch {}
  return null;
}

export function setup({ data, install = false, chromium = false } = {}) {
  const home = depsHome(data);
  let deps = depsStatus(home.dir);
  const out = { node: process.version, deps: { dir: home.dir, where: home.kind, installed: deps.installed, missing: deps.missing, downloadMB: DOWNLOAD_MB, diskMB: DISK_MB } };
  if (!deps.installed && install) {
    const r = installDeps(home.dir);
    if (!r.ok) return { ...out, ready: false, message: `installing ${deps.missing.join(", ")} into ${home.dir} failed: ${r.message}` };
    deps = depsStatus(home.dir);
    out.deps.installed = true;
    out.deps.missing = [];
    out.deps.justInstalled = true;
  }
  if (!deps.installed) return { ...out, ready: false, message: `the npm packages are not installed (${deps.missing.join(", ")}; a ${DOWNLOAD_MB} MB download): rerun with --install` };
  let browser = browserStatus(home.dir);
  if (!browser && chromium) {
    const r = installChromium(home.dir);
    if (!r.ok) return { ...out, ready: false, message: `downloading Chromium failed: ${r.message}` };
    browser = browserStatus(home.dir);
  }
  out.browser = browser;
  if (!browser) return { ...out, ready: false, needsDecision: true, message: "Google Chrome is not installed. Ask the user before downloading Playwright's Chromium (a large download, about 170 MB), then rerun setup with --chromium" };
  return { ...out, ready: true };
}

// ---- init and choose --------------------------------------------------------------------------

function init(out, { url, stack = "html", data }) {
  url = need(url, "--url");
  let u;
  try {
    u = new URL(url);
  } catch {
    throw new UsageError(`not a URL: ${url}`);
  }
  if (!/^https?:$/.test(u.protocol)) throw new UsageError("the URL must be http or https");
  const P = paths(out);
  const old = readJson(P.session);
  if (old) {
    if (old.url !== u.toString()) throw new UsageError(`${out} already holds a clone of another page; choose another folder`);
    return { resumed: true, session: old };
  }
  if (existsSync(P.root) && readdirSync(P.root).filter((f) => f !== ".DS_Store").length) throw new UsageError(`${out} already holds files; choose an empty or new folder`);
  const st = setup({ data, install: true });
  if (!st.ready) return { setup: st };
  mkdirSync(P.ref, { recursive: true });
  mkdirSync(join(P.root, "assets"), { recursive: true });
  copyFileSync(join(HERE, "templates", "logo-mark.svg"), join(P.root, "assets", "logo-mark.svg"));
  const gi = join(P.root, ".gitignore");
  if (!existsSync(gi) || !/^\/?reference\/?$/m.test(readFileSync(gi, "utf8"))) appendFileSync(gi, "# The source's address, screenshots and measurements. Not part of the clone.\nreference/\n");
  writeFileSync(join(P.ref, "README.md"), "This folder holds the source page's address, its screenshots and the measurements taken from it.\nIt is not part of the clone, git ignores it, and it can be deleted once the clone is done.\n");
  const session = { version: 1, url: u.toString(), host: u.hostname, stack, deps: st.deps.dir, browser: { channel: st.browser.channel }, widths: [1440, 390], createdAt: new Date().toISOString(), cloneUrl: null, pages: [] };
  saveSession(out, session);
  return { created: true, session, setup: st };
}

function choose(out, { size, pages }) {
  const s = loadSession(out);
  const d = readJson(paths(out).discovery);
  if (!d?.sizes) throw new UsageError("no discovery yet; run discover first");
  let picks;
  if (pages && pages !== true) {
    const ids = String(pages).split(",").map((x) => x.trim()).filter(Boolean);
    picks = ids.map((id) => {
      const p = d.pages.find((x) => x.id === id);
      if (!p) throw new UsageError(`no sampled page ${id}`);
      const t = d.templates.find((x) => x.id === p.template);
      return { template: t.id, name: t.name, page: p.id };
    });
    const names = picks.map((p) => p.name);
    picks.forEach((p, i) => { if (names.indexOf(p.name) !== i) p.name = `${p.name}-${i + 1}`; });
  } else {
    if (!["small", "medium", "large"].includes(size)) throw new UsageError("--size must be small, medium or large");
    picks = d.sizes[size];
  }
  s.size = pages ? "custom" : size;
  s.pages = picks.map((x, i) => {
    const p = d.pages.find((y) => y.id === x.page);
    return { id: x.name, kind: x.kind, template: x.template, sampled: p.id, url: p.url, clonePath: clonePathFor(x.name, i === 0, s.stack) };
  });
  saveSession(out, s);
  return s.pages;
}

function config(out, opts) {
  const s = loadSession(out);
  if (opts["clone-url"]) s.cloneUrl = opts["clone-url"] === "none" ? null : opts["clone-url"];
  for (const pair of opts.paths || []) {
    const [id, p] = String(pair).split(/=(.*)/s);
    const pg = s.pages.find((x) => x.id === id);
    if (!pg) throw new UsageError(`no chosen page ${id}`);
    pg.clonePath = p;
  }
  saveSession(out, s);
  return s;
}

// ---- filler and finish ------------------------------------------------------------------------

const WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur".split(" ");

export function filler(n) {
  n = Math.max(1, Math.round(Number(n) || 0));
  const words = [];
  let len = 0;
  for (let i = 0; len < n; i++) {
    const w = WORDS[i % WORDS.length];
    len += (words.length ? 1 : 0) + w.length;
    words.push(w);
  }
  if (words.length > 1 && len - n > words.at(-1).length / 2) words.pop();
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1) + (n > 24 ? "." : "");
}

async function finish(out) {
  const { scan } = await import("./lib/check.mjs");
  const { formatFindings } = await import("./lib/scan.mjs");
  const { styleGuideProblems } = await import("./lib/styleguide.mjs");
  const { stop } = await import("./lib/serve.mjs");
  const s = loadSession(out);
  const P = paths(out);
  const problems = [];
  const findings = scan(out);
  for (const f of ["NOTES.md", "tokens.css"]) if (!existsSync(join(P.root, f))) problems.push(`${f} is missing`);
  problems.push(...styleGuideProblems(out));
  if (!/^\/?reference\/?$/m.test(existsSync(join(P.root, ".gitignore")) ? readFileSync(join(P.root, ".gitignore"), "utf8") : "")) problems.push(".gitignore does not leave out reference/");
  const lines = ["finish:"];
  for (const pg of s.pages) {
    const c = readJson(P.checks(pg.id));
    if (!c) {
      problems.push(`${pg.id} was never self-checked`);
      continue;
    }
    for (const [w, e] of Object.entries(c.widths || {})) {
      const secs = Object.entries(e.sections || {}).map(([n, x]) => (x.hidden ? `${n} hidden` : x.missing ? `${n} MISSING` : `${n} ${x.score}%`));
      lines.push(`  ${pg.id} ${w}px: page ${e.page.score}%; ${secs.join(", ")}`);
      for (const [n, x] of Object.entries(e.sections || {})) if (x.missing) problems.push(`${pg.id} ${w}px: section ${n} is missing from the clone`);
    }
  }
  lines.push(formatFindings(findings));
  for (const p of problems) lines.push(`problem: ${p}`);
  if (await stop(out)) lines.push("compare server stopped");
  lines.push(`reference/ holds the source's address, screenshots and measurements. It is git-ignored and is not part of the clone; delete it when you're done: rm -rf ${join(P.root, REF)}`);
  return { ok: !findings.length && !problems.length, text: lines.join("\n") };
}

// ---- main -------------------------------------------------------------------------------------

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opts } = parse(rest);
  const out = pos[0];
  const needOut = () => need(out, "the output folder");
  switch (cmd) {
    case "setup": {
      const r = setup({ data: opts.data, install: Boolean(opts.install), chromium: Boolean(opts.chromium) });
      console.log(JSON.stringify(r, null, 2));
      return r.ready ? 0 : r.needsDecision ? 4 : 1;
    }
    case "suggest-out":
      console.log(suggestOut(opts.in && opts.in !== true ? opts.in : "."));
      return 0;
    case "init": {
      const r = init(needOut(), opts);
      if (r.setup && !r.setup.ready) {
        console.log(JSON.stringify(r.setup, null, 2));
        return r.setup.needsDecision ? 4 : 1;
      }
      console.log(r.resumed ? `init: ${out} already holds this clone; carrying on` : `init: made ${resolve(out)} (stack ${r.session.stack}); packages in ${r.session.deps}; browser ${r.session.browser.channel}`);
      return 0;
    }
    case "discover": {
      const { discover, summarize, DEFAULT_MAX_PAGES, DEFAULT_DELAY_MS } = await import("./lib/discover.mjs");
      const d = await discover(needOut(), { max: Number(opts.max) || DEFAULT_MAX_PAGES, delay: opts.delay !== undefined ? Number(opts.delay) : DEFAULT_DELAY_MS });
      console.log(summarize(d));
      return d.ok ? 0 : 3;
    }
    case "choose": {
      const picked = choose(needOut(), opts);
      console.log(`chosen: ${picked.map((p) => `${p.id} -> ${p.clonePath} (${p.url})`).join("; ")}`);
      return 0;
    }
    case "extract": {
      const { extract, summarize } = await import("./lib/extract.mjs");
      const r = await extract(needOut(), { only: opts.page && opts.page !== true ? opts.page : undefined, delay: opts.delay !== undefined ? Number(opts.delay) : undefined });
      console.log(summarize(r));
      return r.some((x) => x.problem) ? 3 : 0;
    }
    case "tokens": {
      const { runTokens, summarize } = await import("./lib/tokens-run.mjs");
      console.log(summarize(await runTokens(needOut(), { offline: Boolean(opts.offline) })));
      return 0;
    }
    case "styleguide": {
      const { styleGuide } = await import("./lib/styleguide.mjs");
      const r = styleGuide(needOut());
      console.log(`${r.created ? "wrote" : "refreshed the token part of"} ${r.file}`);
      return 0;
    }
    case "check": {
      const { check, summarize } = await import("./lib/check.mjs");
      const r = await check(needOut(), { page: opts.page !== true ? opts.page : undefined, section: opts.section !== true ? opts.section : undefined, width: opts.width !== true ? opts.width : undefined });
      console.log(summarize(r, { section: opts.section }));
      return r.findings.length ? 1 : 0;
    }
    case "scan": {
      const { scan } = await import("./lib/check.mjs");
      const { formatFindings } = await import("./lib/scan.mjs");
      const f = scan(needOut());
      console.log(formatFindings(f));
      return f.length ? 1 : 0;
    }
    case "serve": {
      const srv = await import("./lib/serve.mjs");
      const o = needOut();
      if (opts.stop) {
        console.log((await srv.stop(o)) ? "compare server stopped" : "no compare server running");
        return 0;
      }
      const s = loadSession(o);
      const devUrl = opts["dev-url"] && opts["dev-url"] !== true ? opts["dev-url"] : undefined;
      if (opts.detach) {
        const r = await srv.detach(o, { port: Number(opts.port) || 0, devUrl, cli: CLI });
        console.log(`compare page: ${r.url}${r.reused ? " (already running)" : ""}`);
        return 0;
      }
      const r = await srv.compareServer(o, s, { port: Number(opts.port) || 0, devUrl });
      writeJson(paths(o).server, { pid: process.pid, url: r.url, base: r.base, startedAt: new Date().toISOString() });
      console.log(`compare page: ${r.url}`);
      const quit = () => {
        setTimeout(() => process.exit(0), 1000).unref();
        r.close().then(() => process.exit(0));
      };
      process.on("SIGTERM", quit);
      process.on("SIGINT", quit);
      return new Promise(() => {});
    }
    case "config": {
      const s = config(needOut(), opts);
      console.log(`clone served from ${s.cloneUrl || "the output folder"}; pages: ${s.pages.map((p) => `${p.id} -> ${p.clonePath}`).join(", ")}`);
      return 0;
    }
    case "filler":
      console.log(filler(need(pos[0], "a number of characters")));
      return 0;
    case "finish": {
      const r = await finish(needOut());
      console.log(r.text);
      return r.ok ? 0 : 1;
    }
    case undefined:
    case "help":
    case "--help":
      console.log(HELP);
      return 0;
    default:
      throw new UsageError(`unknown command ${cmd}`);
  }
}

// Run as a command, not imported: compare real paths, since the plugin may sit behind a symlink
// (macOS's /var and /tmp are links into /private).
const real = (p) => {
  try {
    return realpathSync(p);
  } catch {
    return resolve(p);
  }
};
if (process.argv[1] && real(process.argv[1]) === real(CLI)) {
  main().then(
    (code) => process.exit(code ?? 0),
    (e) => {
      if (e instanceof UsageError) {
        console.error(`dc: ${e.message}\n\n${HELP}`);
        process.exit(2);
      }
      console.error(`dc: ${e.stack || e.message}`);
      process.exit(1);
    },
  );
}
