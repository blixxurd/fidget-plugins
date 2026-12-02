// Input at a person's pace, sent as real browser input (DevTools Input events, which pages see
// as trusted): the mouse travels a curved path with small wobbles, keys go down and up one at a
// time with uneven gaps, the wheel turns in bursts with pauses to look, and clicks are held for
// a moment. Every delay is random within a range, so no two runs time alike.
import { sleep } from "./chrome.mjs";

// A random number in [min, max); `rand` can be replaced in tests, and `pace` scales every delay
// (the tests run at a fraction of a person's speed against local fixtures).
let rand = Math.random;
let pace = 1;
export const setRandom = (fn) => (rand = fn);
export const setPace = (f) => (pace = f);
export const between = (min, max) => min + rand() * (max - min);
const wait = (ms) => sleep(Math.round(ms * pace));
export const pause = (min, max) => wait(between(min, max));

// Points along a cubic Bézier from a to b whose control points bow to one side, eased so the
// pointer speeds up and slows down like a hand, ending exactly on b.
export function mousePath(a, b, steps) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 1;
  const n = steps ?? Math.max(8, Math.min(40, Math.round(dist / 25)));
  const bow = between(-0.3, 0.3) * dist;
  const px = -dy / dist, py = dx / dist;
  const c1 = { x: a.x + dx * 0.3 + px * bow, y: a.y + dy * 0.3 + py * bow };
  const c2 = { x: a.x + dx * 0.7 + px * bow * 0.6, y: a.y + dy * 0.7 + py * bow * 0.6 };
  const pts = [];
  for (let i = 1; i <= n; i++) {
    const s = i / n;
    const t = s < 0.5 ? 2 * s * s : 1 - Math.pow(-2 * s + 2, 2) / 2;
    const u = 1 - t;
    let x = u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x;
    let y = u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y;
    if (i < n) {
      x += between(-1.5, 1.5);
      y += between(-1.5, 1.5);
    }
    pts.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  }
  pts[pts.length - 1] = { x: b.x, y: b.y };
  return pts;
}

export async function moveTo(tab, x, y) {
  for (const p of mousePath(tab.mouse, { x, y })) {
    await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: p.x, y: p.y });
    await wait(between(6, 18));
  }
  tab.mouse = { x, y };
}

export async function click(tab, x, y) {
  await moveTo(tab, x, y);
  await pause(60, 220);
  const base = { x, y, button: "left", clickCount: 1 };
  await tab.send("Input.dispatchMouseEvent", { type: "mousePressed", ...base });
  await pause(50, 130);
  await tab.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...base });
}

// Clicks somewhere inside a box, not dead center, as a hand would.
export async function clickBox(tab, box) {
  const x = box.x + box.width * between(0.3, 0.7);
  const y = box.y + box.height * between(0.35, 0.65);
  await click(tab, Math.round(x), Math.round(y));
}

// What a key sends: its key, code and Windows key code (which Chrome needs to type it).
export function keyInfo(ch) {
  if (/^[a-z]$/.test(ch)) return { key: ch, code: `Key${ch.toUpperCase()}`, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0), text: ch };
  if (/^[A-Z]$/.test(ch)) return { key: ch, code: `Key${ch}`, windowsVirtualKeyCode: ch.charCodeAt(0), text: ch, modifiers: 8 };
  if (/^[0-9]$/.test(ch)) return { key: ch, code: `Digit${ch}`, windowsVirtualKeyCode: ch.charCodeAt(0), text: ch };
  if (ch === " ") return { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " };
  return null;
}

const SPECIAL = {
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Backspace: { key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 },
  Escape: { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
};

export async function press(tab, name, { modifiers = 0 } = {}) {
  const k = SPECIAL[name] || keyInfo(name);
  if (!k) throw new Error(`no key named ${name}`);
  const { text, ...rest } = k;
  await tab.send("Input.dispatchKeyEvent", { type: text && !modifiers ? "keyDown" : "rawKeyDown", ...rest, modifiers: modifiers || k.modifiers || 0, ...(text && !modifiers ? { text, unmodifiedText: text } : {}) });
  await pause(40, 110);
  await tab.send("Input.dispatchKeyEvent", { type: "keyUp", ...rest, modifiers: modifiers || k.modifiers || 0 });
}

// Selects everything in the focused field: Cmd+A on macOS, Ctrl+A elsewhere.
export async function selectAll(tab) {
  const mod = process.platform === "darwin" ? 4 : 2;
  await tab.send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: mod, commands: ["selectAll"] });
  await pause(40, 100);
  await tab.send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA", windowsVirtualKeyCode: 65, modifiers: mod });
}

// Types text one key at a time: 70-190 ms between keys, a longer gap now and then (a person
// glancing at the screen), and characters without a plain key sent as text.
export async function type(tab, text) {
  for (const ch of text) {
    const k = keyInfo(ch);
    if (k) await press(tab, ch);
    else await tab.send("Input.insertText", { text: ch });
    await wait(rand() < 0.08 ? between(250, 600) : between(70, 190));
  }
}

// Turns the wheel down by about `pixels`, in bursts of a few notches with pauses between, the
// pointer somewhere over the results.
export async function scroll(tab, pixels, { x, y } = {}) {
  const at = { x: x ?? tab.mouse.x, y: y ?? tab.mouse.y };
  let left = pixels;
  while (left > 0) {
    const notches = Math.round(between(2, 6));
    for (let i = 0; i < notches && left > 0; i++) {
      const delta = Math.round(between(90, 130));
      await tab.send("Input.dispatchMouseEvent", { type: "mouseWheel", x: at.x, y: at.y, deltaX: 0, deltaY: delta });
      left -= delta;
      await wait(between(30, 90));
    }
    await pause(350, 1300);
  }
}
