# Search log: Semantic HTML, landmarks & page structure

Theme slug: `semantics-and-structure`. Researched 2026-11-27 by Fidget Softworks, LLC.

## Method

No search engine was needed: the prioritized sources (WCAG 2.2, Understanding WCAG 2.2, W3C WAI
tutorials, the WHATWG HTML Standard, ARIA in HTML, MDN) have stable, known URLs for every topic
in scope. Each page was downloaded with `curl`, converted to plain text, and every `evidence`
string in `claims.json` was checked by script to appear verbatim (whitespace-normalized) in the
cited page. All 25 quotes matched.

## Fetches (direct URL lookups)

| Topic | URL |
|---|---|
| WCAG 2.2 normative text (1.3.1, 1.3.2, 2.4.1, 2.4.2, 2.4.4, 2.4.6, 3.1.1, 3.1.2, 4.1.1) | https://www.w3.org/TR/WCAG22/ |
| Understanding 1.3.1 | https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html |
| Understanding 1.3.2 | https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html |
| Understanding 2.4.1 | https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html |
| Understanding 2.4.2 | https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html |
| Understanding 2.4.4 | https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html |
| Understanding 2.4.6 | https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html |
| Understanding 2.4.10 | https://www.w3.org/WAI/WCAG22/Understanding/section-headings.html |
| Understanding 3.1.1 | https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html |
| Understanding 3.1.2 | https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html |
| Techniques F42, F43, G1, H42, H48 | https://www.w3.org/WAI/WCAG22/Techniques/ (failures/F42, failures/F43, general/G1, html/H42, html/H48) |
| WAI page structure tutorial: regions, headings, labels, content | https://www.w3.org/WAI/tutorials/page-structure/ |
| WAI tables tutorial: overview, one-header, two-headers, irregular, multi-level, caption-summary | https://www.w3.org/WAI/tutorials/tables/ |
| ARIA in HTML (W3C Recommendation, 11 August 2026 version) | https://www.w3.org/TR/html-aria/ |
| Using ARIA (W3C Discontinued Draft, 24 February 2026) | https://www.w3.org/TR/using-aria/ |
| HTML Standard: sections, grouping content, tables, semantics, dom | https://html.spec.whatwg.org/multipage/ |
| MDN: heading elements, main, header, ul, th, title, lang, landmark role | https://developer.mozilla.org/en-US/docs/ |

## Sources used in claims

- https://www.w3.org/TR/WCAG22/ (primary) — normative text of 1.3.1, 2.4.2, 3.1.1, 3.1.2 and the
  "programmatically determined link context" definition for 2.4.4.
- Understanding 1.3.2, 2.4.1, 2.4.2, 2.4.6 (primary).
- Failure techniques F42, F43 (primary).
- Using ARIA (primary, discontinued) — first rule of ARIA and its new status.
- ARIA in HTML (primary) — redundant roles, role=list exception, header and section role mappings.
- HTML Standard sections, grouping content, tables (primary) — heading-level rule, main element rules,
  layout tables.
- WAI tutorials: headings, labels, tables (primary — W3C WAI guidance).
- MDN heading elements (secondary) — nested h1 non-conformance; used only where the standard has no
  plain sentence saying so.

## Read but not cited (with reason)

- Understanding 1.3.1 — read for intent and failures list; the normative WCAG text covered the claim
  and the claim cap left no room for its "programmatic over text" preference.
- Understanding 2.4.4 — read; the WCAG definition of link context was the tighter quote. Its point
  that context should precede the link was not claimed (cap).
- Understanding 2.4.10 Section Headings — Level AAA, outside the AA target.
- Understanding 3.1.1 / 3.1.2 — read; the normative text was used instead. Useful nuance (AT does
  not switch language inside accessible names; borrowed words like "rendezvous") left out for the cap.
- WAI page regions tutorial — rejected as a citation for header/footer scoping because it lists only
  article and section as scoping ancestors, narrower than ARIA in HTML; noted as a conflict in caveats.
- WAI page content tutorial, one-header / two-headers / irregular / multi-level tables pages —
  the tables overview page summarizes them in quotable form.
- WAI caption & summary tutorial — read; caption claim dropped for the cap.
- Technique G1 — read (skip links may be visible only on focus); dropped as it overlaps the
  keyboard/focus theme.
- Techniques H42, H48 — read; H48 (ol/ul/dl) noted in caveats, not claimed.
- HTML Standard semantics/dom (title element, lang attribute) — read; WCAG and Understanding quotes
  covered titles and language for this theme.
- MDN main, header, ul, th, title, lang, landmark role — secondary; primary sources covered the same
  points.
