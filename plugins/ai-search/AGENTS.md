# AGENTS.md

Orientation for AI agents and humans working on this plugin, the `plugins/ai-search/` folder of
`blixxurd/fidget-plugins`. (Durable rules live here, not in chat preamble, so they survive context
compaction.)

## What this plugin is

A cited, fact-checked **reference** on how AI crawlers, AI search features and AI assistants find,
use and cite websites, and how a site controls that. It is documentation plus config, markup and
script samples — not a deployable application. Treat it as context to read from, and a place to
extend with more verified guidance.

Current contents (see `counts` in `index.json`): **7 sections**, **178 surviving claims** (5 dropped,
183 checked), **90 sources**, **6 samples**, verified as of **November 2026**.

## Where things live

- `index.json` — machine-readable navigation manifest. Pre-joins each guide section to its line
  range, samples and source keys. Keep it in sync: `node scripts/validate-index.mjs` checks it and
  `--fix` regenerates section line ranges.
- `docs/GUIDE.md` — the master guide. Start here.
- `code_samples/` — samples, mapped to sections in `code_samples/README.md`.
- `skills/ai-search/SKILL.md` — the routing skill shipped by the plugin.
- `raw_outputs/` — the raw research the guide is built from. Read-only evidence. See
  [`raw_outputs/README.md`](raw_outputs/README.md) for the pipeline and join keys; per-theme
  researcher claims, skeptic votes and tallied reports are in `raw_outputs/claims/<theme>/` (seven
  themes, plus `raw_outputs/claims/followup-checks/` for the follow-up round that checked gaps the
  first pass left).

## Ground rules for changes

- **Only verified claims carry facts.** Every factual statement in `docs/` or in a sample's
  comments must trace to a survivor in `raw_outputs/claims/verified-claims.json` and cite that
  survivor's source key. Don't use dropped claims, and don't add facts from memory. A new fact
  needs a primary source and the same 3-skeptic check before it ships.
- **State gaps instead of filling them.** Where no primary source covers something, the section's
  **Gaps** list says so.
- **Keep the markers.** Claims tagged `RECENT CHANGE` and dated or "as of" statements keep their
  tags and dates; update them when you re-verify.
- **Freshness.** The field changes monthly. Treat the snapshot as stale after about 3 months;
  re-check crawler names, robots.txt tokens and vendor policies before every firm recommendation.
- **Anchors are the durable contract; line numbers are derived.** After editing the guide
  above a section, run `node scripts/validate-index.mjs --fix` to regenerate line ranges.
- **State the exact verification level** of any sample; flag discrepancies rather than papering
  over them. Samples stay dependency-free (Node standard library only — no `npm install`).
- **`index.json` must stay consistent** with the files it describes — the validators (and CI)
  enforce it. `README.md`, `llms.txt` and `code_samples/README.md` are projections of it.
- **Name no person, email address or machine** in any file; where an author is needed it is
  "Fidget Softworks, LLC".

## Checking, committing, releasing

`make check` in this folder, or `make check P=ai-search` from the repo root, runs both validators
offline; the commit gate and CI run the same.

```bash
node scripts/validate-index.mjs        # anchors, line ranges, sample/source links — exit 0
node scripts/validate-index.mjs --fix  # regenerate stale section line ranges
node scripts/validate-samples.mjs      # structural + offline unit checks on code_samples/ — exit 0
```

Commit subjects read `type(ai-search): subject`. Release by the repo's rule:
[Releasing a plugin](https://github.com/blixxurd/fidget-plugins/blob/main/CLAUDE.md#releasing-a-plugin).
