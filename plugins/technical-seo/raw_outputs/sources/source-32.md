# developer.chrome.com

- **URL:** https://developer.chrome.com/docs/aurora/inp-in-frameworks
- **Citation key:** [developer-chrome]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** INP replaced FID as a stable Core Web Vital on March 12, 2024. INP measures full-lifecycle interaction responsiveness — from interaction start to the next paint (input delay + processing duration + presentation delay) — whereas FID only measured the first input's delay. A 'good' INP is 200 milliseconds or below (measured at the 75th percentile), 200-500ms needs improvement, and above 500ms is poor.
  - **Quote:** “web.dev INP article: 'An INP below or at 200 milliseconds means a page has good responsiveness' (200-500 needs improvement, >500 poor), measured at 75th percentile, INP stable Core Web Vital replacing FID as of March 12, 2024. 'INP considers the full duration of all interactions, while FID only measures the input delay of the first interaction.' Claims 18 and 19 merged, both 3-0 primary Google/Chrome.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** Hydration in SSR frameworks harms INP because server-rendered HTML must be augmented with event handlers and application state — a heavy load-time process whose cost depends on how long JavaScript takes to load, and which blocks responsiveness via main-thread contention. Server-streamed HTML, by contrast, gets incremental parsing and automatic yielding to the main thread for free, which CSR does not.
  - **Quote:** “Chrome Aurora: hydration involves the server generating 'the initial HTML for a page which then needs to be augmented with event handlers and application state,' 'a heavy process during load, depending on how long JavaScript takes to load and for hydration to finish,' which 'can impact INP.' web.dev: streamed HTML gives 'incremental parsing and rendering of HTML and automatic yielding to the main thread for free.' Claims 20 and 21 merged, both 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
