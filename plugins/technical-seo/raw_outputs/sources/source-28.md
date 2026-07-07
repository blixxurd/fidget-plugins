# vercel.com

- **URL:** https://vercel.com/blog/how-google-handles-javascript-throughout-the-indexing-process
- **Citation key:** [vercel]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** The rendering-queue delay is far shorter than commonly assumed: a 2024 measurement study of Googlebot fetches found a median of ~10 seconds between crawl and render, with the 25th percentile rendered within 4 seconds, though the 90th percentile stretched to ~3 hours and the 99th to ~18 hours.
  - **Quote:** “The Vercel/MERJ study reports median 10s, 25th percentile within 4s, 90th ~3 hours, 99th ~18 hours, 'challenging the notion of a long queue.' Confidence medium: single vendor-authored study on a Next.js-heavy site set with commercial interest, though figures were independently corroborated (Swipe Insight) and the vote was 3-0. Note the related overreach claim that '100% of HTML pages resulted in full-page renders' was refuted 0-3.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Rendering strategy affects crawl efficiency: Static Site Generation and Incremental Static Regeneration deliver excellent crawl efficiency while Client-Side Rendering delivers poor crawl efficiency, even though CSR pages can ultimately still be indexed.
  - **Quote:** “The Vercel/MERJ rendering-strategy table rates SSG/ISR crawl efficiency 'Excellent' and CSR 'Poor,' with a footnote that rendering usually doesn't fail and CSR pages still get indexed. Confidence medium: 'crawl efficiency' is a Vercel-defined qualitative label, not an official Google metric, and Vercel has commercial interest in SSG/ISR — but it aligns directionally with Google docs noting JS rendering is deferred and resource-intensive. Vote 3-0.”
  - **Verification:** deep-research 3-vote (survived)
