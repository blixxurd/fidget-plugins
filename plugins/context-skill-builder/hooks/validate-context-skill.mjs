#!/usr/bin/env node
// Stop hook: keep generated context-skill repos honest (Pattern 6).
//
// This hook SELF-GATES: it does nothing unless it finds a generated context skill, marked
// by a `.context-skill` file, in one of two places:
//   - the current working directory (a standalone reference repo), or
//   - a folder one level under `plugins/` in it (a plugins monorepo, where a session works
//     from the repo root and each reference is `plugins/<name>/`).
// Everywhere else it exits 0 silently, so installing this plugin never affects unrelated work.
//
// For each marked folder it runs that folder's own `scripts/validate-index.mjs` from inside
// the folder and, if the manifest has drifted, surfaces a NON-BLOCKING warning
// (systemMessage) telling you to run `--fix`. It never blocks Stop — drift is a nudge, not a wall.

import { existsSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";

const readStdin = async () => {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
};

const emit = (obj) => process.stdout.write(JSON.stringify(obj));

// The working directory, then each folder one level under its plugins/.
const candidates = (cwd) => {
  let names = [];
  try { names = readdirSync(join(cwd, "plugins")).sort(); } catch {}
  return [cwd, ...names.map((n) => join(cwd, "plugins", n))];
};

try {
  const raw = await readStdin();
  const payload = raw ? JSON.parse(raw) : {};
  const cwd = payload.cwd || process.cwd();

  const warnings = [];
  for (const dir of candidates(cwd)) {
    // Gate 1: only generated context skills opt in.
    if (!existsSync(join(dir, ".context-skill"))) continue;
    // Gate 2: it must actually have a validator + manifest to check.
    const validator = join(dir, "scripts", "validate-index.mjs");
    if (!existsSync(validator) || !existsSync(join(dir, "index.json"))) continue;

    try {
      execFileSync("node", [validator], { cwd: dir, stdio: "pipe" });
    } catch (e) {
      const where = relative(cwd, dir); // "" for the working directory itself
      // The validator prints its errors to stderr and its warnings to stdout, warnings first.
      // Errors lead here, so a folder with many warnings still shows what failed.
      const lines = `${e.stderr || ""}\n${e.stdout || ""}`.split("\n").filter((l) => l.trim());
      const shown = lines.slice(0, 12);
      if (lines.length > shown.length) shown.push(`… ${lines.length - shown.length} more lines from the validator`);
      warnings.push(
        `context-skill: ${where ? `${where}/` : ""}index.json has drifted from the content. Run ` +
          `\`node scripts/validate-index.mjs --fix\`${where ? ` in ${where}/` : ""} then re-check.\n` +
          shown.join("\n")
      );
    }
  }
  if (warnings.length) emit({ systemMessage: warnings.join("\n\n") });
  process.exit(0); // non-blocking; consistent repos stay silent
} catch {
  process.exit(0); // never let a hook error interrupt the session
}
