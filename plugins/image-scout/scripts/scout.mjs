#!/usr/bin/env node
// image-scout's one command line. `node scripts/scout.mjs help` lists the commands.
//
// Exit codes: 0 done; 1 failed; 2 bad usage; 4 needs the user (no Chrome).
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { blocker, readPage } from "./lib/challenge.mjs";
import { findChrome, launch, ProfileBusy, sleep } from "./lib/chrome.mjs";
import { fillSlot } from "./lib/download.mjs";
import { Blocked, ENGINES, searchEngine } from "./lib/engines.mjs";
import { shortlist } from "./lib/filter.mjs";
import { pause } from "./lib/human.mjs";
import { cornersHtml, renderHtml, renderSheet, shown } from "./lib/sheet.mjs";
import { MAX_QUERIES, UsageError, dataDir, inside, openRun, profileDir, readCache, runDir, writeCache, writeJson } from "./lib/state.mjs";

const HELP = `image-scout: find watermark-free images on Bing and Google Images.

  scout setup [--data DIR]                      check Node, Chrome and the profile folder
  scout search <run> [--engines bing,google] [--budget SECONDS] [--wait SECONDS] [--data DIR]
                                                search the pending slots in <run>/slots.json for
                                                about --budget seconds (default 100), download a
                                                shortlist per slot and draw its contact sheet;
                                                run again while slots are pending
  scout look <run> <slot> <n> [<n>...] [--data DIR]
                                                each candidate large, and its corners enlarged
  scout pick <run> <slot> <n> [--alt TEXT]      choose candidate n for the slot
  scout unpick <run> <slot> [<n>]               drop a pick (or all of the slot's picks)
  scout retry <run> <slot> "<new query>"        search the slot again with a reworded query
                                                (at most ${MAX_QUERIES - 1} rewordings)
  scout unfilled <run> <slot> --why TEXT        give up on a slot, with the reason
  scout status <run>                            every slot: status, queries, candidates, picks
  scout finish <run> --to DIR [--manifest FILE] [--partial]
                                                copy the picks to DIR as <slot>.<ext> and write
                                                the manifest (default DIR/image-sources.json)
  scout unblock [bing|google] [--wait SECONDS] [--data DIR]
                                                open the window on the engine so the user can
                                                clear a CAPTCHA or consent page

<run> is a folder inside the working directory, such as .image-scout/blog-post.
Exit codes: 0 done, 1 failed, 2 bad usage, 4 needs the user (no Chrome).`;

// ---- arguments ---------------------------------------------------------------------------
export function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const eq = a.indexOf("=");
      if (eq > 0) out[a.slice(2, eq)] = a.slice(eq + 1);
      else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) out[a.slice(2)] = argv[++i];
      else out[a.slice(2)] = true;
    } else out._.push(a);
  }
  return out;
}

const print = (v) => console.log(typeof v === "string" ? v : JSON.stringify(v, null, 2));
const rel = (p) => shown(process.cwd(), p);

function engineList(arg) {
  if (!arg || arg === true) return [...ENGINES];
  const list = String(arg).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const bad = list.filter((e) => !ENGINES.includes(e));
  if (bad.length || !list.length) throw new UsageError(`--engines takes ${ENGINES.join(", ")}`);
  return [...new Set(list)];
}

function seconds(arg, fallback, name, max) {
  if (arg === undefined) return fallback;
  const n = Number(arg);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new UsageError(`${name} takes 0 to ${max} seconds`);
  return n;
}

function slotOf(run, id) {
  const slot = run.slots.find((s) => s.id === id);
  if (!slot) throw new UsageError(`no slot "${id}" in slots.json (slots: ${run.slots.map((s) => s.id).join(", ")})`);
  return { slot, st: run.state.slots[id] };
}

function candidateOf(st, n, id) {
  const num = Number(n);
  const c = st.candidates.find((x) => x.n === num);
  if (!c) throw new UsageError(`slot ${id} has no candidate ${n}${st.candidates.length ? ` (it has ${st.candidates.map((x) => x.n).join(", ")})` : ""}`);
  return c;
}

// ---- the person in the loop ----------------------------------------------------------------
function notify(message) {
  if (process.platform === "darwin") {
    const s = message.replace(/["\\]/g, "'");
    execFile("osascript", ["-e", `display notification "${s}" with title "image-scout" sound name "Glass"`], () => {});
  } else if (process.platform === "linux") execFile("notify-send", ["image-scout", message], () => {});
}

const LABEL = { bing: "Bing", google: "Google" };

function makeSession(browser, { wait, notes }) {
  return {
    browser,
    engines: Object.fromEntries(ENGINES.map((e) => [e, { started: false }])),
    blocked: {},
    // Each engine keeps a tab of its own, as a person searching two sites would; the first takes
    // the tab Chrome opened with.
    tabs: {},
    front: browser.tab,
    async tabFor(engine) {
      let tab = this.tabs[engine];
      if (!tab) {
        tab = Object.keys(this.tabs).length ? await browser.newTab() : browser.tab;
        this.tabs[engine] = tab;
        if (tab !== browser.tab) this.front = tab;
      }
      await this.toFront(tab);
      return tab;
    },
    async toFront(tab) {
      if (this.front === tab) return;
      await tab.activate();
      this.front = tab;
      await sleep(150);
    },
    // Shows the window for the user to clear the page, and waits up to `wait` seconds.
    // `still()` says whether the problem is still there; by default, the page check.
    async needPerson(engine, problem, still = null) {
      if (!wait) return false;
      notes.push(`${LABEL[engine]} showed ${problem.reason}; the window was brought up for you`);
      const tab = this.tabs[engine] || browser.tab;
      await browser.show(tab);
      notify(`${LABEL[engine]} needs you: ${problem.reason}. Clear it in the Chrome window; image-scout waits ${Math.round(wait / 60) || 1} min.`);
      const end = Date.now() + wait * 1000;
      while (Date.now() < end) {
        await sleep(1500);
        const p = still ? await still() : blocker({ engine, ...(await readPage(tab)) });
        if (!p) {
          notes.push(`${LABEL[engine]}: cleared`);
          await sleep(800);
          await browser.park();
          return true;
        }
      }
      notes.push(`${LABEL[engine]}: not cleared within ${wait} s`);
      await browser.park();
      return false;
    },
  };
}

async function startBrowser(opts, { show = false } = {}) {
  const chrome = findChrome();
  if (!chrome) {
    const e = new Error("Google Chrome is not installed. image-scout drives the user's own Chrome; ask the user to install it from google.com/chrome, then run the command again.");
    e.exitCode = 4;
    throw e;
  }
  return launch({ profile: profileDir(dataDir(opts.data)), chrome, show });
}

async function netSettings(browser) {
  const v = browser.version;
  const languages = await browser.tab.evaluate("navigator.languages").catch(() => ["en-US", "en"]);
  const acceptLanguage = languages.map((l, i) => (i ? `${l};q=${Math.max(0.1, 1 - i * 0.1).toFixed(1)}` : l)).join(",");
  return { userAgent: v.userAgent, acceptLanguage };
}

// ---- commands ------------------------------------------------------------------------------
function setup(opts) {
  const major = Number(process.versions.node.split(".")[0]);
  const chrome = findChrome();
  const data = dataDir(opts.data);
  const out = { node: process.versions.node, chrome, profile: profileDir(data) };
  if (major < 20) return { ...out, ready: false, message: "image-scout needs Node 20 or later" };
  if (!chrome) return { ...out, ready: false, needsUser: true, message: "Google Chrome is not installed; ask the user to install it" };
  mkdirSync(out.profile, { recursive: true });
  return { ...out, ready: true };
}

async function search(opts) {
  const run = openRun(runDir(opts._[1]));
  const engines = engineList(opts.engines);
  const budget = seconds(opts.budget, 100, "--budget", 420) * 1000;
  const wait = seconds(opts.wait, 150, "--wait", 300);
  const pending = run.slots.filter((s) => run.state.slots[s.id].status === "pending");
  if (!pending.length) return { run: rel(run.dir), searched: [], pending: [], next: "No slot is pending. Pick from the sheets, retry a slot with a reworded query, or finish." };
  const notes = [];
  const browser = await startBrowser(opts);
  const net = await netSettings(browser);
  const session = makeSession(browser, { wait, notes });
  const cache = readCache(run.dir);
  const started = Date.now();
  const jobs = [];
  const searched = [];
  try {
    for (const slot of pending) {
      if (searched.length && Date.now() - started > budget) break;
      const live = engines.filter((e) => !session.blocked[e]);
      if (!live.length) break;
      const st = run.state.slots[slot.id];
      const query = st.queries[st.queries.length - 1];
      const attempt = st.attempts.length + 1;
      const lists = [];
      const engineNotes = {};
      // Which engine goes first alternates from slot to slot.
      const order = searched.length % 2 ? [...engines].reverse() : engines;
      for (const engine of order) {
        if (session.blocked[engine]) {
          engineNotes[engine] = `skipped: ${session.blocked[engine]}`;
          continue;
        }
        const key = [engine, query.toLowerCase(), slot.minWidth || 0, slot.minHeight || 0, slot.shape].join("|");
        if (cache[key]) {
          lists.push(cache[key]);
          engineNotes[engine] = `${cache[key].length} results (same search as another slot)`;
          continue;
        }
        try {
          const results = await searchEngine(session, engine, slot, query);
          // An empty answer isn't kept: the same search later gets a fresh try.
          if (results.length) cache[key] = results.slice(0, 160);
          lists.push(results);
          engineNotes[engine] = `${results.length} results`;
        } catch (e) {
          if (e instanceof Blocked) session.blocked[engine] = e.message;
          engineNotes[engine] = `${e instanceof Blocked ? "blocked" : "failed"}: ${e.message}`;
        }
        await pause(1500, 4000);
      }
      if (!lists.length) {
        // Nothing to go on (every engine blocked or failed): the slot stays pending for a later run.
        searched.push({ slot: slot.id, query, engines: engineNotes, candidates: 0, note: "no engine answered; the slot stays pending" });
        continue;
      }
      const exclude = new Set(st.candidates.map((c) => c.key));
      const { kept, dropped } = shortlist(lists, slot, { exclude });
      const record = { query, engines: engineNotes, results: lists.reduce((a, l) => a + l.length, 0), dropped, shortlisted: kept.length, at: new Date().toISOString() };
      st.attempts.push(record);
      st.status = "downloading";
      run.save();
      writeCache(run.dir, cache);
      const entry = { slot: slot.id, query, attempt, engines: engineNotes };
      searched.push(entry);
      // Downloads run while the next slot is searched.
      jobs.push(
        fillSlot({ dir: run.dir, slot, st, kept, attempt, query, net }).then(
          ({ got, failures }) => {
            st.candidates.push(...got);
            record.downloaded = got.length;
            record.failed = failures.length;
            st.status = "searched";
            entry.candidates = got.length;
            entry.dropped = { ...dropped, failedDownloads: failures.length };
            run.save();
          },
          (e) => {
            st.status = "searched";
            entry.candidates = 0;
            entry.error = e.message;
            run.save();
          }
        )
      );
    }
    await Promise.all(jobs);
    await session.toFront(browser.tab);
    // Contact sheets, one per slot searched now, of this attempt's candidates.
    for (const entry of searched) {
      const st = run.state.slots[entry.slot];
      const items = st.candidates.filter((c) => c.attempt === entry.attempt);
      if (!items.length) {
        if (entry.attempt) entry.next = st.queries.length < MAX_QUERIES ? "no usable image: retry with a reworded query" : "no usable image after every rewording: mark it unfilled";
        continue;
      }
      const sheets = join(run.dir, "sheets");
      mkdirSync(sheets, { recursive: true });
      const slot = run.slots.find((s) => s.id === entry.slot);
      const png = await renderSheet(browser.tab, {
        htmlPath: join(sheets, `${entry.slot}-${entry.attempt}.html`),
        pngPath: join(sheets, `${entry.slot}-${entry.attempt}.png`),
        heading: `${entry.slot}: "${entry.query}"${slot.count > 1 ? ` (needs ${slot.count})` : ""}`,
        items: items.map((c) => ({ ...c, file: join(run.dir, c.file) })),
      });
      st.sheet = relative(run.dir, png);
      entry.sheet = rel(png);
    }
    run.save();
  } finally {
    await browser.close();
  }
  const left = run.slots.filter((s) => run.state.slots[s.id].status === "pending").map((s) => s.id);
  const blocked = Object.entries(session.blocked).map(([e, why]) => `${LABEL[e]}: ${why}`);
  return {
    run: rel(run.dir),
    searched,
    pending: left,
    ...(blocked.length ? { blocked } : {}),
    ...(notes.length ? { notes } : {}),
    next: !left.length
      ? "Every slot is searched. Look at each sheet and pick."
      : engines.every((e) => session.blocked[e])
        ? "Every engine is blocked. Tell the user, and with their go-ahead run unblock, then search again."
        : `Run search again: ${left.length} slot(s) left.`,
  };
}

// What a candidate is, in full: where it came from and what it is.
const describe = (c) => ({
  n: c.n,
  width: c.width,
  height: c.height,
  type: c.type,
  megabytes: Math.round(c.bytes / 104857.6) / 10,
  site: c.site,
  title: c.title,
  page: c.imagePage || c.pageUrl,
  ...(c.imagePage && c.imagePage !== c.pageUrl ? { foundOn: c.pageUrl } : {}),
  image: c.imageUrl,
  credit: c.credit,
  flags: c.flags,
  engine: c.engine,
  query: c.query,
});

async function look(opts) {
  const run = openRun(runDir(opts._[1]));
  const id = opts._[2];
  const { st } = slotOf(run, id);
  const ns = opts._.slice(3);
  if (!ns.length || ns.length > 4) throw new UsageError("look takes one to four candidate numbers");
  const items = ns.map((n) => candidateOf(st, n, id));
  const browser = await startBrowser(opts);
  try {
    const dir = join(run.dir, "looks");
    mkdirSync(dir, { recursive: true });
    const looks = [];
    // Per candidate, the whole image as large as the window draws it, then its corners enlarged,
    // so a faint mark shows.
    for (const c of items) {
      const file = join(run.dir, c.file);
      const png = await renderSheet(browser.tab, {
        htmlPath: join(dir, `${id}-${c.n}.html`),
        pngPath: join(dir, `${id}-${c.n}.png`),
        heading: `${id}, candidate ${c.n}: a closer look`,
        items: [{ ...c, file }],
        columns: 1,
        big: true,
      });
      const corners = await renderHtml(browser.tab, {
        htmlPath: join(dir, `${id}-${c.n}-corners.html`),
        pngPath: join(dir, `${id}-${c.n}-corners.png`),
        html: cornersHtml({ heading: `${id}, candidate ${c.n}: its corners, enlarged`, file, width: c.width, height: c.height }),
      });
      looks.push({ look: rel(png), corners: rel(corners), ...describe(c) });
    }
    return { looks };
  } finally {
    await browser.close();
  }
}

function pick(opts) {
  const run = openRun(runDir(opts._[1]));
  const id = opts._[2];
  const { slot, st } = slotOf(run, id);
  if (opts._.length !== 4) throw new UsageError("pick takes one candidate number; run it once per image");
  const c = candidateOf(st, opts._[3], id);
  if (st.picks.some((p) => p.n === c.n)) throw new UsageError(`candidate ${c.n} is already picked for ${id}`);
  if (st.picks.length >= slot.count) throw new UsageError(`${id} needs ${slot.count} image(s) and has them; unpick one first`);
  for (const [other, o] of Object.entries(run.state.slots)) {
    if (other === id) continue;
    const dup = o.picks.find((p) => o.candidates.find((x) => x.n === p.n)?.sha1 === c.sha1);
    if (dup) throw new UsageError(`that same image is already picked for slot ${other}; choose another`);
  }
  const alt = opts.alt === undefined || opts.alt === true ? "" : String(opts.alt).trim();
  st.picks.push({ n: c.n, alt });
  st.unfilled = null;
  st.status = st.picks.length >= slot.count ? "picked" : "searched";
  run.save();
  return { slot: id, picked: c.n, picks: st.picks.length, needs: slot.count, alt: alt || null };
}

function unpick(opts) {
  const run = openRun(runDir(opts._[1]));
  const id = opts._[2];
  const { st } = slotOf(run, id);
  const n = opts._[3] === undefined ? null : Number(opts._[3]);
  const before = st.picks.length;
  st.picks = n === null ? [] : st.picks.filter((p) => p.n !== n);
  if (st.picks.length === before) throw new UsageError(n === null ? `${id} has no picks` : `candidate ${n} is not picked for ${id}`);
  if (st.status === "picked") st.status = "searched";
  run.save();
  return { slot: id, picks: st.picks.map((p) => p.n) };
}

function retry(opts) {
  const run = openRun(runDir(opts._[1]));
  const id = opts._[2];
  const { st } = slotOf(run, id);
  const query = String(opts._.slice(3).join(" ")).replace(/\s+/g, " ").trim();
  if (!query) throw new UsageError('retry takes the new query: scout retry <run> <slot> "<new query>"');
  if (st.status === "pending") throw new UsageError(`${id} is still pending; run search first`);
  if (st.queries.map((q) => q.toLowerCase()).includes(query.toLowerCase())) throw new UsageError(`${id} has already been searched for "${query}"; reword it`);
  if (st.queries.length >= MAX_QUERIES) throw new UsageError(`${id} has had ${MAX_QUERIES} searches (${st.queries.map((q) => `"${q}"`).join(", ")}); mark it unfilled instead`);
  st.queries.push(query);
  st.status = "pending";
  st.unfilled = null;
  run.save();
  return { slot: id, query, searchesLeft: MAX_QUERIES - st.queries.length, next: "Run search." };
}

function unfilled(opts) {
  const run = openRun(runDir(opts._[1]));
  const id = opts._[2];
  const { st } = slotOf(run, id);
  const why = opts.why === undefined || opts.why === true ? "" : String(opts.why).trim();
  if (!why) throw new UsageError('unfilled takes --why "<reason>"');
  st.unfilled = why;
  st.status = "unfilled";
  run.save();
  return { slot: id, unfilled: why, picks: st.picks.length };
}

function status(opts) {
  const run = openRun(runDir(opts._[1]));
  const slots = run.slots.map((s) => {
    const st = run.state.slots[s.id];
    return {
      slot: s.id,
      status: st.status,
      queries: st.queries,
      needs: s.count,
      candidates: st.candidates.length,
      picks: st.picks.map((p) => p.n),
      ...(st.sheet ? { sheet: rel(join(run.dir, st.sheet)) } : {}),
      ...(st.unfilled ? { unfilled: st.unfilled } : {}),
    };
  });
  const count = (k) => slots.filter((s) => s.status === k).length;
  return { run: rel(run.dir), slots, totals: { slots: slots.length, pending: count("pending"), searched: count("searched"), picked: count("picked"), unfilled: count("unfilled") } };
}

function folderSize(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    n += s.isDirectory() ? folderSize(p) : s.size;
  }
  return n;
}

function finish(opts) {
  const run = openRun(runDir(opts._[1]));
  if (!opts.to || opts.to === true) throw new UsageError("finish takes --to <folder> for the images");
  const cwd = process.cwd();
  const to = resolve(cwd, String(opts.to));
  if (!inside(to, cwd)) throw new UsageError("--to must be inside the working directory");
  if (inside(to, run.dir)) throw new UsageError("--to must be outside the run folder");
  const manifest = resolve(cwd, opts.manifest && opts.manifest !== true ? String(opts.manifest) : join(to, "image-sources.json"));
  if (!inside(manifest, cwd) || extname(manifest) !== ".json") throw new UsageError("--manifest must be a .json file inside the working directory");
  // An image-scout manifest already there (another run's, for another page) is added to;
  // any other file is left alone.
  let earlier = null;
  if (existsSync(manifest)) {
    let j = null;
    try {
      j = JSON.parse(readFileSync(manifest, "utf8"));
    } catch {}
    if (j?.generator !== "image-scout" || !Array.isArray(j.images)) throw new UsageError(`${rel(manifest)} exists and isn't an image-scout manifest; pass another --manifest`);
    earlier = j;
  }
  const runName = basename(run.dir);
  const sha1Of = (p) => createHash("sha1").update(readFileSync(p)).digest("hex");
  const open = run.slots.filter((s) => {
    const st = run.state.slots[s.id];
    return st.status !== "unfilled" && st.picks.length < s.count;
  });
  if (open.length && !opts.partial) {
    throw new UsageError(`not every slot is settled: ${open.map((s) => `${s.id} (${run.state.slots[s.id].picks.length}/${s.count} picked)`).join(", ")}. Pick, retry or mark them unfilled, or pass --partial`);
  }
  mkdirSync(to, { recursive: true });
  const written = (run.state.written ??= {});
  const now = new Set();
  const images = [];
  const missing = [];
  for (const s of run.slots) {
    const st = run.state.slots[s.id];
    st.picks.forEach((p, i) => {
      const c = st.candidates.find((x) => x.n === p.n);
      const src = join(run.dir, c.file);
      if (!inside(src, run.dir)) throw new UsageError(`state.json names a candidate file outside the run folder (${c.file})`);
      const ext = extname(c.file);
      let name = s.count > 1 || st.picks.length > 1 ? `${s.id}-${i + 1}${ext}` : `${s.id}${ext}`;
      let dest = join(to, name);
      // A name is taken when another pick in this finish has it, or a file is there that this
      // run didn't write or that changed since (the user resized or replaced it).
      const taken = (d) => {
        const key = relative(cwd, d);
        if (now.has(key)) return true;
        if (!existsSync(d)) return false;
        return written[key] === undefined || sha1Of(d) !== written[key];
      };
      for (let k = 2; taken(dest); k++) {
        name = `${basename(name, ext).replace(/~\d+$/, "")}~${k}${ext}`;
        dest = join(to, name);
      }
      copyFileSync(src, dest);
      written[relative(cwd, dest)] = c.sha1;
      now.add(relative(cwd, dest));
      images.push({
        run: runName,
        slot: s.id,
        file: relative(dirname(manifest), dest),
        alt: p.alt || "",
        width: c.width,
        height: c.height,
        type: c.type,
        bytes: c.bytes,
        source: { page: c.imagePage || c.pageUrl, ...(c.imagePage && c.imagePage !== c.pageUrl ? { foundOn: c.pageUrl } : {}), image: c.imageUrl, ...(c.via === "engine-copy" ? { downloaded: "from the engine's copy, the original host refused" } : {}), site: c.site, title: c.title, credit: c.credit, engine: c.engine, query: c.query },
        ...(c.flags?.length ? { flags: c.flags } : {}),
        ...(s.note ? { note: s.note } : {}),
      });
    });
    if (st.status === "unfilled" || st.picks.length < s.count) missing.push({ run: runName, slot: s.id, needs: s.count, got: st.picks.length, why: st.unfilled || "not picked yet", queries: st.queries });
  }
  // A file an earlier finish wrote that no pick uses now (a swap, a changed format) goes, if it
  // is still exactly what was written.
  const removed = [];
  for (const [p, sha1] of Object.entries(written)) {
    if (now.has(p)) continue;
    const full = resolve(cwd, p);
    if (inside(full, cwd) && existsSync(full) && sha1Of(full) === sha1) {
      rmSync(full);
      removed.push(p);
    }
    delete written[p];
  }
  mkdirSync(dirname(manifest), { recursive: true });
  writeJson(manifest, {
    generator: "image-scout",
    notice: "These images were found by web search. Being watermark-free does not make an image free to use: most are under copyright. Check each source page for its license before publishing.",
    updated: new Date().toISOString(),
    images: [...(earlier?.images || []).filter((i) => i.run !== runName), ...images],
    unfilled: [...(earlier?.unfilled || []).filter((u) => u.run !== runName), ...missing],
  });
  run.save();
  const size = folderSize(run.dir);
  return {
    images: images.map((i) => ({ slot: i.slot, file: rel(join(dirname(manifest), i.file)), width: i.width, height: i.height, alt: i.alt || null })),
    unfilled: missing,
    ...(removed.length ? { removed } : {}),
    manifest: rel(manifest),
    runFolder: { path: rel(run.dir), megabytes: Math.round(size / 104857.6) / 10, note: "holds every candidate downloaded; delete it once the user is happy" },
  };
}

async function unblock(opts) {
  const engine = opts._[1] || "google";
  if (!ENGINES.includes(engine)) throw new UsageError(`unblock takes ${ENGINES.join(" or ")}`);
  const wait = seconds(opts.wait, 240, "--wait", 300);
  const notes = [];
  const browser = await startBrowser(opts, { show: true });
  const session = makeSession(browser, { wait, notes });
  try {
    // The check usually comes with a search, not the home page, so run one as a person would;
    // any check on the way brings the window up for the user.
    await searchEngine(session, engine, { shape: "any" }, "landscape photography");
    return { engine, clear: true, notes };
  } catch (e) {
    if (e instanceof Blocked) return { engine, clear: false, why: e.message, notes };
    throw e;
  } finally {
    await browser.close();
  }
}

// ---- main ----------------------------------------------------------------------------------
export async function main(argv) {
  const opts = parseArgs(argv);
  const cmd = opts._[0];
  switch (cmd) {
    case undefined:
    case "help":
    case "--help":
      print(HELP);
      return 0;
    case "setup": {
      const r = setup(opts);
      print(r);
      return r.ready ? 0 : r.needsUser ? 4 : 1;
    }
    case "search":
      print(await search(opts));
      return 0;
    case "look":
      print(await look(opts));
      return 0;
    case "pick":
      print(pick(opts));
      return 0;
    case "unpick":
      print(unpick(opts));
      return 0;
    case "retry":
      print(retry(opts));
      return 0;
    case "unfilled":
      print(unfilled(opts));
      return 0;
    case "status":
      print(status(opts));
      return 0;
    case "finish":
      print(finish(opts));
      return 0;
    case "unblock": {
      const r = await unblock(opts);
      print(r);
      return r.clear ? 0 : 1;
    }
    default:
      throw new UsageError(`no command "${cmd}"; run help`);
  }
}

// Exits only once stdout is written out: a pipe on macOS is written asynchronously.
const exit = (code) => process.stdout.write("", () => process.exit(code));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).then(exit, (e) => {
    if (e instanceof UsageError) {
      console.error(e.message);
      return exit(2);
    }
    if (e instanceof ProfileBusy) {
      console.error(e.message);
      return exit(1);
    }
    console.error(e.exitCode ? e.message : `image-scout failed: ${e.stack || e.message}`);
    exit(e.exitCode || 1);
  });
}
