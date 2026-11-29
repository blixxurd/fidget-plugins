# web.dev

- **URL:** https://web.dev/rendering-on-the-web/
- **Citation key:** [web1]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** web.dev/Chrome DevRel recommends against SSR-with-full-rehydration as a general default, stating real-world performance data shows it is 'rarely the best option' — because rehydration creates an uncanny-valley gap where a server-rendered page looks loaded and interactive but cannot respond to input until client-side component scripts execute and event handlers attach, harming TBT and INP. Prefer static rendering or incremental/progressive/partial hydration.
  - **Quote:** “web.dev (last updated Jan 5, 2026): 'Performance metrics collected from real websites using server-side rendering and rehydration indicate that it's rarely the best option.' And: 'server-side rendered pages can appear to be loaded and interactive, but can't actually respond to input until the client-side scripts for components are executed and event handlers have been attached... a page looks ready but none of its interactive features work.' Claims 7, 15, 17 merged, all 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Static rendering (SSG) delivers consistently fast TTFB and lower INP/TBT than CSR because HTML is pre-generated at build time and pages are interactive without executing much client-side JavaScript — but it requires generating an individual HTML file for every possible URL, which becomes infeasible for sites with very large numbers of unique pages.
  - **Quote:** “web.dev: static rendering gives 'a consistently fast TTFB, because the HTML for a page doesn't have to be dynamically generated on the server,' 'a fast FCP, and also a lower TBT and INP,' pages 'interactive without needing to execute much client-side JavaScript,' but 'must generate individual HTML files for every possible URL... challenging or even infeasible... for sites with a large number of unique pages.' Claim 16, 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
