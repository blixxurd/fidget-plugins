# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- **Citation key:** [developers-google13]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Google processes JavaScript sites in three deferred phases — crawling, rendering, and indexing — and every page returning a 200 HTTP status is queued for rendering (regardless of whether it contains JavaScript) unless a robots meta tag or header blocks indexing; a headless, recent-version Chrome later executes the JavaScript when resources allow, mirroring a normal browser. Rendering is required for Google to see JavaScript-injected content — without it that content may be missed.
  - **Quote:** “Google Search Central states verbatim: 'All pages with a 200 HTTP status code are sent to the rendering queue, no matter whether JavaScript is present on the page' and 'Once Google's resources allow, a headless Chromium renders the page and executes the JavaScript.' The how-search-works doc adds: 'During the crawl, Google renders the page and runs any JavaScript it finds using a recent version of Chrome, similar to how your browser renders pages you visit' and 'without rendering Google might not see that content.' Claims 0, 1, 11, 12 merged, all 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Google recommends server-side rendering or pre-rendering because it makes sites faster for users and crawlers and because not all bots can execute JavaScript; while crawlers can understand JavaScript, there are limitations to how they render, so SSR is favored for delivering a complete-looking experience crawlers can interpret, whereas CSR needs additional testing and overhead.
  - **Quote:** “Google: 'server-side or pre-rendering is still a great idea because it makes your website faster for users and crawlers, and not all bots can run JavaScript.' web.dev: crawlers 'can understand JavaScript, but there are often limitations to how they render,' and SSR is 'a popular choice for delivering a complete looking experience that crawlers can interpret.' Claims 2 and 8 merged, both 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
