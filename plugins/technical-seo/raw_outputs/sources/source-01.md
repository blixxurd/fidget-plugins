# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- **Citation key:** [developers-google1]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Google supports three canonicalization methods of differing signal strength — redirects (strong), rel="canonical" link annotations (strong), and sitemap inclusion (weak) — and these signals stack, becoming more effective when combined. All are hints, not directives: none are required, and if a site specifies none, Google picks the version it judges best.
  - **Quote:** “The consolidate-duplicate-urls doc states redirects are 'A strong signal that the target of the redirect should become canonical,' rel=canonical is 'A strong signal,' sitemap inclusion is 'A weak signal,' and that these methods 'can stack and thus become more effective when combined.' It also states: 'While we encourage you to use these methods, none of them are required; your site will likely do just fine without specifying a canonical preference,' and that Google will otherwise identify 'the objectively best version.' Merges claims 4 and 5 (both 3-0).”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Google warns against several canonicalization anti-patterns: don't use robots.txt for canonicalization, don't use the URL removal tool for canonicalization, don't send conflicting canonical signals via different techniques, don't specify a URL fragment as canonical, and don't use noindex to force canonical selection within a single site (it blocks the page entirely from Search).
  - **Quote:** “The primary doc states verbatim: 'Don't use the robots.txt file for canonicalization purposes'; 'Don't use the URL removal tool for canonicalization'; 'Don't specify different URLs as canonical for the same page using different canonicalization techniques'; 'Don't specify a URL fragment as canonical'; and 'We don't recommend using noindex to prevent selection of a canonical page within a single site, because it will completely block the page from Search.' Claim 6 (3-0). The noindex warning is scoped 'within a single site.'”
  - **Verification:** deep-research 3-vote (survived)
