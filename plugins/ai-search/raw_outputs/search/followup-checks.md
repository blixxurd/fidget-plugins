# Search log: Follow-up checks (followup-checks)

A follow-up round on three gaps in the guide: what Common Crawl says its data is used for, Meta-WebIndexer,
and keyword stuffing's per-metric results in the GEO paper's Perplexity.ai evaluation. Researched 2026-11-27.
Pages were fetched live with `curl` (desktop browser User-Agent) and converted to text. A script checked every
evidence quote in `raw_outputs/claims/followup-checks/claims.json` as a substring of the whitespace-normalized
page text; all 8 matched (c08 in two parts joined by "…").

## Queries run

| Query / action | Tool | Result |
|---|---|---|
| Fetch commoncrawl.org/ccbot | curl | Read. Covers user agent, robots.txt, reverse DNS and the IP JSON. No mention of AI or model training |
| Fetch commoncrawl.org/faq | curl | Read. "What is Common Crawl?" (research and analysis) and "What can you do with Common Crawl data?" (translation, trends, disease tracking). No mention of AI or model training. Used for c02 |
| Fetch commoncrawl.org/ (home) and /overview | curl | Read. Describes an open repository "used by anyone" and the corpus formats. No AI-training statement |
| Fetch commoncrawl.org/about | curl | Read. Overview ("one of the most widely used sources of training data for large language models") and a "Role in AI Development" section. Used for c01 |
| Fetch commoncrawl.org/terms-of-use | curl | Read. Section 9 indemnity covers use of crawled content "for the purpose of developing, training, or deploying AI Systems". Noted in caveats, no claim |
| Fetch commoncrawl.org/blog/common-crawl-foundation-opt-out-registry | curl | Read (September 17, 2025). Describes research uses and the Opt-Out Ledger. No AI-training statement; not used |
| Fetch commoncrawl.org/ai-agent, /research-papers, /get-started, /use-cases | curl | Chatbot experiment page, paper list, how-to, and a redirect to cc-examples. None states what the data is used for in Common Crawl's own words; not used. /opt-out-registry returned 404 |
| "Common Crawl about \"training data for large language models\" commoncrawl.org" | WebSearch | Confirmed the About page; other results were third-party (see Rejected) |
| Fetch developers.facebook.com/documentation/sharing/webmasters/web-crawlers | curl | Read live ("Updated: May 21, 2026"). Matches the earlier copy in source-09. Used for c03–c05 |
| Fetch the same URL with a plain curl User-Agent (Markdown variant) and the former /docs/ path | curl | Both return the Markdown version. The Meta-WebIndexer text is identical apart from the apostrophe encoding |
| "\"Meta-WebIndexer\" robots.txt site:facebook.com OR site:meta.com" | WebSearch | Only Meta's crawler page is official. The rest are third-party bot directories (see Rejected) |
| Wayback CDX listing and copies of developers.facebook.com/docs/sharing/webmasters/web-crawlers/ (July 2025–January 2026) | curl | The October 9, 2025 copy already lists Meta-WebIndexer, with a different UA URL suffix. The July and September 2025 copies hold no crawler list. Used only for dating, in caveats |
| Fetch arxiv.org/abs/2311.09735 | curl | Read. v3 (June 28, 2024) is the latest version |
| Fetch arxiv.org/html/2311.09735v3 | curl | Read. Table 5 (§6, Perplexity.ai), Table 7 (Appendix C.1) and the metric definitions (§2.2.1, §3). Used for c06–c08 |
| Fetch arxiv.org/pdf/2311.09735v3, pdftotext (raw and -layout) | curl, pdftotext | Same Table 5 and Table 7 figures as the HTML. Listed as a second source on c06–c08 |

## Sources used (all primary)

- https://commoncrawl.org/about
- https://commoncrawl.org/faq
- https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- https://arxiv.org/html/2311.09735v3
- https://arxiv.org/pdf/2311.09735v3

## Rejected

- https://commoncrawl.org/ccbot: primary, but says nothing about how the data is used. Its absence of an AI-training statement is recorded in caveats
- https://commoncrawl.org/terms-of-use: primary, but about the data user's liability, not what the data is used for. Noted in caveats only
- Mozilla Foundation's 2024 Common Crawl report (foundation.mozilla.org, mozillafoundation.org): a third party's account, not Common Crawl's own statement
- AWS Public Sector blog and NVIDIA developer blog posts on Common Crawl and LLM pretraining: third-party, not Common Crawl's own statement
- darkvisitors.com, knownagents.com, trakkr.ai, fingerprint.com, botcrawl.com, siteline.ai, 51degrees.com, ppc.land, pinmeto.com (Meta-WebIndexer pages): secondary, and they disagree on whether it obeys robots.txt
- web.archive.org copies of Meta's page: archival, used only to date when Meta-WebIndexer was documented, not as claim evidence
