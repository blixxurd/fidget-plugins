# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/301-redirects
- **Citation key:** [developers-google34]
- **Quality:** primary
- **Retrieval:** Enriched via WebFetch 2026-07-06 (key primary text below).

---

## Redirect type as a canonicalization signal

- Permanent (301/308): “Googlebot follows the redirect, and the indexing pipeline uses the redirect as a signal that the redirect target should be canonical.”
- Temporary (302/303/307): “Googlebot follows the redirect, but the indexing pipeline doesn’t use the redirect as a signal that the redirect target should be canonical.” Use only when redirection is provisional (leaves the original URL in results).
