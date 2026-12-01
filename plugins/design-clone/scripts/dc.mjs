#!/usr/bin/env node
// design-clone's command line. The clone skill runs every step through it, and nothing else:
//   node /full/path/to/dc.mjs <command> [output folder] [options]
// written out in full each time, never through a shell variable (zsh doesn't split one into
// words, so `$D extract` runs a program named "node /full/path/..." and fails with 127).
// `node dc.mjs help` lists the commands. Exit codes: 0 done; 1 failed, or the scan found
// something; 2 bad usage; 3 stopped at a challenge, CAPTCHA or error page; 4 needs the user's
// decision first (no Chrome: ask before downloading Chromium).
//
// The skill pre-approves most of these commands, and file edits in the output folder, so a run
// goes on without permission prompts. That makes everything in the output folder something
// the agent may have written: no command loads code from there, points a browser at an
// address read from there other than this machine's, or kills a process recorded there
// without making sure it is ours. Commands that install or download on request (setup), or
// that record the user's own decisions (allow, config), are left for the user to approve.
import { appendFileSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DISK_MB, DOWNLOAD_MB, REACT_DISK_MB, depsHome, depsStatus, homeDir, installChromium, installDeps, useData } from "./lib/deps.mjs";
import { findChrome, loadPlaywright } from "./lib/browser.mjs";
import { REF, UsageError, clonePathFor, loadSession, localPath, localUrl, noteLine, paths, readJson, runLog, saveSession, suggestOut, updateSession, writeFile, writeJson } from "./lib/session.mjs";
import { SealError, sealedJson, startSeal } from "./lib/seal.mjs";
import { checkAddress, sameSite, trustedSource } from "./lib/net.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = fileURLToPath(import.meta.url);

const HELP = `design-clone: rebuild a site's look, visually only.

usage: node "${CLI}" <command> [output folder] [options]
(write the whole line every time, path in quotes; never put the command in a shell variable)
every command takes --data DIR: the folder the npm packages live in (the skill passes the
plugin's data folder; without it, $DESIGN_CLONE_DEPS or ~/.cache/design-clone), never one
under the working directory

the run, in order:
  suggest-out [--in DIR]                        the next free ./clone-N/ folder name
  init OUT --url URL [--stack html|react|NAME] [--size small|medium|large] [--data DIR]
                                                make the output folder and its reference/
  discover OUT [--max 12] [--delay 1000]        read up to ~12 pages, group them by template
  choose OUT --size small|medium|large          pick the pages to build (or --pages p1,p3)
  extract OUT [--page ID]                       the next pages not extracted yet, as many as fit
                                                in about 4 minutes (run again until none are left)
  tokens OUT [--offline] [--force]              merge and name the tokens; draft tokens.css
  styleguide OUT                                write or refresh style-guide.html's token part
  dev OUT                                       react stack: the clone's Vite dev server
  dev OUT --free-port | --port N | --stop       other stacks: a free port; record your server
  check OUT [--page ID] [--section NAME] [--width 1440|390]   self-check: diff, values, scan
  next OUT                                      what is done, and the next command
  review OUT                                    the summary for the user at the end
  finish OUT                                    final scan and checks; stops the servers when it passes
  help                                          this list

while building (pictures go to reference/scratch/):
  guide                                         the building guide
  info OUT [--page ID] [--section NAME] [--width W]           what extraction recorded
  pixel OUT [--page ID] [--width W] [--of original|clone] --at X,Y | --row Y | --col X
  measure OUT [--page ID] [--width W] [--of original|clone] [--section NAME] [--selector CSS]
  shot OUT [--page ID] [--width W] [--of both|original|clone] --section NAME | --selector CSS | --region X,Y,W,H
  filler [OUT] CHARS [CHARS ...]                neutral placeholder text of about that length
  skip OUT --page ID --section NAME --reason TEXT [--undo]    leave a section out, on record
  skip OUT --page ID --reason TEXT [--undo]                   leave a whole page out, on record
  scan OUT                                      the brand and code scan on its own
  where OUT TEXT                                where a scan finding's word appears in the source
  serve OUT [--detach|--stop] [--port N]        the localhost compare page

the user's own (never run by the skill on its own):
  setup [--data DIR] [--install] [--chromium]   check Chrome and the npm packages; install them
  config OUT [--clone-url URL|none] [--path ID=PATH]          where the clone's pages are served
  allow OUT --kind KIND --match TEXT --reason TEXT [--file PATH]   waive one scanner false positive`;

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

export function setup({ data, install = false, chromium = false, out: outDir } = {}) {
  const home = depsHome(data, outDir);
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

// The stacks: plain HTML and CSS, served from the folder; React, run by the scripts on the
// plugin's own pinned Vite; or any other, whose dev server the agent starts with the user's
// say.
export function normalizeStack(stack) {
  const s = String(stack || "html").trim().toLowerCase();
  if (/^(html|plain|static|html\s*\+?\s*css|css)$/.test(s)) return "html";
  if (/^react(\s*\+?\s*vite)?$|^vite\s*\+?\s*react$/.test(s)) return "react";
  return s.replace(/[^a-z0-9.+-]+/g, "-").slice(0, 40) || "html";
}

async function init(out, { url, stack = "html", data, size }) {
  url = need(url, "--url");
  stack = normalizeStack(stack);
  if (size !== undefined && !["small", "medium", "large"].includes(size)) throw new UsageError("--size must be small, medium or large");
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
    // The folder's source is the sealed one, whatever session.json says.
    if (trustedSource(out).url !== u.toString()) throw new UsageError(`${out} already holds a clone of another page; choose another folder`);
    return { resumed: true, session: old };
  }
  // Only a site on the public web: never this machine, the local network or a metadata address.
  const where = await checkAddress(u.toString());
  if (!where.ok) throw new UsageError(`the URL can't be read: ${where.reason}`);
  if (existsSync(P.root) && readdirSync(P.root).filter((f) => f !== ".DS_Store").length) throw new UsageError(`${out} already holds files; choose an empty or new folder`);
  const st = setup({ data, install: true, out });
  if (!st.ready) return { setup: st };
  // The react stack's packages come now, with the one question's answer, not mid-run.
  if (stack === "react" && !depsStatus(st.deps.dir, "react").installed) {
    const r = installDeps(st.deps.dir, "react");
    if (!r.ok) throw new Error(`installing the react stack (about ${REACT_DISK_MB} MB) failed: ${r.message}`);
  }
  mkdirSync(P.ref, { recursive: true });
  mkdirSync(join(P.root, "assets"), { recursive: true });
  copyFileSync(join(HERE, "templates", "logo-mark.svg"), join(P.root, "assets", "logo-mark.svg"));
  const gi = join(P.root, ".gitignore");
  if (!existsSync(gi) || !/^\/?reference\/?$/m.test(readFileSync(gi, "utf8"))) appendFileSync(gi, "# The source's address, screenshots and measurements. Not part of the clone.\nreference/\n");
  writeFile(join(P.ref, "README.md"), "This folder holds the source page's address, its screenshots and the measurements taken from it.\nIt is not part of the clone, git ignores it, and it can be deleted once the clone is done.\n");
  const session = { version: 1, url: u.toString(), host: u.hostname, stack, plan: { size: size || "small" }, browser: { channel: st.browser.channel }, widths: [1440, 390], createdAt: new Date().toISOString(), cloneUrl: null, pages: [] };
  saveSession(out, session);
  // The address every command opens, sealed: session.json is for display only.
  writeJson(join(P.ref, "source.json"), { url: u.toString(), pages: [] });
  return { created: true, session, setup: st };
}

function choose(out, { size, pages }) {
  const s = loadSession(out);
  if (!existsSync(paths(out).discovery)) throw new UsageError("no discovery yet; run discover first");
  // The pages come from discovery as the scripts wrote it, and go into the sealed source file.
  const d = sealedJson(out, "discovery.json");
  const src = trustedSource(out);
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
    if (!sameSite(p.url, src.url)) throw new UsageError(`sampled page ${p.id} (${p.url}) is not on the source's site`);
    return { id: x.name, kind: x.kind, template: x.template, sampled: p.id, url: p.url, clonePath: clonePathFor(x.name, i === 0, s.stack) };
  });
  saveSession(out, s);
  writeJson(join(paths(out).ref, "source.json"), { url: src.url, pages: s.pages.map((p) => ({ id: p.id, url: p.url })) });
  return s.pages;
}

function config(out, opts) {
  const s = loadSession(out);
  if (opts["clone-url"]) {
    if (opts["clone-url"] === "none") s.cloneUrl = null;
    else {
      const u = localUrl(String(opts["clone-url"]));
      if (!u) throw new UsageError("--clone-url must be an http address on this machine (127.0.0.1, localhost or [::1]), so a check can never be aimed at the original");
      s.cloneUrl = u;
    }
  }
  for (const pair of opts.paths || []) {
    const [id, p] = String(pair).split(/=(.*)/s);
    const pg = s.pages.find((x) => x.id === id);
    if (!pg) throw new UsageError(`no chosen page ${id}`);
    if (localPath(p) === null) throw new UsageError(`--path ${p}: a page's path is relative to the clone, with no address or "..", like about.html or /about`);
    pg.clonePath = p;
  }
  saveSession(out, s);
  return s;
}

// ---- skip and allow -------------------------------------------------------------------------

function skip(out, { page, section, reason, undo }) {
  const s = loadSession(out);
  if (!section && !page) throw new UsageError("skip needs --page ID --section NAME for a section, or --page ID alone to leave out a whole page");
  const pg = s.pages.find((p) => p.id === page) ?? (page && page !== true ? null : s.pages[0]);
  if (!pg) throw new UsageError(`no chosen page ${page}`);
  if (!section) {
    // A whole page the run leaves out: check, next and finish pass it by, and the review says why.
    if (undo) {
      updateSession(out, (f) => void delete f.skippedPages?.[pg.id]);
      return `${pg.id}: no longer left out (take its line out of NOTES.md)`;
    }
    need(reason, "--reason");
    updateSession(out, (f) => {
      f.skippedPages ??= {};
      f.skippedPages[pg.id] = { reason: String(reason), at: new Date().toISOString() };
    });
    noteLine(out, "Pages left out", `${pg.id} page: ${reason}`);
    return `${pg.id}: left out; next and finish pass it by, and NOTES.md says why`;
  }
  const ext = readJson(paths(out).extract(pg.id));
  if (ext && !ext.widths?.[1440]?.sections.some((x) => x.name === section)) throw new UsageError(`${pg.id} has no section ${section}`);
  if (undo) {
    updateSession(out, (f) => void delete f.skipped?.[pg.id]?.[section]);
    return `${pg.id} ${section}: no longer skipped (take its line out of NOTES.md)`;
  }
  need(reason, "--reason");
  updateSession(out, (f) => {
    f.skipped ??= {};
    f.skipped[pg.id] ??= {};
    f.skipped[pg.id][section] = { reason: String(reason), at: new Date().toISOString() };
  });
  noteLine(out, "Sections left out", `${pg.id} page, ${section}: ${reason}`);
  return `${pg.id} ${section}: skipped; check and finish leave it out, and NOTES.md says why`;
}

async function allow(out, { kind, match, reason, file: only }) {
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
  if (!list.some((a) => a.kind === kind && a.match.toLowerCase() === m.toLowerCase() && (a.file || null) === (only || null))) list.push({ kind, match: m, ...(only ? { file: String(only) } : {}), reason: String(reason), at: new Date().toISOString() });
  writeJson(file, list);
  seal();
  // NOTES.md records that an exception was made and why, but not the match itself, which may
  // be the source's own words.
  noteLine(out, "Scanner exceptions", `a ${kind} finding was waived by the user: ${reason}`);
  return `waived ${kind} "${m}"; recorded in NOTES.md`;
}

// ---- filler and finish ------------------------------------------------------------------------

const WORDS = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur".split(" ");

// Placeholder words, minus any that happen to be one of the brand's words (a brand named
// "Magna" would otherwise turn up in every paragraph).
export function filler(n, avoid = []) {
  n = Math.max(1, Math.round(Number(n) || 0));
  const skip = new Set(avoid.map((w) => String(w).toLowerCase()));
  const pool = WORDS.filter((w) => !skip.has(w));
  const words = [];
  let len = 0;
  for (let i = 0; len < n; i++) {
    const w = pool[i % pool.length];
    len += (words.length ? 1 : 0) + w.length;
    words.push(w);
  }
  if (words.length > 1 && len - n > words.at(-1).length / 2) words.pop();
  const text = words.join(" ");
  return text.charAt(0).toUpperCase() + text.slice(1) + (n > 24 ? "." : "");
}

async function finish(out) {
  const { scan, pageLine } = await import("./lib/check.mjs");
  const { leftOut } = await import("./lib/progress.mjs");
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
    // A page that stopped at the source or that the user left out is on record, not a problem.
    const gone = leftOut(s, readJson(P.extract(pg.id)), pg);
    if (gone) {
      lines.push(`  ${pg.id}: left out (${gone.kind}): ${gone.reason}`);
      noteLine(out, "Pages left out", gone.kind === "skipped" ? `${pg.id} page: ${gone.reason}` : `${pg.id} page: ${gone.kind === "not read" ? "the scripts could not read it" : "it stopped at the source"}; not built`);
      continue;
    }
    const c = readJson(P.checks(pg.id));
    if (!c) {
      problems.push(`${pg.id} was never self-checked`);
      continue;
    }
    const skipped = s.skipped?.[pg.id] || {};
    for (const [w, e] of Object.entries(c.widths || {})) {
      const secs = Object.entries(e.sections || {}).map(([n, x]) => (skipped[n] || x.skipped ? `${n} skipped` : x.hidden ? `${n} hidden` : x.unbuilt ? `${n} NOT BUILT` : x.missing ? `${n} MISSING` : `${n} layout ${x.layout ?? x.coarse ?? x.score}%${x.pass ? "" : " (below the bar)"}`));
      lines.push(`  ${pg.id} ${w}px: ${e.page.score === undefined ? `whole page: pixels ${e.page.raw ?? "?"}%` : pageLine(e)}; sections: ${secs.join(", ")}`);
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
  const ok = !findings.length && !problems.length;
  // The servers stop only when the run is done: until then the compare page stays up.
  if (ok) {
    if (await stop(out)) lines.push("compare server stopped");
    if (await stopDev(out)) lines.push("dev server stopped");
    updateSession(out, (f) => void (f.finishedAt = new Date().toISOString()));
  } else lines.push("not finished: fix the problems above and run finish again; the compare page stays up until then");
  lines.push(`reference/ holds the source's address, screenshots and measurements. It is git-ignored and is not part of the clone; delete it when you're done: rm -rf ${shellQuote(join(P.root, REF))}`);
  return { ok, text: lines.join("\n") };
}

// A path as one shell word, whatever it holds: 'it'\''s here'.
export const shellQuote = (p) => `'${String(p).replace(/'/g, "'\\''")}'`;

// A command as the run log shows it: without --data, whose folder is the same every time.
export function commandLine(argv) {
  const words = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--data") {
      i++;
      continue;
    }
    if (/^--data=/.test(argv[i])) continue;
    words.push(/^[\w./:@%+,=-]+$/.test(argv[i]) ? argv[i] : JSON.stringify(argv[i]));
  }
  return words.join(" ");
}

// The lines of a command's output that say what stopped or failed; the last few when none do.
export function failedLines(text) {
  const all = String(text).split("\n").filter((l) => l.trim());
  const hits = all.filter((l) => /stop|problem|fail|error|refus|not read|missing|finding|NOT BUILT|denied|did not/i.test(l));
  return (hits.length ? hits : all.slice(-3)).slice(0, 12).join("\n");
}

// Discovery and extraction keep at least a second between pages, and read at most 20 pages,
// whatever they are asked; only the test suite's own environment may go faster.
const MIN_DELAY_MS = Number(process.env.DESIGN_CLONE_MIN_DELAY_MS ?? 1000);
const clampDelay = (v, dflt) => Math.max(MIN_DELAY_MS, v !== undefined && v !== true && Number.isFinite(Number(v)) ? Number(v) : dflt);
const clampMax = (v, dflt) => Math.min(20, Math.max(1, Math.round(Number(v)) || dflt));

// ---- main -------------------------------------------------------------------------------------

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  const { pos, opts } = parse(rest);
  const out = pos[0];
  // Every command takes --data: where the packages live is worked out afresh each time, never
  // read from the session (deps.mjs depsHome).
  useData(str(opts.data));
  const needOut = () => need(out, "the output folder");
  switch (cmd) {
    case "setup": {
      const r = setup({ data: str(opts.data), install: Boolean(opts.install), chromium: Boolean(opts.chromium) });
      console.log(JSON.stringify(r, null, 2));
      return r.ready ? 0 : r.needsDecision ? 4 : 1;
    }
    case "suggest-out":
      console.log(suggestOut(opts.in && opts.in !== true ? opts.in : "."));
      return 0;
    case "init": {
      const seal = startSeal(needOut());
      let r;
      try {
        r = await init(needOut(), { url: str(opts.url), stack: str(opts.stack), data: str(opts.data), size: str(opts.size) });
      } finally {
        if (existsSync(paths(needOut()).session)) seal();
      }
      if (r.setup && !r.setup.ready) {
        console.log(JSON.stringify(r.setup, null, 2));
        return r.setup.needsDecision ? 4 : 1;
      }
      console.log(r.resumed ? `init: ${out} already holds this clone; carrying on` : `init: made ${resolve(out)} (stack ${r.session.stack}); packages in ${homeDir(out)}; browser ${r.session.browser.channel}`);
      // The skill pre-approves edits only in clone-* folders directly in the working directory.
      if (!/^clone-[^/\\]+$/i.test(relative(process.cwd(), resolve(out)))) console.log(`note: ${out} is not a clone-* folder directly in the working directory, so every file edit in it will ask for permission`);
      return 0;
    }
    case "discover": {
      const { discover, summarize, DEFAULT_MAX_PAGES, DEFAULT_DELAY_MS } = await import("./lib/discover.mjs");
      const seal = startSeal(needOut());
      let d;
      try {
        d = await discover(needOut(), { max: clampMax(opts.max, DEFAULT_MAX_PAGES), delay: clampDelay(opts.delay, DEFAULT_DELAY_MS) });
      } finally {
        seal();
      }
      console.log(summarize(d));
      return d.ok ? 0 : 3;
    }
    case "choose": {
      const seal = startSeal(needOut());
      let picked;
      try {
        picked = choose(needOut(), opts);
      } finally {
        seal();
      }
      console.log(`chosen: ${picked.map((p) => `${p.id} -> ${p.clonePath} (${p.url})`).join("; ")}`);
      return 0;
    }
    case "extract": {
      const { extract, summarize, pagesLeft } = await import("./lib/extract.mjs");
      const { DEFAULT_DELAY_MS } = await import("./lib/discover.mjs");
      const r = await extract(needOut(), { only: str(opts.page), delay: clampDelay(opts.delay, DEFAULT_DELAY_MS) });
      console.log(summarize(r));
      const left = pagesLeft(needOut());
      console.log(left.length ? `extract: ${left.length} page${left.length === 1 ? "" : "s"} left (${left.map((p) => p.id).join(", ")}): run extract again` : r.length ? "extract: every chosen page is done" : "extract: nothing left to extract");
      return r.some((x) => x.problem) ? 3 : 0;
    }
    case "tokens": {
      const { runTokens, summarize } = await import("./lib/tokens-run.mjs");
      const seal = startSeal(needOut());
      let r;
      try {
        r = await runTokens(needOut(), { offline: Boolean(opts.offline), force: Boolean(opts.force) });
      } finally {
        seal();
      }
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
    case "where": {
      const { where } = await import("./lib/where.mjs");
      const r = where(needOut(), pos.slice(1).join(" "));
      console.log(r.lines.join("\n"));
      return 0;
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
      const devUrl = localUrl(str(opts["dev-url"])) ?? undefined;
      if (opts.detach) {
        const r = await srv.detach(o, { port: Number(opts.port) || 0, devUrl, cli: CLI });
        console.log(`compare page: ${r.url}${r.reused ? " (already running)" : ""}`);
        return 0;
      }
      const r = await srv.compareServer(o, s, { port: Number(opts.port) || 0, devUrl, onIdle: () => r.close().then(() => process.exit(0)) });
      writeJson(paths(o).server, { pid: process.pid, url: r.url, base: r.base, token: r.token, out: o, startedAt: new Date().toISOString() });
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
    case "filler": {
      // filler [OUT] CHARS...: with the output folder, the brand's own words are left out.
      const fOut = pos.length && !/^\d+$/.test(pos[0]) ? pos[0] : null;
      const counts = fOut ? pos.slice(1) : pos;
      need(counts[0], "a number of characters");
      const avoid = fOut ? (readJson(paths(fOut).brand, {}).terms || []).flatMap((t) => t.split(" ")) : [];
      for (const n of counts) console.log(filler(n, avoid));
      return 0;
    }
    case "guide":
      console.log(readFileSync(join(HERE, "..", "skills", "clone", "building.md"), "utf8"));
      return 0;
    case "next": {
      const { next } = await import("./lib/progress.mjs");
      console.log(next(needOut()).text);
      return 0;
    }
    case "review": {
      const { review } = await import("./lib/progress.mjs");
      console.log(await review(needOut()));
      return 0;
    }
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
      console.log(await allow(needOut(), { kind: str(opts.kind), match: str(opts.match), reason: str(opts.reason), file: str(opts.file) }));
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
      if (opts.port) {
        const r = await dev.attachDev(needOut(), opts.port);
        console.log(`recorded the dev server at ${r.url}; check and the compare page use it`);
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
  // What the command printed, kept so a stop or a failure goes into the run log with its message.
  const printed = [];
  const print = console.log;
  console.log = (...a) => {
    printed.push(a.join(" "));
    print(...a);
  };
  const record = (code, message) => {
    // A failed command, or a read of the source that stopped at a page and still went on.
    const argv = process.argv.slice(2);
    if (!code && !(["discover", "extract"].includes(argv[0]) && /stopped at|: stopped,|\bnot read,/.test(printed.join("\n")))) return;
    const out = parse(argv.slice(1)).pos[0];
    if (!out || ["help", "--help", "setup", "suggest-out", "filler", "guide"].includes(argv[0])) return;
    runLog(out, `dc ${commandLine(argv)}: exit ${code}\n${message ?? failedLines(printed.join("\n"))}`);
  };
  // Exits once what was printed is out: on macOS a pipe is written asynchronously, and
  // process.exit() at once cuts a long output (a review past 64 KB) off where the reader was.
  const exit = (code) => {
    process.exitCode = code;
    let left = 2;
    const done = () => --left === 0 && process.exit(code);
    process.stdout.write("", done);
    process.stderr.write("", done);
  };
  main().then(
    (code) => {
      record(code ?? 0);
      exit(code ?? 0);
    },
    (e) => {
      const code = e instanceof UsageError ? 2 : 1;
      record(code, `dc: ${String(e.message || e).split("\n").slice(0, 4).join("\n")}`);
      if (e instanceof UsageError) {
        console.error(`dc: ${e.message}\n\n${HELP}`);
        return exit(2);
      }
      if (e instanceof SealError) {
        console.error(`dc: ${e.message}`);
        return exit(1);
      }
      console.error(`dc: ${e.stack || e.message}`);
      exit(1);
    },
  );
}
