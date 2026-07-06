# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/block-indexing
- **Citation key:** [developers-google2]
- **Quality:** primary
- **Angle/theme:** Primary documentation — Google Search Central
- **Retrieval:** Enriched via WebFetch 2026-07-06 (key primary text extracted below).

---

## noindex — implementation and the crawlability requirement

- "When Googlebot crawls that page and extracts the tag or header, Google will drop that page entirely from Google Search results."
- Meta tag: `<meta name="robots" content="noindex">` (or `name="googlebot"`). HTTP header: `X-Robots-Tag: noindex`, which "can be used for non-HTML resources, such as PDFs, video files, and image files."
- **Crawlability requirement:** "For the `noindex` rule to be effective, the page or resource **must not** be blocked by a robots.txt file, and it has to be otherwise accessible to the crawler."
- **Blocked + noindex is self-defeating:** "If the page is blocked by a robots.txt file or the crawler can't access the page, the crawler will never see the `noindex` rule, and the page can still appear in search results, for example if other pages link to it."
