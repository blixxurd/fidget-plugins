# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget
- **Citation key:** [developers-google]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Crawl budget is a large-site concern only — roughly 1M+ unique pages changing weekly, or 10k+ pages changing daily (plus sites with many 'Discovered - currently not indexed' URLs); most smaller sites should not attempt to manage it. Budget is set by two factors: the crawl capacity limit (max parallel connections plus fetch delay, which rises with fast server responses and falls with slow responses or errors) and crawl demand (driven by perceived inventory, popularity, and staleness).
  - **Quote:** “Google's crawl-budget guide states verbatim in 'Who should read this guide': 'Large sites (1 million+ unique pages) with content that changes moderately often (once a week)' and 'Medium or larger sites (10,000+ unique pages) with very rapidly changing content (daily),' calling these rough estimates. It defines crawl capacity limit as 'the maximum number of simultaneous parallel connections... as well as the time delay between fetches' (up with fast responses, down with slow/errors) and crawl demand via 'perceived inventory,' 'popularity,' and 'staleness.' Merges claims 0 and 1 (both 3-0). Caveat: claim 0's word 'only' omits Google's third qualifying category (many 'Discovered - currently not indexed' URLs).”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Concrete crawl-budget optimizations Google recommends: block unimportant pages with robots.txt disallow (NOT noindex, since Googlebot must still fetch a noindex page and then drop it, wasting crawl time); return 404/410 for permanently removed pages; eliminate soft 404s; avoid long redirect chains; consolidate duplicate content; and keep sitemaps current with the <lastmod> tag.
  - **Quote:** “The guide says 'Don't use noindex, as Google will still request, but then drop the page when it sees a noindex' and recommends blocking unimportant pages via robots.txt. It also lists near-verbatim: 'Return a 404 or 410 status code for permanently removed pages,' 'Eliminate soft 404 errors,' 'Avoid long redirect chains,' 'Consolidate duplicate content,' and 'Keep your sitemaps up to date... include the <lastmod> tag.' Merges claims 2 and 3 (both 3-0). Note: robots.txt disallow prevents crawling but does not guarantee non-indexing.”
  - **Verification:** deep-research 3-vote (survived)
