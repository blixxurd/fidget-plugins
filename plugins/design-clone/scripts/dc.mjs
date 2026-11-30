#!/usr/bin/env node
// design-clone's command line. The clone skill runs every step through it, and nothing else:
//   node /full/path/to/dc.mjs <command> [output folder] [options]
// written out in full each time, never through a shell variable (zsh doesn't split one into
// words, so `$D extract` runs a program named "node /full/path/..." and fails with 127).
// `node dc.mjs help` lists the commands. Exit codes: 0 done; 1 failed, or the scan found
// something; 2 bad usage; 3 stopped at a challenge, CAPTCHA or error page; 4 needs the user's
// decision first (no Chrome: ask before downloading Chromium).
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DISK_MB, DOWNLOAD_MB, depsHome, depsStatus, installChromium, installDeps } from "./lib/deps.mjs";
import { findChrome, loadPlaywright } from "./lib/browser.mjs";
import { REF, UsageError, clonePathFor, loadSession, paths, readJson, saveSession, suggestOut, writeJson } from "./lib/session.mjs";
import { startSeal } from "./lib/seal.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = fileURLToPath(import.meta.url);

const HELP = `design-clone: rebuild a site's look, visually only.

usage: node ${CLI} <command> [output folder] [options]
(write the whole line every time; never put the command in a shell variable)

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
  dev OUT [--stop] [--free-port]                the clone's Vite/Astro/Next dev server, on a free port
  filler CHARS [CHARS ...]                      neutral placeholder text of about that length

measuring, while building (pictures go to reference/scratch/):
  info OUT [--page ID] [--section NAME] [--width W]           what extraction recorded
  pixel OUT [--page ID] [--width W] [--of original|clone] --at X,Y | --row Y | --col X
  measure OUT [--page ID] [--width W] [--of original|clone] [--section NAME] [--selector CSS]
  shot OUT [--page ID] [--width W] [--of both|original|clone] --section NAME | --selector CSS | --region X,Y,W,H

decisions the user made:
  skip OUT --page ID --section NAME --reason TEXT [--undo]    leave a section out, on record
  allow OUT --kind KIND --match TEXT --reason TEXT            waive one scanner false positive

  finish OUT                                    final scan and checks; stops the servers`;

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

const str = (v) => (v === true || v === undefined ? undefined : String(v));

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
      return { template: t.id, name: t.name, kind: t.kind, page: p.id };
    });
    // Two pages of one template: article, article-2.
    const seen = {};
    for (const p of picks) {
      seen[p.name] = (seen[p.name] || 0) + 1;
      if (seen[p.name] > 1) p.name = `${p.name}-${seen[p.name]}`;
    }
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

// ---- skip and allow -------------------------------------------------------------------------

// A line under a heading of NOTES.md, made if it isn't there.
function noteLine(out, heading, line) {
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

function skip(out, { page, section, reason, undo }) {
  const s = loadSession(out);
  const pg = s.pages.find((p) => p.id === page) ?? (page && page !== true ? null : s.pages[0]);
  if (!pg) throw new UsageError(`no chosen page ${page}`);
  need(section, "--section");
  const ext = readJson(paths(out).extract(pg.id));
  if (ext && !ext.widths?.[1440]?.sections.some((x) => x.name === section)) throw new UsageError(`${pg.id} has no section ${section}`);
  s.skipped ??= {};
  s.skipped[pg.id] ??= {};
  if (undo) {
    delete s.skipped[pg.id][section];
    saveSession(out, s);
    return `${pg.id} ${section}: no longer skipped (take its line out of NOTES.md)`;
  }
  need(reason, "--reason");
  s.skipped[pg.id][section] = { reason: String(reason), at: new Date().toISOString() };
  saveSession(out, s);
  noteLine(out, "Sections left out", `${pg.id} page, ${section}: ${reason}`);
  return `${pg.id} ${section}: skipped; check and finish leave it out, and NOTES.md says why`;
}

async function allow(out, { kind, match, reason }) {
  const { ALLOWABLE } = await import("./lib/scan.mjs");
  const { startSeal } = await import("./lib/seal.mjs");
  need(kind, "--kind");
  need(match, "--match");
  need(reason, "--reason");
  if (!ALLOWABLE.has(kind)) throw new UsageError(`--kind ${kind} can't be waived; only ${[...ALLOWABLE].join(", ")} can. A brand name or the source's domain must come out of the clone.`);
  const P = paths(out);
  const file = join(P.ref, "allow.json");
  const seal = startSeal(out);
  const list = readJson(file, []);
  const m = String(match).replace(/^--/, "");
  if (!list.some((a) => a.kind === kind && a.match.toLowerCase() === m.toLowerCase())) list.push({ kind, match: m, reason: String(reason), at: new Date().toISOString() });
  writeJson(file, list);
  seal();
  // NOTES.md records that an exception was made and why, but not the match itself, which may
  // be the source's own words.
  noteLine(out, "Scanner exceptions", `a ${kind} finding was waived by the user: ${reason}`);
  return `waived ${kind} "${m}"; recorded in NOTES.md`;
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
  const { scan, pageLine } = await import("./lib/check.mjs");
  const { formatFindings } = await import("./lib/scan.mjs");
  const { styleGuideProblems } = await import("./lib/styleguide.mjs");
  const { stop } = await import("./lib/serve.mjs");
  const { stopDev } = await import("./lib/dev.mjs");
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
    const skipped = s.skipped?.[pg.id] || {};
    for (const [w, e] of Object.entries(c.widths || {})) {
      const secs = Object.entries(e.sections || {}).map(([n, x]) => (skipped[n] || x.skipped ? `${n} skipped` : x.hidden ? `${n} hidden` : x.unbuilt ? `${n} NOT BUILT` : x.missing ? `${n} MISSING` : `${n} ${x.score}%`));
      lines.push(`  ${pg.id} ${w}px: ${e.page.score === undefined ? `page ${e.page.raw ?? "?"}%` : pageLine(e)}; ${secs.join(", ")}`);
      for (const [n, x] of Object.entries(e.sections || {})) {
        if (skipped[n] || x.skipped) continue;
        if (x.unbuilt) problems.push(`${pg.id} ${w}px: section ${n} is not built; build it, or ask the user and run skip`);
        else if (x.missing) problems.push(`${pg.id} ${w}px: section ${n} is hidden in the clone but shown in the original`);
      }
    }
    for (const n of Object.keys(skipped)) if (!/Sections left out/.test(existsSync(join(P.root, "NOTES.md")) ? readFileSync(join(P.root, "NOTES.md"), "utf8") : "")) problems.push(`NOTES.md does not record the skipped section ${n}`);
  }
  lines.push(formatFindings(findings));
  for (const p of problems) lines.push(`problem: ${p}`);
  if (await stop(out)) lines.push("compare server stopped");
  if (await stopDev(out)) lines.push("dev server stopped");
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
      const seal = startSeal(needOut());
      const r = init(needOut(), opts);
      if (r.created) seal();
      if (r.setup && !r.setup.ready) {
        console.log(JSON.stringify(r.setup, null, 2));
        return r.setup.needsDecision ? 4 : 1;
      }
      console.log(r.resumed ? `init: ${out} already holds this clone; carrying on` : `init: made ${resolve(out)} (stack ${r.session.stack}); packages in ${r.session.deps}; browser ${r.session.browser.channel}`);
      return 0;
    }
    case "discover": {
      const { discover, summarize, DEFAULT_MAX_PAGES, DEFAULT_DELAY_MS } = await import("./lib/discover.mjs");
      const seal = startSeal(needOut());
      const d = await discover(needOut(), { max: Number(opts.max) || DEFAULT_MAX_PAGES, delay: opts.delay !== undefined ? Number(opts.delay) : DEFAULT_DELAY_MS });
      seal();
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
      const seal = startSeal(needOut());
      const r = await runTokens(needOut(), { offline: Boolean(opts.offline) });
      seal();
      console.log(summarize(r));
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
      need(pos[0], "a number of characters");
      for (const n of pos) console.log(filler(n));
      return 0;
    case "info": {
      const { info } = await import("./lib/tools.mjs");
      console.log(info(needOut(), { page: str(opts.page), section: str(opts.section), width: str(opts.width) }));
      return 0;
    }
    case "pixel": {
      const { pixel } = await import("./lib/tools.mjs");
      console.log(pixel(needOut(), { page: str(opts.page), width: str(opts.width), of: str(opts.of) || "original", at: str(opts.at), row: str(opts.row), col: str(opts.col) }));
      return 0;
    }
    case "measure": {
      const { measure } = await import("./lib/tools.mjs");
      const r = await measure(needOut(), { page: str(opts.page), width: str(opts.width), of: str(opts.of) || "original", section: str(opts.section), selector: str(opts.selector), limit: str(opts.limit) });
      console.log(r.text);
      return r.code;
    }
    case "shot": {
      const { shot } = await import("./lib/tools.mjs");
      const r = await shot(needOut(), { page: str(opts.page), width: str(opts.width), of: str(opts.of) || "both", section: str(opts.section), selector: str(opts.selector), region: str(opts.region), scale: str(opts.scale) });
      console.log(r.text);
      return r.code;
    }
    case "skip":
      console.log(skip(needOut(), { page: str(opts.page), section: str(opts.section), reason: str(opts.reason), undo: Boolean(opts.undo) }));
      return 0;
    case "allow":
      console.log(await allow(needOut(), { kind: str(opts.kind), match: str(opts.match), reason: str(opts.reason) }));
      return 0;
    case "dev": {
      const dev = await import("./lib/dev.mjs");
      if (opts.stop) {
        console.log((await dev.stopDev(needOut())) ? "dev server stopped; the clone is served from the folder again" : "no dev server running");
        return 0;
      }
      if (opts["free-port"]) {
        console.log(await dev.freePort());
        return 0;
      }
      const r = await dev.startDev(needOut());
      console.log(`dev server: ${r.url}${r.reused ? " (already running)" : ""}; check and the compare page use it. Log: ${paths(out).devLog}`);
      return 0;
    }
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
