// The browser: the installed Google Chrome, headless, driven by playwright-core, presenting as
// an ordinary desktop Chrome user. That means a normal Chrome user agent built from the real
// browser version (without "Headless"), a real window size, the user's locale and time zone,
// and a normal Accept-Language header. Nothing more: no stealth plugins, no fingerprint
// spoofing, no hiding of automation flags.
import { existsSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { homedir, platform } from "node:os";
import { join } from "node:path";
import { install } from "./inpage.mjs";
import { pageProblem } from "./challenge.mjs";
import { decode, encode, stack } from "./png.mjs";

export const WIDTHS = [1440, 390];
export const VIEWPORT_HEIGHT = { 1440: 900, 390: 844 };
export const MAX_SHOT_HEIGHT = 30000;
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

export function loadPlaywright(depsDir) {
  const require = createRequire(join(depsDir, "package.json"));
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

export async function launch({ deps, channel = "chrome" }) {
  const { chromium } = loadPlaywright(deps);
  const browser = await chromium.launch(channel === "chrome" ? { channel: "chrome", headless: true } : { headless: true });
  const { locale, timezone } = userLocale();
  const ua = buildUserAgent(browser.version());
  const contextFor = (width) =>
    browser.newContext({
      viewport: { width, height: VIEWPORT_HEIGHT[width] ?? 900 },
      deviceScaleFactor: 1,
      userAgent: ua,
      locale,
      timezoneId: timezone,
      extraHTTPHeaders: { "Accept-Language": acceptLanguage(locale) },
    });
  return { browser, contextFor, ua, locale, timezone, version: browser.version() };
}

// Calls a helper from inpage.mjs, installing them first if the page has none yet (a fresh
// navigation drops them).
export async function call(page, name, arg) {
  await page.evaluate(install);
  return page.evaluate(([n, a]) => window.__dc[n](a), [name, arg]);
}

// Opens a page and reports what came back. Stops at a challenge, a CAPTCHA or an error page,
// without waiting for it to clear and without touching it.
export async function open(page, url, { timeout = 45000 } = {}) {
  let response = null;
  try {
    response = await page.goto(url, { waitUntil: "domcontentloaded", timeout });
  } catch (e) {
    return { ok: false, problem: { stop: true, kind: "load-error", reason: `the page did not load: ${e.message.split("\n")[0]}` } };
  }
  await page.waitForLoadState("load", { timeout: 15000 }).catch(() => {});
  await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
  const status = response?.status();
  const headers = response ? await response.allHeaders().catch(() => response.headers()) : {};
  const html = await page.content().catch(() => "");
  const frames = await call(page, "frames").catch(() => []);
  const title = await page.title().catch(() => "");
  const text = await page.evaluate(() => (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 5000)).catch(() => "");
  const problem = pageProblem({ status, headers, html, title, text, frames });
  return { ok: !problem.stop, status, headers, html, title, problem, finalUrl: page.url() };
}

// Scrolls to the bottom in steps so lazy images and scroll-revealed content load, waits for
// the images, and comes back to the top.
export async function settle(page, { maxHeight = MAX_SHOT_HEIGHT } = {}) {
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
// is captured in tiles and stitched; past MAX_SHOT_HEIGHT it is cut off.
export async function shoot(page, path) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight).catch(() => 0);
  const width = page.viewportSize().width;
  const target = Math.min(height, MAX_SHOT_HEIGHT);
  if (target <= SHOT_TILE) {
    await page.screenshot({ path, fullPage: true, animations: "disabled", caret: "hide" });
    return { truncated: false, height, pageHeight: height };
  }
  const tiles = [];
  for (let y = 0; y < target; y += SHOT_TILE) {
    const h = Math.min(SHOT_TILE, target - y);
    tiles.push(decode(await page.screenshot({ clip: { x: 0, y, width, height: h }, fullPage: true, animations: "disabled", caret: "hide" })));
  }
  writeFileSync(path, encode(stack(tiles)));
  return { truncated: height > MAX_SHOT_HEIGHT, height: target, pageHeight: height, tiles: tiles.length };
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
    out.push({ kind: p.kind, section: p.section, chars: p.chars, base: p.base, hover, focus });
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  return out;
}
