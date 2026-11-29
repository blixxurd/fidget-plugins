# Search log: llms.txt & emerging standards

Theme slug: `llms-txt-and-standards` · Researched 2026-11-27 · Claims: [`../claims/llms-txt-and-standards/claims.json`](../claims/llms-txt-and-standards/claims.json)

Pages were fetched with `curl` and converted to plain text so each quote could be checked. Every `evidence` string in `claims.json` was matched against the fetched text of its first source, ignoring whitespace. Where a query held a person's name, the name is shown here as `[author]`.

## Direct fetches (primary sources, named by the brief)

| Source | Used for |
|---|---|
| https://llmstxt.org/ (and its Markdown twin https://llmstxt.org/index.md) | llms.txt v2 format, location rules, purpose vs robots.txt, AI labs' own files |
| https://llmstxt.org/changes.html | Publication date (Sept 2024) and the v2 changes (Aug 2026) |
| https://datatracker.ietf.org/wg/aipref/about/ | aipref charter, scope, out-of-scope list, Aug 2026 milestones |
| https://datatracker.ietf.org/wg/aipref/documents/ | Current WG drafts: attach-05 (2026-08-18), vocab-08 (2026-09-13), both "I-D Exists / WG Document" |
| https://www.ietf.org/archive/id/draft-ietf-aipref-vocab-08.html (and .txt) | Vocabulary categories (train-ai, ai-use, search), consensus note, combining rule |
| https://www.ietf.org/archive/id/draft-ietf-aipref-attach-05.html (and .txt) | Content-Usage HTTP header and robots.txt rule |
| https://rslstandard.org/, /rsl, /about, /press, /guide/what-is-rsl | RSL 1.0 spec status, discovery mechanisms, usage tokens, supporters |
| https://rslstandard.org/press/rsl-1-specification-2025 | RSL 1.0 publication date (Dec 10, 2025) and announced supporters |
| https://rslstandard.org/press/rsl-standard | RSL launch (Sept 2025), read for context |
| https://blog.cloudflare.com/content-signals-policy/ | Content Signals Policy launch, signal definitions, "not technical countermeasures" |
| https://contentsignals.org/ | Rejected as a quote source (see below) |
| https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/ | TDMRep status (Community Group report), tdmrep.json, processing priority |

## Web searches run

1. `llms.txt OpenAI OR Anthropic OR Perplexity documentation crawler uses llms.txt 2026`: only secondary SEO blogs, which disagree. No vendor documentation saying a crawler reads third-party llms.txt.
2. `aipref Content-Usage robots.txt crawler support Google 2026`: led to the October 30, 2026 shared training-token announcements and the attach drafts.
3. `Really Simple Licensing RSL AI company adopts honors license 2026`: press coverage only. No AI-lab adoption found, and 2025 secondary coverage says none had agreed.
4. `site:developers.google.com search blog 2026 AI preferences robots.txt training opt-out`: found the Search Central blog post URL (it came up through secondary coverage).
5. `"Your content, your choice: clearer preferences for training and grounding" Bing blog`: found the Bing blog URL.
6. `OpenAI "Making it easier for websites to express AI training preferences"`: found the OpenAI announcement URL.
7. `mailarchive.ietf.org ai-control draft-[author]-aipref-training-preference-signal-00 Anthropic "already started implementing"`: the mail-archive message was not found as fetchable text.
8. `llms.txt site:docs.claude.com OR site:docs.anthropic.com OR site:platform.openai.com OR site:docs.perplexity.ai OR site:developers.openai.com`: found only the vendors' own published llms.txt files. No page saying their systems consume other sites' files.
9. `Cloudflare Content Signals 2026 aipref Content-Usage crawler honors content-signal`: led to the Content Signals IETF draft and the current Cloudflare docs. No primary list of crawlers that honor Content-Signal.
10. `TDMRep tdmrep.json crawler support AI provider honors 2026`: no primary source documents an AI crawler honoring TDMRep.

## Follow-up fetches (primary sources found by searching)

| Source | Used for |
|---|---|
| https://developers.google.com/search/docs/appearance/ai-features | "No AI text files needed" for AI Overviews / AI Mode |
| https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt | Lighthouse llms.txt audit (missing file = N/A) |
| https://developers.google.com/search/blog/2026/10/ai-training-control | Google's Oct 30, 2026 shared-token plan; mapping to Google-Extended |
| https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers | Google "intends to support … in early 2027" note |
| https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/ | Microsoft start date (Feb 1, 2027) and NoArchive/NoCache cutoff (Mar 1, 2027) |
| https://openai.com/index/helping-websites-express-ai-training-preferences/ | OpenAI will honor the signal; implementation "in the coming months" |
| https://www.ietf.org/archive/id/draft-[author]-aipref-training-preference-signal-01.html | `__usage_ai-training` policy-token mechanics; wildcard groups don't match |
| https://datatracker.ietf.org/doc/draft-[author]-aipref-contentsignals/ | Content Signals IETF draft: expired, individual, no formal standing |
| https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/ | Current Content Signals docs (Nov 2026), content-use (`use=`) extension in testing |

## Sources read but not cited as evidence (rejected or context only)

- **https://contentsignals.org/**: the page renders entirely in client-side JavaScript, so a skeptic fetching it gets no quotable text. Its meta description now calls it "An up-to-date guide to the IETF's proposed new AI Preferences (aipref)". The Cloudflare blog and docs were cited instead.
- **https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/** (secondary): useful for finding the four Oct 30, 2026 announcements and the only report of Anthropic's implementation status. Every claim cites the primary pages instead. The Anthropic statement stays a caveat because the IETF mail archive could not be fetched as text.
- **https://mailarchive.ietf.org/arch/search/** (ai-control list): renders in JavaScript and returned no message text, so it could not be verified.
- **https://lists.w3.org/Archives/Public/public-tdmrep/2026Feb/0000.html**: a forwarded paper announcement with nothing on crawler adoption of TDMRep. Not relevant.
- **Ahrefs, GreenGeeks, Rework, dev.to, Wix AI Search Lab, Search Engine Land and similar SEO blogs on llms.txt**: secondary sources that conflict with each other (especially on Perplexity). No primary vendor confirmation exists, so none were used.
- **TechCrunch, The Register, Engadget, TechSpot, TechTarget on RSL**: secondary press. The 2025 reports that no AI company had agreed to RSL terms are noted only as a caveat.
- **ScrapingBee, Lumar, ustechautomations on TDMRep**: secondary sources, and their claim that the GPAI Code of Practice commits signatories to TDM reservations was not checked against the Code itself. Not used.
- **seroundtable, gracker.ai, unite.ai, relevantaudience, ctol.digital, rightblogger** (coverage of the Oct 2026 announcements): secondary. Superseded by the primary Google, Bing and OpenAI pages.
- **https://datatracker.ietf.org/wg/aipref/documents/ related drafts** (five individual drafts on realtime bindings, earmarking, compliance, grant binding and parameters): individual drafts outside this theme's practical scope. Not researched.

## Not covered (see `caveats` in claims.json)

- Primary vendor documentation (OpenAI, Anthropic, Google, Microsoft, Perplexity) on consuming third-party llms.txt: none found.
- Anthropic's implementation status for the shared training token: secondary source only.
- Any major AI crawler honoring RSL, Content-Signal or TDMRep: no primary evidence found.
- The EU GPAI Code of Practice text on machine-readable opt-outs: out of scope.
