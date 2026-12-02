// The browser: the user's installed Google Chrome, started by image-scout itself with a profile
// of its own, and driven over the DevTools pipe. No driver library sits in between.
//
// Why by hand: a driver library starts Chrome with automation switches (navigator.webdriver,
// the "controlled by automated test software" bar) and enables DevTools domains whose side
// effects pages can see. Here Chrome starts with its normal switches, navigator.webdriver is
// off, the Runtime domain is never enabled, and every script of ours runs in an isolated world
// that the page's own scripts can't see or tamper with. The window is a real, normal window,
// parked past the bottom-right corner of the screen while it works (a minimized window draws no
// frames, so input never lands) and brought on screen only when a person has to act, such as
// a CAPTCHA. Nothing here solves or clicks a CAPTCHA.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, platform } from "node:os";
import { join } from "node:path";

export const WINDOW = { width: 1440, height: 900 };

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

export const findChrome = () => chromeCandidates().find((p) => existsSync(p)) || null;

// The switches Chrome starts with. Only what a pipe connection and a parked window need: the
// pipe itself, no first-run screens, and no throttling of a window that is covered or off
// screen. AutomationControlled off keeps navigator.webdriver false, as it is for a person.
export function chromeArgs(profile, { position } = {}) {
  const args = [
    `--user-data-dir=${profile}`,
    "--remote-debugging-pipe",
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-blink-features=AutomationControlled",
    "--disable-backgrounding-occluded-windows",
    "--disable-renderer-backgrounding",
    "--disable-background-timer-throttling",
    `--window-size=${WINDOW.width},${WINDOW.height}`,
  ];
  if (position) args.push(`--window-position=${position.left},${position.top}`);
  args.push("about:blank");
  return args;
}

// Where the window parks: all but a sliver past the bottom-right corner of the screen. macOS
// keeps a strip of every window on screen; that strip is all that shows.
export const parkedAt = (screen) => ({ left: Math.max(0, screen.width - 12), top: Math.max(0, screen.height - 12) });
// Where it goes when a person has to act: centered, fully on screen.
export const shownAt = (screen) => ({
  left: Math.max(0, Math.round((screen.width - WINDOW.width) / 2)),
  top: Math.max(0, Math.round((screen.height - WINDOW.height) / 3)),
  width: Math.min(WINDOW.width, screen.width),
  height: Math.min(WINDOW.height, screen.height),
});

export class ProfileBusy extends Error {}

// One DevTools connection over the pipe: Chrome reads commands on fd 3 and writes replies and
// events on fd 4, each message JSON ended by a NUL byte.
class Connection {
  constructor(proc) {
    this.proc = proc;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Set();
    this.closed = false;
    let buf = Buffer.alloc(0);
    proc.stdio[4].on("data", (chunk) => {
      buf = Buffer.concat([buf, chunk]);
      let end;
      while ((end = buf.indexOf(0)) >= 0) {
        const text = buf.subarray(0, end).toString("utf8");
        buf = buf.subarray(end + 1);
        let msg;
        try {
          msg = JSON.parse(text);
        } catch {
          continue;
        }
        if (msg.id && this.pending.has(msg.id)) {
          const p = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          clearTimeout(p.timer);
          if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}`));
          else p.resolve(msg.result);
        } else if (msg.method) {
          for (const fn of this.listeners) fn(msg);
        }
      }
    });
    const fail = () => {
      this.closed = true;
      for (const p of this.pending.values()) {
        clearTimeout(p.timer);
        p.reject(new Error(`${p.method}: Chrome closed`));
      }
      this.pending.clear();
    };
    proc.stdio[4].on("close", fail);
    proc.on("exit", fail);
    proc.stdio[3].on("error", fail);
  }

  send(method, params = {}, sessionId, { timeout = 30000 } = {}) {
    if (this.closed) return Promise.reject(new Error(`${method}: Chrome closed`));
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`${method}: no answer in ${Math.round(timeout / 1000)} s`));
      }, timeout);
      this.pending.set(id, { resolve, reject, method, timer });
      const msg = { id, method, params };
      if (sessionId) msg.sessionId = sessionId;
      this.proc.stdio[3].write(JSON.stringify(msg) + "\0");
    });
  }

  on(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}

// The screen size last seen, kept in the profile folder so the next launch can start the window
// already parked instead of flashing it on screen first.
const screenFile = (profile) => join(profile, "image-scout-screen.json");
const lastScreen = (profile) => {
  try {
    const s = JSON.parse(readFileSync(screenFile(profile), "utf8"));
    return s.width > 0 && s.height > 0 ? s : null;
  } catch {
    return null;
  }
};

export async function launch({ profile, chrome = findChrome(), show = false } = {}) {
  if (!chrome) throw new Error("Google Chrome is not installed");
  mkdirSync(profile, { recursive: true });
  const known = lastScreen(profile);
  const proc = spawn(chrome, chromeArgs(profile, { position: !show && known ? parkedAt(known) : null }), {
    stdio: ["ignore", "ignore", "pipe", "pipe", "pipe"],
  });
  let stderr = "";
  proc.stderr.on("data", (d) => (stderr = (stderr + d).slice(-4000)));
  const exited = new Promise((r) => proc.once("exit", (code) => r(code)));
  const spawned = await new Promise((resolve) => {
    proc.once("spawn", () => resolve(true));
    proc.once("error", () => resolve(false));
  });
  if (!spawned) throw new Error(`could not start Chrome at ${chrome}`);
  const conn = new Connection(proc);
  // A profile already open in another Chrome hands the launch over to it and exits at once.
  const first = await Promise.race([
    conn.send("Browser.getVersion", {}, undefined, { timeout: 20000 }).then((v) => ({ v })).catch((e) => ({ e })),
    exited.then((code) => ({ exited: code })),
  ]);
  if (first.exited !== undefined || first.e) {
    proc.kill();
    if (/SingletonLock|ProcessSingleton|already (running|in use)/i.test(stderr) || first.exited === 0) {
      throw new ProfileBusy("image-scout's Chrome profile is already open (another image-scout command is running, or its Chrome window was left open); close that window or wait for it to finish");
    }
    throw new Error(`Chrome did not start: ${first.e?.message || `exit ${first.exited}`}${stderr ? `\n${stderr.trim().split("\n").slice(-3).join("\n")}` : ""}`);
  }
  const browser = new Browser(conn, proc, exited, profile, first.v);
  await browser.init({ show });
  return browser;
}

export class Browser {
  constructor(conn, proc, exited, profile, version) {
    this.conn = conn;
    this.proc = proc;
    this.exited = exited;
    this.profile = profile;
    this.version = version;
    this.screen = null;
    this.windowId = null;
    this.tab = null;
  }

  send(method, params, sessionId, opts) {
    return this.conn.send(method, params, sessionId, opts);
  }

  async init({ show }) {
    const { targetInfos } = await this.send("Target.getTargets");
    let target = targetInfos.find((t) => t.type === "page");
    if (!target) {
      const { targetId } = await this.send("Target.createTarget", { url: "about:blank" });
      target = { targetId };
    }
    const { sessionId } = await this.send("Target.attachToTarget", { targetId: target.targetId, flatten: true });
    this.tab = new Tab(this, target.targetId, sessionId);
    const { windowId } = await this.send("Browser.getWindowForTarget", { targetId: target.targetId });
    this.windowId = windowId;
    const screen = await this.tab.evaluate("({ width: screen.availWidth + (screen.availLeft || 0), height: screen.availHeight + (screen.availTop || 0) })");
    this.screen = screen;
    try {
      writeFileSync(screenFile(this.profile), JSON.stringify(screen));
    } catch {}
    if (show) await this.show();
    else await this.park();
  }

  // A new tab in the same window, in front of the others, as a person opens one.
  async newTab() {
    const { targetId } = await this.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await this.send("Target.attachToTarget", { targetId, flatten: true });
    return new Tab(this, targetId, sessionId);
  }

  async park() {
    await this.send("Browser.setWindowBounds", { windowId: this.windowId, bounds: { windowState: "normal" } }).catch(() => {});
    await this.send("Browser.setWindowBounds", { windowId: this.windowId, bounds: parkedAt(this.screen) }).catch(() => {});
  }

  // Brings the window on screen with `tab` in front, for a person to act in it.
  async show(tab = this.tab) {
    await this.send("Browser.setWindowBounds", { windowId: this.windowId, bounds: { windowState: "normal" } }).catch(() => {});
    await this.send("Browser.setWindowBounds", { windowId: this.windowId, bounds: shownAt(this.screen) }).catch(() => {});
    await this.send("Page.bringToFront", {}, tab.sessionId).catch(() => {});
    await tab.activate().catch(() => {});
  }

  async close() {
    await this.send("Browser.close", {}, undefined, { timeout: 5000 }).catch(() => {});
    const done = await Promise.race([this.exited.then(() => true), new Promise((r) => setTimeout(() => r(false), 5000))]);
    if (!done) this.proc.kill();
  }
}

export class Tab {
  constructor(browser, targetId, sessionId) {
    this.browser = browser;
    this.targetId = targetId;
    this.sessionId = sessionId;
    this.world = null; // { loaderId, contextId }
    this.mouse = { x: 200 + Math.random() * 400, y: 150 + Math.random() * 200 };
  }

  send(method, params, opts) {
    return this.browser.send(method, params, this.sessionId, opts);
  }

  // Selects this tab in its window. A background tab doesn't draw, and a person only types into
  // the tab in front.
  activate() {
    return this.browser.send("Target.activateTarget", { targetId: this.targetId });
  }

  async frame() {
    const { frameTree } = await this.send("Page.getFrameTree");
    return frameTree.frame;
  }

  // An isolated world in the current document: our scripts see the DOM but none of the page's
  // own globals, and the page can't see ours. Made afresh for each new document.
  async context() {
    const frame = await this.frame();
    if (this.world && this.world.loaderId === frame.loaderId) return this.world.contextId;
    const { executionContextId } = await this.send("Page.createIsolatedWorld", { frameId: frame.id, worldName: "", grantUniveralAccess: false });
    this.world = { loaderId: frame.loaderId, contextId: executionContextId };
    return executionContextId;
  }

  // Runs an expression (or a function with one JSON argument) in the isolated world and
  // returns its value. A document replaced mid-call is retried once in the new one.
  async evaluate(fn, arg) {
    const expression = typeof fn === "function" ? `(${fn})(${JSON.stringify(arg ?? null)})` : fn;
    for (let attempt = 0; attempt < 2; attempt++) {
      const contextId = await this.context();
      try {
        const r = await this.send("Runtime.evaluate", { expression, contextId, returnByValue: true, awaitPromise: true });
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
        return r.result.value;
      } catch (e) {
        if (attempt === 0 && /context|Cannot find|destroyed/i.test(e.message)) {
          this.world = null;
          continue;
        }
        throw e;
      }
    }
  }

  async url() {
    return (await this.frame()).url;
  }

  // Navigates and waits for the document to be in place and loaded (or the timeout to pass).
  async navigate(url, { referrer, timeout = 30000 } = {}) {
    const r = await this.send("Page.navigate", { url, ...(referrer ? { referrer } : {}) }, { timeout });
    if (r.errorText) throw new Error(`could not load ${url}: ${r.errorText}`);
    await this.waitForLoad({ timeout, after: r.loaderId });
  }

  async waitForLoad({ timeout = 30000, after } = {}) {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      await sleep(250);
      try {
        const frame = await this.frame();
        if (after && frame.loaderId !== after) continue;
        const state = await this.evaluate("document.readyState");
        if (state === "complete") return true;
      } catch {}
    }
    return false;
  }

  async screenshot({ full = false } = {}) {
    const { data } = await this.send("Page.captureScreenshot", { format: "png", ...(full ? { captureBeyondViewport: true } : {}) }, { timeout: 60000 });
    return Buffer.from(data, "base64");
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
