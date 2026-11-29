# context-skill-builder

A Claude Code plugin that **researches a topic, fact-checks every claim, and packages the
survivors as a context skill**: a cited, LLM-navigable reference repo that itself ships as a
Claude Code plugin and routes Claude to the one relevant, sourced section on demand (never
loading the whole guide into context).

It encodes the replicable pattern behind
[`agent-harness`](https://github.com/blixxurd/fidget-plugins/tree/main/plugins/agent-harness): a pre-joined
manifest, stable anchors, self-contained cited sections, a provenance chain, and a CI
validator.

## The process it automates

```
scaffold  →  research + 3-vote check  →  materialize  →  enrich  →  synthesize  →  manifest + validate
template     (per theme, subagents)      report→raw_outputs  WebFetch  guide+samples   index.json, green
```

The plugin brings its own research engine, run with Claude Code's subagents. For each theme,
a **researcher** gathers primary sources and writes specific claims, each with a verbatim
supporting quote. Then **three skeptics**, independently, try to refute every claim against
its source, and a claim survives only if fewer than 2 of 3 refute it. Every vote and its
reason is kept in the generated repo, so "verified" can be checked rather than taken on
trust. No other research skill is needed.

## What's in here

- **`skills/bootstrap-context-skill/`** — the skill that fires when you want to research a
  topic and package it as a context skill, and routes through the pipeline.
- **`commands/new-context-skill.md`** — `/context-skill-builder:new-context-skill <name> [dir] [themes...]`
  to kick off a run.
- **`hooks/`** — a **self-gating** Stop hook that runs the manifest validator only inside
  generated context-skill repos, marked by a `.context-skill` file at the session's working
  directory or in a folder one level under its `plugins/` (a plugins monorepo, worked on
  from its root). It warns on drift, never blocks, and is silent everywhere else.
- **`assets/`** — the reusable core:
  - `research/researcher.md` and `research/skeptic.md` — the briefs for the researcher and
    skeptic subagents: what a claim must meet, and what refutes one.
  - `assemble-report.mjs` — tallies the skeptics' votes on a theme's claims into its report.
  - `research-to-raw-outputs.mjs` — maps each theme's report into `raw_outputs/` (sources
    crosswalk, verified-claims ledger with votes, findings digest) and prints a paste-ready
    `index.json` `sources[]` array.
  - `playbook.md` — the seven LLM-navigability patterns, generalized.
  - `pipeline.md` — the step-by-step build process.
  - `checklist.md` — the pre-ship adoption checklist.
  - `index.schema.json` — JSON Schema for the navigation manifest.
  - `monorepo-layout.mjs` — scaffolds a monorepo build's folder and prints its catalog entry.
  - `template/` — a **born-green** copyable skeleton (passes the validator out of the box).

## Install

In Claude Code:

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install context-skill-builder@fidget
```

## Usage

```
/context-skill-builder:new-context-skill <skill-name> [target-dir] [themes...]
```

or just tell Claude "research X and package it as a context skill" with the
`bootstrap-context-skill` skill available. A run spawns one researcher and three skeptics
per theme, so expect it to take a while and use a fair amount of tokens.

By default the result is a standalone repo, published as its own plugin. To add it to a
plugins monorepo on GitHub instead (a git repo with each plugin at `plugins/<name>/`), run
it inside that repo with a new `plugins/<skill-name>` as the target; a build never writes
over a folder that already holds files. The folder then gets an `AGENTS.md` and no
`CLAUDE.md` or `.github/`, a `plugin.json` pointing at the monorepo and the folder (the
owner, repo and default branch come from the git remote; with no remote, the owner and repo
are asked for), a `Makefile` whose `check` runs its validators, and the `.context-skill`
marker. The run ends with the catalog entry to add
to your marketplace, a `git-subdir` source, rather than a repo to publish.

## License

MIT ([LICENSE](LICENSE)).
