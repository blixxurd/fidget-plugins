# The build pipeline: research → context skill

Step-by-step for researching a topic, fact-checking what the research found, and turning
the survivors into a finished, validated context-skill repo. The `bootstrap-context-skill`
skill drives this; this file is the detailed reference.

```
scaffold  →  research + 3-vote check  →  materialize  →  enrich  →  synthesize  →  manifest + validate
template     (per theme, subagents)       report→raw_outputs  WebFetch  guide+samples   index.json, green
```

The plugin brings its own research and verification: researcher and skeptic subagents,
briefed by `assets/research/`, and `assemble-report.mjs` to tally their votes. It needs no
other research skill. Keep `raw_outputs/` as **read-only evidence** (the receipts). `docs/`
is the product.

---

## Step 0 — Scope

Confirm the **domain**, the **themes** to cover (each becomes a guide section), and the
**target directory**. A target of `plugins/<name>/` at the root of a git repo is a
**monorepo build**: the reference becomes one folder of that plugins monorepo instead of a
repo of its own. Any other target is a standalone repo, the default. If the topic is
underspecified, ask 2–3 scoping questions before researching. Don't invent provenance to
fill a gap — an unsourced claim shouldn't ship.

## Step 1 — Scaffold

The target must be a new or empty folder: a build never writes over files already there.
How the template gets in depends on the target, so pick the branch first.

### In a plugins monorepo

When the target is `<git root>/plugins/<name>/` of a GitHub repo, don't copy the template
yourself. The layout script copies it into the new folder and lays the folder out; then
replace the placeholders (below):

```bash
node "${CLAUDE_PLUGIN_ROOT}/assets/monorepo-layout.mjs" <target-dir>
```

- **It refuses** a folder that already holds anything, such as an existing plugin (ask for a
  new name), and any target that isn't `<git root>/plugins/<name>/`. If the folder is an
  untouched copy of the template made by hand (its files and text, placeholders aside, none
  committed), it says so and gives the `rm -rf` line: when this run made that copy and wrote
  nothing in it since, delete it and rerun, rather than pick a new name and leave it behind.
  If the folder holds any other work, it says that instead: keep it and ask the user. Git
  can't bring back work that was never committed.
- **It lays out the folder:** removes `CLAUDE.md` (`claude plugin validate --strict` fails on
  one at a plugin root, and `AGENTS.md` carries the rules) and `.github/` (the monorepo's CI is
  at its root); points `plugin.json` `homepage` at the folder and `repository` at the
  monorepo; fills the skill's fallback URLs (`__OWNER__`/`__REPO__`) with the folder's raw
  URLs; adds a `Makefile` whose `check` runs the validators; notes the folder in `AGENTS.md`,
  between two markers; copies the root's `LICENSE` in if it has one; and keeps the
  `.context-skill` marker.
- **The owner and repo** come from the first GitHub remote, `origin` first. With none it
  exits 2: ask the user for them and rerun with `--owner <owner> --repo <repo>`, always the
  two together.
- **The default branch** in those URLs comes from `--branch`, else from the remote's recorded
  HEAD (a clone has it), else it is `main`, and the output says so. If the monorepo's default
  branch isn't `main`, pass `--branch`.
- **To redo a layout** it made, after a wrong owner or repo, a wrong branch or a renamed
  folder, run it again with `--relayout` and the corrected flags. That copies nothing,
  refuses a folder it didn't lay out, and leaves the URLs and the `AGENTS.md` note as a first
  build with those flags would. It moves only the fallback URLs under the prefix it wrote,
  which `.context-skill` records, so other raw links in the skill stay as they are. After a
  rename, change `plugin.json`'s `name` to match by hand.

The monorepo's own rules (its root `CLAUDE.md` or `AGENTS.md`) still apply to the folder:
follow them for anything else it needs, such as install lines in the README.

### Standalone (any other target)

Copy the template skeleton into the target, only if it is empty:

```bash
mkdir -p <target-dir> && [ -z "$(ls -A <target-dir>)" ] && cp -R "${CLAUDE_PLUGIN_ROOT}/assets/template/." <target-dir>/
```

If the emptiness test fails, the target holds files: stop and ask for a new one rather than
copy over it, which would replace what is there.

### Placeholders

Then, either way, replace these placeholder tokens across the copied files (name is
kebab-case):

| token              | meaning                                  | example                       |
|--------------------|------------------------------------------|-------------------------------|
| `__SKILL_NAME__`   | skill / plugin name (kebab-case)         | `react-perf`                  |
| `__SKILL_TITLE__`  | human title                              | `React Performance`           |
| `__DOMAIN__`       | one-line description of the subject      | `optimizing React render cost`|
| `__AUTHOR__`       | author name                              | `Fidget Softworks LLC`        |
| `__OWNER__`/`__REPO__` | GitHub owner/repo for the skill's fetch fallback | `your-handle` / `react-perf` |

In a monorepo build the layout has already filled `__OWNER__`/`__REPO__`. Rename
`skills/__SKILL_NAME__/` to the real name. (The guide stays `docs/GUIDE.md` unless
you also update `index.json`'s `guide` field and the section anchors.) Keep the
`.context-skill` marker — it opts the repo into the validator Stop hook.

## Step 2 — Research and fact-check each theme

Each theme gets its own folder of receipts, `<target-dir>/raw_outputs/claims/<theme-slug>/`.
Use the Agent tool (subagent type `general-purpose`), and run the themes in parallel.

1. **Research.** Spawn one researcher subagent per theme. Its prompt names the domain, the
   theme's title and scope, any sources to prioritize, and its two outputs:
   `raw_outputs/claims/<theme-slug>/claims.json` and the search log
   `raw_outputs/search/<theme-slug>.md`. It must start by reading
   `${CLAUDE_PLUGIN_ROOT}/assets/research/researcher.md`, which sets the bar for a claim:
   specific, from a primary source where one exists, with a verbatim supporting quote.

2. **Check.** Once a theme's `claims.json` exists, spawn **three** skeptic subagents for it,
   independently and in parallel. Each gets the path to `claims.json` and its own output,
   `raw_outputs/claims/<theme-slug>/votes-1.json` (then `-2`, `-3`), and must start by
   reading `${CLAUDE_PLUGIN_ROOT}/assets/research/skeptic.md`. Tell them nothing about what
   you expect: a skeptic given your view of the claims tends to return it.

3. **Tally.**

   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/assets/assemble-report.mjs" \
     raw_outputs/claims/<theme-slug>/claims.json \
     raw_outputs/claims/<theme-slug>/votes-{1,2,3}.json \
     -o raw_outputs/claims/<theme-slug>/report.json
   ```

   A claim survives only if fewer than 2 of the 3 skeptics refuted it; a missing vote counts
   as a refutation. The report is what step 3 reads:

   ```
   { question, summary, caveats, findings:[{claim, confidence, sources:[urls], evidence, vote}],
     refuted:[{claim, source, vote, reasons}], sources:[{url, title, quality, angle, claimCount}], stats }
   ```

If a theme keeps too few survivors to carry a section, research the gap again rather than
writing the section from memory.

## Step 3 — Materialize the evidence (`raw_outputs/`)

For each saved report, run the mapper (additive; de-dupes sources by URL across runs):

```bash
node "${CLAUDE_PLUGIN_ROOT}/assets/research-to-raw-outputs.mjs" raw_outputs/claims/<theme-slug>/report.json <target-dir> --theme "<Theme>"
```

Run it once per theme, one theme at a time: themes share the sources crosswalk, so two runs
at once would assign the same ids.

It writes and prints:
- `raw_outputs/sources/sources.json` + `INDEX.md` — the key ↔ id ↔ file ↔ url crosswalk
  (keys auto-derived from each domain; rename to semantic keys if you prefer).
- `raw_outputs/sources/source-NN.md` — **header-only stubs** (enriched in Step 4).
- `raw_outputs/claims/verified-claims.json` — `survivors` ← findings (with confidence,
  sourceId/key/url, the verifier evidence as the quote, and a `verification` note), `dropped`
  ← refuted (with the vote).
- `raw_outputs/synthesis/findings-digest.md` — one section per theme: summary + per-finding
  block with its vote + caveats + refuted.
- **stdout:** a ready-to-paste `sources[]` array for `index.json` (used in Step 8).

## Step 4 — Enrich the sources

The report carries source URLs and quotes, not full text. WebFetch each source URL and paste
the extracted primary text into its `raw_outputs/sources/source-NN.md` (below the stub header),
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

Edit `skills/<name>/SKILL.md`. Its frontmatter decides when Claude uses the reference; fill
the template's `REPLACE-WITH-…` slots in it:

- **`description`** says what the reference covers: the subjects of its sections, with the
  key terms, tools and standards in them.
- **`when_to_use`** says to use it for **any** question in the domain, including a short
  factual one that seems easy to answer from memory, naming the kinds of question (what a
  term or rule means, a number or threshold, which option fits, what the authority
  documents); then the tasks (writing, reviewing, auditing…); then to answer from the
  reference and cite its sources even when no one asks. A "Use when writing…" list of tasks,
  or a conditional like "whenever an answer should cite X", misses a short question that asks
  for no sources, and the skill goes unused.
- **Describe kinds of question, not the prompts you test with.** Frontmatter fitted to test
  prompts fires on those and little else.
- **Tie each kind to the domain.** "What a status code does" also catches a REST API
  question; "what a status code does in Google Search" doesn't. A kind that could belong to
  any field routes questions from that field to this reference.
- **Stay well under the cap.** Claude Code appends `when_to_use` to `description` in the
  skill listing and cuts the two at 1,536 characters together; aim for about 1,200 or fewer.

Its body routes: **read `index.json` → read only the matched section's `lines` range → open its
sample/source → load the claims ledger only if provenance is in question.** Fill in the
WebFetch fallback URLs (`__OWNER__`/`__REPO__`); in a monorepo build the layout script
already did, and a `--relayout` moves only URLs under the prefix it wrote, so keep that
prefix for any fallback URL you add.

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
In a monorepo build, keep your own `AGENTS.md` text outside the layout's note markers: a
`--relayout` rewrites what is between them.
Then hand it over:

- **Standalone:** optionally `git init` and add CI (the validator + any sample type-check),
  and tell the user to publish the repo as its own plugin.
- **Monorepo:** no `git init` or CI of its own; the monorepo's covers the folder. Run
  `make check` in the folder and the monorepo's own checks on it, then print the catalog
  entry and give it to the user to add to their marketplace, instead of a repo to publish:

  ```bash
  node "${CLAUDE_PLUGIN_ROOT}/assets/monorepo-layout.mjs" <target-dir> --entry
  ```

  It is a `git-subdir` source (`url` `<owner>/<repo>`, `path` `plugins/<name>`) with the
  name, description, license and keywords from `plugin.json`. Add any other fields the
  catalog's entries carry.
