# raw_outputs/ — the research evidence

The raw material the guide was built from. Treat it as **read-only evidence**: the
synthesized, human-readable product lives in [`../docs/GUIDE.md`](../docs/GUIDE.md). Come
here to verify a claim against its primary source, or to mine detail the guide compressed
from the verified ledger and the source text (only survivors in the ledger carry facts).

## The pipeline (how these files relate)

```
search/        →   sources/        →   claims/              →   synthesis/
research           fetched             verified-claims.json      findings-digest.md
angles, raw        source pages        claims, 3-vote            (the digest the
web-search dumps   (full text)         adversarial verify        guide is written from)
```

1. **`search/`** — one Markdown dump per research angle (seven themes, plus
   `followup-checks.md` for the follow-up round). Raw results before filtering.
2. **`sources/`** — full extracted text of every fetched primary source (`source-00.md`…),
   each with a title + URL + retrieval note in its header. **Start with
   [`sources/INDEX.md`](sources/INDEX.md)** — it crosswalks every source file to its
   citation key, URL, and claim count. Machine-readable twin: [`sources/sources.json`](sources/sources.json).
3. **`claims/verified-claims.json`** — the claim ledger: `survivors` + `dropped`. Each
   survivor carries `id`, `text`, `topic`, `confidence` (`high` / `medium`), `sourceId`
   (→ a `sources/source-NN.md`), `sourceKey` (the citation key the guide uses for that
   source), `sourceUrl` (the primary source's URL), `allSourceUrls` (every URL the claim
   rests on: the primary one plus any secondary support), `sourceQuote`, `vote` and
   `verification`. Dropped claims carry `text`, `topic`, `sourceUrl`, `vote`, `verification`
   and the skeptics' `reasons`. A claim survived only if fewer than 2 of 3 skeptics refuted it. The
   **heavy** artifact (about 190 KB) — load it for claim-level provenance, not a quick read.
   It holds 178 survivors and 5 dropped claims (183 checked). The receipts behind it are in
   `claims/<theme>/`: the researcher's `claims.json` (with the researcher's caveats), each
   skeptic's `votes-N.json` with a reason per vote, and the tallied `report.json`. There is one
   folder per theme (seven), plus `claims/followup-checks/`: a later round, run the same way, that
   checked three gaps the first pass left (Common Crawl's stated purpose, Meta-WebIndexer, and the
   GEO paper's keyword-stuffing figures); its survivors are `claim-170`…`claim-177`, topic
   "Follow-up checks".
4. **`synthesis/findings-digest.md`** — the per-theme digest the guide was written from, with a
   "Follow-up checks" section for the follow-up round. **Heavy** (about 135 KB): load it only to trace how a section was written, never as a
   source of facts. Only its numbered `#### [N]` entries under "Confirmed findings" are
   verified (they repeat survivors from the ledger). Each theme's **Summary** and
   **Caveats** paragraphs are the researcher's unverified notes and include statements no
   survivor supports; its "Refuted claims" lists are claims that failed. For detail the
   guide compressed, go to the ledger and the source text instead.

## Join keys (for agents)

- **Guide claim → primary source text:** the guide cites by key (e.g. `[developers-google1]`); resolve it in
  [`sources/INDEX.md`](sources/INDEX.md) to a `source-NN.md` file.
- **Guide key → the claims behind it:** take the survivors where `sourceKey == key` (primary
  support), **plus** the survivors whose `allSourceUrls` contains that key's URL (from
  `sources/INDEX.md` or `sources.json`) — secondary support. Use both: some keys the guide cites
  (e.g. `developers-cloudflare`, `eur-lex-europa`, `developers-google8`, `indexnow`, `arxiv1`,
  `arxiv2`, `help-openai1`) are no survivor's `sourceKey` and back claims only through `allSourceUrls`. The
  `Claims` count in `sources/INDEX.md` counts both kinds. Three keys back no survivor at all; the
  guide's Sources section names them.
- **Ledger claim → source file:** `claim.sourceId` is the `source-NN` id directly, and
  `claim.sourceKey` is that source's citation key.
- **Ledger claim ↔ source ↔ URL:** join on `sourceUrl` (primary) or any entry of `allSourceUrls`,
  or via `sourceId` / `sourceKey` in [`sources/sources.json`](sources/sources.json).
