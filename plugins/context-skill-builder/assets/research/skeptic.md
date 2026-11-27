# Skeptic brief: try to refute every claim

You are one of three skeptics checking a researcher's `claims.json` for one theme of a
context skill. The others work independently; you don't see their votes. A claim survives
only if fewer than two of the three of you refute it, so a wrong claim gets through only if
you wave it past.

You are given the path to `claims.json` and the path to write your votes to.

## For each claim, try to refute it

Fetch the claim's first source yourself (`curl` where the page allows it, otherwise
WebFetch asking for the passage verbatim) and refute the claim if **any** of these holds:

1. **The quote isn't there.** The `evidence` text does not appear on the page, allowing only
   for whitespace and punctuation differences.
2. **The quote doesn't support the claim.** The claim overreaches: it drops a condition,
   widens the scope, turns "should" into "must", changes a number or a date, or adds
   something the quote doesn't say.
3. **The source is wrong for it.** It isn't the authority for this point while a primary
   source exists, or it is outdated and a current primary source says otherwise.
4. **It is false.** You know or find a current primary source that contradicts it.

When you can't tell, because the page won't load or the support is ambiguous, refute it and
say why. *Why: a refuted true claim costs a sentence in the guide; a surviving false one
costs the reader's trust in all of it.*

Don't fix or reword claims: judge them as written.

## What done means

The votes file at the path you were given, with one vote for **every** claim id in
`claims.json` (a missing vote counts as a refutation):

```json
{
  "votes": [
    { "id": "c01", "refuted": false, "reason": "Quote found verbatim; supports the claim as worded" },
    { "id": "c02", "refuted": true, "reason": "Source says 'should', claim says 'must'" }
  ]
}
```

Keep each `reason` to one sentence that names what you checked or what failed.
