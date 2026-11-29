#!/usr/bin/env node
// Scaffold a new reference as one folder of a plugins monorepo: a git repo whose plugins live
// at <git root>/plugins/<name>/, each folder a whole plugin (pipeline step 1).
//
//   node monorepo-layout.mjs <target-dir> [--owner <owner> --repo <repo>] [--branch <branch>]
//   node monorepo-layout.mjs <target-dir> --relayout [--owner <owner> --repo <repo>] [--branch <branch>]
//   node monorepo-layout.mjs <target-dir> --entry
//
// The first form copies the template into <git root>/plugins/<name>/, which must not exist
// yet or be empty: it refuses (exit 1) a folder that holds anything, so a build never writes
// over a plugin that is already there. Only when the folder is an untouched copy of the
// template made by hand (its files and text, placeholders aside, none tracked by git) does the
// refusal say to delete it and rerun; with any other work in it, it says so and nothing more.
// Then it lays the folder out:
//   - removes CLAUDE.md (strict plugin validation fails on one at a plugin root; AGENTS.md
//     carries the rules) and .github/ (the monorepo's CI is at its root);
//   - points plugin.json homepage at the folder and repository at the monorepo, on GitHub,
//     with the owner and repo from the first GitHub remote (origin first), or from --owner
//     and --repo, given together (exit 2 asks for them when there is no GitHub remote);
//   - points the routing skill's WebFetch fallback URLs at the folder;
//   - uses the default branch in those URLs: --branch, else the one the remote's HEAD names
//     (recorded by a clone), else main, which the output then says it assumed;
//   - adds a Makefile whose `check` runs every scripts/validate-*.mjs from inside the folder;
//   - says in AGENTS.md, in a note between two markers, where the folder sits and that the
//     monorepo's own rules apply;
//   - copies the monorepo's root LICENSE in, if it has one, so the folder stands alone;
//   - keeps the .context-skill marker, which the Stop hook looks for under plugins/, and adds
//     the line by which --relayout knows the folder and a record of the fallback-URL prefix
//     it wrote, so a relayout rewrites only URLs it owns.
// It refuses (exit 1) a target that is not <git root>/plugins/<name>/.
//
// --relayout lays out again, without copying, a folder this script laid out before (its
// .context-skill says so); it refuses any other folder. It leaves the folder as a first build
// with the same arguments would: plugin.json homepage and repository, the fallback URLs and
// the AGENTS.md note are rewritten for the current owner, repo and folder name, and the
// rest of the folder is kept. After a rename, plugin.json's name is still changed by hand.
//
// --entry changes nothing: it prints the marketplace catalog entry for the finished folder,
// a git-subdir source, read from plugin.json. It refuses while placeholders remain.
//
// Node's standard library only, and offline: the default branch is read from what git has
// recorded, never fetched. Only GitHub monorepos are supported: the URLs are github.com's.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const TEMPLATE = join(dirname(fileURLToPath(import.meta.url)), "template");
// The line this script adds to .context-skill, by which --relayout knows a folder it laid out.
const LAID_OUT = "Laid out as a plugins-monorepo folder by context-skill-builder's monorepo-layout.mjs.";
// The line in .context-skill that records the fallback-URL prefix the last layout wrote.
const LAST = "Last layout's fallback URLs: ";
const RAW = "https://raw.githubusercontent.com/";
// The template's own fallback-URL prefix, before any layout.
const TEMPLATE_RAW = `${RAW}__OWNER__/__REPO__/main/`;

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const target = args[0] && !args[0].startsWith("--") ? resolve(args[0]) : null;
const die = (code, msg) => {
  console.error(`monorepo-layout: ${msg}`);
  process.exit(code);
};
if (!target) die(1, "usage: node monorepo-layout.mjs <target-dir> [--relayout | --entry] [--owner <owner> --repo <repo>]");
const build = !args.includes("--relayout") && !args.includes("--entry");
const manifestPath = join(target, ".claude-plugin", "plugin.json");

const git = (cwd, ...a) => {
  try {
    return execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
};
// The target may not exist yet: find its repo from the nearest folder that does.
let near = target;
while (!existsSync(near)) near = dirname(near);
const root = git(near, "rev-parse", "--show-toplevel");
if (!root) die(1, `${target} is not inside a git repo; build a standalone repo instead`);
const name = basename(target);
if (join(realpathSync(near), relative(near, target)) !== join(realpathSync(root), "plugins", name)) {
  die(1, `the target must be <git root>/plugins/<name>/ (here ${join(root, "plugins", name)}); build a standalone repo instead`);
}
const folder = `plugins/${name}`;
const markerPath = join(target, ".context-skill");
const laidOut = existsSync(markerPath) && readFileSync(markerPath, "utf8").includes(LAID_OUT);
// A copy of the template made by hand before this script ran, and nothing written since: the
// template's files and no others, each still the template's text apart from placeholders filled
// in (a __TOKEN__ may have become any one-line value) and the skill folder's name; not laid out,
// and not one file tracked by git. Only such a folder is safe to delete, since git can't bring
// back untracked work: a folder with the template's files but other contents is refused
// without that advice, and a plugin already in the monorepo is committed, so it never fits.
const filesIn = (dir, base = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.name === ".DS_Store" ? [] : e.isDirectory() ? filesIn(join(dir, e.name), base) : [relative(base, join(dir, e.name))]
  );
const generic = (f) => f.replace(/^skills\/[^/]+\//, "skills/*/");
const shape = (dir) => filesIn(dir).map(generic).sort().join("\n");
const asTemplate = (text) =>
  new RegExp(`^${text.split(/__[A-Z_]+__/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[^\\n]*?")}$`);
const templateText = (dir) => {
  const ours = new Map(filesIn(dir).map((f) => [generic(f), f]));
  return filesIn(TEMPLATE).every((f) => {
    const mine = ours.get(generic(f));
    return mine !== undefined && asTemplate(readFileSync(join(TEMPLATE, f), "utf8")).test(readFileSync(join(dir, mine), "utf8"));
  });
};
const untracked = () => !git(root, "ls-files", "--", folder);
const templateShaped = () => existsSync(target) && !laidOut && untracked() && shape(target) === shape(TEMPLATE);
const deleteIt = `${folder}/ is an untouched copy of the template made by hand (the template's files and text, placeholders aside, ` +
  `none tracked by git). This script makes that copy itself: delete the folder (rm -rf ${folder}) and rerun it without --relayout.`;
const keepIt = `${folder}/ holds the template's files, but with work in them that isn't the template, none of it committed, ` +
  "and git can't bring that back once it's gone. Keep it: a build never writes over it, so pick a new name, or ask the user what to do with that work.";
const refuseTemplateShaped = () => templateShaped() && die(1, templateText(target) ? deleteIt : keepIt);
if (build && existsSync(target) && readdirSync(target).length) {
  refuseTemplateShaped();
  die(1, `${folder}/ already holds files, and a build never writes over them; pick a new name. ` +
    "To redo the layout of a folder this script laid out (a corrected owner or repo, a renamed folder), rerun with --relayout.");
}
if (args.includes("--relayout") && !laidOut) {
  refuseTemplateShaped();
  die(1, `${folder}/ was not laid out by this script, so --relayout leaves it alone`);
}
if (!build && !existsSync(manifestPath)) die(1, `${folder}/ has no .claude-plugin/plugin.json`);
// Two-space JSON with flat arrays and objects on one line, as the template writes them.
const pretty = (v) =>
  JSON.stringify(v, null, 2)
    .replace(/\[\n\s+([^[\]{}]*?)\n\s+\]/g, (_, inner) => `[${inner.split(/,\n\s+/).join(", ")}]`)
    .replace(/\{\n\s+([^[\]{}]*?)\n\s+\}/g, (_, inner) => `{ ${inner.split(/,\n\s+/).join(", ")} }`);

if (args.includes("--entry")) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const left = JSON.stringify(manifest).match(/__[A-Z_]+__/);
  if (left) die(1, `plugin.json still has the placeholder ${left[0]}; replace the placeholders first`);
  const m = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/.exec(manifest.repository ?? "");
  if (!m) die(1, "plugin.json repository is not https://github.com/<owner>/<repo>; run the layout first");
  const entry = {
    name: manifest.name,
    source: { source: "git-subdir", url: `${m[1]}/${m[2]}`, path: folder },
    description: manifest.description,
    ...(manifest.license && { license: manifest.license }),
    ...(manifest.keywords && { keywords: manifest.keywords }),
  };
  console.log(pretty(entry));
  process.exit(0);
}

// The owner and repo: --owner and --repo together, else the first GitHub remote, origin first.
const ownerFlag = flag("--owner"), repoFlag = flag("--repo");
if (!ownerFlag !== !repoFlag) die(1, "pass --owner and --repo together, or neither to take both from the git remote");
const remotes = (git(root, "remote") ?? "").split("\n").filter(Boolean).sort((a, b) => (b === "origin") - (a === "origin"));
const github = remotes
  .map((remote) => {
    const m = /github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(git(root, "remote", "get-url", remote) ?? "");
    return m && { remote, owner: m[1], repo: m[2] };
  })
  .filter(Boolean);
const same = (a, b) => a.toLowerCase() === b.toLowerCase();
const from = ownerFlag ? github.find((g) => same(g.owner, ownerFlag) && same(g.repo, repoFlag)) : github[0];
if (!ownerFlag && !from) die(2, "no GitHub remote to take the owner and repo from; ask for them, then rerun with --owner <owner> --repo <repo>");
const owner = ownerFlag ?? from.owner, repo = repoFlag ?? from.repo;
// The default branch: --branch, else the one the remote's HEAD names (a clone records it, as
// does `git remote set-head <remote> --auto`), else main.
const head = from ? git(root, "symbolic-ref", "--short", `refs/remotes/${from.remote}/HEAD`) : null;
const branch = flag("--branch") ?? (head?.startsWith(`${from.remote}/`) ? head.slice(from.remote.length + 1) : null) ?? "main";
const assumed = !flag("--branch") && !head;
const repository = `https://github.com/${owner}/${repo}`;
const done = [];
const warnings = [];

// A build copies the template in now that nothing can refuse it.
if (build) {
  mkdirSync(target, { recursive: true });
  cpSync(TEMPLATE, target, { recursive: true });
  done.push("copied the template");
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
// The fallback-URL prefix the last layout wrote: recorded in .context-skill, or, for a folder
// laid out by 0.3.0, which recorded none, read from the homepage that layout wrote.
const markerBefore = existsSync(markerPath) ? readFileSync(markerPath, "utf8") : "";
const recorded = markerBefore.split("\n").find((l) => l.startsWith(LAST))?.slice(LAST.length).trim();
const homepage = /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/tree\/(.+)\/(plugins\/[^/]+)$/.exec(manifest.homepage ?? "");
const previous = recorded || (homepage ? `${RAW}${homepage.slice(1).join("/")}/` : null);

// plugin.json: homepage and repository after author, the other fields as they were.
const order = ["name", "description", "version", "author", "homepage", "repository", "license", "keywords"];
const next = {};
for (const k of order) if (k in manifest || k === "homepage" || k === "repository") next[k] = manifest[k];
Object.assign(next, manifest, { homepage: `${repository}/tree/${branch}/${folder}`, repository });
const json = pretty(next) + "\n";
if (readFileSync(manifestPath, "utf8") !== json) {
  writeFileSync(manifestPath, json);
  done.push("plugin.json homepage and repository");
}

for (const f of ["CLAUDE.md", ".github"]) {
  if (existsSync(join(target, f))) {
    rmSync(join(target, f), { recursive: true, force: true });
    done.push(`removed ${f}`);
  }
}

// The routing skill's WebFetch fallback reads the raw files from the folder in the monorepo.
// Only the URLs this script owns are rewritten: those under the template's prefix or the last
// layout's, matched as whole prefixes, so a URL is caught however the text around it ends (a
// full stop, bold, quotes, a link) and a raw link to any other repo or folder is left alone.
const rawHere = `${RAW}${owner}/${repo}/${branch}/${folder}/`;
const owned = [TEMPLATE_RAW, previous].filter((p) => p && p !== rawHere);
const skillsDir = join(target, "skills");
for (const s of existsSync(skillsDir) ? readdirSync(skillsDir) : []) {
  const p = join(skillsDir, s, "SKILL.md");
  if (!existsSync(p)) continue;
  const before = readFileSync(p, "utf8");
  const after = owned.reduce((t, prefix) => t.split(prefix).join(rawHere), before);
  if (after !== before) {
    writeFileSync(p, after);
    done.push(`skills/${s}/SKILL.md fallback URLs`);
  }
}

const makefile = join(target, "Makefile");
if (!existsSync(makefile)) {
  writeFileSync(
    makefile,
    [
      ".DEFAULT_GOAL := help",
      ".PHONY: help check",
      "",
      "help: ## List the commands",
      "\t@awk 'BEGIN {FS = \":.*## \"} /^[a-zA-Z_-]+:.*## / {printf \"  %-6s %s\\n\", $$1, $$2}' $(MAKEFILE_LIST)",
      "",
      "check: ## Run every validator in scripts/, from this folder",
      "\t@set -e; for v in scripts/validate-*.mjs; do node $$v; done",
      "",
    ].join("\n")
  );
  done.push("Makefile");
}

// AGENTS.md: the note sits between two markers and is written afresh each run, so it always
// names the current folder, owner and repo; text outside the markers is never touched.
const agents = join(target, "AGENTS.md");
const NOTE_BEGIN = "<!-- monorepo-layout:begin (rewritten by --relayout; keep your own text outside these markers) -->";
const NOTE_END = "<!-- monorepo-layout:end -->";
const heading = "## In the monorepo";
const note =
  `${NOTE_BEGIN}\n${heading}\n\n` +
  `This reference is the folder \`${folder}/\` of \`${owner}/${repo}\`. \`make check\` here runs\n` +
  "its validators. The repo root's own rules cover commits, releases and anything else a\n" +
  `folder there needs.\n${NOTE_END}\n`;
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const markedNote = new RegExp(`${esc(NOTE_BEGIN)}\\n[\\s\\S]*?${esc(NOTE_END)}\\n?`);
// 0.3.0 wrote the note without markers, in exactly this form.
const unmarkedNote =
  /## In the monorepo\n\nThis reference is the folder `[^`\n]+\/` of `[^`\n]+`\. `make check` here runs\nits validators\. The repo root's own rules cover commits, releases and anything else a\nfolder there needs\.\n/;
const agentsText = existsSync(agents) ? readFileSync(agents, "utf8") : "# AGENTS.md\n";
let agentsNext = agentsText;
if (markedNote.test(agentsText)) agentsNext = agentsText.replace(markedNote, () => note);
else if (unmarkedNote.test(agentsText)) agentsNext = agentsText.replace(unmarkedNote, () => note);
else if (agentsText.includes(`${heading}\n`)) {
  warnings.push(`AGENTS.md's "${heading}" note was edited by hand, so it is left as it is; check it names ${folder}/ of ${owner}/${repo}`);
} else agentsNext = agentsText.replace(/\n*$/, "\n\n") + note;
if (agentsNext !== agentsText) {
  writeFileSync(agents, agentsNext);
  done.push("AGENTS.md");
}

const license = join(root, "LICENSE");
if (existsSync(license) && !existsSync(join(target, "LICENSE"))) {
  cpSync(license, join(target, "LICENSE"));
  done.push("LICENSE from the repo root");
}

// .context-skill: the line --relayout knows the folder by, and the prefix this layout wrote.
const markerLines = (markerBefore || 'This file marks the folder as a generated "context skill".\n').replace(/\n*$/, "").split("\n");
const kept = markerLines.filter((l) => l !== LAID_OUT && !l.startsWith(LAST));
const markerNext = [...kept, ...(kept.at(-1) === "" ? [] : [""]), LAID_OUT, `${LAST}${rawHere}`].join("\n") + "\n";
if (markerNext !== markerBefore) {
  writeFileSync(markerPath, markerNext);
  done.push(".context-skill");
}

console.log(
  `✓ ${folder} is laid out for ${owner}/${repo} on ${branch}` +
    (done.length ? `: ${done.join(", ")}.` : " (nothing to change).") +
    (assumed ? `\n  The remote doesn't record its default branch, so main is assumed; if it isn't, rerun with --relayout --branch <branch>.` : "") +
    warnings.map((w) => `\n  ${w}.`).join("")
);
