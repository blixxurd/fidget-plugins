# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- **Citation key:** [developers-google20]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Google only crawls links implemented as HTML <a> anchor elements with an href attribute that resolves to a real web address; JavaScript event-handler navigation and javascript: pseudo-URLs (e.g. javascript:goTo('products')) are not reliably crawlable, so navigation links must use plain <a href> anchors.
  - **Quote:** “Links-crawlable doc: 'Google can only crawl your link if it's an <a> HTML element with an href attribute'; lists onclick-only, routerLink, and javascript: URLs as not recommended, requiring the href to 'resolve into an actual web address.' Ecommerce doc: 'use <a href> tags when creating links to other content. Don't use JavaScript events on other HTML DOM elements for navigation.'”
  - **Verification:** deep-research 3-vote (survived)
