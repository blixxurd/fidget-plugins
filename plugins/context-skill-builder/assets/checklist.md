# Context-skill adoption checklist

Run this before calling a generated context-skill done.

## Structure
- [ ] One **machine-readable manifest** (`index.json`) read first; it *pre-joins* sections ↔ samples ↔ sources.
- [ ] Every addressable section has a **stable, opaque anchor** (`<a id="sN">`); line numbers are derived, not authored.
- [ ] Each section is **self-contained**: principle + specifics + inline citation + a `→ Code:` pointer.
- [ ] Content is **tiered by load cost** (`llms.txt` → guide → samples → sources → claims ledger), and each tier names what the next is for.
- [ ] Heavy artifacts are **labeled heavy**, with a trigger for when to load them.

## Trust
- [ ] A **provenance chain** (claim → source → URL) with **join keys documented for agents** in `raw_outputs/README.md`.
- [ ] Claims are **adversarially verified**; votes + verbatim quotes are stored, not just asserted.
- [ ] Executable artifacts state their **exact verification level**; discrepancies flagged, versions pinned.

## Durability
- [ ] The **CI validator** passes (`node scripts/validate-index.mjs` exits 0); `--fix` regenerates derived data.
- [ ] Redundant entry points (`llms.txt`, `README`, indexes) exist but are **projections of the manifest**.
- [ ] Durable rules live in `AGENTS.md` (+ a `CLAUDE.md` pointer in a standalone repo) so they **survive compaction**.

## Packaging (as a Claude Code plugin)
- [ ] `.claude-plugin/plugin.json` has the right `name`/`description`/`keywords`.
- [ ] `skills/<name>/SKILL.md`: `description` says what the reference covers; `when_to_use` covers any question in the domain, short factual ones included, names kinds of question tied to the domain rather than test prompts, and says to cite the sources unasked; the two together are well under 1,536 characters; no `REPLACE-WITH-…` slot is left; the body routes via the manifest.
- [ ] The skill uses `${CLAUDE_PLUGIN_ROOT}` for bundled paths and has a WebFetch fallback to the public repo.
- [ ] `.context-skill` marker present (opts the repo into the validator Stop hook).
- [ ] In a monorepo build: no `CLAUDE.md` or `.github/`, `homepage` points at the folder and `repository` at the monorepo, and `make check` and the monorepo's own checks pass.
