# Search log: Controlling AI access (access-controls)

Researched 2026-11-27 by Fidget Softworks, LLC. Pages were fetched with `curl` and converted to
plain text; every `evidence` quote in `claims/access-controls/claims.json` was checked
programmatically against that text (whitespace-normalized) before writing.

## Queries run

| Query | Tool | What it turned up |
| --- | --- | --- |
| `Cloudflare "AI Crawler and Agent access policies" default new domains Allow changelog 2026` | WebSearch | Cloudflare changelog entry of 2026-07-01, the 1 July 2026 blog post, and secondary coverage (Help Net Security, DEV, Medium) |

Everything else came from direct fetches of known primary URLs and of links found inside them
(for example, the Google-Extended page linked to the October 2026 Search Central blog post and to
the Search Console help page for the Search generative AI control).

## Sources read and used

| Source | URL | Used for |
| --- | --- | --- |
| RFC 9309 (text) | https://www.rfc-editor.org/rfc/rfc9309.txt | Not access authorization; `*` group fallback. Also read: 4xx/5xx handling, 24h cache, 500 KiB limit (not turned into claims, to stay within 25) |
| RFC 9309 (HTML) | https://www.rfc-editor.org/rfc/rfc9309.html | Read, then cited the .txt because the HTML carries pilcrow anchors that break exact-quote matching |
| Google-Extended overview | https://developers.google.com/crawling/docs/google-extended | Scope; no effect on Search; mentions/links caveat; early-2027 shared signal note (updated 2026-11-24) |
| Google common crawlers | https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers | Google-Extended has no separate user agent; same early-2027 note (updated 2026-11-24) |
| Google Search Central blog, 30 Oct 2026 | https://developers.google.com/search/blog/2026/10/ai-training-control | Shared AI training control based on IETF AIPREF; policy token treated as Google-Extended disallow |
| Search Console Help: Search generative AI control | https://support.google.com/webmasters/answer/16908024 | Rolled out worldwide 31 Aug 2026; Exclude effect; no effect on training |
| Robots meta tag specifications | https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag | nosnippet and max-snippet effect on AI Overviews/AI Mode; data-nosnippet; X-Robots-Tag; robots.txt-blocked pages hide meta rules (updated 2026-03-24) |
| AI features and your website | https://developers.google.com/search/docs/appearance/ai-features | Googlebot robots.txt is the Search control; preview controls (updated 2025-12-10) |
| Google user-triggered fetchers | https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers | Generally ignore robots.txt; Google-Agent, Gemini Notebook (updated 2026-11-23) |
| Google special-case crawlers | https://developers.google.com/crawling/docs/crawlers-fetchers/google-special-case-crawlers | Read for context; no claim |
| Robots.txt introduction (Google) | https://developers.google.com/search/docs/crawling-indexing/robots/intro | Read; "not a mechanism for keeping a page out of Google" not used (general SEO, out of AI scope) |
| OpenAI crawlers | https://developers.openai.com/api/docs/bots | OAI-SearchBot vs GPTBot independence; ChatGPT-User and robots.txt |
| Perplexity crawlers | https://docs.perplexity.ai/docs/resources/perplexity-crawlers | Perplexity-User generally ignores robots.txt; PerplexityBot not used for training |
| Anthropic crawler help article | https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler | ClaudeBot / Claude-User / Claude-SearchBot; general training signal from 30 Oct 2026; ClaudeBot rules take priority |
| About Applebot | https://support.apple.com/en-us/119829 | Applebot-Extended is a control token, not a crawler |
| Cloudflare blog, 1 July 2026 | https://blog.cloudflare.com/content-independence-day-ai-options/ | Search/Agent/Training taxonomy; announced 15 Sep 2026 defaults |
| Cloudflare blog, 1 July 2025 | https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation/ | Original "block AI crawlers by default" announcement; kept as context only (superseded) |
| Cloudflare AI Crawler and Agent access policies | https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/ | Policy actions; Bot Preference Sync; current new-domain default stated as Allow (updated 2026-11-02) |
| Cloudflare managed robots.txt | https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/ | Content Signals Policy (search, ai-input, ai-train) prepended to robots.txt; context only |
| Cloudflare bots changelog | https://developers.cloudflare.com/bots/changelog/ | 2026-07-01 entry confirming the 15 Sep 2026 defaults |
| Cloudflare AI Crawl Control changelog | https://developers.cloudflare.com/ai-crawl-control/changelog/ | Checked for a later reversal of defaults; none found |
| Cloudflare pay per crawl | https://developers.cloudflare.com/ai-crawl-control/features/pay-per-crawl/what-is-pay-per-crawl/ | HTTP 402 flow; Merchant of Record; beta |
| Directive (EU) 2019/790, Official Journal text via EU Publications Office | https://publications.europa.eu/resource/cellar/214471fe-786e-11e9-9f05-01aa75ed71a1.0006.03/DOC_1 | Article 4(3); recital 18 read |
| Regulation (EU) 2024/1689 (AI Act), Official Journal text via EU Publications Office | https://publications.europa.eu/resource/cellar/dc8116a1-3fe6-11ef-865a-01aa75ed71a1.0006.03/DOC_1 | Article 53(1)(c); recitals 105-106 read |
| GPAI Code of Practice page | https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai | Published 10 July 2025; voluntary tool; signatory process |
| GPAI Code of Practice, Copyright chapter (PDF) | https://ec.europa.eu/newsroom/dae/redirection/document/118115 | Measures 1.2 and 1.3 (robots.txt per RFC 9309; search-engine indexing encouragement) |
| TDMRep final community group report | https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/ | tdm-reservation values; well-known file, header, HTML meta; processing priority; not a W3C Standard |

## Sources rejected

| Source | Reason |
| --- | --- |
| https://eur-lex.europa.eu/eli/dir/2019/790/oj/eng and the EUR-Lex TXT/HTML URLs for 32019L0790 and 32024R1689 | Returned an HTTP 202 bot challenge with no body to curl and WebFetch; the same Official Journal text was taken from the Publications Office Cellar instead (EUR-Lex ELI URLs kept in `sources` as pointers) |
| https://www.helpnetsecurity.com/2026/07/02/cloudflare-ai-crawler-controls/ | Secondary coverage of a Cloudflare change that Cloudflare's own blog and changelog document |
| https://dev.to/breachprotocol/cloudflare-now-lets-any-site-allow-search-crawlers-while-blocking-ai-agents-and-training-bots-39oj | Secondary blog post |
| Medium posts on Cloudflare blocking AI bots by default | Secondary; one claims the change reaches existing free customers, which Cloudflare's own pages do not say |
| https://engadget.com/2207360/cloudflare-will-filter-out-web-crawler-that-serve-ai-companies | Secondary news coverage |

## Notes for the skeptics

- The RFC is cited as the `.txt` version; quotes there span line breaks, so match with
  whitespace normalized.
- Several quotes contain typographic apostrophes (U+2019) copied from the page, for example in
  the Search Console help page ("we’ve"), OpenAI ("ChatGPT’s"), Anthropic ("doesn’t") and the
  Cloudflare blog ("we’ll").
- The GPAI Copyright chapter is a PDF; its text extraction hyphenates some words across lines
  ("stateof-the-art"), so the quoted passage was chosen to avoid those breaks.
