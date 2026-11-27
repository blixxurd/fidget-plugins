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

Then:
- Copy `${CLAUDE_PLUGIN_ROOT}/assets/template/` into the target and replace placeholders.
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

Surface any gap (e.g. a theme where too few claims survived the skeptics) instead of
papering over it.
