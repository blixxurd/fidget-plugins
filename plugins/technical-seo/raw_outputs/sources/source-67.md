# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes
- **Citation key:** [developers-google33]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** For an infrastructure-only move (hosting/CDN, no URL changes), follow a four-phase workflow: prepare/test the new infra on an IP-restricted, noindexed test host and verify Googlebot access via the URL Inspection Tool; lower DNS TTL to a few hours at least a week before switching; update DNS and monitor traffic/server logs; then shut down the old host only after its traffic reaches zero.
  - **Quote:** “Single but authoritative primary doc supports every step: IP-restricted noindexed test env, 'Check that Googlebot can access your new infrastructure using the URL Inspection Tool,' 'lowering the TTL to a conservative low value (for example, a few hours) at least a week in advance,' update DNS, and 'Once the traffic to the old provider reaches zero, you can shut down your old hosting.' Merges claims [7], [9], [10]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
- **Claim:** After an infrastructure change it is normal to see a temporary drop in Googlebot's crawl rate immediately after launch, followed by a steady increase over the next few days (potentially higher than before).
  - **Quote:** “Primary doc verbatim: 'When you change hosting infrastructure, it's normal to see a temporary drop in Googlebot's crawl rate immediately after the launch, followed by a steady increase over the next few days.' Actionable for diagnostics: don't panic-diagnose a normal post-migration dip. Claim [8]. Unanimous 3-0.”
  - **Verification:** deep-research 3-vote (survived)
