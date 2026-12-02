#!/usr/bin/env node
// By hand, `make live`: one real search on Bing and Google, in a throwaway folder, with
// image-scout's own Chrome profile (~/.cache/image-scout, or $IMAGE_SCOUT_DATA). It checks that
// both engines still answer and still parse, that downloads work, and that a contact sheet is
// drawn. It prints where the sheet is, so a person can look at it. A minute or two; if an
// engine shows a CAPTCHA, the window comes up for you to answer.
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { main } = await import(pathToFileURL(join(PLUGIN, "scripts", "scout.mjs")).href);
const cwd = mkdtempSync(join(tmpdir(), "image-scout-live-"));
mkdirSync(join(cwd, ".image-scout", "live"), { recursive: true });
writeFileSync(join(cwd, ".image-scout/live/slots.json"), JSON.stringify({ slots: [{ id: "fox", query: "red fox in snow", minWidth: 1200, shape: "wide" }] }));
process.chdir(cwd);

let out = "";
const log = console.log;
console.log = (s) => (out += s + "\n");
try {
  await main(["search", ".image-scout/live"]);
} finally {
  console.log = log;
}
const r = JSON.parse(out);
const fox = r.searched?.[0] || {};
const problems = [];
for (const engine of ["bing", "google"]) {
  const said = fox.engines?.[engine] || "no answer";
  if (!/^\d+ results/.test(said) || /^0 results/.test(said)) problems.push(`${engine}: ${said}`);
}
if (!(fox.candidates >= 4)) problems.push(`only ${fox.candidates ?? 0} candidates downloaded`);
if (!fox.sheet || !existsSync(join(cwd, fox.sheet))) problems.push("no contact sheet");
console.log(JSON.stringify(r, null, 2));
console.log(fox.sheet ? `\nsheet: ${join(cwd, fox.sheet)}` : "");
if (problems.length) {
  console.error(`\nlive check failed:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("\nlive check passed: both engines answered and parsed, downloads and the sheet work");
