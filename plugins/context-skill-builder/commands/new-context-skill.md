---
description: Bootstrap a new context-skill repo by researching a topic and fact-checking every claim (scaffold → research + 3-vote check → raw_outputs → enrich → synthesize → manifest → validate).
argument-hint: <skill-name> [target-dir] [themes...]
---

You are bootstrapping a new **context skill**: $ARGUMENTS

Invoke the `bootstrap-context-skill` skill and follow its pipeline end to end. Before
researching, confirm (ask only for whatever wasn't supplied above):

1. **Domain / topic** — what the skill is a reference on.
2. **Themes** — the sections to cover (each becomes one researcher, three skeptics and one
   guide section).
3. **Target directory** — where to create the repo (default: a new sibling dir named after the skill).
   A target of `plugins/<name>/` at the root of a git repo is a **monorepo build**: the
   reference becomes one folder of that plugins monorepo instead of a repo of its own.

Then:
- Scaffold the target, a new or empty folder (pipeline step 1), the monorepo branch first:
  - **Monorepo build:** don't copy the template yourself. Run
    `node ${CLAUDE_PLUGIN_ROOT}/assets/monorepo-layout.mjs <target>`, which copies it and lays
    the folder out, and refuses a folder that holds files. Delete a folder only when it says
    the folder is an untouched copy of the template and this run made that copy, with nothing
    written in it since; then rerun. If it says the folder holds work, keep it and ask the
    user. If it exits 2, ask the user for the GitHub owner and repo and rerun it with
    `--owner` and `--repo`. If it says it assumed `main` and that isn't the default branch,
    rerun it with `--relayout --branch <branch>`.
  - **Standalone:** copy `${CLAUDE_PLUGIN_ROOT}/assets/template/` into the target with
    pipeline step 1's guarded copy; if the target holds files, stop and ask for another
    rather than copy over it.

  Then replace the placeholders.
- For each theme, in parallel: a researcher subagent briefed by
  `${CLAUDE_PLUGIN_ROOT}/assets/research/researcher.md`, then three independent skeptic
  subagents briefed by `${CLAUDE_PLUGIN_ROOT}/assets/research/skeptic.md`, then
  `node ${CLAUDE_PLUGIN_ROOT}/assets/assemble-report.mjs` to tally their votes into the
  theme's `report.json` (pipeline step 2 has the paths).
- Materialize each report, one theme at a time, with
  `node ${CLAUDE_PLUGIN_ROOT}/assets/research-to-raw-outputs.mjs <report.json> <target> --theme "<Theme>"`,
  then WebFetch the source URLs to enrich the source files.
- Synthesize the anchored, inline-cited guide and the routing `SKILL.md`.
- Emit `index.json` (paste the mapper's `sources[]`, add `sections[]`), then run
  `node scripts/validate-index.mjs --fix && node scripts/validate-index.mjs` and do not
  finish until it exits 0.
- Hand it over (pipeline step 9). Standalone: tell the user to publish the repo as its own
  plugin. Monorepo: run the monorepo's own checks on the folder, then give the user the
  catalog entry that `node ${CLAUDE_PLUGIN_ROOT}/assets/monorepo-layout.mjs <target> --entry`
  prints, to add to their marketplace, instead of a repo to publish.

Surface any gap (e.g. a theme where too few claims survived the skeptics) instead of
papering over it.
