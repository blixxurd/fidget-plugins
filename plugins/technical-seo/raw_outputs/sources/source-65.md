# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
- **Citation key:** [developers-google32]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** For site moves with URL changes, use server-side permanent redirects (HTTP 301 or 308), which Google treats as a strong canonicalization signal that the redirect target should be canonical; temporary redirects (302/303/307) are followed but are only a weak signal and leave the source page eligible to remain in search results.
  - **Quote:** “Three primary Google docs agree: the site-move doc recommends 'HTTP permanent redirects if possible, such as 301 and 308'; the 301-redirects doc states permanent redirects are 'a signal that the redirect target should be canonical' while temporary redirects are not; http-network-errors frames 301/308 as a 'strong signal.' Merges claims [1], [12], [13], [15]. Unanimous 3-0 votes.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Redirect directly to the final destination; if a chain is unavoidable keep it to no more than 3 hops and fewer than 5, since Googlebot follows up to 10 redirect hops by default before giving up.
  - **Quote:** “Site-move doc: 'we advise redirecting to the final destination directly. If this is not possible, keep the number of redirects in the chain low, ideally no more than 3 and fewer than 5.' http-network-errors: 'By default, Google's crawlers follow up to 10 redirect hops.' The 3/5 figures are Google's exact wording, corroborated by Mueller's 'less than five' guidance. Merges claims [2] and [14]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Keep redirects in place after a migration for as long as possible, generally at least 1 year, so Google can transfer all ranking signals (recrawling, reassigning links) to the new URLs; the Change of Address tool specifically requires maintaining redirects at least 180 days, longer if old URLs still receive traffic.
  - **Quote:** “Site-move doc: 'Keep the redirects for as long as possible, generally at least 1 year.' Change of Address help: 'Maintain the redirects for at least 180 days--longer if you still see any traffic to them.' The two figures apply to different contexts (general migration vs. the CoA tool process) and are not contradictory. Merges claims [0] and [5]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Use the Search Console Change of Address tool for domain moves, submitting requests for all subdomains plus www and non-www variants of the old domain, with a 301 redirect from old homepage to new homepage as a prerequisite; it tells Google to prioritize crawling/indexing the new site, forwards signals, and prefers the new site as canonical.
  - **Quote:** “Change of Address help states the tool 'tells Google to emphasize crawling and indexing your new site... forwards various signals... and tells Google to prefer the new site over the old when determining canonical pages,' and requires 'a 301 redirect from your old homepage to your new homepage.' Site-move doc requires submitting CoA for all subdomains and www/non-www variants. Merges claims [3-partial], [4], [5-partial]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Do NOT use the Change of Address tool for HTTP-to-HTTPS migrations; Google detects the protocol change automatically and figures out the move without the tool.
  - **Quote:** “Both primary docs agree verbatim: site-move doc says 'If you're moving your site from HTTP to HTTPS, you don't need to use the Change of Address tool'; CoA help says 'for an http to https move... don't use this tool; Google will figure out your changes for you.' Merges claims [3-partial] and [6]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
