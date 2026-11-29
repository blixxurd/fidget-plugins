# AGENTS.md

Orientation for AI agents and humans working on this plugin, the `plugins/technical-seo/`
folder of the fidget-plugins repo. (Durable rules live here, not in chat preamble, so they
survive context compaction.)

## What this plugin is

A cited, fact-checked **reference** on technical SEO best practices — crawling, indexing, rendering, structured data, migrations, and on-page optimization. It is documentation + (optionally)
runnable examples — not a deployable application. Treat it as context to read from, and a
place to extend with more verified guidance.

## Where things live

- `index.json` — machine-readable navigation manifest. Pre-joins each guide section to its
  samples and sources. Keep it in sync: `node scripts/validate-index.mjs` checks it and
  `--fix` regenerates section line ranges.
- `docs/GUIDE.md` — the master guide. Start here.
- `code_samples/` — runnable examples, one per theme.
- `raw_outputs/` — the raw research the guide is built from. Read-only evidence. See
  [`raw_outputs/README.md`](raw_outputs/README.md) for the pipeline and join keys.

## Ground rules for changes

- **Every claim must be sourced.** When you add or change a best-practice claim in `docs/`
  or `code_samples/`, cite a primary source and prefer it over secondary commentary.
- **Anchors are the durable contract; line numbers are derived.** After editing the guide
  above a section, run `node scripts/validate-index.mjs --fix` to regenerate line ranges.
- **State the exact verification level** of any executable artifact; flag discrepancies
  rather than papering over them. Pin versions.
- **`index.json` must stay consistent** with the files it describes — the validator (and CI)
  enforce it.

## Checking, committing, releasing

```bash
make check                             # both validators below; from the repo root: make check P=technical-seo
node scripts/validate-index.mjs        # anchors, line ranges, sample/source links — exit 0
node scripts/validate-index.mjs --fix  # regenerate stale section line ranges
node scripts/validate-samples.mjs      # structural checks on code_samples/ — exit 0
```

The repo's commit gate and CI run `make check` on this folder. Commit subjects read
`type(technical-seo): subject`. Release by the repo's rule:
[Releasing a plugin](https://github.com/blixxurd/fidget-plugins/blob/main/CLAUDE.md#releasing-a-plugin).
