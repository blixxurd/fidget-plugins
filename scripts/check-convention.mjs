#!/usr/bin/env node
// Checks that each plugin folder named on the command line meets the folder contract in CLAUDE.md.
// This file is the one home for the contract's mechanical rules. Node's standard library only.
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const REPO = "https://github.com/blixxurd/fidget-plugins";
// A folder is named for its catalog entry. These plugins keep a different plugin.json name,
// which prefixes their commands (`/dev:plan`).
const PLUGIN_NAMES = { "autonomous-developer": "dev" };
const REQUIRED = ["README.md", "AGENTS.md", "LICENSE", "Makefile", ".claude-plugin/plugin.json"];
// CLAUDE.md fails `claude plugin validate --strict` at a plugin root; CI lives at the repo root;
// the one catalog is in fidget-marketplace; a nested repo would hide the folder from this one.
const FORBIDDEN = ["CLAUDE.md", ".github", ".claude-plugin/marketplace.json", ".git"];
const INSTALL_LINE = "fidget.io/marketplace.json";
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function fileProblems(dir, folder) {
  const out = [];
  if (!KEBAB.test(folder)) out.push(`folder name "${folder}" is not lowercase-kebab`);
  for (const f of REQUIRED) if (!existsSync(join(dir, f))) out.push(`missing ${f}`);
  for (const f of FORBIDDEN) if (existsSync(join(dir, f))) out.push(`has ${f}, which the contract forbids`);
  const makefile = join(dir, "Makefile");
  if (existsSync(makefile) && !/^check:/m.test(readFileSync(makefile, "utf8"))) {
    out.push("Makefile has no check target");
  }
  const readme = join(dir, "README.md");
  if (existsSync(readme) && !readFileSync(readme, "utf8").includes(INSTALL_LINE)) {
    out.push(`README.md has no install lines (nothing mentions ${INSTALL_LINE})`);
  }
  return out;
}

function manifestProblems(dir, folder) {
  const path = join(dir, ".claude-plugin/plugin.json");
  if (!existsSync(path)) return [];
  let m;
  try {
    m = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return [`plugin.json is not JSON: ${e.message}`];
  }
  const out = [];
  const name = PLUGIN_NAMES[folder] ?? folder;
  const homepage = `${REPO}/tree/main/plugins/${folder}`;
  if (m.name !== name) out.push(`plugin.json name is "${m.name}", expected "${name}"`);
  if (!SEMVER.test(m.version ?? "")) out.push(`plugin.json version "${m.version}" is not semver`);
  if (!m.author?.name) out.push("plugin.json has no author.name");
  if (m.license !== "MIT") out.push(`plugin.json license is "${m.license}", expected "MIT"`);
  if (m.homepage !== homepage) out.push(`plugin.json homepage should be ${homepage}`);
  if (m.repository !== REPO) out.push(`plugin.json repository should be ${REPO}`);
  return out;
}

const dirs = process.argv.slice(2);
if (dirs.length === 0) {
  console.error("usage: node scripts/check-convention.mjs <plugin folder>...");
  process.exit(2);
}
let failed = false;
for (const dir of dirs) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    console.error(`${dir}: not a folder`);
    failed = true;
    continue;
  }
  const folder = basename(resolve(dir));
  for (const p of [...fileProblems(dir, folder), ...manifestProblems(dir, folder)]) {
    console.error(`${dir}: ${p}`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
