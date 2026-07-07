# Code samples

Config/markup examples — each opens with a dense header comment (thesis, guide section, source
URLs, and a `verified` date + `FRESHNESS` note) so it's useful even read as an excerpt.

**Verification level:** each sample is **structurally validated in CI** by
[`../scripts/validate-samples.mjs`](../scripts/validate-samples.mjs) — the JSON-LD parses and carries
a schema.org `@context`/`@type` with the type's required properties; `robots.txt` uses only known
directives with an absolute `Sitemap`; the HTML samples carry their required tags (robots/canonical,
`hreflang` incl. `x-default`, title + meta description); redirect rules use permanent (301/308)
absolute targets. This is **spec-shape validation, not a live Rich Results Test or a running server** —
those still require Google's own tools. Each header also states the primary sources it derives from and
the date verified (**2026-07**); re-check the cited sources for a sample more than ~12 months old (see
the skill's verify-on-use rule).

## Sample → section map

(This table is a projection of [`../index.json`](../index.json); keep them in sync.)

| Sample | Guide section |
|--------|---------------|
| [`robots.txt`](robots.txt) | [#s0 Crawling & indexing](../docs/GUIDE.md#s0), [#s7 Sitemaps & logs](../docs/GUIDE.md#s7) |
| [`canonical-and-noindex.html`](canonical-and-noindex.html) | [#s0 Crawling & indexing](../docs/GUIDE.md#s0), [#s5 Diagnosing indexing](../docs/GUIDE.md#s5) |
| [`rendering-decision.txt`](rendering-decision.txt) | [#s1 Rendering & performance](../docs/GUIDE.md#s1) |
| [`redirects.conf`](redirects.conf) | [#s3 Migrations, i18n & diagnostics](../docs/GUIDE.md#s3) |
| [`hreflang.html`](hreflang.html) | [#s3 Migrations, i18n & diagnostics](../docs/GUIDE.md#s3) |
| [`on-page-meta.html`](on-page-meta.html) | [#s4 On-page & content](../docs/GUIDE.md#s4) |
| [`structured-data.jsonld`](structured-data.jsonld) | [#s6 Structured data](../docs/GUIDE.md#s6) |
| [`sitemap.xml`](sitemap.xml) | [#s7 Sitemaps, logs & crawl diagnostics](../docs/GUIDE.md#s7) |
