# web.dev

- **URL:** https://web.dev/articles/rendering-on-the-web
- **Citation key:** [web]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Server-side rendering produces a fast First Contentful Paint and reduces Total Blocking Time, which can lead to lower INP (the main thread isn't blocked as often during load), though generating pages on the server can increase TTFB. Favoring SSR over CSR improves multiple Core Web Vitals — INP, LCP, and TBT — since streamed HTML gives incremental parsing and automatic main-thread yielding, and the LCP element arrives in the first response.
  - **Quote:** “web.dev: 'SSR generally produces a fast FCP and helps reduce a page's TTBT, which can also lead to a lower INP... generating pages on the server takes time, which can increase your page's TTFB.' The CSR article: 'you'll improve not just your website's INP, but other metrics such as LCP, TBT,' and streamed HTML gives 'incremental parsing and rendering of HTML and automatic yielding to the main thread for free.' Claims 5 and 23 merged, both 3-0 primary Chrome DevRel.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Client-side rendering's core performance risk is that JavaScript grows with the application, degrading INP; CSR JavaScript tasks are not automatically chunked, producing long tasks that block the main thread and harm responsiveness. Client-rendered content also isn't discovered by the preload scanner, hurting LCP.
  - **Quote:** “web.dev: 'the amount of JavaScript required tends to grow as an application grows, which can impact a page's INP.' And: 'JavaScript tasks on the client are not automatically chunked up, which may result in long tasks that block the main thread.' Corroborated by web.dev optimize-long-tasks (50ms threshold, scheduler.yield). Claims 6 and 22 merged, both 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
