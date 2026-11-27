# Search log: What AI systems read: rendering, structured data & content

Theme slug: `what-ai-systems-read`
Researched: 2026-11-27
Author: Fidget Softworks, LLC

Output: `raw_outputs/claims/what-ai-systems-read/claims.json` (25 claims, 14 sources: 13 primary, 1 secondary). A script checked every `evidence` string against the whitespace-normalized text of the page it cites before writing the file.

## Method

Pages were fetched with `curl` and converted to plain text locally, then quotes were copied from that text. WebSearch was used only to find candidate sources. Where a page could not be fetched as text, it was rejected rather than paraphrased.

## Queries run

1. Direct fetches of the priority sources named in the brief (Google AI features page, structured data guidelines, helpful content page, JavaScript SEO basics, Vercel/MERJ AI crawler study, GEO paper on arXiv).
2. Link-following from the Google AI features page sidebar to the newer generative AI pages (`ai-optimization-guide`, `gen-ai-attribution-factuality`, `gen-ai-controls`, `using-gen-ai-content`).
3. Link-following from the Search Central blog archive to the 2026 posts on Googlebot byte limits and on the new generative AI optimization guide.
4. Search Central documentation updates log, searched for "file size", "generative AI control" and "Optimizing" to date changes.
5. Vendor crawler docs (OpenAI bots page, Anthropic crawler help article, Perplexity bots guide), searched for "JavaScript" and "render".
6. WebSearch: `Bing Webmaster blog optimizing content for AI search answers Copilot structured data`
7. WebSearch: `OpenAI OR Anthropic OR Perplexity documentation crawler "JavaScript" rendering server-side content AI search 2026`
8. Direct fetch of llmstxt.org, the Bing Webmaster Guidelines and Google's third-party SEO advice page.

## Sources read and used

| Source | Quality | Used for |
|---|---|---|
| https://developers.google.com/search/docs/appearance/ai-features (last updated 2025-12-10) | primary | No extra requirements for AI Overviews and AI Mode, snippet eligibility |
| https://developers.google.com/search/docs/fundamentals/ai-optimization-guide (last updated 2026-07-10, published 2026-05-15) | primary | JavaScript processing, structured data not required, non-commodity content, fan-out spam, AEO/GEO "mythbusting" (llms.txt, chunking, third-party tools) |
| https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality (added 2026-11-24) | primary | Search Console generative AI inclusion requirement |
| https://developers.google.com/search/docs/appearance/structured-data/sd-policies | primary | Structured data must match visible content |
| https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics | primary | "not all bots can run JavaScript" |
| https://developers.google.com/search/docs/crawling-indexing/googlebot (last updated 2026-02-03) | primary | 2MB fetch limit |
| https://developers.google.com/search/blog/2026/03/crawler-blog-post | primary | Supporting source for the 2MB limit and how rendering handles it |
| https://developers.google.com/search/updates | primary | Dates of documentation changes (2MB clarification on 2026-02-03; optimization guide on 2026-05-15; attribution/controls pages on 2026-11-24) |
| https://developers.google.com/search/blog/2026/05/a-new-resource-for-optimizing | primary | Publication date of the optimization guide |
| https://vercel.com/blog/the-rise-of-the-ai-crawler (December 2024) | secondary (vendor study, Vercel with MERJ) | Which AI crawlers render JavaScript |
| https://arxiv.org/html/2311.09735v3 and https://arxiv.org/abs/2311.09735 | primary | GEO paper setup, results, Perplexity test, limitations |
| https://llmstxt.org/ | primary (for what the proposal says about itself) | llms.txt is a proposal |
| https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers | primary (Microsoft's own guidance, but an advertising blog post) | Microsoft counterpoint on schema and hidden content |

## Sources read but not cited in claims

- https://developers.google.com/search/docs/fundamentals/creating-helpful-content: read; content quality questions are general rather than about AI features. The non-commodity guidance from the optimization guide covers the same ground more specifically.
- https://developers.google.com/search/docs/fundamentals/using-gen-ai-content: read; covers AI-generated content on a site and scaled content abuse. The claim limit of 25 was used for more central points.
- https://developers.google.com/search/docs/fundamentals/gen-ai-controls: read; it covers crawler and opt-out controls, which belong to the controls theme rather than this one.
- https://developers.google.com/search/docs/appearance/structured-data/generate-structured-data-with-javascript: read; it warns that dynamically generated Product markup can make Shopping crawls less frequent and less reliable. Dropped to stay within 25 claims; still a good candidate.
- https://developers.google.com/search/blog/2025/05/succeeding-in-ai-search (May 2025): read; superseded by the May 2026 optimization guide, which says the same things more specifically.
- https://vercel.com/blog/how-google-handles-javascript-throughout-the-indexing-process (Vercel with MERJ, July 2024, vendor study): read. It reports that 100% of HTML pages in more than 100,000 Googlebot fetches were fully rendered, with a median rendering delay of 10 seconds. Dropped to stay within 25 claims, because Google's own docs cover Google's rendering.
- https://platform.openai.com/docs/bots: read; documents OAI-SearchBot, GPTBot and ChatGPT-User, but says nothing about JavaScript rendering.
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler: read; documents ClaudeBot, Claude-User and Claude-SearchBot, but says nothing about rendering.
- https://docs.perplexity.ai/guides/bots: read; documents PerplexityBot and Perplexity-User, but says nothing about rendering.

## Rejected

- https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a: the page renders client-side, so curl and WebFetch returned only the title. Its text could not be quoted.
- https://developers.google.com/search/docs/fundamentals/third-party-seo-advice: the fetch returned no body text in the expected place. The optimization guide's own reference to it was used instead.
- https://help.openai.com/en/articles/12627856-publishers-and-developers-faq: the URL now serves an unrelated retirement notice for a different product, so it is not a usable source.
- Third-party SEO and GEO vendor blogs from WebSearch (for example dev.to posts, texta.ai, prerender.io, searchviu.com, salt.agency, gofishdigital.com, contently.com): these are secondary at best. Several make unsourced claims, such as figures for Perplexity's JavaScript execution time or "structured data raises Copilot citation probability by about 40%". None traced to a primary source, so none were used.
- Search Engine Journal and Search Engine Roundtable summaries of Microsoft and Bing guidance: secondary coverage of material that was read directly where possible.

## Gaps

- No AI vendor documents whether its crawlers or user-triggered fetchers execute JavaScript. The only evidence is the December 2024 Vercel/MERJ vendor study.
- Bing and Copilot rendering behavior could not be quoted from a primary source.
- No primary source supports common paid GEO and AEO claims beyond what the GEO paper measured. Examples are llms.txt raising AI citations, FAQ schema lifting citation rates, and fixed-percentage uplift figures.
- Whether OpenAI, Anthropic or Perplexity read JSON-LD or llms.txt is undocumented in the pages reviewed.
