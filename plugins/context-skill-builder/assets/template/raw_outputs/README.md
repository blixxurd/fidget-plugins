# raw_outputs/ — the research evidence

The raw material the guide was built from. Treat it as **read-only evidence**: the
synthesized, human-readable product lives in [`../docs/GUIDE.md`](../docs/GUIDE.md). Come
here to verify a claim against its primary source, or to mine detail the guide compressed.

## The pipeline (how these files relate)

```
search/        →   sources/        →   claims/              →   synthesis/
research           fetched             verified-claims.json      findings-digest.md
angles, raw        source pages        claims, 3-vote            (the digest the
web-search dumps   (full text)         adversarial verify        guide is written from)
```

1. **`search/`** — one Markdown dump per research angle. Raw results before filtering.
2. **`sources/`** — full extracted text of every fetched primary source (`source-00.md`…),
   each with a title + URL + retrieval note in its header. **Start with
   [`sources/INDEX.md`](sources/INDEX.md)** — it crosswalks every source file to its
   citation key, URL, and claim count. Machine-readable twin: [`sources/sources.json`](sources/sources.json).
3. **`claims/verified-claims.json`** — the claim ledger: `survivors` + `dropped`. Each claim
   carries `id`, `text`, `topic`, `sourceId` (→ a `sources/source-NN.md`), `sourceUrl`,
   `sourceQuote`, and the adversarial vote counts. A claim survived only if fewer than 2 of
   3 skeptics refuted it. The **heavy** artifact — load it for claim-level provenance, not a
   quick read. The receipts behind it are in `claims/<theme>/`: the researcher's
   `claims.json`, each skeptic's `votes-N.json` with a reason per vote, and the tallied
   `report.json`.
4. **`synthesis/`** — `findings-digest.md`, the granular per-claim digest the guide is
   written from.

## Join keys (for agents)

- **Guide claim → primary source text:** the guide cites by key `[ex]`; resolve it in
  [`sources/INDEX.md`](sources/INDEX.md) to a `source-NN.md` file.
- **Ledger claim → source file:** `claim.sourceId` is the `source-NN` id directly.
- **Ledger claim ↔ source ↔ URL:** join on `sourceUrl`, or via `sourceId` in
  [`sources/sources.json`](sources/sources.json).
