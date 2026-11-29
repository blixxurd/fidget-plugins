#!/usr/bin/env node
// The plugin's own checks, run by `make check`: offline, Node's standard library only, all
// work in a temp folder. Each failure names its case; a pass prints one line.
//
// What it proves:
//   - every JSON file in the plugin parses
//   - the template's index.json matches assets/index.schema.json
//   - the template is born-green: a fresh copy passes its own validator, and drift fails it
//   - the vote tally keeps a claim only if fewer than 2 of 3 skeptics refuted it
//   - the mapper turns a report into the raw_outputs/ ledger and sources crosswalk
//   - the Stop hook finds marked references at the working directory or one level under
//     plugins/, runs each validator from inside its folder, warns on drift, never blocks
//   - monorepo-layout.mjs builds a new folder at <git root>/plugins/<name>/ from the template,
//     refuses a folder that holds files or any other target, and prints its catalog entry

import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const ASSETS = join(PLUGIN, "assets");
const TEMPLATE = join(ASSETS, "template");
const HOOK = join(PLUGIN, "hooks", "validate-context-skill.mjs");
const tmp = mkdtempSync(join(tmpdir(), "csb-check-"));
process.on("exit", () => rmSync(tmp, { recursive: true, force: true }));

let cases = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  cases++;
  if (!ok) failures.push(detail ? `${name}\n      ${detail}` : name);
};
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
const node = (args, opts = {}) => spawnSync("node", args, { encoding: "utf8", ...opts });
let n = 0;
const fresh = (name) => join(tmp, `${n++}-${name}`);
// A copy of the template, the way pipeline step 1 makes one.
const scaffold = (dir) => (cpSync(TEMPLATE, dir, { recursive: true }), dir);

// ---- every JSON file parses ------------------------------------------------------------
const jsonFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" ? [] : e.isDirectory() ? jsonFiles(join(dir, e.name)) : e.name.endsWith(".json") ? [join(dir, e.name)] : []
  );
for (const f of jsonFiles(PLUGIN)) {
  let problem = "";
  try { readJson(f); } catch (e) { problem = e.message; }
  check(`${f.slice(PLUGIN.length + 1)} parses as JSON`, !problem, problem);
}

// ---- what people are told to type -------------------------------------------------------
// A plugin's command runs only under its full name, /context-skill-builder:new-context-skill;
// the bare name reaches the model as plain text. No file may tell anyone to type the bare one.
// (The pattern is built in pieces so this file doesn't match it.)
const bareCommand = new RegExp("(?<![\\w:./-])/" + "new-context-skill\\b");
const textFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" ? [] : e.isDirectory() ? textFiles(join(dir, e.name)) : /\.(md|mjs|json|txt)$/.test(e.name) ? [join(dir, e.name)] : []
  );
const bareAt = textFiles(PLUGIN).flatMap((f) =>
  readFileSync(f, "utf8").split("\n").flatMap((l, i) => (bareCommand.test(l) ? [`${f.slice(PLUGIN.length + 1)}:${i + 1}`] : []))
);
check("no file tells people to type the command's bare name", bareAt.length === 0, bareAt.join(" "));

// ---- the template's index.json matches the schema --------------------------------------
// Only the keywords index.schema.json uses. Any other keyword throws, so a schema change this
// check doesn't understand fails it instead of passing unchecked.
const ANNOTATIONS = new Set(["$schema", "$id", "title", "description"]);
const KEYWORDS = new Set(["type", "required", "properties", "additionalProperties", "items", "pattern", "minItems", "maxItems", "format"]);
function schemaErrors(schema, value, at = "$", out = []) {
  for (const k of Object.keys(schema)) {
    if (!ANNOTATIONS.has(k) && !KEYWORDS.has(k)) throw new Error(`schema keyword "${k}" at ${at} is not supported by this check`);
  }
  const t = schema.type;
  const isObject = value !== null && typeof value === "object" && !Array.isArray(value);
  const typeOk = !t || (t === "object" ? isObject : t === "array" ? Array.isArray(value) : t === "integer" ? Number.isInteger(value) : typeof value === t);
  if (!typeOk) return out.push(`${at}: expected ${t}`), out;
  for (const r of schema.required ?? []) if (!(r in value)) out.push(`${at}: missing "${r}"`);
  if (isObject && (schema.properties || schema.additionalProperties !== undefined)) {
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k] ?? schema.additionalProperties;
      if (sub === false) out.push(`${at}: "${k}" is not allowed`);
      else if (sub && typeof sub === "object") schemaErrors(sub, v, `${at}.${k}`, out);
    }
  }
  if (Array.isArray(value)) {
    if (schema.items) value.forEach((v, i) => schemaErrors(schema.items, v, `${at}[${i}]`, out));
    if (schema.minItems !== undefined && value.length < schema.minItems) out.push(`${at}: fewer than ${schema.minItems} items`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) out.push(`${at}: more than ${schema.maxItems} items`);
  }
  if (typeof value === "string" && schema.pattern && !new RegExp(schema.pattern, "u").test(value)) out.push(`${at}: "${value}" does not match ${schema.pattern}`);
  if (typeof value === "string" && schema.format === "uri" && !URL.canParse(value)) out.push(`${at}: "${value}" is not a URI`);
  return out;
}
const schema = readJson(join(ASSETS, "index.schema.json"));
const templateIndex = readJson(join(TEMPLATE, "index.json"));
const errorsOf = (m) => { try { return schemaErrors(schema, m); } catch (e) { return [e.message]; } };
const errs = errorsOf(templateIndex);
check("the template's index.json matches index.schema.json", errs.length === 0, errs.join("; "));
const broken = {
  "a section id that is not sN": (m) => (m.sections[0].id = "x0"),
  "a manifest with no sources": (m) => delete m.sources,
  "a section with one line number": (m) => (m.sections[0].lines = [20]),
  "a source URL that is not a URI": (m) => m.sources.push({ id: "source-00", file: "f", url: "not a uri" }),
};
for (const [name, breakIt] of Object.entries(broken)) {
  const m = structuredClone(templateIndex);
  breakIt(m);
  check(`the schema check refuses ${name}`, errorsOf(m).length > 0);
}

// ---- the template's routing skill has the frontmatter that makes it fire -----------------
// description says what the reference covers; when_to_use says to use it for any question in
// the domain. Claude Code cuts the two at 1,536 characters together.
const frontmatter = readFileSync(join(TEMPLATE, "skills", "__SKILL_NAME__", "SKILL.md"), "utf8").split("\n---")[0];
const field = (k) => (frontmatter.match(new RegExp(`^${k}: >-\\n((?:  .*\\n?)+)`, "m"))?.[1] ?? "").split("\n").map((l) => l.trim()).filter(Boolean).join(" ");
check("the template's routing skill has a description and a when_to_use", field("description") !== "" && field("when_to_use") !== "",
  frontmatter);
check("the template's description and when_to_use together stay under 1,536 characters",
  (field("description") + field("when_to_use")).length < 1536);

// ---- the template is born-green, and its validator catches drift -----------------------
const validate = (dir, ...args) => node([join(dir, "scripts", "validate-index.mjs"), ...args], { cwd: dir });
const green = scaffold(fresh("template"));
let r = validate(green);
check("a fresh copy of the template passes its own validator", r.status === 0, (r.stdout + r.stderr).trim());
const drift = (dir) => {
  const p = join(dir, "index.json");
  writeFileSync(p, readFileSync(p, "utf8").replace(/"lines": \[\d+, \d+\]/, '"lines": [1, 2]'));
};
const drifted = scaffold(fresh("drifted"));
drift(drifted);
check("the validator fails a manifest whose line range drifted", validate(drifted).status === 1);
validate(drifted, "--fix");
check("--fix restores a drifted line range", validate(drifted).status === 0);

// ---- the vote tally: a claim survives only if fewer than 2 of 3 refute it --------------
const theme = scaffold(fresh("theme"));
const claimsDir = join(theme, "raw_outputs", "claims", "demo");
mkdirSync(claimsDir, { recursive: true });
const A = "https://a.example/doc", B = "https://b.example/doc";
writeJson(join(claimsDir, "claims.json"), {
  question: "q", summary: "s", caveats: ["c"],
  sources: [{ url: A, title: "A", quality: "primary" }, { url: B, title: "B", quality: "primary" }],
  claims: [
    { id: "c01", claim: "one refutes", confidence: "high", sources: [A], evidence: "qa" },
    { id: "c02", claim: "two refute", confidence: "high", sources: [B], evidence: "qb" },
    { id: "c03", claim: "one refutes, one never votes", confidence: "high", sources: [A], evidence: "qc" },
  ],
});
const votes = [
  [["c01", false], ["c02", true], ["c03", true]],
  [["c01", true], ["c02", true], ["c03", false]],
  [["c01", false], ["c02", false]],
];
votes.forEach((vs, i) =>
  writeJson(join(claimsDir, `votes-${i + 1}.json`), { votes: vs.map(([id, refuted]) => ({ id, refuted, reason: "r" })) })
);
const report = join(claimsDir, "report.json");
r = node([join(ASSETS, "assemble-report.mjs"), join(claimsDir, "claims.json"), ...[1, 2, 3].map((i) => join(claimsDir, `votes-${i}.json`)), "-o", report]);
check("assemble-report.mjs runs", r.status === 0, r.stderr.trim());
const tally = existsSync(report) ? readJson(report) : { findings: [], refuted: [] };
check("a claim one of three skeptics refuted survives", tally.findings.map((f) => f.claim).join() === "one refutes");
check("a claim two of three refuted is dropped", tally.refuted.some((x) => x.claim === "two refute"));
check("a missing vote counts as a refutation", tally.refuted.some((x) => x.claim === "one refutes, one never votes"));
check("the tally records the vote", tally.findings[0]?.vote === "1 of 3 refuted");

// ---- the mapper writes the ledger and the sources crosswalk ----------------------------
r = node([join(ASSETS, "research-to-raw-outputs.mjs"), report, theme, "--theme", "Demo"]);
check("research-to-raw-outputs.mjs runs", r.status === 0, r.stderr.trim());
const ledger = readJson(join(theme, "raw_outputs", "claims", "verified-claims.json"));
check("the ledger holds the survivor and the two dropped claims", ledger.survivors.length === 1 && ledger.dropped.length === 2);
const crosswalk = readJson(join(theme, "raw_outputs", "sources", "sources.json"));
check("each source gets one id and a stub file", crosswalk.map((s) => s.id).join() === "source-00,source-01" &&
  crosswalk.every((s) => existsSync(join(theme, s.file))));
check("a survivor joins to its source", ledger.survivors[0]?.sourceId === crosswalk.find((s) => s.url === A)?.id);

// ---- the Stop hook ---------------------------------------------------------------------
const hook = (cwd, input = JSON.stringify({ cwd })) => {
  const out = node([HOOK], { input });
  let message = "";
  try { message = out.stdout ? JSON.parse(out.stdout).systemMessage ?? "" : ""; } catch { message = `unparsed: ${out.stdout}`; }
  return { status: out.status, stdout: out.stdout, message };
};
const marked = (dir) => (writeFileSync(join(dir, ".context-skill"), ""), dir);
const unmarked = scaffold(fresh("unmarked"));
rmSync(join(unmarked, ".context-skill"));
drift(unmarked);
r = hook(unmarked);
check("the hook is silent in a folder with no marker", r.status === 0 && r.stdout === "");
r = hook(marked(scaffold(fresh("standalone"))));
check("the hook is silent in a marked repo whose manifest is consistent", r.status === 0 && r.stdout === "", r.stdout);
const driftedRepo = marked(scaffold(fresh("standalone-drift")));
drift(driftedRepo);
r = hook(driftedRepo);
check("the hook warns in a marked repo whose manifest drifted, without blocking",
  r.status === 0 && /drifted/.test(r.message) && /section "s0".lines/.test(r.message), r.stdout);
r = hook(driftedRepo, "not json");
check("the hook exits 0 silently on input it can't read", r.status === 0 && r.stdout === "");

// A plugins monorepo: the session's cwd is the repo root, the markers are in plugins/<name>/.
const mono = fresh("monorepo");
const plugin = (name) => scaffold(join(mono, "plugins", name));
marked(plugin("consistent"));
drift(plugin("unmarked")); // no .context-skill: never checked
rmSync(join(mono, "plugins", "unmarked", ".context-skill"));
writeFileSync(join(mono, "plugins", "README.md"), "a file, not a folder");
r = hook(mono);
check("the hook is silent at a monorepo root whose marked folders are consistent", r.status === 0 && r.stdout === "", r.stdout);
drift(marked(plugin("drifted")));
// This folder's validator reports where it ran, to prove the hook runs it from inside the folder.
const probe = marked(plugin("probe"));
writeFileSync(join(probe, "scripts", "validate-index.mjs"), 'console.error(`ran in ${process.cwd()}`); process.exit(1);\n');
r = hook(mono);
const warned = (name) => r.message.includes(`plugins/${name}/index.json has drifted`);
check("the hook warns for a drifted folder under plugins/, without blocking", r.status === 0 && warned("drifted"), r.stdout);
check("the warning says where to run --fix", r.message.includes("--fix` in plugins/drifted/"), r.message);
check("the hook leaves consistent and unmarked folders out of the warning", !warned("consistent") && !warned("unmarked"), r.message);
check("the hook runs each folder's validator from inside that folder", r.message.includes(`ran in ${realpathSync(probe)}`), r.message);
// A validator with many warnings (stdout, printed first) and one error (stderr), like a real
// reference's: the error must survive the warning's cut.
const noisy = marked(scaffold(fresh("noisy")));
writeFileSync(join(noisy, "scripts", "validate-index.mjs"),
  'for (let i = 0; i < 15; i++) console.log(`   - warning ${i}`);\nconsole.error("   - the one error");\nprocess.exit(1);\n');
r = hook(noisy);
check("the hook's warning shows the validator's errors ahead of its warnings",
  r.status === 0 && r.message.includes("the one error") && /more lines from the validator/.test(r.message), r.message);
check("a folder nested deeper than plugins/<name>/ is not looked for", (() => {
  const deep = fresh("deep");
  drift(marked(scaffold(join(deep, "plugins", "group", "nested"))));
  return hook(deep).stdout === "";
})());

// ---- the monorepo layout: a build into <git root>/plugins/<name>/ ----------------------
// git and the scripts run with git's own variables cleared, so a commit hook that runs this
// can't point them at its repo.
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith("GIT_")));
const run = (cmd, args, cwd) => spawnSync(cmd, args, { cwd, env, encoding: "utf8" });
const LAYOUT = join(ASSETS, "monorepo-layout.mjs");
// Reads that come back empty instead of throwing, so a layout that failed fails its case.
const text = (p) => { try { return readFileSync(p, "utf8"); } catch { return ""; } };
const json = (p) => { try { return readJson(p); } catch { return {}; } };
const layout = (dir, ...args) => run("node", [LAYOUT, dir, ...args], tmp);
const monorepo = (remote) => {
  const root = fresh("build");
  mkdirSync(join(root, "plugins"), { recursive: true });
  run("git", ["init", "-q"], root);
  if (remote) run("git", ["remote", "add", "origin", remote], root);
  writeFileSync(join(root, "LICENSE"), "the monorepo's license\n");
  return root;
};
const snapshot = (dir) =>
  readdirSync(dir, { recursive: true }).sort().map((f) => {
    try { return `${f}\n${readFileSync(join(dir, f), "utf8")}`; } catch { return f; }
  }).join("\n");

const built = monorepo("git@github.com:acme/widgets.git");
const ref = join(built, "plugins", "demo-ref");
r = layout(ref);
check("monorepo-layout.mjs copies the template into a new <git root>/plugins/<name>/ and lays it out", r.status === 0, r.stderr.trim());
const has = (f) => existsSync(join(ref, f));
check("the folder has no CLAUDE.md and no .github/", !has("CLAUDE.md") && !has(".github"));
check("the folder keeps AGENTS.md and the .context-skill marker", has("AGENTS.md") && has(".context-skill"));
const pj = json(join(ref, ".claude-plugin", "plugin.json"));
check("plugin.json homepage points at the folder and repository at the monorepo, from the git remote",
  pj.homepage === "https://github.com/acme/widgets/tree/main/plugins/demo-ref" && pj.repository === "https://github.com/acme/widgets",
  `${pj.homepage} ${pj.repository}`);
check("plugin.json keeps its other fields", pj.version === "0.1.0" && pj.license === "MIT" && pj.name === "__SKILL_NAME__");
const skill = text(join(ref, "skills", "__SKILL_NAME__", "SKILL.md"));
check("the skill's fallback URLs point at the folder",
  skill.includes("https://raw.githubusercontent.com/acme/widgets/main/plugins/demo-ref/index.json") && !skill.includes("__OWNER__"));
check("the folder gets the monorepo's LICENSE", text(join(ref, "LICENSE")) === "the monorepo's license\n");
check("AGENTS.md says where the folder sits", text(join(ref, "AGENTS.md")).includes("`plugins/demo-ref/` of `acme/widgets`"));
check("the folder Makefile has a check target", /^check:/m.test(text(join(ref, "Makefile"))));
r = run("make", ["-s", "check"], ref);
check("the folder's make check runs its validators and passes", r.status === 0 && /index.json is consistent/.test(r.stdout), r.stdout + r.stderr);
drift(ref);
check("the folder's make check fails when its manifest drifts", run("make", ["-s", "check"], ref).status !== 0);
validate(ref, "--fix");
const before = snapshot(ref);
r = layout(ref);
check("a second build into the same folder is refused, unchanged", r.status === 1 && /--relayout/.test(r.stderr) && snapshot(ref) === before, r.stderr);
r = layout(ref, "--relayout");
check("--relayout with the same arguments changes nothing", r.status === 0 && snapshot(ref) === before, r.stderr);
writeFileSync(join(ref, "CLAUDE.md"), "x");
mkdirSync(join(ref, ".github", "workflows"), { recursive: true });
r = layout(ref, "--relayout");
check("--relayout removes a CLAUDE.md and .github/ that came back", r.status === 0 && !has("CLAUDE.md") && !has(".github"));

// A folder that already holds a plugin, committed: neither a build nor --relayout touches it.
const existing = join(built, "plugins", "existing");
cpSync(TEMPLATE, existing, { recursive: true });
writeJson(join(existing, ".claude-plugin", "plugin.json"), { name: "existing", version: "1.2.0", author: { name: "x" }, license: "MIT" });
run("git", ["add", "plugins/existing"], built);
const existingBefore = snapshot(existing);
r = layout(existing);
check("a build over a folder that holds a plugin is refused, unchanged, and never told to delete it",
  r.status === 1 && snapshot(existing) === existingBefore && !/rm -rf/.test(r.stderr), r.stderr);
r = layout(existing, "--relayout");
check("--relayout refuses a folder this script didn't lay out, unchanged", r.status === 1 && snapshot(existing) === existingBefore && !/rm -rf/.test(r.stderr), r.stderr);
// A copy of the template made by hand before the script ran: both refusals say to delete it
// and rerun, and after that the build goes ahead.
const hand = scaffold(join(built, "plugins", "hand"));
const handBefore = snapshot(hand);
r = layout(hand);
check("a build over a hand copy of the template says to delete it and rerun, unchanged",
  r.status === 1 && r.stderr.includes("rm -rf plugins/hand") && snapshot(hand) === handBefore, r.stderr);
r = layout(hand, "--relayout");
check("--relayout on a hand copy says the same", r.status === 1 && r.stderr.includes("rm -rf plugins/hand"), r.stderr);
rmSync(hand, { recursive: true });
check("after deleting the copy, the rerun builds", layout(hand).status === 0 && existsSync(join(hand, "Makefile")));
// A hand copy with every placeholder filled in, as a run would, and the skill folder renamed:
// still the template, so still safe to delete.
const fill = (dir, values) => {
  for (const f of readdirSync(dir, { recursive: true })) {
    const p = join(dir, f);
    const t = text(p);
    if (t) writeFileSync(p, Object.entries(values).reduce((acc, [k, v]) => acc.replaceAll(k, v), t));
  }
};
const placeholders = { __SKILL_NAME__: "hand-replaced", __SKILL_TITLE__: "Hand Replaced", __DOMAIN__: "replacing placeholders",
  __AUTHOR__: "Someone, LLC", __OWNER__: "acme", __REPO__: "widgets" };
const handReplaced = scaffold(join(built, "plugins", "hand-replaced"));
fill(handReplaced, placeholders);
renameSync(join(handReplaced, "skills", "__SKILL_NAME__"), join(handReplaced, "skills", "hand-replaced"));
r = layout(handReplaced);
check("a hand copy with its placeholders filled in and skill renamed still gets the delete advice",
  r.status === 1 && r.stderr.includes("rm -rf plugins/hand-replaced"), r.stderr);
// A hand copy with work written in it is never called safe to delete.
const handWork = scaffold(join(built, "plugins", "hand-work"));
fill(handWork, { ...placeholders, __SKILL_NAME__: "hand-work" });
renameSync(join(handWork, "skills", "__SKILL_NAME__"), join(handWork, "skills", "hand-work"));
writeFileSync(join(handWork, "docs", "GUIDE.md"),
  "# Hand Work\n\n" + Array.from({ length: 449 }, (_, i) => `Line ${i + 1} of a guide someone wrote.`).join("\n") + "\n");
const handWorkBefore = snapshot(handWork);
r = layout(handWork);
check("a hand copy with a written guide gets no delete advice, and says it holds work",
  r.status === 1 && !/rm -rf|delete/i.test(r.stderr) && /work in them/.test(r.stderr) && snapshot(handWork) === handWorkBefore, r.stderr);
r = layout(handWork, "--relayout");
check("--relayout on it says the same, and changes nothing",
  r.status === 1 && !/rm -rf|delete/i.test(r.stderr) && /work in them/.test(r.stderr) && snapshot(handWork) === handWorkBefore, r.stderr);
for (const [what, file, change] of [
  ["index.json edited", "index.json", (t) => t.replace("Replace me — first themed section", "Caching")],
  ["the skill's SKILL.md edited", "skills/__SKILL_NAME__/SKILL.md", (t) => t + "\nA routing rule someone added.\n"],
  ["a source index edited", "raw_outputs/sources/INDEX.md", (t) => t + "| `web` | `source-00` | `source-00.md` | https://web.dev | 3 | web.dev |\n"],
  ["paragraphs written where a placeholder was", "docs/GUIDE.md",
    (t) => t.replace("__DOMAIN__", "caching**.\n\nA paragraph someone wrote.\n\nAnother one, with **its own claims")],
]) {
  const dir = scaffold(join(built, "plugins", `hand-${what.replace(/\W+/g, "-")}`));
  writeFileSync(join(dir, file), change(text(join(dir, file))));
  r = layout(dir);
  check(`a hand copy with ${what} gets no delete advice`, r.status === 1 && !/rm -rf/.test(r.stderr), r.stderr);
}
const empty = join(built, "plugins", "empty");
mkdirSync(empty);
check("a build into an empty folder goes ahead", layout(empty).status === 0 && existsSync(join(empty, "index.json")));

// A rerun converges: --relayout with the final arguments leaves the folder as a first build
// with those arguments would.
const firstBuild = (remote, name, ...args) => {
  const dir = join(monorepo(remote), "plugins", name);
  layout(dir, ...args);
  return dir;
};
const fixed = firstBuild("git@github.com:acme/widgets.git", "conv", "--owner", "fork", "--repo", "copy");
// A section of the agent's own after the layout's note, which a rerun must keep.
writeFileSync(join(fixed, "AGENTS.md"), text(join(fixed, "AGENTS.md")) + "\n## Notes\n\nKept.\n");
r = layout(fixed, "--relayout");
const fresh1 = firstBuild("git@github.com:acme/widgets.git", "conv");
writeFileSync(join(fresh1, "AGENTS.md"), text(join(fresh1, "AGENTS.md")) + "\n## Notes\n\nKept.\n");
check("--relayout with a corrected owner and repo matches a first build with them",
  r.status === 0 && snapshot(fixed) === snapshot(fresh1), r.stderr);
const renamedFrom = firstBuild("git@github.com:acme/widgets.git", "old-name");
const renamed = join(dirname(renamedFrom), "new-name");
renameSync(renamedFrom, renamed);
r = layout(renamed, "--relayout");
const fresh2 = firstBuild("git@github.com:acme/widgets.git", "new-name");
check("--relayout after a folder rename matches a first build under the new name",
  r.status === 0 && snapshot(renamed) === snapshot(fresh2), r.stderr);
const renamedSkill = text(join(renamed, "skills", "__SKILL_NAME__", "SKILL.md"));
check("no fallback URL keeps the old name or doubles the folder",
  !renamedSkill.includes("old-name") && !/plugins\/[^/]+\/plugins\//.test(renamedSkill), renamedSkill.match(/https:\/\/raw\S+/g)?.join(" "));
const skillPath = join(renamed, "skills", "__SKILL_NAME__", "SKILL.md");
writeFileSync(skillPath, text(skillPath) + "\nUpstream: `https://raw.githubusercontent.com/other/project/main/spec/rules.md`\n");
layout(renamed, "--relayout");
check("--relayout leaves a raw link to another repo's file alone",
  text(skillPath).includes("https://raw.githubusercontent.com/other/project/main/spec/rules.md"));

// AGENTS.md: a relayout rewrites only the note, never what the run wrote after it, and a note
// in 0.3.0's unmarked form is recognized and marked.
const appended = "\n### Sections\n\n- s0: the first theme\n\nA paragraph the run added.\n\n# Appendix\n\nMore text.\n";
const notes = firstBuild("git@github.com:acme/widgets.git", "notes");
const notesAgents = join(notes, "AGENTS.md");
writeFileSync(notesAgents, text(notesAgents) + appended);
r = layout(notes, "--relayout", "--owner", "neworg", "--repo", "newrepo");
const notesText = text(notesAgents);
check("--relayout keeps text added after the AGENTS.md note", r.status === 0 && notesText.endsWith(appended), notesText);
check("--relayout updates the note itself",
  notesText.includes("`plugins/notes/` of `neworg/newrepo`") && !notesText.includes("acme/widgets") && notesText.split("## In the monorepo").length === 2, notesText);
const legacyNote = "## In the monorepo\n\nThis reference is the folder `plugins/notes/` of `acme/widgets`. `make check` here runs\n" +
  "its validators. The repo root's own rules cover commits, releases and anything else a\nfolder there needs.\n";
writeFileSync(notesAgents, "# AGENTS.md\n\nIntro.\n\n" + legacyNote + appended);
r = layout(notes, "--relayout", "--owner", "neworg", "--repo", "newrepo");
const legacyText = text(notesAgents);
check("a 0.3.0 note without markers is replaced and marked, the text after it kept",
  r.status === 0 && legacyText.startsWith("# AGENTS.md\n\nIntro.\n\n<!-- monorepo-layout:begin") && legacyText.endsWith(appended) &&
  legacyText.includes("of `neworg/newrepo`") && !legacyText.includes("acme/widgets"), legacyText);
const handEdited = "# AGENTS.md\n\n## In the monorepo\n\nRewritten by hand.\n" + appended;
writeFileSync(notesAgents, handEdited);
r = layout(notes, "--relayout");
check("a note edited by hand is left alone, with a warning", r.status === 0 && text(notesAgents) === handEdited && /edited by hand/.test(r.stdout), r.stdout);

// Fallback URLs: a relayout rewrites every URL under the prefix it owns, however the text
// around it ends, and no other raw link, even one whose file name exists here.
const urls = firstBuild("git@github.com:acme/widgets.git", "urls");
const urlsSkill = join(urls, "skills", "__SKILL_NAME__", "SKILL.md");
const own = "https://raw.githubusercontent.com/acme/widgets/main/plugins/urls/";
const foreign = "https://raw.githubusercontent.com/anthropics/claude-code/main/README.md";
const forms = [
  `See ${own}index.json.`, `**${own}docs/GUIDE.md**`, `"${own}llms.txt"`, `[guide](${own}docs/GUIDE.md)`, `<${own}README.md>`,
  `Upstream readme: ${foreign}`,
];
writeFileSync(urlsSkill, text(urlsSkill) + "\n" + forms.join("\n") + "\n");
r = layout(urls, "--relayout", "--owner", "neworg", "--repo", "newrepo");
const urlsText = text(urlsSkill);
const moved = "https://raw.githubusercontent.com/neworg/newrepo/main/plugins/urls/";
check("--relayout moves owned URLs ending in a full stop, bold, quotes, a link or angle brackets",
  r.status === 0 && !urlsText.includes("acme/widgets") &&
  [`See ${moved}index.json.`, `**${moved}docs/GUIDE.md**`, `"${moved}llms.txt"`, `[guide](${moved}docs/GUIDE.md)`, `<${moved}README.md>`].every((f) => urlsText.includes(f)),
  urlsText.match(/https:\/\/raw\S+/g)?.join("\n"));
check("--relayout leaves another repo's raw link alone, even when its file name exists here", urlsText.includes(`Upstream readme: ${foreign}`));
const slashed = firstBuild("git@github.com:acme/widgets.git", "slashed", "--branch", "release/v1");
r = layout(slashed, "--relayout", "--owner", "neworg", "--repo", "newrepo", "--branch", "release/v1");
const slashedFresh = firstBuild("git@github.com:acme/widgets.git", "slashed", "--owner", "neworg", "--repo", "newrepo", "--branch", "release/v1");
const slashedSkill = text(join(slashed, "skills", "__SKILL_NAME__", "SKILL.md"));
check("after a build on a branch with a slash, a relayout to a new owner moves every URL",
  r.status === 0 && !slashedSkill.includes("acme/widgets") && slashedSkill.includes("neworg/newrepo/release/v1/plugins/slashed/index.json") &&
  snapshot(slashed) === snapshot(slashedFresh), slashedSkill.match(/https:\/\/raw\S+/g)?.join("\n"));
// A folder laid out by 0.3.0 has no record of its prefix: the homepage it wrote stands in.
const old030 = firstBuild("git@github.com:acme/widgets.git", "old030");
const old030Marker = join(old030, ".context-skill");
writeFileSync(old030Marker, text(old030Marker).split("\n").filter((l) => !l.startsWith("Last layout's")).join("\n"));
r = layout(old030, "--relayout", "--owner", "neworg", "--repo", "newrepo");
const old030Skill = text(join(old030, "skills", "__SKILL_NAME__", "SKILL.md"));
check("a 0.3.0 folder with no recorded prefix is relaid out from its homepage",
  r.status === 0 && !old030Skill.includes("acme/widgets") && old030Skill.includes("neworg/newrepo/main/plugins/old030/") &&
  text(old030Marker).includes("Last layout's fallback URLs: https://raw.githubusercontent.com/neworg/newrepo/main/plugins/old030/"));
// The record wins over a homepage changed by hand.
const docsSite = firstBuild("git@github.com:acme/widgets.git", "docs-site");
const docsPj = join(docsSite, ".claude-plugin", "plugin.json");
writeFileSync(docsPj, text(docsPj).replace(/"homepage": "[^"]*"/, '"homepage": "https://docs.example/ref"'));
r = layout(docsSite, "--relayout", "--owner", "neworg", "--repo", "newrepo");
const docsSkill = text(join(docsSite, "skills", "__SKILL_NAME__", "SKILL.md"));
check("with the homepage changed by hand, the recorded prefix still moves the URLs",
  r.status === 0 && !docsSkill.includes("acme/widgets") && docsSkill.includes("neworg/newrepo/main/plugins/docs-site/"));

r = layout(ref, "--entry");
check("--entry refuses while placeholders remain", r.status !== 0 && /placeholder/.test(r.stderr));
const pjPath = join(ref, ".claude-plugin", "plugin.json");
writeFileSync(pjPath, text(pjPath).replaceAll("__SKILL_NAME__", "demo-ref").replaceAll("__DOMAIN__", "demo").replaceAll("__AUTHOR__", "x"));
const beforeEntry = snapshot(ref);
r = layout(ref, "--entry");
let entry = {};
try { entry = JSON.parse(r.stdout); } catch {}
check("--entry prints a git-subdir catalog entry for the folder",
  entry.name === "demo-ref" && JSON.stringify(entry.source) === '{"source":"git-subdir","url":"acme/widgets","path":"plugins/demo-ref"}',
  r.stdout + r.stderr);
check("--entry changes nothing", snapshot(ref) === beforeEntry);

const https = monorepo("https://github.com/acme/gadgets.git");
r = layout(join(https, "plugins", "x"));
check("an https remote gives the owner and repo",
  r.status === 0 && json(join(https, "plugins", "x", ".claude-plugin", "plugin.json")).repository === "https://github.com/acme/gadgets");
const bare = monorepo(null);
const bareRef = join(bare, "plugins", "y");
r = layout(bareRef);
check("with no remote it exits 2 and asks for --owner and --repo", r.status === 2 && /--owner/.test(r.stderr), r.stderr);
check("and creates nothing then", !existsSync(bareRef));
r = layout(bareRef, "--owner", "acme", "--repo", "tools");
check("--owner and --repo stand in for the remote",
  r.status === 0 && json(join(bareRef, ".claude-plugin", "plugin.json")).homepage === "https://github.com/acme/tools/tree/main/plugins/y");
// Remotes and the default branch.
const lone = join(monorepo(null), "plugins", "lone");
r = layout(lone, "--owner", "acme");
check("--owner without --repo is refused, and nothing is created", r.status === 1 && /together/.test(r.stderr) && !existsSync(lone), r.stderr);
const multi = monorepo("https://gitlab.example/acme/mirror.git");
run("git", ["remote", "add", "upstream", "git@github.com:acme/upstream.git"], multi);
r = layout(join(multi, "plugins", "m"));
check("a GitHub remote other than origin is found when origin isn't GitHub",
  r.status === 0 && json(join(multi, "plugins", "m", ".claude-plugin", "plugin.json")).repository === "https://github.com/acme/upstream", r.stderr);
check("with no recorded default branch, the output says main is assumed", /main is assumed/.test(r.stdout), r.stdout);
const master = monorepo("git@github.com:acme/legacy.git");
run("git", ["symbolic-ref", "refs/remotes/origin/HEAD", "refs/remotes/origin/master"], master);
const masterRef = join(master, "plugins", "old-branch");
r = layout(masterRef);
const masterSkill = text(join(masterRef, "skills", "__SKILL_NAME__", "SKILL.md"));
check("the remote's recorded default branch goes into the homepage and fallback URLs",
  r.status === 0 && json(join(masterRef, ".claude-plugin", "plugin.json")).homepage === "https://github.com/acme/legacy/tree/master/plugins/old-branch" &&
  masterSkill.includes("https://raw.githubusercontent.com/acme/legacy/master/plugins/old-branch/index.json") && !/main is assumed/.test(r.stdout),
  r.stdout + r.stderr);
const trunk = firstBuild("git@github.com:acme/widgets.git", "branchy");
r = layout(trunk, "--relayout", "--branch", "trunk");
const trunkFresh = firstBuild("git@github.com:acme/widgets.git", "branchy", "--branch", "trunk");
check("--branch overrides, and --relayout with it matches a first build with it",
  r.status === 0 && json(join(trunk, ".claude-plugin", "plugin.json")).homepage.includes("/tree/trunk/") && snapshot(trunk) === snapshot(trunkFresh), r.stderr);

const elsewhere = join(monorepo("git@github.com:acme/widgets.git"), "refs", "z");
r = layout(elsewhere);
check("a target that is not <git root>/plugins/<name>/ is refused, and nothing is created", r.status === 1 && !existsSync(elsewhere), r.stderr);
const loose = join(fresh("no-git"), "plugins", "w");
check("a target outside any git repo is refused", layout(loose).status === 1 && !existsSync(loose));

if (failures.length) {
  for (const f of failures) console.error(`FAIL: ${f}`);
  console.error(`${failures.length} of ${cases} checks failed`);
  process.exit(1);
}
console.log(`context-skill-builder: all ${cases} checks pass`);
