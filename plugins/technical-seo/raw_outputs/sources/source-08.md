# developers.google.com

- **URL:** https://developers.google.com/search/blog/2024/12/crawling-december-resources
- **Citation key:** [developers-google8]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Page resources (JavaScript, CSS, images, video) consume the crawl budget of the hostname hosting them, in addition to the HTML's own budget — so hosting resources on a separate hostname/CDN shifts that load. Google's Web Rendering Service caches resources for up to 30 days, and this cache TTL ignores HTTP Cache-Control directives, which helps preserve crawl budget.
  - **Quote:** “Google's 'Crawling December' blog (Dec 2024) states: 'Crawling the resources needed to render a page will chip away from the crawl budget of the hostname that's hosting the resource,' and recommends hosting resources on a separate hostname to shift crawl-budget concerns. It also states: 'The time to live of the WRS cache is unaffected by HTTP caching directives; instead WRS caches everything for up to 30 days, which helps preserve the site's crawl budget.' Merges claims 22 and 23 (both 3-0). Source is an official Google engineering blog (slightly lower tier than core docs but primary).”
  - **Verification:** deep-research 3-vote (survived)
