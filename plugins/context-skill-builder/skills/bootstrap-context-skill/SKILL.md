---
name: bootstrap-context-skill
description: >-
  Bootstrapping a new "context skill" — researching a topic, fact-checking every claim with
  three independent skeptics, and turning the survivors into a cited, LLM-navigable reference
  repo that ships as a Claude Code plugin. Use when the user says they want to "build a
  context skill", "research X and package it as a skill", "turn this research into a
  skill/guide", or asks for the agent-harness format (manifest + anchored
  guide + samples + provenance chain + validator).
---

# Bootstrap a context skill: research, fact-check, package

A **context skill** is a knowledge repository structured so an LLM agent navigates it
cheaply, answers from it confidently, and can trust what it finds — packaged as a Claude
Code plugin whose skill routes Claude to the **one** relevant, cited section on demand
(never dumping the whole guide into context). The reference implementation is
the `agent-harness` plugin. This skill replicates that pattern for any domain.

**The goal to design for** (the whole pattern serves this one sentence): drive the common
question to **one manifest lookup + one bounded, self-contained, already-cited read.**

## The engine: researchers, then three skeptics per theme

The evidence comes from subagents this plugin briefs itself, so it needs no other research
skill. Per theme, one **researcher** gathers primary sources and writes claims, each with a
verbatim supporting quote (`${CLAUDE_PLUGIN_ROOT}/assets/research/researcher.md`). Then
**three skeptics**, independently, try to refute every claim against its source
(`${CLAUDE_PLUGIN_ROOT}/assets/research/skeptic.md`). A claim survives only if fewer than 2
of 3 refute it. *Why: a researcher rereads what it meant to find; an independent check that
defaults to "refuted" when unsure is what makes "every claim verified" true.* Don't verify
the survivors again, and don't write a claim the skeptics never saw.

## The build pipeline — follow in order

Full step-by-step in `${CLAUDE_PLUGIN_ROOT}/assets/pipeline.md`. The arc:

```
scaffold  →  research + 3-vote check  →  materialize evidence  →  enrich sources  →  synthesize  →  manifest + validate
template     (per theme, subagents)      report → raw_outputs/    WebFetch text     guide + samples   index.json, green
```

1. **Scaffold** into a new or empty folder (never copy over files already there). For a
   target of `plugins/<name>/` at a git repo's root (a monorepo build), don't copy the
   template yourself: run `${CLAUDE_PLUGIN_ROOT}/assets/monorepo-layout.mjs <target>`, which
   copies it and lays the folder out. Otherwise copy `${CLAUDE_PLUGIN_ROOT}/assets/template/`
   into the target. Then replace the placeholder tokens (`__SKILL_NAME__`, `__DOMAIN__`, …;
   list in the pipeline doc). The template is born-green (passes the validator out of the
   box). Pipeline step 1 has the details.

2. **Research and check each theme.** Decide the **themes** the skill should cover (each
   becomes a guide section); if the topic is underspecified, ask 2–3 scoping questions
   first. With the Agent tool, run one researcher per theme in parallel, then three skeptics
   per theme on its `claims.json`, then tally the votes with
   `${CLAUDE_PLUGIN_ROOT}/assets/assemble-report.mjs` into
   `raw_outputs/claims/<theme-slug>/report.json`. Pipeline step 2 has the exact prompts,
   paths and command.

3. **Materialize the evidence (`raw_outputs/`).** For each theme's report, one at a time,
   run the mapper:

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/assets/research-to-raw-outputs.mjs" raw_outputs/claims/<theme-slug>/report.json <target-repo> --theme "<Theme>"
   ```

   It writes `raw_outputs/{sources/sources.json, sources/INDEX.md, sources/source-NN.md
   stubs, claims/verified-claims.json (survivors ← findings, dropped ← refuted),
   synthesis/findings-digest.md}` and prints a ready-to-paste `sources[]` array for
   `index.json`. It is additive and de-dupes sources by URL, so run it once per theme.

4. **Enrich the sources.** The mapper writes header-only source stubs. WebFetch each source
   URL and paste the extracted primary text into its `raw_outputs/sources/source-NN.md` so
   the provenance chain is complete (a claim → its source → the supporting text).

5. **Synthesize the guide (`docs/`).** Write one themed section per research theme from the
   findings digest. Each section: `principle → concrete practices → inline citation key per
   claim ([key], defined in the bibliography) → "→ Code:" pointer`. Give every section a
   stable opaque anchor `<a id="sN"></a>` (anchors are the durable contract; line numbers are
   derived). End with a decision cheat-sheet + anti-patterns.

6. **Code samples (optional, preferred).** One runnable, dense-header, version-pinned sample
   per theme under `code_samples/`. State the exact verification level.

7. **Author the routing skill.** Edit `skills/<name>/SKILL.md` in the target: its
   `description` says what the reference covers, and its `when_to_use` makes it fire on any
   question in the domain, short factual ones included, and says to cite the sources unasked
   (pipeline step 7 has the rules). Its body routes: read `index.json` → read just the
   matched section's line range → open its sample/source → claims ledger only if provenance
   is in question.

8. **Emit + validate the manifest.** Write `index.json` (paste in the mapper's `sources[]`,
   add `sections[]` with the anchors and the keys each cites), then
   `node scripts/validate-index.mjs --fix && node scripts/validate-index.mjs`. It must exit 0
   before the repo is done.

## The seven structural patterns (the bar each step is held to)

Full rationale + how-to in `${CLAUDE_PLUGIN_ROOT}/assets/playbook.md`. In brief:
1. A machine-readable **manifest that pre-joins** sections ↔ samples ↔ sources (`index.json`).
2. **Stable opaque anchors** decoupled from line numbers and titles.
3. **Self-contained, individually-cited units** that close the loop (no chasing 3 more files).
4. **Layer by load cost** — `llms.txt` → guide → samples → raw sources → claims ledger; label heavy artifacts.
5. A **provenance chain** with documented join keys (claim → source → URL, verbatim quote stored).
6. **CI-enforced consistency** — the validator asserts every invariant; `--fix` regenerates derived data.
7. **Redundant entry points, single source of truth** — `llms.txt`/README/indexes are projections of the manifest.

Verify your output against `${CLAUDE_PLUGIN_ROOT}/assets/checklist.md` before finishing,
then hand it over (pipeline step 9): a standalone repo is published as its own plugin; a
monorepo build ends with the catalog entry `monorepo-layout.mjs --entry` prints.

## Note on verification

The skeptics' vote is the single verification: the ledger records each survivor's vote, and
each theme's folder under `raw_outputs/claims/` keeps every skeptic's reasons. If you add or
substantially reword a claim **by hand** afterwards, source it to a primary URL and quote the
supporting text yourself, or better, put it through a researcher-and-skeptics round; don't
ship an unsourced claim.

## Kickoff

The `/context-skill-builder:new-context-skill <name>` command (in `commands/`) sets up a
run. If invoked without it, ask for: the **domain/topic**, the **themes** to cover, and the
**target directory** (`plugins/<name>/` at a git repo's root makes it a monorepo build).
Then start at step 1.
