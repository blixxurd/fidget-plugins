# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/url-structure
- **Citation key:** [developers-google19]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** URL best practices: use hyphens (not underscores) to separate words, use readable words in the audience's language rather than long ID numbers, trim parameters that don't change content, and use the standard '&' parameter separator (commas/semicolons/brackets are hard for crawlers to detect); Google revamped this documentation on June 18, 2025 with real-world examples.
  - **Quote:** “Google URL structure doc states verbatim: 'use hyphens (-) instead of underscores (_)', 'use readable words rather than long ID numbers', and 'shorten URLs by trimming unnecessary parameters (parameters that don't change the content)'. The faceted navigation doc adds 'Use the industry standard URL parameter separator &... comma, semicolon and brackets are hard for crawlers to detect.' The updates changelog confirms the June 18, 2025 revamp 'with added examples based on real-world URLs.'”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Google Search generally does not support URL fragments in crawling/indexing, so sites must not use fragments to change or serve distinct page content or to encode pagination page numbers; conversely, fragment-based facet filters keep those variations out of crawling entirely.
  - **Quote:** “URL structure doc: 'Don't use fragments to change the content of a page, as Google Search generally doesn't support URL fragments.' Faceted nav doc: 'Google Search generally doesn't support URL fragments in crawling and indexing' — so fragment-based filters 'will have no impact on crawling.' Pagination doc: 'Don't use URL fragment identifiers for page numbers... Google ignores fragment identifiers.'”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** For faceted/infinite URL spaces, Google recommends robots.txt-blocking additive filtering URLs, sorting/referral/session parameters, and dynamic search-result pages, and adding rel=nofollow to links to dynamically created future calendar pages; if faceted URLs must be indexable, use the '&' separator.
  - **Quote:** “URL structure doc lists problematic patterns (additive filtering '?Ne=292&N=...', referral '?referrerid=249406', sorting '&search_sort=relevance', session IDs, dynamic calendars '?d=13&m=8&y=2011'), advises 'Consider using a robots.txt file to block Googlebot's access to problematic URLs,' and for calendars 'add a nofollow attribute to links to dynamically created future calendar pages.'”
  - **Verification:** deep-research 3-vote (survived)
