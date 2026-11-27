# Search log: Conformance & the legal landscape (conformance-and-law)

Researched 2026-11-27 by Fidget Softworks, LLC. Output: `raw_outputs/claims/conformance-and-law/claims.json` (25 claims, 15 sources, all primary).

Every quote fetched with `curl` was checked byte-for-byte, after whitespace was collapsed, against the text pulled from the source. The two FTC quotes are the exception (see "Fetch notes").

## Queries and lookups run

| # | Query / lookup | Tool | Result |
|---|---|---|---|
| 1 | Direct fetch: w3.org/TR/WCAG22/ | curl | Used. Structure, conformance requirements (5.2.1–5.2.5), claims (5.3), 4.1.1 note, list of new SC. |
| 2 | Direct fetch: WAI "What's New in WCAG 2.2" | curl | Used. New SC with levels; 4.1.1 removed. |
| 3 | Direct fetch: WAI WCAG 2 Overview | curl | Used. Publication dates; ISO/IEC 40500:2025; EN 301 549 2026 version uses WCAG 2.2. |
| 4 | Direct fetch: WAI WCAG 3 Introduction; w3.org/TR/wcag-3.0/ | curl | Used. Status (Working Draft 10 Sept 2026), timeline, will not supersede WCAG 2. |
| 5 | Direct fetch: eur-lex.europa.eu/eli/dir/2019/882/oj/eng (and the CELEX TXT/HTML/PDF variants) | curl, WebFetch | Blocked: HTTP 202 bot challenge with an empty body. |
| 6 | `publications.europa.eu/resource/celex/32019L0882` with `Accept: application/xhtml+xml` → cellar DOC_1 | curl | Used. Full OJ text of Directive 2019/882 (scope Art. 2, microenterprise exemption Art. 4(5), presumption of conformity Art. 15, transposition Art. 31, transitional Art. 32). |
| 7 | ETSI deliver directory listing for EN 301 549 | curl | Found V4.1.1 (2026-09, `_60` published EN) and V3.2.1 (2021-03). |
| 8 | EN 301 549 V4.1.1 and V3.2.1 PDFs | curl + pdftotext | Used V4.1.1. Foreword (WCAG 2.2 alignment, OJ-citation condition, adoption 24 Aug 2026) and clause 9.0 equivalences. V3.2.1 was checked for its WCAG 2.1 equivalence only. |
| 9 | Direct fetch: ada.gov/resources/2024-03-08-web-rule/ | curl | Used. WCAG 2.1 AA requirement, compliance-date table updated for the April 2026 IFR, exceptions. |
| 10 | Federal Register API: DOJ documents matching "web content and mobile apps" | curl | Found the 2024 final rule (2024-07758), the 2026 IFR (2026-07663) and the 2023 NPRM. No later DOJ document as of 2026-11-27. |
| 11 | Federal Register 2026-07663 (IFR) metadata and full text | curl | Used. Original and extended compliance dates; effective April 20, 2026; comments due June 22, 2026. |
| 12 | Federal Register 2024-07758 (final rule) full text, searched for "overlay", "automated", "WCAG 2.2" | curl | Used. 4.1.1 still required; DOJ declined WCAG 2.2; overlays and automated-checkers response. |
| 13 | Direct fetch: section508.gov laws and policies | curl | Used. 2017 refresh, effective January 18, 2018, harmonized with WCAG 2.0. |
| 14 | Direct fetch: access-board.gov/ict/ | curl | Used. E205.4 and E207.2 incorporate WCAG 2.0 Level A and AA. |
| 15 | WebSearch (ftc.gov): "FTC accessiBe order AI web accessibility tool claims" | WebSearch | Found the January 2025 and April 2025 press releases, the case page and the complaint. |
| 16 | FTC press releases (Jan 2025, Apr 2025) | curl → 404 to scripted clients; WebFetch | Used, through WebFetch's verbatim reproduction of the two key sentences. |
| 17 | WebSearch (w3.org): W3C WAI guidance on accessibility overlays | WebSearch | No official W3C/WAI position found (see Rejected). |
| 18 | WebSearch: EN 301 549 V4.1.1 harmonised-standard OJ citation 2026 | WebSearch | No EU primary source confirming the OJ citation. Only vendor blogs, which were rejected. |

## Sources used (all primary)

- https://www.w3.org/TR/WCAG22/: WCAG 2.2 Recommendation (12 Dec 2024 edition)
- https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/: What's New in WCAG 2.2
- https://www.w3.org/WAI/standards-guidelines/wcag/: WCAG 2 Overview
- https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/: WCAG 3 Introduction
- https://www.w3.org/TR/wcag-3.0/: WCAG 3.0 Working Draft, 10 Sept 2026
- https://publications.europa.eu/resource/cellar/6eb3ceb5-8905-11e9-9369-01aa75ed71a1.0006.03/DOC_1: Directive (EU) 2019/882, OJ text
- https://eur-lex.europa.eu/eli/dir/2019/882/oj/eng: same directive, canonical ELI (not fetchable by script)
- https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf: EN 301 549 V4.1.1 (2026-09)
- https://www.ada.gov/resources/2024-03-08-web-rule/: DOJ fact sheet on the Title II web rule
- https://www.federalregister.gov/documents/2024/04/24/2024-07758/...: 2024 Title II final rule
- https://www.federalregister.gov/documents/2026/04/20/2026-07663/...: 2026 IFR extending compliance dates
- https://www.access-board.gov/ict/: Revised 508 Standards
- https://www.section508.gov/manage/laws-and-policies/: Section 508 laws and policies
- https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-order-requires-online-marketer-pay-1-million-deceptive-claims-its-ai-product-could-make-websites
- https://www.ftc.gov/news-events/news/press-releases/2025/04/ftc-approves-final-order-requiring-accessibe-pay-1-million

## Rejected

- **lists.w3.org w3c-wai-ig threads on AI overlays (April 2025):** individual opinions on a mailing list, not W3C positions.
- **A11yEdge Community Group "Overlay Capabilities Inventory" draft:** a Community Group draft, not a W3C/WAI publication or position. It is mentioned in caveats only.
- **deque.com blog "EN 301 549 v4.1.1 is final" and equalweb.com EN 301 549 page:** vendor secondary sources. Used only to note in caveats that the OJ citation was expected around late November 2026. No claim rests on them.
- **en.wikipedia.org EN 301 549:** a tertiary source, superseded by the ETSI PDF.
- **ftc.gov complaint PDF and the commissioners' concurring statement:** not needed. The press releases state the allegation and the order terms, and the PDFs could not be fetched by script (ftc.gov returns 404).
- **arxiv.org papers returned by the overlay search:** off-topic for law and regulator positions.
- **EUR-Lex implementing decisions for other harmonised standards (2022/2191, 2025/893, 2026/2003):** not about EN 301 549 under the EAA.

## Fetch notes

- EUR-Lex returns HTTP 202 with an empty body (a bot challenge) to curl and WebFetch. Use the Publications Office cellar URL above, which serves the same OJ XHTML to a plain GET.
- ftc.gov returns 404 to curl even with browser headers. WebFetch reads the pages. The two FTC sentences were reproduced verbatim by WebFetch in pieces and joined. Apostrophes on the live page may be typographic.
- Federal Register quotes were checked against the canonical HTML document pages listed above. The footnote marker in the overlays passage renders as `[263]`.
