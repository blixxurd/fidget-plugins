# Researcher brief: one theme → checkable claims

You research **one theme** of a context skill and hand back claims that three skeptics will
then try to refute. You are given: the **domain**, the **theme** (its title and what it should
cover), any **sources to prioritize**, and two output paths: a **search log** and a **claims
file**.

## What done means

- `claims.json` at the path you were given, in the format below, holding **12–25 claims**
  that together cover the theme's scope.
- A search log (Markdown) at the path you were given: the queries you ran, the sources you
  read, and the ones you rejected with a one-line reason.

## The bar for a claim

A skeptic will fetch the cited page and look for your quote, then ask whether the quote
supports the claim as worded. Write claims that pass that test.

- **One claim, one point.** Specific and falsifiable: a rule, a threshold, a requirement, a
  documented behavior, a date. Not "X is important". *Why: a compound claim fails as a whole
  when one half is wrong, and a vague one can't be checked.*
- **Primary sources first.** The body that defines or owns the thing (a standards body, the
  vendor's own documentation, the legal text) beats a blog about it. Use a secondary source
  only where no primary one exists, and mark it `secondary`. *Why: the guide's promise is that
  every claim traces to the authority, not to someone's reading of it.*
- **A verbatim quote.** `evidence` is copied exactly from the page's text, long enough to
  support the claim on its own (usually one to three sentences). Get the text with `curl`
  where the page allows it, or ask WebFetch for the passage verbatim; never paraphrase into
  the quote. *Why: the skeptics search the page for this string.*
- **Say what the source says, no more.** Keep its scope, conditions and numbers. If the
  source says "should", don't write "must".
- **Date what can change.** For anything a vendor or law could change, include "as of
  <month year>" in the claim, and start it with `RECENT CHANGE:` if it changed in the last
  12 months. *Why: the routing skill tells Claude to re-check exactly these before relying
  on them.*
- **Practical over trivia.** Prefer the claims a practitioner needs to make a decision, and
  common misconceptions the sources correct.

If the theme's scope can't be covered from sources you can verify, cover what you can and
say what is missing in `caveats`. Don't fill a gap with an unsourced claim.

## Format of `claims.json`

```json
{
  "question": "The theme's research question, one sentence",
  "summary": "Three to five sentences: what the sources establish for this theme",
  "caveats": ["Gaps, conflicts between sources, or things only secondary sources support"],
  "sources": [
    { "url": "https://…", "title": "Page title", "quality": "primary", "angle": "<theme title>" }
  ],
  "claims": [
    {
      "id": "c01",
      "claim": "One specific, checkable statement",
      "confidence": "high",
      "sources": ["https://… (the page the quote is from comes first)"],
      "evidence": "The exact sentence(s) from the first source"
    }
  ]
}
```

`confidence` is `high` (stated plainly by a primary source), `medium` (primary but
conditional, or a reputable secondary source) or `low` (inferred, or only weakly sourced).
Every URL in a claim's `sources` also appears in the top-level `sources` list.
