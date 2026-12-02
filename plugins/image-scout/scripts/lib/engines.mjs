// One search on one engine, the way a person does it: open the engine's image search once, in
// its own tab, then for each query click the search box, type the query, press Enter, look over a
// few results and scroll for more. A size or shape filter is set the way the engine's filter menu sets it (the
// same address change) and only when it differs from the one in place; both engines keep it for
// the next typed query. Any page that needs a person (a CAPTCHA, a consent page) goes to
// session.needPerson(), which shows the window and waits; the scripts never click it.
import { blocker, readPage } from "./challenge.mjs";
import { between, click, moveTo, pause, press, scroll, selectAll, type } from "./human.mjs";
import { PARSERS } from "./parse.mjs";
import { sleep } from "./chrome.mjs";

export const ENGINES = ["bing", "google"];
const REAL_HOME = { bing: "https://www.bing.com/images", google: "https://www.google.com/imghp" };
// The engines' own pages. The tests point them at local fixtures, and only with the loopback
// switch on (see net.mjs), which no pre-approved command can set.
export const home = (engine) =>
  (process.env.IMAGE_SCOUT_TEST_LOOPBACK === "1" && process.env[`IMAGE_SCOUT_TEST_${engine.toUpperCase()}`]) || REAL_HOME[engine];
const BOX = { bing: "#sb_form_q, input[name=q], textarea[name=q]", google: "textarea[name=q], input[name=q]" };
const TILES = { bing: "a.iusc", google: "div[data-lpage]" };

export class Blocked extends Error {}

// Whether an address is the engine's own (results, home): a search box on any other page, even
// the other engine's, isn't this engine's.
export function onEngine(engine, url) {
  let u, h;
  try {
    u = new URL(url);
    h = new URL(home(engine));
  } catch {
    return false;
  }
  if (h.href !== REAL_HOME[engine]) return u.origin === h.origin && u.pathname.split("/")[1] === h.pathname.split("/")[1];
  if (engine === "bing") return /(^|\.)bing\.com$/.test(u.hostname);
  return /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(u.hostname);
}

// The address that applies the slot's size and shape filter, or null when the page already has
// it (or the slot asks for none).
export function filteredUrl(engine, current, slot) {
  let u;
  try {
    u = new URL(current);
  } catch {
    return null;
  }
  if (engine === "bing") {
    const parts = [];
    if (slot.minWidth || slot.minHeight) parts.push(`+filterui:imagesize-custom_${slot.minWidth || 1}_${slot.minHeight || 1}`);
    if (["wide", "tall", "square"].includes(slot.shape)) parts.push(`+filterui:aspect-${slot.shape}`);
    const want = parts.join("");
    if ((u.searchParams.get("qft") || "") === want) return null;
    if (want) u.searchParams.set("qft", want);
    else u.searchParams.delete("qft");
    u.searchParams.set("form", "IRFLTR");
    u.searchParams.set("first", "1");
    return u.href;
  }
  // Google: image results are udm=2; tbs holds the size (isz:l, large) and shape (iar:w/t/s).
  let changed = false;
  if (u.searchParams.get("udm") !== "2" && u.searchParams.get("tbm") !== "isch") {
    u.searchParams.set("udm", "2");
    changed = true;
  }
  const tbs = [];
  if (Math.max(slot.minWidth || 0, slot.minHeight || 0) >= 400) tbs.push("isz:l");
  const iar = { wide: "w", tall: "t", square: "s" }[slot.shape];
  if (iar) tbs.push(`iar:${iar}`);
  const want = tbs.join(",");
  if ((u.searchParams.get("tbs") || "") !== want) {
    if (want) u.searchParams.set("tbs", want);
    else u.searchParams.delete("tbs");
    changed = true;
  }
  return changed ? u.href : null;
}

const boxOf = (tab, selector) =>
  tab.evaluate((sel) => {
    const el = [...document.querySelectorAll(sel)].find((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 40 && r.height > 10 && r.top >= 0 && r.top < innerHeight;
    });
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  }, selector);

const tileBoxes = (tab, selector) =>
  tab.evaluate((sel) =>
    [...document.querySelectorAll(sel)]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width > 40 && r.height > 40 && r.top > 80 && r.bottom < innerHeight - 20)
      .map((r) => ({ x: r.x, y: r.y, width: r.width, height: r.height })),
  selector).catch(() => []);

const tileCount = (tab, engine) => tab.evaluate((sel) => document.querySelectorAll(sel).length, TILES[engine]).catch(() => 0);

// Whether the point (x, y) lands on the search box itself, and not on something laid over it
// (a consent or sign-in dialog), which a click there would answer.
export const onBox = (tab, selector, x, y) =>
  tab
    .evaluate(([sel, px, py]) => {
      const el = document.elementFromPoint(px, py);
      return !!el && [...document.querySelectorAll(sel)].some((b) => b === el || b.contains(el));
    }, [selector, x, y])
    .catch(() => false);

// Checks the page for anything that needs a person; returns once it's clear, or throws Blocked.
async function clearPage(session, engine, tab) {
  const problem = blocker({ engine, ...(await readPage(tab)) });
  if (!problem) return;
  // A title or wording match on a page full of results is the query talking, not a check.
  if (problem.soft && (await tileCount(tab, engine)) > 0) return;
  const cleared = await session.needPerson(engine, problem);
  if (!cleared) throw new Blocked(`${problem.reason}, not cleared`);
  await tab.waitForLoad({ timeout: 15000 });
  const again = blocker({ engine, ...(await readPage(tab)) });
  if (again) throw new Blocked(`${again.reason}, still there`);
}

async function go(session, engine, tab, url, opts) {
  await tab.navigate(url, opts);
  await clearPage(session, engine, tab);
}

// Waits for the document to change (a new loader or address) and finish loading.
async function waitForNavigation(tab, before, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    await sleep(250);
    const frame = await tab.frame().catch(() => null);
    if (frame && (frame.loaderId !== before.loaderId || frame.url !== before.url)) {
      await tab.waitForLoad({ timeout: Math.max(1000, end - Date.now()) });
      return true;
    }
  }
  return false;
}

async function waitForTiles(tab, engine, timeout = 10000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const n = await tileCount(tab, engine);
    if (n > 0) return n;
    await sleep(300);
  }
  return 0;
}

// Looks over the results like a person: the pointer drifts over a few tiles, then the wheel
// turns a few screens down (which also loads more results on both engines).
async function browse(tab, engine, screens) {
  const tiles = await tileBoxes(tab, TILES[engine]);
  const looks = Math.min(tiles.length, Math.round(between(1, 3.99)));
  for (let i = 0; i < looks; i++) {
    const t = tiles[Math.floor(between(0, tiles.length))];
    await moveTo(tab, Math.round(t.x + t.width * between(0.3, 0.7)), Math.round(t.y + t.height * between(0.3, 0.7)));
    await pause(300, 1100);
  }
  const view = await tab.evaluate("innerHeight").catch(() => 800);
  await scroll(tab, Math.round(view * screens * between(0.85, 1.15)));
  await pause(600, 1400);
}

// Runs one query on one engine and returns its parsed results. session: { engines: { bing:
// { started }, google: { started } }, tabFor(engine) (the engine's own tab, brought to the front),
// needPerson(engine, problem) }.
export async function searchEngine(session, engine, slot, query, { again = false } = {}) {
  const tab = await session.tabFor(engine);
  const st = session.engines[engine];
  if (st.started && !onEngine(engine, await tab.url())) st.started = false;
  if (!st.started) {
    await go(session, engine, tab, home(engine));
    await pause(700, 1600);
  }
  const box = await boxOf(tab, BOX[engine]);
  if (!box) {
    // No box where we expected one (a changed layout, or a page we didn't recognise): start
    // over from the engine's own page once.
    if (again) throw new Error(`no search box on ${engine}'s page (${(await tab.url()).slice(0, 80)})`);
    st.started = false;
    return searchEngine(session, engine, slot, query, { again: true });
  }
  // Somewhere inside the box, not dead center, as a hand would; and only if nothing covers it.
  const x = Math.round(box.x + box.width * between(0.3, 0.7));
  const y = Math.round(box.y + box.height * between(0.35, 0.65));
  if (!(await onBox(tab, BOX[engine], x, y))) {
    const covered = { kind: "consent", reason: "a dialog over the search box (consent or sign-in)" };
    const cleared = await session.needPerson(engine, covered, async () => !(await onBox(tab, BOX[engine], x, y)));
    if (!cleared) throw new Blocked(`${covered.reason}, not cleared`);
    return searchEngine(session, engine, slot, query, { again });
  }
  await click(tab, x, y);
  await pause(200, 500);
  if (st.started) {
    await selectAll(tab);
    await pause(120, 300);
  }
  const before = await tab.frame();
  await type(tab, query);
  await pause(250, 700);
  await press(tab, "Enter");
  if (!(await waitForNavigation(tab, before))) throw new Error(`${engine} did not load results for "${query}"`);
  st.started = true;
  await clearPage(session, engine, tab);
  if (!onEngine(engine, await tab.url())) throw new Error(`${engine}'s search went to ${(await tab.url()).slice(0, 80)}`);
  const filtered = filteredUrl(engine, await tab.url(), slot);
  if (filtered) {
    await pause(500, 1200);
    await go(session, engine, tab, filtered, { referrer: await tab.url() });
  }
  await waitForTiles(tab, engine);
  await pause(500, 1200);
  await browse(tab, engine, engine === "bing" ? between(2.5, 3.5) : between(1, 2));
  await clearPage(session, engine, tab);
  let results = PARSERS[engine](await tab.evaluate("document.documentElement.outerHTML"));
  // A page read before its results drew reads as none: give it longer, then load it once more.
  for (let i = 0; !results.length && i < 2; i++) {
    if (i === 1) {
      await pause(1500, 3000);
      await go(session, engine, tab, await tab.url(), { referrer: await tab.url() });
    }
    await waitForTiles(tab, engine, 8000);
    await pause(800, 1500);
    results = PARSERS[engine](await tab.evaluate("document.documentElement.outerHTML"));
  }
  return results;
}
