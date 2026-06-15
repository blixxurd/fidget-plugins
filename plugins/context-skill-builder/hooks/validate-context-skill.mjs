#!/usr/bin/env node
// Stop hook: keep generated context-skill repos honest (Pattern 6).
//
// This hook SELF-GATES: it does nothing unless the current working directory is a
// generated context-skill repo, identified by a `.context-skill` marker file at its
// root. In every other project it exits 0 silently, so installing this plugin never
// affects unrelated work.
//
// When it does fire, it runs the repo's own `scripts/validate-index.mjs` and, if the
// manifest has drifted, surfaces a NON-BLOCKING warning (systemMessage) telling you to
// run `--fix`. It never blocks Stop — drift is a nudge, not a wall.

import { existsSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const readStdin = async () => {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
};

const emit = (obj) => process.stdout.write(JSON.stringify(obj));

try {
  const raw = await readStdin();
  const payload = raw ? JSON.parse(raw) : {};
  const cwd = payload.cwd || process.cwd();

  // Gate 1: only generated context-skill repos opt in.
  if (!existsSync(join(cwd, ".context-skill"))) process.exit(0);

  // Gate 2: must actually have a validator + manifest to check.
  const validator = join(cwd, "scripts", "validate-index.mjs");
  if (!existsSync(validator) || !existsSync(join(cwd, "index.json"))) process.exit(0);

  try {
    execFileSync("node", [validator], { cwd, stdio: "pipe" });
    process.exit(0); // consistent — stay silent
  } catch (e) {
    const out = `${e.stdout || ""}${e.stderr || ""}`.trim();
    emit({
      systemMessage:
        "context-skill: index.json has drifted from the content. Run " +
        "`node scripts/validate-index.mjs --fix` then re-check.\n" +
        out.split("\n").slice(0, 12).join("\n"),
    });
    process.exit(0); // non-blocking
  }
} catch {
  process.exit(0); // never let a hook error interrupt the session
}
