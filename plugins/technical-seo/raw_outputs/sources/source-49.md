# developers.google.com

- **URL:** https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
- **Citation key:** [developers-google22]
- **Quality:** primary
- **Angle/theme:** primary-docs-architecture
- **Retrieval:** Enriched via WebFetch 2026-07-06 (key primary text extracted below).

---

## Pagination guidance

- rel=next/prev deprecated: "In the past, Google used `<link rel="next">` and `<link rel="prev">`... Google no longer uses these tags."
- Unique URL per page: "Give each page a unique URL. For example, include a `?page=n` query parameter, as URLs in a paginated sequence are treated as separate pages by Google."
- Self-canonical: "Don't use the first page of a paginated sequence as the canonical page. Instead, give each page its own canonical URL."
- No fragments: "Don't use URL fragment identifiers... for page numbers... Google ignores fragment identifiers."
- Interlink: "include links from each page to the following page using `<a href>` tags... to help Googlebot find subsequent pages."
