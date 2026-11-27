# Search log: Google AI Overviews & AI Mode (google-ai-features)

Researched 2026-11-27 by Fidget Softworks, LLC. Pages were fetched with `curl` and converted
to text so claim quotes could be checked against the page text; every `evidence` string in
`claims/google-ai-features/claims.json` was checked as an exact substring of the page text, with whitespace normalized.

## Queries run

1. Direct fetch: `developers.google.com/search/docs/appearance/ai-features` (the starting point named in the brief)
2. Followed links from that page: Search Console Performance report data definitions (support.google.com/webmasters/answer/7042828), Google common crawlers (Google-Extended entry), robots meta tag specification
3. Web search: `Google Search Central blog top ways to ensure your content performs well in AI experiences on Search`
4. Web search: `Google-Extended developers.google.com does not impact inclusion in Google Search ranking signal`
5. Followed links from the newer optimization guide: Search generative AI control (answer/16908024), Generative AI performance report (answer/16984139), Google-Extended overview (developers.google.com/crawling/docs/google-extended)
6. Web search: `Search Central blog 2026 "Search generative AI" control Search Console announcement`
7. Direct fetch: Search Central blog index, to list 2025–2026 posts and find the relevant ones
8. Web search: `blog.google generative AI in Search AI Overviews rolling out everyone in the U.S. May 2024`
9. Web search: `blog.google AI Mode rolling out to everyone in the U.S. I/O 2025`

## Sources read and used (all primary)

| Source | What it gave |
|---|---|
| https://developers.google.com/search/docs/appearance/ai-features (last updated 2025-12-10) | Eligibility (indexed + snippet-eligible), "no additional requirements", query fan-out, AI Overviews often don't trigger, Performance report "Web" search type |
| https://developers.google.com/search/docs/fundamentals/ai-optimization-guide (last updated 2026-07-10) | RAG/grounding on core ranking systems, fan-out definition, Search Console inclusion requirement, llms.txt ignored, no special schema, no chunking, scaled content abuse warning for fan-out pages |
| https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag (last updated 2026-03-24) | nosnippet and max-snippet apply to AI Overviews and AI Mode as direct inputs |
| https://support.google.com/webmasters/answer/16908024 | Search generative AI control: scope, worldwide rollout as of 2026-08-31, effect of exclusion, not a ranking signal, 1–2 day propagation |
| https://support.google.com/webmasters/answer/16984139 | Generative AI performance report: impressions for AI Overviews and AI Mode, dimensions, uses Web search type data |
| https://support.google.com/webmasters/answer/7042828 | Click, impression and position rules for AI Overviews and AI Mode; follow-ups are new queries; Search Labs excluded |
| https://developers.google.com/crawling/docs/google-extended | Google-Extended doesn't affect Search inclusion or ranking; points to the Search Console control for AI Overviews/AI Mode grounding |
| https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports (2026-06-03) | Launch of the Generative AI performance reports, initially to a subset of sites |
| https://blog.google/products-and-platforms/products/search/new-opportunities-control-and-insights-for-website-owners/ (2026-06-03, updated 2026-08-31) | Announcement of the Search Console opt-out control; not a ranking signal outside these features |
| https://blog.google/products/search/generative-ai-google-search-may-2024/ (2024-05-14) | AI Overviews U.S. rollout date |
| https://blog.google/products/search/google-search-ai-mode-update/ (2025-05-20) | AI Mode U.S. rollout date, no Labs sign-up; fan-out description |

## Sources read but not cited in claims

- https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search (2025-05-21): this earlier guidance (preview controls, page experience, structured data matching visible content) is now covered by the newer optimization guide and the AI features page. I kept the newer pages as the citations.
- https://developers.google.com/search/blog/2026/05/a-new-resource-for-optimizing (2026-05-15): announces the optimization guide but says nothing the guide itself doesn't.
- https://developers.google.com/search/blog/2026/10/ai-training-control (2026-10-30): a plan to support the shared IETF AIPREF training signal in 2027. It covers AI training, not AI Overviews or AI Mode, so it belongs to a training-controls theme.
- https://developers.google.com/search/blog/2026/11/search-analytics-api-update (2026-11-16): adds branded, multimodal and multi-country filters to the API. It says nothing about AI features data in the API.
- https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers: the Google-Extended entry. I cited the dedicated Google-Extended overview page instead because it is more specific.

## Rejected sources

- searchengineland.com, searchenginejournal.com, seroundtable.com, semrush.com, ppc.land, stanventures.com and other SEO trade or vendor coverage: secondary. Primary Google pages covered the same facts.
- Engadget, TechCrunch, 9to5Google, GSMArena, Bloomberg and Android Authority rollout coverage: secondary. The blog.google launch posts were used instead.
- services.google.com "2026 SEO in AI search guide for marketers" PDF: marketing collateral, and it duplicates the Search Central guide. I did not use it.
- Localized (non-English) copies of blog.google and the help pages: duplicates of the English versions.

## Gaps

- International expansion dates for AI Overviews and AI Mode (countries and languages) were not verified from primary sources.
- Google publishes no ranking factors specific to AI features, and nothing beyond grounding and fan-out on how sources are picked inside a response.
- Clicks or CTR for AI features are not broken out in the Generative AI performance report, which shows impressions only.
- The older AI features page (2025-12-10) does not mention the Search Console control. It conflicts with the newer guide on "no additional requirements".
