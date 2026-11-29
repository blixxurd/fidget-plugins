# AGENTS.md

For agents working on the `context-skill-builder` plugin. `README.md` is for people.

## What it is

A Claude Code plugin that researches a topic, has three skeptic subagents try to refute
every claim, and packages the survivors as a new cited reference plugin: a manifest, an
anchored guide, the sources and every vote, and a validator.

## Where things live

- `commands/new-context-skill.md`: the command that starts a build. People type it as
  `/context-skill-builder:new-context-skill`; a plugin's commands run only under their full name.
- `skills/bootstrap-context-skill/SKILL.md`: the skill that drives the build.
- `assets/pipeline.md`: the build, step by step. The command and the skill point here.
- `assets/research/`: the researcher and skeptic briefs.
- `assets/assemble-report.mjs` tallies the votes; `assets/research-to-raw-outputs.mjs` maps
  a theme's report into the new reference's `raw_outputs/`.
- `assets/monorepo-layout.mjs`: copies the template into a new `<git root>/plugins/<name>/`
  and lays it out as a folder of that monorepo, refusing a folder that holds files.
  `--relayout` redoes the layout of a folder it laid out; `--entry` prints the catalog entry.
  Standalone builds don't use it.
- `assets/template/`: the skeleton every new reference is copied from. It must pass its own
  `scripts/validate-index.mjs` as it stands.
- `assets/index.schema.json`, `playbook.md`, `checklist.md`: the manifest schema, the
  patterns, and the pre-ship checklist.
- `hooks/`: the Stop hook. It runs the validator of each reference marked with
  `.context-skill`, at the working directory or one level under its `plugins/`, and only
  ever warns.
- `tests/run.mjs`: the plugin's own checks.

## Checking it

`make check` runs everything offline in a temp folder: the scripts parse, the template
matches the schema and passes its validator, the vote tally and mapper on a small fixture,
the Stop hook, and the monorepo layout on a throwaway git repo. It never starts a build.

A real build spawns a researcher and three skeptics per theme, takes a long time and costs a
lot of tokens. Ask before starting one.

## Commits and releases

The repo's commit gate and CI run `make check` on this folder. Commit subjects read
`type(context-skill-builder): subject`. Release by the repo's rule:
[Releasing a plugin](https://github.com/blixxurd/fidget-plugins/blob/main/CLAUDE.md#releasing-a-plugin).
Don't raise `version` as part of a change.
