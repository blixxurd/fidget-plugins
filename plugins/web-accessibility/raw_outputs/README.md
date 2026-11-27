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
3. **`claims/verified-claims.json`** — the claim ledger: a `$comment`, `survivors` (192) and
   `dropped` (8). A claim survived only if fewer than 2 of 3 skeptics refuted it. The
   **heavy** artifact — load it for claim-level provenance, not a quick read. Its fields are
   listed under [Ledger fields](#ledger-fields) below. The receipts behind it are in `claims/<theme>/`:
   the researcher's `claims.json`, each skeptic's `votes-N.json` with a reason per vote, and
   the tallied `report.json`.
4. **`synthesis/`** — `findings-digest.md`, the granular per-claim digest the guide is
   written from.

## Ledger fields

Every entry in `survivors[]` has all eleven of these fields:

| Field | Type | What it holds |
|-------|------|---------------|
| `id` | string | Claim id, `claim-000`… |
| `text` | string | The claim as worded for the guide |
| `topic` | string | The guide section it belongs to; equals a section `title` in [`../index.json`](../index.json) |
| `confidence` | string | `high` or `medium`; the guide flags every medium-confidence claim where it uses one |
| `sourceId` | string | The `source-NN` id of the claim's main source (file `sources/source-NN.md`) |
| `sourceKey` | string | That source's citation key, the same key the guide cites (e.g. `w352`) |
| `sourceUrl` | string | That source's URL |
| `allSourceUrls` | string[] | Every source URL the claim is attributed to; the first is always `sourceUrl`, any others also back the claim (all are indexed in `sources/INDEX.md`) |
| `sourceQuote` | string | The supporting passage from the source |
| `vote` | string | The tally, `0 of 3 refuted` or `1 of 3 refuted` |
| `verification` | string | One-line description of the check and its outcome |

Entries in `dropped[]` have a different, smaller shape: `text`, `topic`, `sourceUrl`, `vote`
(`2 of 3 refuted` or `3 of 3 refuted`), `reasons` (one string per skeptic) and `verification`.
They carry **no** `id`, `confidence`, `sourceId`, `sourceKey`, `allSourceUrls` or `sourceQuote`;
reach their source by joining `sourceUrl` to `url` in [`sources/sources.json`](sources/sources.json).
Dropped claims are kept for transparency only; nothing in the guide or samples rests on them.

## Join keys (for agents)

- **Guide citation → ledger survivors:** a guide citation such as `[w352]` joins to every survivor
  whose `sourceKey` is `w352` (the claims it is the main source for). For the wider set, also take
  survivors whose `allSourceUrls` contains that key's URL; the claim count in
  [`sources/INDEX.md`](sources/INDEX.md) counts this wider set.
- **Guide citation → primary source text:** resolve the key in [`sources/INDEX.md`](sources/INDEX.md)
  (or `key` in [`sources/sources.json`](sources/sources.json)) to a `source-NN.md` file.
- **Ledger survivor → source file:** `sourceId` is the `source-NN` id directly; `sourceKey` is
  the same source's citation key.
- **Ledger entry ↔ source ↔ URL:** join `sourceUrl` (or any entry of `allSourceUrls`) to `url` in
  [`sources/sources.json`](sources/sources.json). This is the only join for `dropped[]` entries.
- **Ledger survivor → guide section:** `topic` equals the section's `title` in
  [`../index.json`](../index.json), which gives its `#sN` anchor.
