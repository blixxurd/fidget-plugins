# AGENTS.md

Orientation for AI agents and humans working on this plugin, the `plugins/web-accessibility/` folder of
[blixxurd/fidget-plugins](https://github.com/blixxurd/fidget-plugins). (Durable rules live here, not in
chat preamble, so they survive context compaction.)

## What this plugin is

A cited, fact-checked **reference** on building web pages and apps that meet WCAG 2.2 AA and work
with assistive technology: 8 guide sections, 192 surviving claims (3-vote adversarial check), 133
indexed sources, 11 code samples, verified as of November 2026. It is documentation plus validated
examples — not a deployable application. Treat it as context to read from, and a place to extend with
more verified guidance.

## Where things live

- `index.json` — machine-readable navigation manifest. Pre-joins each guide section (`#s0`…`#s7`) to
  its samples and source keys. Keep it in sync: `node scripts/validate-index.mjs` checks it and
  `--fix` regenerates section line ranges.
- `docs/GUIDE.md` — the master guide. Start here.
- `code_samples/` — HTML, CSS, ARIA and JavaScript samples, mapped to sections in
  `code_samples/README.md`. Each header names its section, sources, verification level and freshness.
- `skills/web-accessibility/SKILL.md` — the routing skill shipped by the Claude Code plugin.
- `raw_outputs/` — the raw research the guide is built from. Read-only evidence. See
  [`raw_outputs/README.md`](raw_outputs/README.md) for the pipeline and join keys.

## Ground rules for changes

- **Only verified claims carry facts.** Every factual statement in `docs/` or `code_samples/` must
  trace to a survivor in `raw_outputs/claims/verified-claims.json` and cite that survivor's source key.
  Never use a dropped claim, and never add facts from memory. Where the evidence has a gap, write a
  **Gap** note instead of filling it. New facts need new research and a new 3-vote check first.
- **Keep the freshness markers.** Claims tagged `RECENT CHANGE` or "as of" keep those markers; laws,
  enforcement dates, tool coverage and browser or screen-reader support change, so they must stay
  visibly dated.
- **Anchors are the durable contract; line numbers are derived.** After editing the guide above a
  section, run `node scripts/validate-index.mjs --fix` to regenerate line ranges.
- **State the exact verification level** of any sample; flag discrepancies rather than papering over
  them. Mark implementation choices that no claim backs as `(impl.)`. A source key cited in a sample's
  comments must also appear in its header.
- **`index.json` must stay consistent** with the files it describes — the validators (and CI)
  enforce it, including that each section's `→ Code:` pointer matches the manifest.
- **No names.** Repo content and commits name no person, email address or machine; where an author is
  needed it is "Fidget Softworks, LLC".

## Verifying

```bash
make check                             # both validators below, in this folder — run before every commit
node scripts/validate-index.mjs        # anchors, line ranges, sample/source links — exit 0
node scripts/validate-index.mjs --fix  # regenerate stale section line ranges
node scripts/validate-samples.mjs      # structural checks on code_samples/, runs contrast-ratio.mjs — exit 0
```

From the repo root, `make check P=web-accessibility` adds the folder contract and strict plugin
validation; the commit gate and CI run that. Neither validator needs an `npm install` or the network;
both use the Node standard library only.

## Committing and releasing

Commit subjects read `type(web-accessibility): subject`, and a commit touches only this folder. Release
by the rule in the repo's
[CLAUDE.md](https://github.com/blixxurd/fidget-plugins/blob/main/CLAUDE.md#releasing-a-plugin).
