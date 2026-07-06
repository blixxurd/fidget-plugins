# developers.google.com

- **URL:** https://developers.google.com/search/docs/specialty/international/localized-versions
- **Citation key:** [developers-google36]
- **Quality:** primary
- **Angle/theme:** primary/internationalization
- **Retrieval:** Enriched via WebFetch 2026-07-06 (key primary text extracted below).

---

## hreflang guidance

- Three equivalent methods: HTML `<link rel="alternate" hreflang="lang_code">` in the head; HTTP `Link` headers (for non-HTML files like PDFs); and `<xhtml:link>` entries in the XML sitemap.
- **Bidirectional requirement:** "If two pages don't both point to each other, the tags will be ignored." Each version must reference itself plus all other versions.
- Code format: "The first code of the `hreflang` attribute is the language code (in ISO 639-1 format) followed by an optional second code that represents the region code (in ISO 3166-1 Alpha 2 format)." Examples: `en`, `en-GB`, `zh-Hans-US`. "You can't specify the country code by itself."
