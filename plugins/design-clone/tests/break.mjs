#!/usr/bin/env node
// Break-tests: proof that the important checks in tests/run.mjs can fail. Each case copies
// scripts/ to a temporary folder, breaks one thing on purpose, runs the cases against the copy
// (DC_SCRIPTS), and passes only when the named case fails. A check that still passes with its
// subject broken is a check that tests nothing.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { findChrome } = await import(join(PLUGIN, "scripts", "lib", "browser.mjs"));

// [what breaks, file under scripts/lib, the text to replace, its replacement, the case that must fail, unit|browser]
const wrap = (name, args, body) => [`export function ${name}(`, `function ${name}Real(`, `\nexport function ${name}(${args}) { ${body} }\n`];
const BREAKS = [
  ["the challenge detector never fires", "challenge.mjs", ...wrap("detect", "x", "detectReal(x); return { challenge: false };"), "is a cloudflare challenge"],
  ["the scanner ignores the brand name", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, terms: [] });"), "scanner finds a planted brand name"],
  ["the scanner ignores the source's class names", "scan.mjs", ...wrap("scanFolder", "o, b", "return scanFolderReal(o, { ...b, names: [] });"), "scanner finds a planted class name"],
  ["the scanner never looks for copied CSS", "scan.mjs", "export const CSS_COPY_LENGTH = 160;", "export const CSS_COPY_LENGTH = 1e9;", "", "scanner finds a copied stretch of the source's CSS"],
  ["near-duplicate colors never merge", "tokens.mjs", "export const COLOR_MERGE_DELTA_E = 2.5;", "export const COLOR_MERGE_DELTA_E = 0;", "", "near-duplicate greys merge"],
  ["lengths chain through their neighbours", "tokens.mjs", "const home = clusters.find((c) => close(c.rep, e));", "const home = clusters.find((c) => c.members.some((m) => close(m, e)));", "", "no chaining"],
  ["the diff scores everything 100", "diff.mjs", ...wrap("compare", "a, b, o", "return { ...compareReal(a, b, o), score: 100, coarse: 100 };"), "diff scores a changed region"],
  ["template grouping never groups", "templates.mjs", "export const SAME_PATTERN_SIMILARITY = 0.55;", "export const SAME_PATTERN_SIMILARITY = 1.01;", "", "detail pages share a template"],
  ["the user agent says Headless", "browser.mjs", ...wrap("buildUserAgent", "v, os", 'return buildUserAgentReal(v, os).replace("Chrome/", "HeadlessChrome/");'), "the user agent is desktop Chrome"],
  ["the compare server serves reference/", "serve.mjs", 'if (rel[0] === "reference") return null;', "", "", "reference/ is never served"],
  ["discovery doesn't wait between pages", "discover.mjs", "export const DEFAULT_DELAY_MS = 1000;", "export const DEFAULT_DELAY_MS = 0;", "", "waits about 1 s between pages"],
  ["hiding a cookie banner clicks its button first", "inpage.mjs", 'el.setAttribute("data-dc-hidden", reason);', 'el.querySelector("button")?.click(); el.setAttribute("data-dc-hidden", reason);', "", "never clicks the cookie banner's accept button", "browser"],
].map(([what, file, from, to, append, mustFail, mode = "unit"]) => ({ what, file, from, to, append, mustFail, mode }));

const root = mkdtempSync(join(tmpdir(), "dc-break-"));
const failures = [];
let skipped = 0;
try {
  for (const b of BREAKS) {
    if (b.mode === "browser" && !findChrome()) {
      skipped++;
      continue;
    }
    const copy = join(root, String(BREAKS.indexOf(b)), "scripts");
    cpSync(join(PLUGIN, "scripts"), copy, { recursive: true });
    const file = join(copy, "lib", b.file);
    const src = readFileSync(file, "utf8");
    if (!src.includes(b.from)) {
      failures.push(`${b.what}: ${b.file} no longer contains the text this break-test replaces; update tests/break.mjs`);
      continue;
    }
    writeFileSync(file, src.replace(b.from, b.to) + (b.append || ""));
    const r = spawnSync(process.execPath, [join(PLUGIN, "tests", "run.mjs"), `--${b.mode}`], { encoding: "utf8", env: { ...process.env, DC_SCRIPTS: copy }, timeout: 600000 });
    const failed = r.status !== 0 && r.stderr.split("\n").some((l) => l.startsWith("  - ") && l.includes(b.mustFail));
    if (!failed) failures.push(`${b.what}: the case "${b.mustFail}" should fail and didn't (exit ${r.status})\n      ${(r.stderr || r.stdout).trim().split("\n").slice(0, 6).join("\n      ")}`);
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}

const ran = BREAKS.length - skipped;
if (failures.length) {
  console.error(`break-tests: ${failures.length} of ${ran} broken copies went unnoticed:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
console.log(`break-tests: all ${ran} broken copies were caught${skipped ? ` (${skipped} skipped: no Chrome)` : ""}`);
