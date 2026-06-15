# The build pipeline: deep research → context skill

Step-by-step for running deep research on a topic and turning its verified output into a
finished, validated context-skill repo. The `bootstrap-context-skill` skill drives this;
this file is the detailed reference.

```
deep-research  →  scaffold  →  materialize  →  enrich  →  synthesize  →  manifest + validate
(per theme)       template      report→raw_outputs  WebFetch  guide+samples   index.json, green
```

The `deep-research` skill owns gathering **and** verification (3-vote adversarial). Keep
`raw_outputs/` as **read-only evidence** (the receipts). `docs/` is the product.

---

## Step 0 — Scope

Confirm the **domain**, the **themes** to cover (each becomes a guide section), and the
**target directory**. If the topic is underspecified, ask 2–3 scoping questions before
researching. Don't invent provenance to fill a gap — an unsourced claim shouldn't ship.

## Step 1 — Scaffold

Copy the template skeleton into the target and replace placeholders:

```bash
cp -R "${CLAUDE_PLUGIN_ROOT}/assets/template/." <target-dir>/
```

Then replace these placeholder tokens across the copied files (name is kebab-case):

| token              | meaning                                  | example                       |
|--------------------|------------------------------------------|-------------------------------|
| `__SKILL_NAME__`   | skill / plugin name (kebab-case)         | `react-perf`                  |
| `__SKILL_TITLE__`  | human title                              | `React Performance`           |
| `__DOMAIN__`       | one-line description of the subject      | `optimizing React render cost`|
| `__AUTHOR__`       | author name                              | `Fidget Softworks LLC`        |
| `__OWNER__`/`__REPO__` | GitHub owner/repo for the skill's fetch fallback | `aaron` / `react-perf` |

Rename `skills/__SKILL_NAME__/` to the real name. (The guide stays `docs/GUIDE.md` unless
you also update `index.json`'s `guide` field and the section anchors.) Keep the
`.context-skill` marker — it opts the repo into the validator Stop hook.

## Step 2 — Run deep-research (the gathering + verification engine)

For **each theme**, invoke the `deep-research` skill with a focused question as its args
(weave in any scoping answers). It fans out searches, fetches sources, extracts claims, and
runs 3-vote adversarial verification — returning a report object:

```
{ question, summary, findings:[{claim, confidence, sources:[urls], evidence}],
  caveats, refuted:[{claim, vote, source}], sources:[{url, quality, angle, claimCount}], stats }
```

Save each returned report to a JSON file, e.g. `report-<theme>.json`. **Do not build your
own verifier** — deep-research's survivors are already adversarially verified.

## Step 3 — Materialize the evidence (`raw_outputs/`)

For each saved report, run the mapper (additive; de-dupes sources by URL across runs):

```bash
node "${CLAUDE_PLUGIN_ROOT}/assets/research-to-raw-outputs.mjs" report-<theme>.json <target-dir> --theme "<Theme>"
```

It writes and prints:
- `raw_outputs/sources/sources.json` + `INDEX.md` — the key ↔ id ↔ file ↔ url crosswalk
  (keys auto-derived from each domain; rename to semantic keys if you prefer).
- `raw_outputs/sources/source-NN.md` — **header-only stubs** (enriched in Step 4).
- `raw_outputs/claims/verified-claims.json` — `survivors` ← findings (with confidence,
  sourceId/key/url, the verifier evidence as the quote, and a `verification` note), `dropped`
  ← refuted (with the vote).
- `raw_outputs/synthesis/findings-digest.md` — summary + per-finding block + caveats + refuted.
- **stdout:** a ready-to-paste `sources[]` array for `index.json` (used in Step 8).

## Step 4 — Enrich the sources

deep-research returns source URLs, not full text. WebFetch each source URL and paste the
extracted primary text into its `raw_outputs/sources/source-NN.md` (below the stub header),
so a claim resolves all the way to its supporting passage. Skip low-value/unreliable
sources, but note that you did.

## Step 5 — Synthesize the guide (`docs/GUIDE.md`)

Write one themed section per research theme, from the findings digest. **Each section:**
- opens with a stable anchor `<a id="sN"></a>` immediately above its `## N. Title` heading;
- states the **principle**, then **concrete practices**;
- carries an **inline citation key** (e.g. `[react]`) on every claim, each defined once in a
  bibliography at the bottom (`[react]: https://...`) — use the keys the mapper assigned;
- ends with a **`→ Code:`** pointer to its runnable sample (if any).

Anchors are the durable contract; line numbers are derived (the validator fills them). Close
with a **Quick decision cheat-sheet** and **Top anti-patterns**.

## Step 6 — Code samples (optional, preferred)

One runnable sample per theme under `code_samples/<lang>/`, each with a **dense header
comment** (thesis, key levers, sources). Pin versions. **State the exact verification level**
(e.g. "type-checked, not executed"). Update `code_samples/README.md` (sample→section).

## Step 7 — Author the routing skill

Edit `skills/<name>/SKILL.md` so its `description` triggers on the domain, and its body
routes: **read `index.json` → read only the matched section's `lines` range → open its
sample/source → load the claims ledger only if provenance is in question.** Fill in the
WebFetch fallback URLs (`__OWNER__`/`__REPO__`).

## Step 8 — Emit the manifest, then validate

Edit `index.json`: paste the mapper's `sources[]` array, and add a `sections[]` entry per
guide section with its `id`/`anchor`, `samples[]`, and the source `keys` it cites. Then:

```bash
cd <target-dir>
node scripts/validate-index.mjs --fix   # regenerate derived line ranges
node scripts/validate-index.mjs         # must exit 0
```

Fix every error (warnings are advisory). The repo isn't done until the validator is green.

## Step 9 — Final pass

Run the adoption **checklist** (`${CLAUDE_PLUGIN_ROOT}/assets/checklist.md`). Update
`llms.txt`, `README.md`, and `AGENTS.md` so the redundant entry points match the manifest.
Optionally `git init` and add CI (the validator + any sample type-check).
