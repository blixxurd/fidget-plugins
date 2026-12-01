// The browser: the installed Google Chrome, headless, driven by playwright-core, presenting as
// an ordinary desktop Chrome user. That means a normal Chrome user agent built from the real
// browser version (without "Headless"), a real window size, the user's locale and time zone,
// and a normal Accept-Language header. Nothing more: no stealth plugins, no fingerprint
// spoofing, no hiding of automation flags.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, platform } from "node:os";
import { join } from "node:path";
import { install } from "./inpage.mjs";
import { pageProblem } from "./challenge.mjs";
import { checkAddress, guardContext, sameSite } from "./net.mjs";
import { decode, encode, stack } from "./png.mjs";
import { suspectLook } from "./color.mjs";
import { homeDir, setDir } from "./deps.mjs";
import { writeFile } from "./session.mjs";

export const WIDTHS = [1440, 390];
export const VIEWPORT_HEIGHT = { 1440: 900, 390: 844 };
export const MAX_SHOT_HEIGHT = 30000;
// The screenshot's size is capped by its pixels, the same at either width: 30,000 px tall at
// 1440 is about 110,000 px tall at 390.
export const MAX_SHOT_PIXELS = 1440 * MAX_SHOT_HEIGHT;
export const SHOT_TILE = 8000;

export function chromeCandidates(os = platform()) {
  if (os === "darwin") {
    return ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", join(homedir(), "Applications/Google Chrome.app/Contents/MacOS/Google Chrome")];
  }
  if (os === "win32") {
    const roots = [process.env.LOCALAPPDATA, process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"]].filter(Boolean);
    return roots.map((r) => join(r, "Google", "Chrome", "Application", "chrome.exe"));
  }
  return ["/opt/google/chrome/chrome", "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"];
}

export function findChrome() {
  return chromeCandidates().find((p) => existsSync(p)) || null;
}

// playwright-core from the packages folder of a deps home (see deps.mjs).
export function loadPlaywright(home) {
  const require = createRequire(join(setDir(home), "package.json"));
  return require("playwright-core");
}

// A desktop Chrome user agent for this machine's OS, with the real major version and the
// reduced minor version Chrome itself sends ("151.0.0.0").
export function buildUserAgent(version, os = platform()) {
  const major = String(version).split(".")[0];
  const system = os === "darwin" ? "Macintosh; Intel Mac OS X 10_15_7" : os === "win32" ? "Windows NT 10.0; Win64; x64" : "X11; Linux x86_64";
  return `Mozilla/5.0 (${system}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`;
}

// What Chrome sends for a user whose language is the locale: "en-US" -> "en-US,en;q=0.9".
export function acceptLanguage(locale) {
  const lang = String(locale).split("-")[0];
  return lang && lang !== locale ? `${locale},${lang};q=0.9` : locale;
}

export function userLocale() {
  const o = Intl.DateTimeFormat().resolvedOptions();
  let locale = "en-US";
  try {
    locale = new Intl.Locale(o.locale).baseName; // without -u- extensions such as en-US-u-hc-h12
  } catch {}
  return { locale, timezone: o.timeZone || "UTC" };
}

// The session file sits in the output folder, where the agent may write, so nothing that
// decides what code runs is read from it: the packages' home is worked out afresh (--data, the
// environment, the cache; deps.mjs depsHome) and Chrome is looked up at its fixed install
// paths.
export async function launch(s) {
  const { chromium } = loadPlaywright(homeDir(s.out));
  const chrome = s.browser?.channel === "chromium" ? null : findChrome();
  const browser = await chromium.launch(chrome ? { executablePath: chrome, headless: true } : { headless: true });
  const { locale, timezone } = userLocale();
  const ua = buildUserAgent(browser.version());
  // A context for the source is guarded (net.mjs guardContext): nothing it loads may reach this
  // machine or the local network. Only the clone's own context, on 127.0.0.1, is not. Service
  // workers are blocked in every context: their requests would bypass the guard's routing.
  const contextFor = async (width, { clone = false } = {}) => {
    const ctx = await browser.newContext({
      viewport: { width, height: VIEWPORT_HEIGHT[width] ?? 900 },
      deviceScaleFactor: 1,
      userAgent: ua,
      locale,
      timezoneId: timezone,
      extraHTTPHeaders: { "Accept-Language": acceptLanguage(locale) },
      serviceWorkers: "block",
    });
    if (!clone) await guardContext(ctx, { blank });
    return ctx;
  };
  return { browser, contextFor, ua, locale, timezone, version: browser.version() };
}

// Calls a helper from inpage.mjs, installing them first if the page has none yet (a fresh
// navigation drops them).
export async function call(page, name, arg) {
  await page.evaluate(install);
  return page.evaluate(([n, a]) => window.__dc[n](a), [name, arg]);
}

// Opens a page and reports what came back. Stops at a challenge, a CAPTCHA or an error page,
// without waiting for it to clear and without touching it: the status, headers and first body
// are checked as soon as the document arrives, before anything waits for the page to load,
// since a script challenge that clears itself while we wait would leave a clearance cookie
// for every later page (waiting it out). A page that reloads itself before it has loaded is
// such a script check too, whatever its status. On a stop the tab goes to about:blank and the
// cookies are dropped.
//
// Only public http(s) addresses are opened (net.mjs checkAddress), and a page that ends up on
// another site, or on an address that isn't public, stops too. open() is the one place that
// navigates a source page: every navigation it starts, it waits for before it returns.
export async function open(page, url, { timeout = 45000 } = {}) {
  if (!/^https?:\/\//i.test(String(url))) return { ok: false, problem: { stop: true, kind: "bad-url", reason: `only http and https addresses are opened, not ${String(url).slice(0, 60)}` }, finalUrl: url };
  // The page's own navigation, stopped by the guard (net.mjs guardContext), is handed here: the
  // reason is recorded first, then a step the browser would follow is cut off by sending the
  // page to about:blank. Before open() navigates, a stopped step is an old navigation that
  // open()'s own replaces.
  const ctx = page.context();
  const state = { going: false, cut: null, cutting: null };
  const mine = (b) => sameAddress(b.root, url);
  const self = {
    page,
    owns: (b) => state.going && mine(b),
    claim: (b) => {
      if (!state.going) return true;
      state.cut ??= { stop: true, kind: "private-address", reason: `it leads to ${b.url.slice(0, 80)}: ${b.reason}` };
      if (b.followed) state.cutting ??= blank(page);
      return true;
    },
  };
  ctx.__dcOpens?.add(self);
  try {
    // A navigation the guard started while no open() ran (a script's, after load) ends first.
    await page.__dcNav;
    const before = await checkAddress(url);
    if (!before.ok) return { ok: false, problem: { stop: true, kind: "private-address", reason: before.reason }, finalUrl: url };
    // Every check of a step of this chain, done: a stop is recorded before open() decides.
    const settled = () => Promise.allSettled([...(ctx.__dcPending || new Map())].filter(([, root]) => mine({ root })).map(([p]) => p));
    return await read(page, url, timeout, state, settled);
  } finally {
    ctx.__dcOpens?.delete(self);
    await state.cutting;
  }
}

async function read(page, url, timeout, state, settled) {
  let response = null;
  let reloads = 0;
  const left = async () => {
    if (state.cut) return state.cut;
    const now = page.url();
    if (!sameSite(now, url)) return { stop: true, kind: "off-site", reason: `it leads to another site (${now.slice(0, 80)}); not read` };
    const there = await checkAddress(now);
    return there.ok ? null : { stop: true, kind: "private-address", reason: there.reason };
  };
  // A new request for the same document in the main frame: a reload, not a same-page
  // history change.
  const onNav = (req) => {
    try {
      if (req.isNavigationRequest() && req.frame() === page.mainFrame() && response && sameDoc(req.url(), response.url())) reloads++;
    } catch {}
  };
  const stop = async (problem) => {
    page.off("request", onNav);
    await state.cutting;
    await blank(page);
    await page.context().clearCookies().catch(() => {});
    return { ok: false, status: response?.status(), problem, finalUrl: url };
  };
  state.going = true;
  try {
    response = await page.goto(url, { waitUntil: "commit", timeout });
  } catch (e) {
    // Stopped by the guard (the error then says the navigation was aborted, or interrupted by
    // the one to about:blank): the reason recorded first.
    await settled();
    if (state.cut) return stop(state.cut);
    return stop({ stop: true, kind: "load-error", reason: `the page did not load: ${e.message.split("\n")[0]}` });
  }
  const away = await left();
  if (away) return stop(away);
  page.on("request", onNav);
  const status = response?.status();
  const headers = response ? await response.allHeaders().catch(() => response.headers()) : {};
  const first = response ? await response.text().catch(() => "") : "";
  const early = pageProblem({ status, headers, html: first });
  if (early.stop) return stop(early);
  await page.waitForLoadState("domcontentloaded", { timeout }).catch(() => {});
  await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {});
  if (reloads) return stop({ stop: true, challenge: true, kind: "script-check", reason: "the page reloaded itself before it finished loading, the way a script challenge does" });
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  page.off("request", onNav);
  const html = await page.content().catch(() => "");
  const frames = await call(page, "frames").catch(() => []);
  const title = await page.title().catch(() => "");
  const text = await page.evaluate(() => (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 5000)).catch(() => "");
  const problem = pageProblem({ status, headers, html, title, text, frames });
  if (problem.stop) return stop(problem);
  if (reloads) return stop({ stop: true, challenge: true, kind: "script-check", reason: "the page reloaded itself while loading, the way a script challenge does" });
  await settled();
  const moved = await left();
  if (moved) return stop(moved);
  return { ok: true, status, headers, html, title, problem, finalUrl: page.url() };
}

// Sends a page to about:blank and returns once that trip has landed. Chrome lands a page's
// navigations in the order they started, and one that Playwright reports as interrupted (by the
// error page Chrome commits after a failed load, say) can still land later, in the middle of
// the next open(). So each trip carries its own fragment, and only its own landing ends the
// wait: once it is back, nothing started before it is left to land.
let trips = 0;
export async function blank(page) {
  for (let i = 0; i < 3; i++) {
    const mark = `about:blank#dc-${++trips}`;
    const landed = page.waitForEvent("framenavigated", { predicate: (f) => f === page.mainFrame() && f.url() === mark, timeout: 10000 }).then(() => true, () => false);
    await page.goto(mark).catch(() => {});
    if (page.url() === mark || (await landed)) return;
  }
}

// The same address, as a request names it: the fragment never goes out.
const sameAddress = (a, b) => {
  try {
    const x = new URL(a), y = new URL(b);
    x.hash = "";
    y.hash = "";
    return x.href === y.href;
  } catch {
    return false;
  }
};

const sameDoc = (a, b) => {
  try {
    const x = new URL(a), y = new URL(b);
    return x.origin === y.origin && x.pathname === y.pathname && x.search === y.search;
  } catch {
    return false;
  }
};

// Scrolls to the bottom in steps so lazy images and scroll-revealed content load, waits for
// the images, and comes back to the top.
export async function settle(page, { maxHeight = Math.floor(MAX_SHOT_PIXELS / (page.viewportSize()?.width || 1440)) } = {}) {
  await call(page, "stillMotion").catch(() => {});
  await page.evaluate(async (limit) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let y = 0;
    for (let i = 0; i < 60; i++) {
      y += Math.round(window.innerHeight * 0.75);
      window.scrollTo(0, y);
      await sleep(120);
      if (y >= Math.min(document.documentElement.scrollHeight, limit)) break;
    }
    window.scrollTo(0, 0);
    await sleep(150);
    const pending = [...document.images].filter((img) => !img.complete);
    await Promise.race([Promise.all(pending.map((img) => new Promise((r) => { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }))), sleep(5000)]);
    if (document.fonts?.ready) await Promise.race([document.fonts.ready, sleep(3000)]);
  }, maxHeight).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  const hidden = await call(page, "hideOverlays").catch(() => []);
  await call(page, "stillMotion").catch(() => {});
  await page.waitForTimeout(200);
  return { hidden };
}

// A full-page screenshot. Chrome can't capture much past 16,000 px in one go, so a taller page
// is captured in tiles and stitched; past MAX_SHOT_PIXELS it is cut off.
export async function shoot(page, path) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
  const width = page.viewportSize().width;
  const target = Math.min(height, Math.floor(MAX_SHOT_PIXELS / width));
  if (target <= SHOT_TILE) {
    writeFile(path, await page.screenshot({ fullPage: true, animations: "disabled", caret: "hide" }));
    return { truncated: false, height, pageHeight: height };
  }
  const tiles = [];
  for (let y = 0; y < target; y += SHOT_TILE) {
    const h = Math.min(SHOT_TILE, target - y);
    tiles.push(decode(await page.screenshot({ clip: { x: 0, y, width, height: h }, fullPage: true, animations: "disabled", caret: "hide" })));
  }
  writeFile(path, encode(stack(tiles)));
  return { truncated: height > target, height: target, pageHeight: height, tiles: tiles.length };
}

// Hover and focus styles of each distinct link and button look, read by moving the mouse over
// it and by focusing it. Nothing is clicked.
export async function states(page) {
  const list = await call(page, "probes");
  const diff = (a, b) => Object.fromEntries(Object.entries(b || {}).filter(([k, v]) => a && a[k] !== v));
  const out = [];
  for (const p of list) {
    const box = await call(page, "probeBox", p.ref);
    let hover = null, focus = null;
    if (box?.reachable) {
      await page.mouse.move(box.x, box.y);
      await page.waitForTimeout(80);
      hover = diff(p.base, await call(page, "readState", p.ref));
      await page.mouse.move(0, 0);
    }
    if (await call(page, "focusProbe", p.ref)) {
      await page.waitForTimeout(40);
      focus = diff(p.base, await call(page, "readState", p.ref));
      await call(page, "blurAll");
    }
    // A look that would hide its own text or icon is marked suspect, with why.
    for (const change of [hover, focus]) {
      const why = suspectLook(p.base, change, { backdrop: p.backdrop, chars: p.chars });
      if (why) change.suspect = why;
    }
    out.push({ kind: p.kind, section: p.section, chars: p.chars, base: p.base, backdrop: p.backdrop ?? null, hover, focus });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return out;
}
