# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- **Citation key:** [developers-google70]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below).

---

## Supporting quotes for verified claims

- **Claim:** A single sitemap file is limited to 50MB uncompressed or 50,000 URLs in any supported format; larger sites must split into multiple sitemaps and can optionally use a sitemap index file, which itself may reference up to 50,000 individual sitemaps.
  - **Quote:** “Google's build-sitemap doc states verbatim: 'All formats limit a single sitemap to 50MB (uncompressed) or 50,000 URLs... If you have a larger file or more URLs, you must break your sitemap into multiple sitemaps. You can optionally create a sitemap index file.' The large-sitemaps doc adds: 'A sitemap index file may have up to 50,000 loc tags' and 'If you have a sitemap that exceeds the size limits, you'll need to split up your large sitemap into multiple sitemaps.' These are stable, uncontested protocol limits (sitemaps.org matches).”
- **Claim:** Google only uses the lastmod value if it is consistently and verifiably accurate (e.g., verifiable by comparing to the page's actual last modification); inaccurate or inconsistent lastmod values are disregarded.
  - **Quote:** “Google states verbatim: 'Google uses the lastmod value if it's consistently and verifiably (for example by comparing to the last modification of the page) accurate.' The conditional phrasing implies Google disregards values it cannot verify — the widely-cited basis for the 'accurate or ignored' guidance.”
- **Claim:** Sitemaps should include only the canonical URLs you want shown in Google's search results, because Google generally shows canonical URLs in its results.
  - **Quote:** “Google's build-sitemap doc: 'Include the URLs in your sitemap that you want to see in Google's search results. Google generally shows the canonical URLs in its search results.' This is the primary-source basis for the best practice of listing only canonical, indexable URLs.”
- **Claim:** Sitemaps can be submitted three ways: via the Search Console Sitemaps report, via the Search Console API, or by adding a Sitemap directive in robots.txt. The robots.txt sitemap URL must be a fully-qualified (absolute) URL because Google does not assume or check http/https/www/non-www alternates.
  - **Quote:** “build-sitemap lists all three methods verbatim ('Submit a sitemap in Search Console using the Sitemaps report... Use the Search Console API to programmatically submit... Insert the following line anywhere in your robots.txt file... Sitemap: https://example.com/my_sitemap.xml'). The robots.txt doc states: 'The sitemap URL must be a fully-qualified URL; Google doesn't assume or check http/https/www.non-www alternates.' The robots.txt Sitemap field is an open standard (sitemaps.org) supported by Google and Bing.”
