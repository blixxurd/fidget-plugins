# Findings digest

The granular, per-theme digest with per-claim source attribution that the guide is written
from. `research-to-raw-outputs.mjs` adds one section per theme below: the surviving claims
with their votes and citation keys, the caveats, and the claims the skeptics refuted.

<!-- theme:conformance-the-legal-landscape -->
## Theme: Conformance & the legal landscape

**Research question:** How is WCAG 2.2 structured, what does AA conformance require, what changed from 2.1 and toward WCAG 3, and which laws and standards (EAA/EN 301 549, ADA Title II, Section 508) point to which WCAG version and from when, including what regulators say about overlays?

**Summary.** WCAG 2.2 has four principles, 13 untestable guidelines and testable success criteria at Levels A, AA and AAA. AA conformance means meeting every A and AA criterion across full pages and complete processes, relying only on accessibility-supported technology uses. WCAG 2.2 (October 2023, updated December 2024) adds nine criteria, six of them at A or AA, and removes 4.1.1 Parsing. As of November 2026 WCAG 3 is still an incomplete Working Draft that W3C says will not replace WCAG 2 for years. The laws point to different versions. The US ADA Title II rule uses WCAG 2.1 AA, still requires 4.1.1, and has compliance dates pushed by an April 2026 interim final rule to April 26, 2027 and April 26, 2028. Section 508 still uses WCAG 2.0 AA. The EU Accessibility Act has applied since 28 June 2025 and works through harmonised standards: EN 301 549 V4.1.1 (September 2026) aligns with WCAG 2.2 but confers a presumption of conformity only once it is cited in the Official Journal. On overlays, the FTC finalized an order in 2025 barring accessiBe from claiming without evidence that its automated tool makes sites WCAG-compliant.

### Confirmed findings (survived the 3-vote check)

#### [0] WCAG 2.2 sits four principles (perceivable, operable, understandable, robust) at the top and 13 guidelines under them; the guidelines are not testable and serve as the framework for the success criteria.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Principles - At the top are four principles that provide the foundation for web accessibility: perceivable, operable, understandable, and robust. See also Understanding the Four Principles of Accessibility. Guidelines - Under the principles are guidelines. The 13 guidelines provide the basic goals that authors should work toward in order to make content more accessible to users with different disabilities. The guidelines are not testable, but provide the framework and overall objectives to help authors understand the success criteria and better implement the techniques.

#### [1] Each WCAG 2.2 guideline has testable success criteria, and WCAG 2.2 defines three conformance levels: A (lowest), AA, and AAA (highest).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Success Criteria - For each guideline, testable success criteria are provided to allow WCAG 2.2 to be used where requirements and conformance testing are necessary such as in design specification, purchasing, regulation, and contractual agreements. In order to meet the needs of different groups and different situations, three levels of conformance are defined: A (lowest), AA, and AAA (highest).

#### [2] WCAG 2.2 Level AA conformance means a web page satisfies every Level A and every Level AA success criterion (or a Level AA conforming alternate version is provided); the level must be met in full.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: One of the following levels of conformance is met in full. For Level A conformance (the minimum level of conformance), the web page satisfies all the Level A success criteria, or a conforming alternate version is provided. For Level AA conformance, the web page satisfies all the Level A and Level AA success criteria, or a Level AA conforming alternate version is provided.

#### [3] WCAG 2.2 conformance applies to full web pages only: it cannot be achieved if any part of a page is excluded.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Conformance (and conformance level) is for full web page(s) only, and cannot be achieved if part of a web page is excluded.

#### [4] Under WCAG 2.2's 'complete processes' requirement, when a page is one step in a multi-page process (such as a checkout), every page in that process must conform at the claimed level for any page in it to conform.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: When a web page is one of a series of web pages presenting a process (i.e., a sequence of steps that need to be completed in order to accomplish an activity), all web pages in the process conform at the specified level or better. (Conformance is not possible at a particular level if any page in the process does not conform at that level or better.)

#### [5] WCAG 2.2 conformance may rely only on accessibility-supported ways of using technologies; anything provided in a way that is not accessibility supported must also be available in a way that is.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Only accessibility-supported ways of using technologies are relied upon to satisfy the success criteria. Any information or functionality that is provided in a way that is not accessibility supported is also available in a way that is accessibility supported.

#### [6] A WCAG 2.2 conformance claim is optional, but a claim that is made must include specific information (the date, the guidelines title, version and URI, the level, a description of the pages covered, and the technologies relied upon).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Conformance claims are not required. Authors can conform to WCAG 2.2 without making a claim. However, if a conformance claim is made, then the conformance claim must include the following information:

#### [7] WCAG 2.2 was first published as a W3C Recommendation on 5 October 2023, and an updated edition was published on 12 December 2024.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w32] [w31]
Evidence: WCAG 2.2 was published on 5 October 2023, and an update was published on 12 December 2024.

#### [8] WCAG 2.2 adds nine success criteria to WCAG 2.1: two at Level A (3.2.6 Consistent Help, 3.3.7 Redundant Entry), four at Level AA (2.4.11 Focus Not Obscured (Minimum), 2.5.7 Dragging Movements, 2.5.8 Target Size (Minimum), 3.3.8 Accessible Authentication (Minimum)) and three at Level AAA (2.4.12, 2.4.13, 3.3.9).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w31]
Evidence: The following success criteria are new in WCAG 2.2: 2.4.11 Focus Not Obscured (Minimum) (AA) 2.4.12 Focus Not Obscured (Enhanced) (AAA) 2.4.13 Focus Appearance (AAA) 2.5.7 Dragging Movements (AA) 2.5.8 Target Size (Minimum) (AA) 3.2.6 Consistent Help (A) 3.3.7 Redundant Entry (A) 3.3.8 Accessible Authentication (Minimum) (AA) 3.3.9 Accessible Authentication (Enhanced) (AAA)

#### [9] WCAG 2.2 removes success criterion 4.1.1 Parsing as obsolete; otherwise the WCAG 2.0 and 2.1 success criteria carry over essentially unchanged.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w31] [w3]
Evidence: The 2.0 and 2.1 success criteria are essentially the same in 2.2, with one exception: 4.1.1 Parsing is obsolete and removed from WCAG 2.2.

#### [10] As of November 2026, WCAG 3 is an incomplete draft that W3C says will change and is meant to become a W3C Standard in a few years; W3C's advice is that the best way to prepare for it is to meet WCAG 2.2 now.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w33] [w34]
Evidence: W3C Accessibility Guidelines (WCAG) 3 is currently an incomplete draft that will change. WCAG 3 is intended to develop into a W3C Standard in a few years. The current standard, Web Content Accessibility Guidelines (WCAG) 2, is introduced in the WCAG 2 Overview. The best way to prepare for WCAG 3 in the future, is to meet WCAG 2.2 success criteria now.

#### [11] As of November 2026, W3C states that WCAG 3 will not supersede WCAG 2, and that WCAG 2 will not be deprecated until several years after WCAG 3 is finalized.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w33]
Evidence: WCAG 3 will not supersede WCAG 2 and WCAG 2 will not be deprecated for several years after WCAG 3 is finalized.

#### [12] The European Accessibility Act (Directive (EU) 2019/882) applies to its listed services provided to consumers after 28 June 2025; the list includes consumer banking services and e-commerce services.
Confidence: high · Vote: 0 of 3 refuted · Sources: [publications-europa] [eur-lex-europa]
Evidence: Without prejudice to Article 32, this Directive applies to the following services provided to consumers after 28 June 2025:

#### [13] The European Accessibility Act exempts microenterprises that provide services from its accessibility requirements and the obligations that go with them.
Confidence: high · Vote: 0 of 3 refuted · Sources: [publications-europa] [eur-lex-europa]
Evidence: Microenterprises providing services shall be exempt from complying with the accessibility requirements referred to in paragraph 3 of this Article and any obligations relating to the compliance with those requirements.

#### [14] The European Accessibility Act does not apply to some website and mobile-app content, including pre-recorded time-based media and office file formats published before 28 June 2025.
Confidence: high · Vote: 0 of 3 refuted · Sources: [publications-europa] [eur-lex-europa]
Evidence: This Directive does not apply to the following content of websites and mobile applications: (a) pre-recorded time-based media published before 28 June 2025; (b) office file formats published before 28 June 2025;

#### [15] Under the European Accessibility Act, products and services that conform to harmonised standards whose references are published in the Official Journal of the EU are presumed to meet the Act's accessibility requirements, to the extent those standards cover them.
Confidence: high · Vote: 0 of 3 refuted · Sources: [publications-europa] [eur-lex-europa]
Evidence: Products and services which are in conformity with harmonised standards or parts thereof the references of which have been published in the Official Journal of the European Union, shall be presumed to be in conformity with the accessibility requirements of this Directive in so far as those standards or parts thereof cover those requirements.

#### [16] RECENT CHANGE: EN 301 549 V4.1.1 (dated 2026-09, adopted 24 August 2026) updated its web, non-web document and non-web software clauses (9, 10 and 11) to align with WCAG 2.2 (as of November 2026).
Confidence: high · Vote: 0 of 3 refuted · Sources: [etsi] [w32]
Evidence: the requirements of clauses 9, 10 and 11 have all been updated to align with the WCAG 2.2 recommendation [4];

#### [17] RECENT CHANGE: EN 301 549 V4.1.1 gives a presumption of conformity with the European Accessibility Act only after it is cited in the Official Journal of the EU under that Directive. As of November 2026, this research could not confirm that the citation has been published.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [etsi]
Evidence: Once the present document is cited in the Official Journal of the European Union under that Directive, compliance with the normative clauses of the present document given in the tables in clause A.2 confers, within the limits of the scope of the present document, a presumption of conformity with the corresponding essential requirements of that Directive and associated EFTA regulations.

#### [18] The US Department of Justice's 2024 ADA Title II rule makes WCAG 2.1 Level AA, not WCAG 2.2, the technical standard for the web content and mobile apps of state and local governments (as of November 2026).
Confidence: high · Vote: 0 of 3 refuted · Sources: [ada] [federalregister]
Evidence: Requirement: The Web Content Accessibility Guidelines (WCAG) Version 2.1, Level AA is the technical standard for state and local governments’ web content and mobile apps.

#### [19] RECENT CHANGE: A DOJ interim final rule effective April 20, 2026 moved the ADA Title II web rule's compliance dates. Public entities with a total population of 50,000 or more now have until April 26, 2027 (previously April 24, 2026). Entities under 50,000 and special district governments now have until April 26, 2028 (previously April 26, 2027). As of November 2026.
Confidence: high · Vote: 0 of 3 refuted · Sources: [federalregister1] [ada]
Evidence: The compliance date for State and local government entities with a total population of 50,000 or more is extended from April 24, 2026, to April 26, 2027. The compliance date for public entities with a total population of less than 50,000, or any special district government, is extended from April 26, 2027, to April 26, 2028.

#### [20] Although WCAG 2.2 removed 4.1.1 Parsing, the ADA Title II rule adopts WCAG 2.1, so conformance to Success Criterion 4.1.1 is still required under that rule.
Confidence: high · Vote: 0 of 3 refuted · Sources: [federalregister]
Evidence: Therefore, conformance to Success Criterion 4.1.1 is still required by subpart H of this part.

#### [21] The Revised Section 508 Standards require federal agencies' electronic content to conform to WCAG 2.0 Level A and AA success criteria and conformance requirements, not WCAG 2.1 or 2.2 (as of November 2026).
Confidence: high · Vote: 0 of 3 refuted · Sources: [access-board] [section508]
Evidence: Electronic content shall conform to Level A and Level AA Success Criteria and Conformance Requirements in WCAG 2.0 (incorporated by reference, see 702.10.1).

#### [22] Commenters on the 2024 ADA Title II rule raised concerns about accessibility overlays and automated checkers. DOJ answered that the rule sets a technical standard that content must meet and does not address the internal policies or procedures entities use to meet it.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [federalregister]
Evidence: Several comments expressed concerns about public entities using accessibility overlays and automated checkers.[263] Subpart H of this part sets forth a technical standard for public entities' web content and mobile apps. Subpart H does not address the internal policies or procedures that public entities might implement to conform to the technical standard under subpart H.

#### [23] In January 2025 the FTC alleged that accessiBe's AI overlay plug-in, accessWidget, did not make all user websites WCAG-compliant despite the company's claims, and that those claims were false, misleading or unsubstantiated. The proposed order required a $1 million payment.
Confidence: high · Vote: 0 of 3 refuted · Sources: [ftc]
Evidence: According to the complaint, despite the company's claims, accessWidget did not make all user websites WCAG-compliant and these claims were therefore false, misleading, or unsubstantiated, in violation of the FTC Act.

#### [24] The FTC's final order of April 2025 bars accessiBe from claiming that its automated products can make any website WCAG-compliant, or keep it compliant over time, unless it has evidence to support the claim.
Confidence: high · Vote: 0 of 3 refuted · Sources: [ftc1]
Evidence: The final order bars accessiBe from representing that its automated products can make any website WCAG-compliant or can ensure continued compliance with WCAG over time, unless it has the evidence to support such claims.

### Caveats

- No official W3C/WAI position on accessibility overlays was found. The only W3C-hosted material is a Community Group draft (A11yEdge 'Overlay Capabilities Inventory') and individual mailing-list posts, which are not W3C positions, so no overlay claim cites W3C.
- No EU regulator statement on overlays was found. The overlay claims cover only the US (the FTC accessiBe order and DOJ's 2024 response to comments).
- Whether EN 301 549 V4.1.1 has been cited in the Official Journal under Directive 2019/882 could not be confirmed from an EU primary source as of 2026-11-27. A secondary source (a vendor blog) expected the citation around 30 November 2026. Until it is cited, which EN 301 549 version gives a presumption of conformity under the EAA is unsettled. V3.2.1 (2021) is the version tied to WCAG 2.1 and the Web Accessibility Directive.
- EUR-Lex (eur-lex.europa.eu) returns a bot challenge (HTTP 202, empty body) to curl and WebFetch. The directive text was read from the identical Official Journal copy on the EU Publications Office cellar, which is listed first in each EAA claim, with the EUR-Lex ELI URL second.
- ftc.gov blocks curl (HTTP 404 to scripted clients). The two FTC quotes (c24, c25) were obtained through WebFetch reproducing the sentences verbatim and could not be byte-checked locally. Apostrophes may be curly on the live page.
- The ADA Title II compliance dates come from an April 2026 interim final rule whose comment period closed June 22, 2026. A Federal Register search on 2026-11-27 found no later DOJ document, but the dates could change again. Re-check ada.gov before relying on them.
- Member-state transposition of the EAA (national laws, enforcement dates, the Article 31(3) derogation to 28 June 2027 for Article 4(8)) and the Article 32 transitional periods (to 28 June 2030) were not turned into claims, to stay within the claim budget. Both are in the directive text cited here.
- The European Accessibility Act itself does not reference WCAG (a search of the directive text finds no mention); its link to WCAG runs through harmonised standards such as EN 301 549, which W3C notes most organizations use alongside WCAG for the EAA. EN 301 549 V3.2.1 (2021-03) treated WCAG 2.1 AA as equivalent to its web clauses; that version was checked but not claimed separately.
- Section 508 dates (Access Board final rule 18 January 2017, in effect 18 January 2018) are on section508.gov but were not made a separate claim. ADA Title II exceptions (archived content, preexisting documents, third-party posts, individualized secured documents, preexisting social media) and the 'minimal impact' provision are documented on the ADA.gov fact sheet but were not claimed individually.
<!-- /theme:conformance-the-legal-landscape -->

<!-- theme:semantic-html-landmarks-page-structure -->
## Theme: Semantic HTML, landmarks & page structure

**Research question:** How should web pages use native HTML semantics, headings, landmarks, titles, language attributes, links, tables and lists to meet WCAG 2.2 AA success criteria 1.3.1, 1.3.2, 2.4.1, 2.4.2, 2.4.4, 2.4.6, 3.1.1 and 3.1.2?

**Summary.** WCAG 2.2 requires that structure conveyed visually be programmatically determinable (1.3.1), that meaningful reading order be preserved (1.3.2), that repeated blocks be bypassable (2.4.1, met by skip links, landmarks or headings), that pages have descriptive titles (2.4.2, updated per view in SPAs), that link purpose be clear from link text or its programmatic context (2.4.4), and that page and passage language be identified (3.1.1, 3.1.2). The W3C and WHATWG sources consistently favor native HTML elements over ARIA re-creations, and ARIA in HTML discourages redundant roles except where browsers drop semantics (role=list). The current HTML Standard makes downward heading-level skips non-conforming and limits documents to one visible, correctly placed <main>; header/footer are landmarks only at page scope and <section> only when named. Data tables need th/td with scope or headers associations, and the HTML Standard forbids layout tables even though WCAG treats a layout table without th/caption as passing 1.3.1.

### Confirmed findings (survived the 3-vote check)

#### [0] WCAG 2.2 Success Criterion 1.3.1 Info and Relationships (Level A) requires that information, structure and relationships conveyed through presentation be programmatically determinable or available in text.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text.

#### [1] The first rule of ARIA use is to use a native HTML element or attribute that already has the needed semantics and behavior instead of repurposing another element and adding ARIA roles, states or properties.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w35]
Evidence: If you can use a native HTML element [HTML] or attribute with the semantics and behavior you require already built in, instead of re-purposing an element and adding an ARIA role, state or property to make it accessible, then do so.

#### [2] RECENT CHANGE: As of November 2026, W3C's 'Using ARIA' (source of the four rules of ARIA) is a Discontinued Draft (published 24 February 2026); the rules are kept for historical reference and W3C points to the ARIA Authoring Practices Guide for further guidance.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w35]
Evidence: Using ARIA is a Discontinued Draft. the four rules of ARIA are kept for historical purposes and for easier reference, but there are no plans to continue work on this document. For further guidance on how to include accessibility semantics into web design patterns and widgets using ARIA, see the ARIA Authoring Practices Guide (APG).

#### [3] As of November 2026, the ARIA in HTML Recommendation says it is NOT RECOMMENDED to set an ARIA role or aria-* attribute to a value that matches an element's implicit semantics (for example role="main" on <main>).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36]
Evidence: It is NOT RECOMMENDED for authors to set the ARIA role and aria-* attributes to values that match the implicit ARIA semantics defined in either table.

#### [4] ARIA in HTML allows an explicit role="list" on a <ul> as an exception to the no-redundant-roles guidance, because some user agents drop a list's implicit semantics when its list markers are removed visually.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36]
Evidence: However, some user agents suppress a list's implicit ARIA semantics if the list markers are removed from the visual presentation of the list items. Generally the redundant declaration of an element's implicit role would not be recommended, but in specific situations such as this, and where the role is necessary to expose, authors can explicitly add the role.

#### [5] Emulating links by attaching JavaScript event handlers to non-link elements is a documented WCAG failure (F42); such pseudo-links may not be keyboard focusable or appear in assistive technology links lists, and the a and area elements are intended for links.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w37]
Evidence: If scripting events are used to emulate links, user agents including assistive technology may not be able to identify the links in the content as links. They may be recognized as interactive controls but still not recognized as links. Such elements do not appear in the links list generated by user agents or assistive technology.

#### [6] As of November 2026, the WHATWG HTML Standard makes skipping heading levels downward non-conforming: each heading must have a level less than, equal to, or exactly one greater than the heading before it (so an <h1> followed by an <h3> is invalid).
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg]
Evidence: Each heading following another heading lead in the outline must have a heading level that is less than, equal to, or 1 greater than lead's heading level.

#### [7] W3C WAI advises avoiding skipped heading ranks (e.g. an <h2> directly followed by an <h4>), but skipping ranks is acceptable when closing subsections, such as an <h2> that follows an <h4>.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w38]
Evidence: Skipping heading ranks can be confusing and should be avoided where possible: Make sure that a <h2> is not followed directly by an <h4>, for example. It is ok to skip ranks when closing subsections, for instance, a <h2> beginning a new section, can follow an <h4> as it closes the previous section.

#### [8] WCAG 2.4.6 Headings and Labels (Level AA) does not require headings to exist; it requires that headings provided be descriptive, while correct heading markup is assessed under 1.3.1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w39]
Evidence: This success criterion requires that if headings or labels are provided, they be descriptive. This success criterion does not require headings or labels; labels for inputs are covered separately by 3.3.2 Labels or Instructions. This success criterion also does not require that content acting as a heading or label be correctly marked up or identified — that aspect is covered separately by 1.3.1 Info and Relationships.

#### [9] The HTML Standard allows at most one <main> element without the hidden attribute per document, and <main> may only have html, body, div, unnamed form, or autonomous custom elements as ancestors.
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg1]
Evidence: A document must not have more than one main element that does not have the hidden attribute specified. A hierarchically correct main element is one whose ancestor elements are limited to html, body, div, form without an accessible name, and autonomous custom elements.

#### [10] A <header> is exposed as the banner landmark only when it is not inside an article, aside, main, nav or section element (or the equivalent ARIA roles); otherwise it maps to role=generic and is not a landmark.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36]
Evidence: If not a descendant of an article, aside, main, nav or section element, or an element with role=article, complementary, main, navigation or region then role=banner Otherwise, role=generic

#### [11] A <section> element is exposed as a region landmark only when it has an accessible name; an unnamed <section> maps to role=generic.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36]
Evidence: role=region if the section element has an accessible name Otherwise, role=generic

#### [12] W3C WAI advises labelling page regions when there are two of the same type (such as two <nav> menus), while unique regions such as <main> need no additional label.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w310]
Evidence: Provide labels to distinguish two page regions of the same type, such as “main navigation” and “sub-navigation” menus using a <nav> element on the same page. Labels are also used to change the default identification of page regions, for example, to identify a <aside> region as “advertisement”. Regions that are unique, such as <main>, do not need additional labels.

#### [13] WCAG 2.4.1 Bypass Blocks can be met without a skip link: the sufficient techniques include grouping repeated material with ARIA landmarks (ARIA11) or heading elements at the start of each section (H69), alongside skip links such as G1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w311]
Evidence: Grouping blocks of repeated material in a way that can be skipped using one of the following techniques: ARIA11: Using ARIA landmarks to identify regions of a page H69: Providing heading elements at the beginning of each section of content

#### [14] WCAG 2.2 Success Criterion 2.4.2 Page Titled (Level A) requires web pages to have titles that describe their topic or purpose.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Web pages have titles that describe topic or purpose.

#### [15] In single-page applications where views change without a new URI, the Understanding document for 2.4.2 says the page title should be updated dynamically to reflect the current view.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w312]
Evidence: In cases such as Single Page Applications (SPAs), where various distinct pages/views are all nominally served from the same URI and the content of the page is changed dynamically, the title of the page should also be changed dynamically to reflect the content or topic of the current view.

#### [16] WCAG 2.2 Success Criterion 3.1.1 Language of Page (Level A) requires that the default human language of each web page be programmatically determinable (in HTML, via the lang attribute).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: The default human language of each web page can be programmatically determined.

#### [17] WCAG 2.2 Success Criterion 3.1.2 Language of Parts (Level AA) requires the language of each passage or phrase to be programmatically determinable, except proper names, technical terms, words of indeterminate language, and words that have become part of the surrounding language.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: The human language of each passage or phrase in the content can be programmatically determined except for proper names, technical terms, words of indeterminate language, and words or phrases that have become part of the vernacular of the immediately surrounding text.

#### [18] For WCAG 2.4.4 Link Purpose (In Context, Level A), the programmatically determined link context in HTML includes text in the same paragraph, list item, or table cell as the link, or an associated table header cell.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w3]
Evidence: In HTML, information that is programmatically determinable from a link in English includes text that is in the same paragraph, list item, or table cell as the link or in a table header cell that is associated with the table cell that contains the link.

#### [19] WCAG 1.3.2 Meaningful Sequence (Level A) only requires a programmatic reading order where order affects meaning, and only one correct order needs to be provided.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w313]
Evidence: Providing a particular linear order is only required where it affects meaning. There may be more than one order that is "correct" (according to the WCAG 2 definition). Only one correct order needs to be provided.

#### [20] For accessible data tables, header cells must be marked up with <th> and data cells with <td>; complex tables may additionally need scope, id and headers attributes to associate them.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w314]
Evidence: Header cells must be marked up with <th>, and data cells with <td> to make tables accessible. For more complex tables, explicit associations may be needed using scope, id, and headers attributes.

#### [21] The HTML Standard states that tables must not be used as layout aids; layout tables are non-conforming, and CSS grid, flexbox and similar are the alternatives.
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg2]
Evidence: Tables must not be used as layout aids. Historically, some web authors have misused tables in HTML as a way to control their page layout. This usage is non-conforming, because tools attempting to extract tabular data from such documents would obtain very confusing results.

#### [22] Under WCAG, a layout table is not itself a 1.3.1 failure (F43) as long as it does not contain structural markup such as <th> or <caption>; the failure is using structural markup to signal relationships that do not exist.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w315]
Evidence: Note that the use of HTML tables for layout is not an example of this failure as long as the layout table does not include improper structural markup such as <th> or <caption> elements.

### Caveats

- Conflict between sources: the HTML Standard makes layout tables and downward heading-level skips non-conforming, but WCAG does not fail a layout table that lacks th/caption (F43) and the W3C WAI tutorial only says skipped heading ranks 'should be avoided where possible'. HTML conformance and WCAG conformance are separate tests.
- The HTML Standard now defines headingoffset/headingreset attributes for computed heading levels; browser and assistive-technology support was not verified, so no claim is made about relying on them.
- The nested-<h1> non-conformance and the removal (May 2025) of the context-dependent <h1> default style are sourced from MDN (secondary), not quoted from the HTML Standard text itself.
- The W3C WAI page-regions tutorial still says <header>/<footer> inside article or section get no landmark role, while ARIA in HTML lists additional scoping ancestors (aside, main, nav); the claims follow ARIA in HTML.
- 'Using ARIA' (the four rules of ARIA) is a W3C Discontinued Draft as of 24 February 2026; its first rule is still widely cited but no longer maintained.
- Screen reader behavior (e.g. which browsers drop list semantics when list-style is none, or how landmarks are announced) was not verified against current AT/browser test data; only the specification-level statements are claimed.
- Lists are covered only through ARIA in HTML's role=list note; WCAG technique H48 (ol/ul/dl) was read but not turned into a claim to stay within the 25-claim cap.
- SC 4.1.1 Parsing is removed in WCAG 2.2 (validity of markup is no longer its own criterion); read but not claimed here as it sits at the edge of this theme.

### Refuted claims (for transparency)

- "As of November 2026, MDN states that nesting multiple <h1> elements in sectioning elements (the old outline-algorithm pattern) is now non-conforming HTML, and that a page should generally have a single <h1>." (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements, 3 of 3 refuted)
- "W3C WAI recommends scope="col"/"row" for tables with both row and column headers, scope colgroup/rowgroup for headers spanning groups, and id plus headers attributes only when headers cannot be associated strictly horizontally or vertically." (https://www.w3.org/WAI/tutorials/tables/, 2 of 3 refuted)
<!-- /theme:semantic-html-landmarks-page-structure -->

<!-- theme:aria-accessible-names-dynamic-content -->
## Theme: ARIA, accessible names & dynamic content

**Research question:** When should a web page or app use ARIA, how are accessible names computed, how should the common widget patterns (disclosure, dialog, tabs, menu button vs navigation menus) be built, and how should status messages, live regions and single-page-app route changes be announced so the result meets WCAG 2.2 AA (4.1.2, 4.1.3)?

**Summary.** The W3C sources agree that native HTML comes first: an ARIA role only changes what assistive technology is told, never how the browser behaves, so every custom role brings a keyboard and focus obligation, and redundant or conflicting ARIA is discouraged or forbidden by ARIA in HTML. Accessible names follow the accname order (aria-labelledby, then aria-label, then native labels, then content, with title as a last resort), and aria-label silently replaces the visible content of buttons, links and similar roles. The ARIA Authoring Practices Guide defines the roles, states and keys for disclosure, tabs, menu button and modal dialog, and steers ordinary site navigation to the disclosure pattern rather than the menu role. Status messages (4.1.3, Level AA) need a role or property such as role=status or role=alert on a container that exists before the message arrives, with assertive announcements kept for urgent cases; ariaNotify was added as a technique in May 2026 but is still experimental. For single-page apps there is no W3C rule; framework documentation and user research (secondary) show the common approach: announce the new page title in a live region and move focus deliberately, because client-side navigation is otherwise silent.

### Confirmed findings (survived the 3-vote check)

#### [0] RECENT CHANGE: As of November 2026, W3C's 'Using ARIA' (the home of the four rules of ARIA use) is a Discontinued Draft, dated 24 February 2026; the rules are kept for historical reference and the ARIA Working Group points developers to the ARIA Authoring Practices Guide for further guidance.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w35]
Evidence: Using ARIA is a Discontinued Draft. the four rules of ARIA are kept for historical purposes and for easier reference, but there are no plans to continue work on this document. For further guidance on how to include accessibility semantics into web design patterns and widgets using ARIA, see the ARIA Authoring Practices Guide (APG).

#### [1] The first rule of ARIA use: if a native HTML element or attribute already has the semantics and behavior you need, use it instead of re-purposing another element and adding an ARIA role, state or property.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w35]
Evidence: If you can use a native HTML element [HTML] or attribute with the semantics and behavior you require already built in, instead of re-purposing an element and adding an ARIA role, state or property to make it accessible, then do so.

#### [2] An ARIA role adds no keyboard behavior or styling: role="button" on a div is a promise that the author has also written the JavaScript for the keyboard interactions a button is expected to have.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w316] [w35]
Evidence: Is a promise that the author of that <div> has also incorporated JavaScript that provides the keyboard interactions expected for a button. Unlike HTML input elements, ARIA roles do not cause browsers to provide keyboard behaviors or styling.

#### [3] Do not put role="presentation" or aria-hidden="true" on a focusable element, because some users will then focus on 'nothing'.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w35]
Evidence: Do not use role="presentation" or aria-hidden="true" on a focusable element . Using either of these on a focusable element will result in some users focusing on 'nothing'.

#### [4] ARIA in HTML marks as NOT RECOMMENDED setting a role or aria-* attribute to a value that only repeats the element's implicit ARIA semantics (for example role="button" on a button element), calling it unnecessary and a possible source of unintended consequences.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36]
Evidence: It is NOT RECOMMENDED for authors to set the ARIA role and aria-* attributes to values that match the implicit ARIA semantics defined in either table. Doing so is unnecessary and can potentially lead to unintended consequences.

#### [5] Authors must not use aria-label or aria-labelledby on HTML elements whose implicit ARIA role cannot be named (naming prohibited).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w36] [w317]
Evidence: Authors MUST NOT specify aria-label or aria-labelledby on elements with implicit WAI-ARIA roles which cannot be named.

#### [6] WAI-ARIA 1.2 says that when label text is available in the DOM (typically visible text), authors SHOULD use aria-labelledby and SHOULD NOT use aria-label.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w317]
Evidence: If the label text is available in the DOM (i.e. typically visible text content), authors SHOULD use aria-labelledby and SHOULD NOT use aria-label.

#### [7] In the accessible name computation, a tooltip attribute such as HTML title is used only when nothing else, including the element's subtree content, has produced a name.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w318]
Evidence: Tooltip attributes are used only if nothing else, including subtree content, has provided results.

#### [8] Putting aria-label on an element whose role takes its name from its content (such as a button or link) hides that content from assistive technology users; the APG strongly recommends against this except in rare cases.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w319]
Evidence: If aria-label is applied to an element with one of the roles that supports naming from child content, content contained in the element and its descendants is hidden from assistive technology users. It is strongly recommended to avoid using aria-label to override content of one of these elements except in rare circumstances where hiding content from assistive technology users is beneficial.

#### [9] WCAG 4.1.2 Name, Role, Value is aimed mainly at authors who build or script their own components; standard HTML controls already meet it when used according to specification.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w320]
Evidence: This success criterion is primarily for web authors who develop or script their own user interface components. For example, standard HTML controls already meet this success criterion when used according to specification.

#### [10] In the APG disclosure (show/hide) pattern, the control is a button whose aria-expanded is true when the content is visible and false when it is hidden; aria-controls pointing to the content is optional.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w321]
Evidence: The element that shows and hides the content has role button. When the content is visible, the element with role button has aria-expanded set to true. When the content area is hidden, it is set to false. Optionally, the element with role button has a value specified for aria-controls that refers to the element that contains all the content that is shown or hidden.

#### [11] In the APG menu button pattern, the button has aria-haspopup set to menu (or true), aria-expanded is true while the menu is displayed and false while it is hidden, and the element holding the menu items has role menu.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w324]
Evidence: The element with role button has aria-haspopup set to either menu or true. When the menu is displayed, the element with role button has aria-expanded set to true. When the menu is hidden, aria-expanded is set to false. The element that contains the menu items displayed by activating the button has role menu.

#### [12] In the APG tabs pattern, each tab's aria-controls refers to its tab panel, the active tab has aria-selected set to true and every other tab has it set to false.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w325]
Evidence: Each element with role tab has the property aria-controls referring to its associated tabpanel element. The active tab element has the state aria-selected set to true and all other tab elements have it set to false.

#### [13] Authors must give an element with role dialog an accessible name, using aria-label or aria-labelledby.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w317] [w326]
Evidence: Authors MUST provide an accessible name for a dialog, which can be done with the aria-label or aria-labelledby attribute.

#### [14] When a modal dialog closes, focus should return to the element that opened it, unless that element no longer exists or the workflow makes another target more logical.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w326]
Evidence: When a dialog closes, focus returns to the element that invoked the dialog unless either: The invoking element no longer exists. Then, focus is set on another element that provides logical work flow.

#### [15] With the native HTML dialog element, the browser itself handles moving focus into a modal dialog, returning focus to the invoking element when it closes, keeping focus inside the dialog (and browser chrome), making outside content inert and closing on Escape, which a custom ARIA dialog has to script.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w327]
Evidence: As well as meeting the first rule of ARIA, the HTML dialog element offers several advantages to its ARIA counterpart, with the browser handling these features: keyboard focus is moved to the newly-opened modal dialog; keyboard focus returns to the invoking element (assuming the element is still on the page) when the modal dialog is closed;

#### [16] WCAG 2.2 SC 4.1.3 Status Messages (Level AA) requires that status messages in markup be programmatically determinable through role or properties so assistive technology can present them without moving focus to them.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w328]
Evidence: In content implemented using markup languages, status messages can be programmatically determined through role or properties such that they can be presented to the user by assistive technologies without receiving focus.

#### [17] In WAI-ARIA 1.2, role="status" carries an implicit aria-live value of polite and an implicit aria-atomic value of true.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w317] [w329]
Evidence: Elements with the role status have an implicit aria-live value of polite and an implicit aria-atomic value of true.

#### [18] The live-region container (for example the element with role="status") must already be in the page before the status message is inserted into it; ARIA22's test checks that the role is present before the message occurs.
Confidence: medium · Vote: 1 of 3 refuted · Sources: [w329]
Evidence: Check that the container destined to hold the status message has a role attribute with a value of status before the status message occurs.

#### [19] Authors SHOULD NOT use aria-live="assertive" unless the interruption is imperative; polite regions are announced at the next graceful opportunity.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w317]
Evidence: When live regions are marked as polite, assistive technologies SHOULD announce updates at the next graceful opportunity, such as at the end of speaking the current sentence or when the user pauses typing. When live regions are marked as assertive, assistive technologies SHOULD notify the user immediately. Because an interruption may disorient users or cause them to not complete their current task, authors SHOULD NOT use the assertive value unless the interruption is imperative.

#### [20] RECENT CHANGE: As of November 2026, WCAG 2.2 lists technique ARIA27 (document.ariaNotify, added 11 May 2026) as sufficient for 4.1.3, but the technique says ariaNotify is still experimental (as of April 2026) and should be used only as a progressive enhancement alongside a live region.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w330] [github]
Evidence: As of April 2026, ariaNotify is still an experimental feature in web browsers and assistive technologies. Until it is more broadly supported, only use ariaNotify as a progressive enhancement in combination with other more reliable techniques such as ARIA25: Using an ARIA live region to convey the status of a progress bar.

#### [21] As of November 2026, SvelteKit announces each client-side navigation by injecting a live region that reads out the new page name, taken from the <title> element, so each page needs a unique, descriptive title.
Confidence: high · Vote: 0 of 3 refuted · Sources: [svelte]
Evidence: Since navigation between pages in SvelteKit happens without reloading the page (known as client-side routing), SvelteKit injects a live region onto the page that will read out the new page name after each navigation. This determines the page name to announce by inspecting the <title> element.

#### [22] As of November 2026, neither Nuxt nor Vue Router moves focus after a client-side navigation, so focus stays where it was (usually the link just activated) unless the app moves it.
Confidence: high · Vote: 0 of 3 refuted · Sources: [nuxt]
Evidence: After a client-side navigation, focus stays where it was, which is usually the link the user just activated. Vue Router does not move it and neither does Nuxt, so a keyboard user can end up tabbing through the whole header again to reach the content that just changed.

#### [23] In 2019 user testing of client-side routing techniques with people with disabilities (published on a framework vendor's blog), moving focus to a heading on route change was found to be the best experience.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [gatsbyjs]
Evidence: Focusing on a heading was found to be the best experience, as it would save time and make it clear what happened.

### Caveats

- No W3C or WCAG normative text covers route-change announcements or focus placement in single-page apps; the SPA claims rest on framework vendors' own documentation (primary only for what those frameworks do) and on one 2019 user-testing study published on a framework vendor's blog (secondary).
- Using ARIA, the source of the four 'rules of ARIA use', became a Discontinued Draft on 24 February 2026; its rules remain published 'for historical purposes', so cite them as still-useful guidance rather than a maintained W3C note.
- Accessible Name and Description Computation 1.2 is still a W3C Working Draft (04 November 2026); the latest Recommendation is accname 1.1, so step details can still change.
- APG patterns illustrate conforming ARIA 1.2 use but the APG states its examples do not work around browser and assistive technology support gaps and do not indicate mobile or touch compatibility; per-combination support data (for example the ARIA-AT project) was not researched here.
- Researched and quoted in the search log but left out to stay within the 25-claim limit: role=button keyboard keys (Enter/Return and Space), the accname definition of 'hidden' (off-screen and opacity:0 text still names things), the APG 'avoid browser fallback' naming rule, failure F59, Tab not moving between menu items, dialogs and expand/collapse changes being outside 4.1.3, tabs keyboard interaction, the aria-modal 'only when truly modal' rule, aria-hidden's 'with caution' rule and label-in-name (2.5.3).

### Refuted claims (for transparency)

- "Typical site navigation with dropdown lists of links should not use the ARIA menu role; the APG builds it with the disclosure pattern instead, because site navigation does not provide the complex functionality assistive technologies expect from a widget with the menu role." (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/, 2 of 3 refuted)
<!-- /theme:aria-accessible-names-dynamic-content -->

<!-- theme:keyboard-focus-pointer-targets -->
## Theme: Keyboard, focus & pointer targets

**Research question:** What do WCAG 2.2 and the HTML, ARIA Authoring Practices and MDN references require and recommend for keyboard operability, focus order and visibility, modal dialog focus handling, and pointer targets on web pages and apps?

**Summary.** WCAG 2.2 requires that everything work from a keyboard without timing demands (2.1.1), that focus never gets stuck (2.1.2), that single-character shortcuts can be turned off, remapped or scoped to focus (2.1.4), that focus order preserve meaning (2.4.3), and that a visible focus indicator exists (2.4.7) and is never entirely hidden by author content such as sticky banners (2.4.11, AA, new in 2.2); 2.4.13 Focus Appearance sets a 2px-perimeter, 3:1 bar at AAA only. The APG and HTML Standard steer authors to DOM order plus tabindex 0 and -1, warn against positive tabindex, and describe the roving tabindex pattern for composite widgets. The native dialog element opened with showModal() makes the rest of the page inert, moves focus in, returns it to the invoker on close and closes on Escape, while inert itself is meant only for visually obscured content. For pointer input, names must contain visible label text (2.5.3), actions should complete on the up-event (2.5.2), dragging needs a single-pointer alternative (2.5.7), and targets need 24 by 24 CSS pixels or equivalent spacing (2.5.8).

### Confirmed findings (survived the 3-vote check)

#### [0] SC 2.1.1 Keyboard (Level A) requires all functionality to be operable through a keyboard interface without requiring specific timings for individual keystrokes; the only exception is when the underlying function requires path-dependent input (not just the endpoints), such as freehand drawing.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w331]
Evidence: All functionality of the content is operable through a keyboard interface without requiring specific timings for individual keystrokes, except where the underlying function requires input that depends on the path of the user's movement and not just the endpoints.

#### [1] SC 2.1.2 No Keyboard Trap (Level A) requires that keyboard focus can be moved away from any component it can reach using only the keyboard, and if leaving needs more than unmodified arrow or Tab keys or other standard exit methods, the user must be told how.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w332]
Evidence: If keyboard focus can be moved to a component of the page using a keyboard interface, then focus can be moved away from that component using only a keyboard interface, and, if it requires more than unmodified arrow or tab keys or other standard exit methods, the user is advised of the method for moving focus away.

#### [2] Constraining focus inside a modal dialog or popover does not fail SC 2.1.2, provided the user knows how to leave the component.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w332]
Evidence: There may be times when it's appropriate for a web page to restrict focus to a subsection of the content – for example, when the user is inside a modal dialog or popover. This does not fail the requirements of this criterion, as long as the user knows how to "untrap" the focus and leave that component.

#### [3] SC 2.1.4 Character Key Shortcuts (Level A): a shortcut that uses only letter, punctuation, number or symbol characters must be able to be turned off, be remappable to include a non-printable key such as Ctrl or Alt, or be active only while its component has focus.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w333]
Evidence: If a keyboard shortcut is implemented in content using only letter (including upper- and lower-case letters), punctuation, number, or symbol characters, then at least one of the following is true: Turn off A mechanism is available to turn the shortcut off; Remap A mechanism is available to remap the shortcut to include one or more non-printable keyboard keys (e.g., Ctrl, Alt); Active only on focus The keyboard shortcut for a user interface component is only active when that component has focus.

#### [4] SC 2.1.4 also covers shortcuts made of a sequence of character keys, such as pressing G then A in quick succession.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w333]
Evidence: The success criterion also applies to situations where a shortcut is based on a sequence of character keys – for example, pressing G and then A in quick succession to trigger an action.

#### [5] Per the Understanding document for SC 2.4.3 Focus Order, when no scripting or tabindex attributes are used, the sequential navigation order is the order in which components appear in the content stream, so source order is the primary lever for a logical focus order.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w334]
Evidence: If no scripting or tabindex attributes are used, the navigation order is the order that components appear in the content stream.

#### [6] The APG strongly advises authors not to use positive tabindex values (1 to 32767), because elements with tabindex="0" and natively focusable elements are placed in the tab sequence after every element with a positive value;
Confidence: high · Vote: 0 of 3 refuted · Sources: [w335] [html-spec-whatwg3] [developer-mozilla1]
Evidence: Authors are strongly advised NOT to use these values. The element is placed in the tab sequence based on the value of tabindex. Elements with a tabindex value of 0 and elements that are focusable by default will be in the sequence after elements with a tabindex value of 1 or greater.

#### [7] tabindex="-1" leaves an element out of the Tab sequence but still lets script focus it with element.focus(), which is the pattern for programmatically focused targets such as a dialog heading or an error message.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w335] [developer-mozilla1]
Evidence: The element is not included in the tab sequence but is focusable with element.focus().

#### [8] As of November 2026, the HTML Standard states that the tabindex attribute cannot make an element non-focusable; the only ways for an author to do that are disabling the element or making it inert.
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg3]
Evidence: Note that the tabindex attribute cannot be used to make an element non-focusable. The only way a page author can do that is by disabling the element, or making it inert.

#### [9] In the APG roving tabindex pattern for composite widgets, the one element of the component included in the tab sequence has tabindex="0" and every other focusable element in the composite has tabindex="-1".
Confidence: high · Vote: 0 of 3 refuted · Sources: [w335]
Evidence: When using roving tabindex to manage focus in a composite UI component, the element that is to be included in the tab sequence has tabindex="0" and all other focusable elements contained in the composite have tabindex="-1".

#### [10] SC 2.4.7 Focus Visible (Level AA) requires a mode of operation in which the keyboard focus indicator is visible, and the Understanding document states that the indicator must not be time limited: once shown, it must stay visible.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w336]
Evidence: Authors are responsible for providing at least one mode of operation where the focus is visible. In most cases there is only one mode of operation so this success criterion applies. The focus indicator must not be time limited: when the keyboard focus is shown, it must remain visible.

#### [11] Styling focus with the CSS :focus-visible pseudo-class is a WCAG sufficient technique (C45) for SC 2.4.7: browsers always show :focus-visible styles during keyboard navigation but generally not after a mouse or pointer interaction, except on elements such as inputs that take keyboard input.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w337]
Evidence: user agents apply additional heuristics and logic to decide when to show :focus-visible styles – in particular, browsers always show these styles when a user is navigating using the keyboard, but will generally not show them as a result of a mouse/pointer interaction (with the exception of elements that also support keyboard input, such as <input> elements).

#### [12] SC 2.4.11 Focus Not Obscured (Minimum) (Level AA) requires only that a component receiving keyboard focus is not entirely hidden by author-created content, so a partly obscured focused component can still pass.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w338]
Evidence: When a user interface component receives keyboard focus, the component is not entirely hidden due to author-created content.

#### [13] A sticky notification such as a cookie banner fails SC 2.4.11 if it entirely obscures a component receiving focus; documented ways to pass include making the banner modal or using scroll padding so it does not overlap other content.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w338]
Evidence: A notification implemented as sticky content, such as a cookie banner, will fail this success criterion if it entirely obscures a component receiving focus. Ways of passing include making the banner modal so the user has to dismiss the banner before navigating through the page, or using scroll padding so the banner does not overlap other content.

#### [14] SC 2.4.13 Focus Appearance (Level AAA) requires that an area of the visible focus indicator be at least as large as a 2 CSS pixel thick perimeter of the unfocused component and have at least 3:1 contrast between the same pixels in focused and unfocused states.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w339]
Evidence: When the keyboard focus indicator is visible, an area of the focus indicator meets all the following: is at least as large as the area of a 2 CSS pixel thick perimeter of the unfocused component or sub-component, and has a contrast ratio of at least 3:1 between the same pixels in the focused and unfocused states.

#### [15] Per technique G1 for SC 2.4.1 Bypass Blocks, a skip link to the main content does not have to be visible until it receives keyboard focus, although keeping it visible at all times is preferable.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w340] [w311]
Evidence: It is preferable for links to be visible at all times, since users navigating via the keyboard include switch users, those using techniques that generate keyboard strokes slowly, screen magnification software users, screen reader users working with sighted colleagues, keyboard only users and those navigating using voice recognition software. However, Success Criterion 2.4.1 Bypass Blocks does not require that they be visible when they do not have focus, and links that are visible only when they have focus can meet this success criterion.

#### [16] When a dialog element is opened with showModal(), the browser itself makes every node outside the dialog inert (as of November 2026).
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg3] [w327] [developer-mozilla2]
Evidence: A Document document is blocked by a modal dialog subject if subject is the topmost dialog element in document's top layer. While document is so blocked, every node that is connected to document, with the exception of the subject element and its flat tree descendants, must become inert.

#### [17] When a modal opened from the native dialog element closes, the browser returns keyboard focus to the invoking element if it is still on the page; the APG expects the same of custom modal dialogs.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w327] [w326] [html-spec-whatwg4]
Evidence: keyboard focus returns to the invoking element (assuming the element is still on the page) when the modal dialog is closed;

#### [18] The HTML Standard tells authors to put the autofocus attribute on the dialog descendant the user is expected to interact with immediately after it opens, or on the dialog element itself if there is no such element, rather than relying on the default dialog focusing steps (as of November 2026).
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg4] [developer-mozilla2]
Evidence: As such, authors should use the autofocus attribute on the descendant element of the dialog that the user is expected to immediately interact with after the dialog opens. If there is no such element, then authors should use the autofocus attribute on the dialog element itself.

#### [19] SC 2.5.3 Label in Name (Level A) requires that, for a component with a visible text label, its accessible name contains the text that is presented visually.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w341]
Evidence: For user interface components with labels that include text or images of text, the name contains the text that is presented visually.

#### [20] Because aria-label and aria-labelledby take precedence over visible text in the accessible name calculation, the Understanding document for SC 2.5.3 Label in Name says aria-label should be avoided or used carefully when a visible label already exists.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w341]
Evidence: Both aria-label and aria-labelledby take precedence in the name calculation, overriding the visible text as the accessible name even when the visible text label is programmatically associated with the control. For this reason, when a visible label already exists, aria-label should be avoided or used carefully, and aria-labelledby should be used as a supplement with care.

#### [21] The Understanding document for SC 2.5.2 Pointer Cancellation recommends generic click/activation events, noting that the JavaScript click event fires on release of the primary button (an up-event) and is device-independent.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w342]
Evidence: Authors can reduce the problem of users inadvertently triggering an action by using generic platform activation/click events that activate functionality on the up-event. For example, the click event in JavaScript triggers on release of the primary mouse button, and is an example of an implicit up-event. Despite its name, the click event is device-independent and also works for touch and keyboard interaction.

#### [22] A keyboard alternative to a dragging operation does not by itself satisfy SC 2.5.7 Dragging Movements (Level AA); it passes only if that alternative also provides controls that can be clicked or tapped with a single pointer.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w343]
Evidence: However, achieving keyboard equivalence for a dragging operation does not automatically meet this success criterion, unless that equivalent keyboard operation also provides controls that can be clicked or tapped with a pointer.

#### [23] SC 2.5.8 Target Size (Minimum) (Level AA) requires pointer targets of at least 24 by 24 CSS pixels, unless an exception applies, the first being spacing: an undersized target passes if a 24 CSS pixel diameter circle centered on its bounding box does not intersect another target or another undersized target's circle.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w344]
Evidence: The requirement is for targets to be at least 24 by 24 CSS pixels in size. There are five exceptions: Spacing: Undersized targets (those less than 24 by 24 CSS pixels) are positioned so that if a 24 CSS pixel diameter circle is centered on the bounding box of each, the circles do not intersect another target or the circle for another undersized target.

### Caveats

- The HTML Standard is a living standard: dialog focusing steps, closedby and inert behavior are dated as of November 2026 and could change; browser implementation of these steps was not independently tested.
- WCAG Understanding documents and Techniques are informative, not normative; claims that rely on Intent text or a sufficient technique (C45, G1, H102) state guidance, not the success criterion text itself.
- Screen reader and browser behaviors (for example whether a given assistive technology passes single-key presses through) vary by platform and version; no claim here asserts a specific AT behavior beyond what the W3C pages state.
- Focus Not Obscured (Enhanced) 2.4.12 and Target Size (Enhanced) 2.5.5 are AAA and are mentioned only as context, not researched in depth.
- Skip links are covered only through technique G1 and SC 2.4.1; implementation details such as focusing a target that is not natively focusable and visually hidden-until-focus CSS were not sourced to a primary page.

### Refuted claims (for transparency)

- "The HTML Standard says authors should make content inert only when it is also visually obscured, and that for individual form controls the disabled attribute is usually more appropriate than inert, because inert content cannot be perceived or used by anyone." (https://html.spec.whatwg.org/multipage/interaction.html, 3 of 3 refuted)
<!-- /theme:keyboard-focus-pointer-targets -->

<!-- theme:forms-errors-authentication -->
## Theme: Forms, errors & authentication

**Research question:** What do WCAG 2.2 AA and the standards behind it require of form labels and instructions, input purpose and autocomplete, error identification, suggestion and prevention, redundant entry, accessible authentication, consistent help, required fields and grouping?

**Summary.** The W3C Understanding documents establish that every input, optional or required, needs a label or instructions that all users can see, and that user-data inputs must expose their purpose programmatically (in HTML, through autocomplete tokens defined in the WHATWG standard), not rely on browser guessing. Detected errors must be identified and described in text (3.3.1), with known fixes suggested (3.3.3), and pages that create legal, financial or data-deletion consequences must be reversible, checked, or confirmed (3.3.4). Within one process, the site itself, not browser autofill, must re-supply information already entered (3.3.7). Login and second-factor steps must not force remembering, solving or transcribing: blocking paste or password managers fails 3.3.8, while object-recognition CAPTCHAs are tolerated at AA only. Help mechanisms repeated across pages must stay in the same relative order (3.2.6), and the WAI tutorials add practical patterns for required fields, fieldset/legend grouping and error summaries.

### Confirmed findings (survived the 3-vote check)

#### [0] 3.3.2 Labels or Instructions (Level A) applies to every form field, optional or required: the word "requires" in its normative text means "accepts", "expects" or "allows".
Confidence: high · Vote: 0 of 3 refuted · Sources: [w345]
Evidence: The use of "requires" in this criterion's normative wording does not mean that the criterion only applies to required form fields. It is used here as a synonym for "accepts", "expects", or "allows". The criterion applies to all form fields, whether they're required or optional.

#### [1] A control named only through aria-label can pass 4.1.2 Name, Role, Value yet fail 3.3.2 Labels or Instructions, because the label is presented only to assistive-technology users rather than to all users.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w345]
Evidence: It is possible for controls and inputs to have an appropriate accessible name or description (for example, using aria-label="...") and therefore pass Success Criterion 4.1.2 Name, Role, Value, but to still fail this success criterion (because the labels or instructions are not presented to all users, but only to those using assistive technologies).

#### [2] Placeholder text is not a replacement for a label: the W3C WAI forms tutorial notes that screen readers do not treat placeholder text as labels, and that placeholder instructions disappear once the user starts typing.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w346]
Evidence: While placeholder text provides valuable guidance for many users, placeholder text is not a replacement for labels. Assistive technologies, such as screen readers, do not treat placeholder text as labels.

#### [3] Under 1.3.5 Identify Input Purpose, what counts is whether an input exposes its purpose programmatically (for example with a valid autocomplete token); a browser that autofills by guessing from heuristics does not satisfy the criterion.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w347]
Evidence: Whether or not user agents actually autofill inputs is not relevant when evaluating this criterion. What matters is whether or not the inputs programmatically expose their purpose. Conversely, user agents may use heuristics, rather than programmatically determined purposes, to autofill inputs – this is not sufficient to meet the requirements of this criterion.

#### [4] 1.3.5 Identify Input Purpose applies only to inputs that collect information about the user; a field for someone else's data does not need to expose its purpose even if that purpose appears in the WCAG Input Purposes list.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w347]
Evidence: This success criterion is specifically scoped to inputs collecting information about the user. The list of Input Purposes includes a few values that may not strictly be interpreted as directly relating to a user – most prominently, transaction-amount. An input field for information that is not about the user does not need to programmatically expose its purpose, even if that purpose is included in the Input Purposes list.

#### [5] Authors who switch off browser autofill must still expose each user-data input's purpose to meet 1.3.5; the Understanding document points to turning autocomplete off at the form level while still giving each input an explicit purpose.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w347]
Evidence: In some instances, authors may want to prevent user agents from autofilling form fields. However, in order to meet the requirements of this criterion, input purposes still need to be programmatically determinable. For HTML, there are methods to turn off autocomplete/autofill behavior in browsers at form level, while still allowing for an explicit purpose to be specified for inputs

#### [6] In the WHATWG HTML Standard (as of November 2026), autocomplete="off" signals that a control's data is particularly sensitive, will never be reused (such as a one-time key), or that the page supplies its own autocomplete mechanism.
Confidence: high · Vote: 0 of 3 refuted · Sources: [html-spec-whatwg5]
Evidence: The "off" keyword indicates either that the control's input data is particularly sensitive (for example the activation code for a nuclear weapon); or that it is a value that will never be reused (for example a one-time-key for a bank login) and the user will therefore have to explicitly enter the data each time, instead of being able to rely on the UA to prefill the value for them; or that the document provides its own autocomplete mechanism and does not want the user agent to provide autocompletion values.

#### [7] Under 3.3.1 Error Identification, an automatically detected input error must be described in text; re-displaying a failed form with no hint that submission failed is not sufficient, though color or icons may be added alongside the text.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w348]
Evidence: In the case of an unsuccessful form submission, it is not sufficient to only re-display the form without providing any hint that the submission failed. The error must be indicated in text.

#### [8] Native HTML client-side validation meets 3.3.1 Error Identification, but the Understanding document lists drawbacks, including that only the first error is exposed per submission and that default messages may be too generic to meet 3.3.3 Error Suggestion.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w348]
Evidence: If several errors are present, only the first error message is exposed; once the user has provided an input that conforms to the type of field, and resubmits the form, the next error (if present) will be exposed. This means that repeated resubmissions and corrections may be required.

#### [9] An error message such as "Email is not valid" satisfies 3.3.1 Error Identification but not 3.3.3 Error Suggestion; a message that also says how to fix the input can satisfy both.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w348]
Evidence: For instance, "Email is not valid" would pass 3.3.1, but "Please provide a valid email address in the format name@domain.com" also conveys how it can be fixed and passes both.

#### [10] 3.3.3 Error Suggestion (Level AA) requires known correction suggestions to be given to the user, except where doing so would jeopardize the security or purpose of the content.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w349]
Evidence: If an input error is automatically detected and suggestions for correction are known, then the suggestions are provided to the user, unless it would jeopardize the security or purpose of the content.

#### [11] 3.3.4 Error Prevention (Legal, Financial, Data) applies to pages that create legal commitments or financial transactions, modify or delete user-controllable stored data, or submit test responses, and is met by any one of: reversible submissions, checking input with a chance to correct, or a review-confirm-correct step before finalizing.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w350]
Evidence: For web pages that cause legal commitments or financial transactions for the user to occur, that modify or delete user-controllable data in data storage systems, or that submit user test responses, at least one of the following is true:

#### [12] 3.3.4 does not require a confirmation on every save or on ordinary editing; for user-controllable data, its aim is to prevent mass loss of data such as deleting a file or record.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w350]
Evidence: When referring to modification or deletion of 'user controllable' data, the intent is to prevent mass loss of data such as deleting a file or record. It is not the intent to require a confirmation for each save command or the simple creation or editing of documents, records or other data.

#### [13] Browser autocomplete does not satisfy 3.3.7 Redundant Entry (Level A); the website itself must supply previously entered information or avoid asking for it again.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w351]
Evidence: The autocomplete feature of browsers is not considered sufficient because it is the content (the website) that needs to provide the stored information for a redundant entry, or avoid asking for the same information again.

#### [14] 3.3.7 Redundant Entry does not require storing information between sessions, but a single process can span domains, so a checkout that hands off to a third-party payment provider is in scope.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w351]
Evidence: This success criterion does not add a requirement to store information between sessions. A process is defined on the basis of an activity and is not applicable when a user returns after closing a session or navigating away. However, a process can run across different domains, so if a check-out process includes a 3rd party payment provider, that would be in scope.

#### [15] Under 3.3.8 Accessible Authentication (Minimum), blocking paste into authentication fields, or asking for selected characters of a password (for example the 1st, 3rd and 5th), fails the criterion unless another method is available.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w352]
Evidence: Blocking people from pasting into authentication fields (see the example in login forms), or using a different format between the copied text and the input field (for example, "Enter the 1st, 3rd, and 5th character of your password"), would force the user to transcribe information and therefore fail this criterion, unless another method is available.

#### [16] For 3.3.8, a two-factor step that requires manually transcribing a verification code is not compliant; users must at least be able to paste the code, and user agents must be able to fill the field automatically.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w352]
Evidence: A service that requires manual transcription of a verification code is not compliant. As with usernames and passwords, it must be possible for a user to at least paste the code (such as from a standalone third-party password manager, text message application, or software-based security key), and to allow user agents to fill in the fields automatically.

#### [17] A username and password login can meet 3.3.8 if the browser and third-party password managers can fill the fields; the Understanding document says a form that meets 1.3.5 Input Purpose and has proper accessible names should be reliably recognized and autofilled.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w352]
Evidence: Websites can use username (or email) and password inputs as an authentication method if the author enables the user agent (browser) and any third-party password managers to fill in the fields. Generally, if the login form meets Success Criterion 1.3.5 Input Purpose, and the form controls have an appropriate accessible name in accordance with Success Criterion 4.1.2 Name, Role, Value, user agents and password managers should be able to reliably recognize the fields and automatically fill them in.

#### [18] CAPTCHAs that ask users to recognize objects or pick content they supplied themselves are excepted at Level AA (3.3.8) but not at Level AAA (3.3.9 Accessible Authentication (Enhanced)); math or logic puzzles are not excepted at either level.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w352]
Evidence: While recognizing objects, or a picture the user has previously provided, are cognitive function tests, these are excepted in this criterion at AA level. However, these cases are not excepted in Success Criterion 3.3.9 Accessible Authentication (Enhanced) at AAA level.

#### [19] Every step of a multi-step authentication process, including multi-factor steps and account recovery, must comply with 3.3.8; there must be a path through authentication that does not rely on a cognitive function test.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w352]
Evidence: If there is more than one step in the authentication process, such as with multi-factor authentication, all steps need to comply with this success criterion to pass. There needs to be a path through authentication that does not rely on cognitive function tests.

#### [20] 3.2.6 Consistent Help (Level A) does not require a site to provide help; it only requires that a help mechanism repeated across a set of pages appears in the same relative order, so leaving help off some pages is not a violation.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w353]
Evidence: While it is recommended to consistently implement a help mechanism across a set of web pages, this criterion specifically pertains to pages that do include such a mechanism. Therefore, the absence of a help mechanism on certain pages within a set does not constitute a violation.

#### [21] The W3C WAI forms tutorial says radio button groups should always be grouped with <fieldset>, with <legend> acting as the group's heading.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w354]
Evidence: In the example below, there are three radio buttons that allow the user to choose an output format. Radio button groups should always be grouped using <fieldset>.

#### [22] The W3C WAI forms tutorial recommends marking required fields both in the visible label text (such as "(required)") and with the HTML required attribute, which browsers use to block submission and announce missing input.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w355]
Evidence: Forms frequently include required input that needs to be clearly identified using labels. Also, the required attribute can be added to form controls, to programmatically indicate that they are required.

#### [23] MDN advises against setting aria-invalid="true" on empty required fields until the user has tried to submit the form, and recommends setting it from validation along with a message that suggests a fix.
Confidence: medium · Vote: 1 of 3 refuted · Sources: [developer-mozilla4]
Evidence: Do not set aria-invalid="true" on empty required elements until after the user attempts to submit the form. They may still be working on filling it out.

#### [24] For errors inserted without a page reload, the W3C WAI forms tutorial recommends a summary list at the top of the form in a container with role="alert", with each error linking to its field.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w356]
Evidence: The list of errors should be inserted into a prominent container on the top to inform the user in such a case. In addition to the advice above, this container should have the role attribute set to alert to make assistive technology users aware of this change.

### Caveats

- MDN is cited as a secondary source (it documents browser behavior but is not the standard). Its account of browser and password-manager behavior could change.
- The WAI forms tutorials are informative guidance from W3C, not normative WCAG requirements; claims drawn from them are recommendations, not conformance requirements.
- The WAI tutorial's notes on aria-labelledby support and placeholder rendering say 'at the time of writing'; current assistive-technology support was not independently verified.
- No primary source checked here covers how specific screen readers announce required, invalid or legend text today; the tutorial notes only that legend announcement varies by configuration.
- The tutorial example pairs required with aria-required="true" for older browsers; whether that redundancy is still needed in current browser/AT combinations was not verified against a primary support source.
- Not covered by a separate claim (kept to the 25-claim cap): label for/id association, the 3.3.7 exception for re-typing a newly created password, MDN's note that browsers may ignore autocomplete="off" on login fields, specific autocomplete tokens such as new-password, one-time-code and webauthn (documented in WHATWG and MDN), and 1.3.1 guidance on marking required fields with more than color.
<!-- /theme:forms-errors-authentication -->

<!-- theme:color-contrast-text-resizing-reflow-motion -->
## Theme: Color, contrast, text resizing, reflow & motion

**Research question:** What do WCAG 2.2 and the related W3C and MDN specifications require for color, contrast, text resizing, reflow, text spacing, hover/focus content, moving and flashing content, and motion, and what is the status of APCA and WCAG 3 contrast?

**Summary.** WCAG 2.2 (W3C Recommendation, 12 December 2024) sets text contrast at 4.5:1, or 3:1 for large-scale text (at least 18pt, or 14pt bold), using a contrast ratio of (L1 + 0.05) / (L2 + 0.05) over sRGB relative luminance, and the Understanding docs say computed ratios are not rounded. Non-text contrast requires 3:1 for the visual information that identifies controls, their states and meaningful graphics, and Use of Color forbids color as the only visual means of conveying information, though a link color with 3:1 contrast against surrounding text is a documented sufficient technique. Layout criteria require text resizable to 200%, reflow at 320 CSS pixels wide (equal to 1280px at 400% zoom), tolerance of user text-spacing overrides at fixed multipliers, and hover/focus content that is dismissible, hoverable and persistent. Motion criteria require a pause/stop/hide mechanism for auto-starting motion over five seconds and no more than three flashes per second above thresholds (both Level A), while Animation from Interactions is Level AAA and is commonly met with the prefers-reduced-motion media feature defined in Media Queries Level 5. As of November 2026, WCAG 3 is a Working Draft whose contrast algorithm is still undetermined, and APCA is not part of any W3C standard.

### Confirmed findings (survived the 3-vote check)

#### [0] WCAG 2.2 SC 1.4.3 Contrast (Minimum), Level AA, requires text and images of text to have a contrast ratio of at least 4.5:1, and large-scale text and images of large-scale text at least 3:1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w357]
Evidence: The visual presentation of text and images of text has a contrast ratio of at least 4.5:1, except for the following: Large Text Large-scale text and images of large-scale text have a contrast ratio of at least 3:1;

#### [1] SC 1.4.3 places no contrast requirement on text in inactive user interface components, pure decoration, text not visible to anyone, text that is part of a picture with significant other visual content, or text that is part of a logo or brand name.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Incidental Text or images of text that are part of an inactive user interface component, that are pure decoration, that are not visible to anyone, or that are part of a picture that contains significant other visual content, have no contrast requirement. Logotypes Text that is part of a logo or brand name has no contrast requirement.

#### [2] WCAG 2.2 defines the contrast ratio as (L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the lighter color and L2 that of the darker, giving values from 1:1 to 21:1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: contrast ratio (L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the lighter of the colors, and L2 is the relative luminance of the darker of the colors. Note 1 Contrast ratios can range from 1 to 21 (commonly written 1:1 to 21:1).

#### [3] For sRGB, WCAG 2.2 computes relative luminance as L = 0.2126 * R + 0.7152 * G + 0.0722 * B, where each 8-bit channel is divided by 255 and linearized (value/12.92 at or below 0.04045, otherwise ((value+0.055)/1.055)^2.4).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: For the sRGB colorspace, the relative luminance of a color is defined as L = 0.2126 * R + 0.7152 * G + 0.0722 * B where R, G and B are defined as: if RsRGB <= 0.04045 then R = RsRGB/12.92 else R = ((RsRGB+0.055)/1.055) ^ 2.4

#### [4] The 4.5:1 and 3:1 ratios are thresholds and computed values are not rounded, so a ratio of 4.499:1 does not meet 4.5:1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w357]
Evidence: The 3:1 and 4.5:1 contrast ratios referenced in this success criterion are intended to be treated as threshold values. When comparing the computed contrast ratio to the Success Criterion ratio, the computed values should not be rounded (e.g., 4.499:1 would not meet the 4.5:1 threshold).

#### [5] Large-scale text means at least 18pt, or 14pt bold, which the Understanding doc equates to approximately 24 CSS px and 18.5 CSS px (1pt = 1.333px).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w357] [w3]
Evidence: Point sizes are based on the CSS pt size as defined in CSS3 Values. The ratio between sizes in points and CSS pixels is 1pt = 1.333px, therefore 14pt and 18pt are equivalent to approximately 18.5px and 24px.

#### [6] Under WCAG 2.2, specifying a text color without a background color (or a background color without a text color) is a failure, because the user's default color is unknown.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: It is a failure if no background color is specified when the text color is specified, because the user's default background color is unknown and cannot be evaluated for sufficient contrast. For the same reason, it is a failure if no text color is specified when a background color is specified.

#### [7] SC 1.4.11 does not require a visible boundary around a control that already has visible content such as text or a sufficiently contrasting icon, but such a control still needs a sufficiently contrasting focus indicator.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w358]
Evidence: This success criterion does not require that controls have a visual boundary indicating the hit area. If a control has visible content (such as text or a sufficiently contrasting icon), which helps users identify the presence of the control, then a border or other indication of the overall boundary of the hit area is not required, as is therefore not subject to non-text contrast requirements.

#### [8] SC 1.4.11 does not require state colors that never appear next to each other to contrast 3:1 with one another; for example, visited links need not contrast with the default link color, nor hover indicators with the default state.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w358]
Evidence: This success criterion does not require that changes in color that differentiate between states of an individual component meet the 3:1 contrast ratio when they do not appear next to each other. For example, there is not a new requirement that visited links contrast with the default color, or that mouse hover indicators contrast with the default state.

#### [9] WCAG 2.2 SC 1.4.1 Use of Color is Level A and forbids color as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w359]
Evidence: Success Criterion 1.4.1 Use of Color Understanding Use of Color | How to Meet Use of Color (Level A) Color is not used as the only visual means of conveying information, indicating an action, prompting a response, or distinguishing a visual element.

#### [10] When inline links are distinguished from surrounding text only by color (no underline or other indicator), technique G183 requires the link text color to have at least 3:1 contrast against the surrounding non-link text color to meet SC 1.4.1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w360] [w358]
Evidence: To meet Success Criterion 1.4.1 Use of Color, when inline text links are only distinguished from the surrounding static text through the use of a different color – and no other visual indicators, like an underline – then the contrast ratio between the link text and the static text must be at least 3:1.

#### [11] A 3:1 lightness difference between two colors counts as an additional visual distinction for SC 1.4.1, but content that relies on identifying a particular color (such as a green outline for valid and red for invalid) still needs another visual indicator whatever the contrast.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w359]
Evidence: However, if content relies on the user's ability to accurately perceive or differentiate a particular color an additional visual indicator will be required regardless of the contrast ratio between those colors. For example, knowing whether an outline is green for valid or red for invalid.

#### [12] SC 1.4.4 Resize Text, Level AA, requires that text other than captions and images of text can be resized up to 200 percent without assistive technology and without loss of content or functionality.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w361]
Evidence: Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.

#### [13] Content needing two-dimensional layout (such as data tables, maps, diagrams, video, games and presentations) is excepted from Reflow, but the exception covers only that section; surrounding text such as headings, paragraphs and pagination must still reflow.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w362]
Evidence: If a section of content meets the exception for two-dimensional scrolling, the exception only applies to that section. When a section of content is excepted from Reflow, the exception does not automatically extend to other content that doesn't need two-dimensional scrolling for understanding or functionality.

#### [14] SC 1.4.12 Text Spacing, Level AA, requires no loss of content or functionality when a user sets line height to at least 1.5 times the font size, spacing after paragraphs to at least 2 times, letter spacing to at least 0.12 times and word spacing to at least 0.16 times the font size.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w363]
Evidence: Line height (line spacing) to at least 1.5 times the font size; Spacing following paragraphs to at least 2 times the font size; Letter spacing (tracking) to at least 0.12 times the font size; Word spacing to at least 0.16 times the font size.

#### [15] SC 2.2.2 Pause, Stop, Hide (Level A) requires a pause, stop or hide mechanism for moving, blinking or scrolling information that starts automatically, lasts more than five seconds and is shown in parallel with other content, unless the motion is essential.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w365]
Evidence: For any moving, blinking or scrolling information that (1) starts automatically, (2) lasts more than five seconds, and (3) is presented in parallel with other content, there is a mechanism for the user to pause, stop, or hide it unless the movement, blinking, or scrolling is part of an activity where it is essential;

#### [16] SC 2.3.1 Three Flashes or Below Threshold (Level A) forbids anything that flashes more than three times in any one-second period unless the flash is below the general flash and red flash thresholds, and as a non-interference criterion it applies to all content on the page.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w366]
Evidence: Web pages do not contain anything that flashes more than three times in any one second period, or the flash is below the general flash and red flash thresholds. Note Since any content that does not meet this success criterion can interfere with a user's ability to use the whole page, all content on the web page (whether it is used to meet other success criteria or not) must meet this success criterion.

#### [17] SC 2.3.3 Animation from Interactions is Level AAA (not required for AA conformance) and requires that motion animation triggered by interaction can be disabled unless it is essential.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3] [w367]
Evidence: Success Criterion 2.3.3 Animation from Interactions Understanding Animation from Interactions | How to Meet Animation from Interactions (Level AAA) Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed.

#### [18] As of November 2026, Media Queries Level 5 (a W3C Working Draft) defines prefers-reduced-motion with the values no-preference and reduce, where reduce means the user has asked for an interface that removes or replaces motion-based animation that triggers vestibular discomfort or distraction.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w369] [w368]
Evidence: reduce Indicates that user has notified the system that they prefer an interface that removes or replaces the types of motion-based animation that either trigger discomfort for those with vestibular motion sensitivity, or distraction for those with attention deficits.

#### [19] As of November 2026, MDN lists the prefers-reduced-motion media feature as Baseline widely available, supported across browsers since January 2020.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-mozilla5]
Evidence: This feature is well established and works across many devices and browser versions. It’s been available across browsers since January 2020.

#### [20] As of November 2026, WCAG 3 is a W3C Working Draft (10 September 2026) whose text contrast requirement uses a placeholder because the contrast algorithm is yet to be determined, so no WCAG 3 contrast method is normative.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w34] [w33]
Evidence: Editor's note The contrast algorithm used in WCAG 3 is yet to be determined.

#### [21] APCA was exploratory content in early WCAG 3 drafts and was marked for removal in January 2023 under the WCAG 3 process rule that exploratory content without working-group support to advance within six months is automatically removed.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [github1] [adrianroselli]
Evidence: Exploratory content that does not gain WG support to proceed to the next stage within 6 months is automatically removed in the WCAG 3 development process. We still hope the promising contrast work will continue to mature for potential later inclusion.

### Caveats

- 2.3.3 Animation from Interactions is Level AAA, so it is not required for WCAG 2.2 AA conformance; motion claims for AA rest on 2.2.2 and 2.3.1.
- The removal of APCA from the WCAG 3 draft is sourced to a W3C staff comment on a W3C GitHub pull request (January 2023) and corroborated by a secondary blog post; no current W3C Recommendation or Note states APCA's status directly. The current WCAG 3 Working Draft simply does not mention APCA and says the algorithm is to be determined.
- Media Queries Level 5, which defines prefers-reduced-motion, is still a W3C Working Draft (19 February 2026), even though MDN reports the feature as Baseline widely available.
- Understanding documents and Techniques are informative, not normative; claims quoting them say what the W3C working group advises or how it interprets the normative text.
- Contrast measurement over gradients, background images and semi-transparent colors was not researched in depth; the Understanding pages discuss it only briefly.
- Browser-specific zoom behavior (text-only zoom versus full-page zoom across browsers) was not verified against vendor documentation.

### Refuted claims (for transparency)

- "SC 1.4.11 Non-text Contrast, Level AA, requires 3:1 against adjacent colors for the visual information that identifies user interface components and their states and for parts of graphics required to understand content, except inactive components and components whose appearance is set by the user agent and not modified by the author." (https://www.w3.org/TR/WCAG22/, 2 of 3 refuted)
- "SC 1.4.10 Reflow, Level AA, requires vertically scrolling content to work without two-dimensional scrolling at a width equivalent to 320 CSS pixels, which equals a 1280 CSS pixel viewport at 400% zoom (256 CSS pixels of height for horizontally scrolling content)." (https://www.w3.org/TR/WCAG22/, 2 of 3 refuted)
- "SC 1.4.13 Content on Hover or Focus, Level AA, requires that additional content shown on hover or focus be dismissible without moving hover or focus, hoverable by the pointer, and persistent until the trigger is removed, the user dismisses it, or it is no longer valid." (https://www.w3.org/TR/WCAG22/, 3 of 3 refuted)
<!-- /theme:color-contrast-text-resizing-reflow-motion -->

<!-- theme:images-media-text-alternatives -->
## Theme: Images, media & text alternatives

**Research question:** How should web pages give images, SVG, icon-only controls, audio and video equivalent text and media alternatives (alt text, captions, audio description, transcripts) and control autoplaying audio to meet WCAG 2.2 AA?

**Summary.** WCAG 2.2 requires a text alternative serving the equivalent purpose for all non-text content (1.1.1, A), with decorative content implemented so assistive technology ignores it; the W3C WAI images tutorial and alt decision tree resolve this into empty alt for decorative images, action-naming alt for functional images, meaning-focused alt for informative images, a short plus long description for complex images, and verbatim text for unavoidable images of text, while 1.4.5 (AA) requires real text instead of images of text except for customizable or essential cases such as logotypes. MDN documents the markup for SVG (role="img" plus a label) and icon-only buttons (aria-label when no visible text exists), and warns that title is not a substitute for alt. For media, prerecorded captions are Level A (1.2.2), live captions Level AA (1.2.4), and audio description of prerecorded video Level AA (1.2.5), with prerecorded audio-only content needing a transcript (1.2.1, A); captions must carry non-speech audio and speaker identification, so subtitle-only tracks and unreviewed automatic captions fall short. Autoplaying audio longer than 3 seconds needs a pause/stop or independent volume control (1.4.2, A), and W3C WAI recommends using an existing accessible media player rather than building one.

### Confirmed findings (survived the 3-vote check)

#### [0] WCAG 2.2 SC 1.1.1 Non-text Content (Level A) requires every piece of non-text content presented to the user to have a text alternative that serves the equivalent purpose, subject to listed exceptions.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w370]
Evidence: All non-text content that is presented to the user has a text alternative that serves the equivalent purpose, except for the situations listed below.

#### [1] Under SC 1.1.1, non-text content that is pure decoration, used only for visual formatting, or not presented to users must be implemented so assistive technology can ignore it, rather than given a text description.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w370]
Evidence: If non-text content is pure decoration, is used only for visual formatting, or is not presented to users, then it is implemented in a way that it can be ignored by assistive technology.

#### [2] Decorative <img> elements should get an empty alt attribute (alt=""); omitting the alt attribute entirely is not an acceptable substitute because some screen readers then announce the image file name.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w371]
Evidence: In these cases, a null (empty) alt text should be provided (alt="") so that they can be ignored by assistive technologies, such as screen readers. Text values for these types of images would add audible clutter to screen reader output or could distract users if the topic is different from that in adjacent text. Leaving out the alt attribute is also not an option because when it is not provided, some screen readers will announce the file name of the image instead.

#### [3] Using filenames or placeholder text as an image's text alternative is a documented WCAG failure (F30) of SC 1.1.1 and 1.2.1.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w370]
Evidence: F30: Failure of Success Criterion 1.1.1 and 1.2.1 due to using text alternatives that are not alternatives (e.g., filenames or placeholder text)

#### [4] The W3C alt decision tree says that when an image is used in a link or button and the control's purpose would be unclear without it, the alt attribute should communicate the link destination or the action taken.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w372]
Evidence: Is the image used in a link or a button, and would it be hard or impossible to understand what the link or the button does, if the image wasn’t there? Yes: Use the alt attribute to communicate the destination of the link or action taken.

#### [5] For functional images (images in buttons, links and other interactive elements), the text alternative should name the action, not describe the picture: for example "print this page" rather than "printer", "search" rather than "magnifying lens".
Confidence: high · Vote: 0 of 3 refuted · Sources: [w373]
Evidence: The text alternative for the image should convey the action that will be initiated (the purpose of the image), rather than a description of the image. For instance, as shown in examples below, the text alternative should be “print this page” rather than “(image of a) printer”, “search” rather than “magnifying lens” or “Example.com homepage” rather than “Example.com logo”.

#### [6] For informative images, the text alternative should convey the meaning the image carries in context, which is typically not a literal description of the image.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w374]
Evidence: Informative images convey a simple concept or information that can be expressed in a short phrase or sentence. The text alternative should convey the meaning or content that is displayed visually, which typically isn’t a literal description of the image.

#### [7] Complex images such as graphs, charts, diagrams and maps need a two-part text alternative: a short description that identifies the image (and, where appropriate, where the long description is) plus a long description of the essential information.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w375]
Evidence: In these cases, a two-part text alternative is required. The first part is the short description to identify the image and, where appropriate, indicate the location of the long description. The second part is the long description – a textual representation of the essential information conveyed by the image.

#### [8] When an image of text must be used, its text alternative must contain the same text shown in the image; W3C recommends real text styled with CSS over images of text wherever possible.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w376]
Evidence: With the current CSS capabilities in most web browsers, it is good design practice to use actual text that is styled with CSS rather than image-based text presentation. Genuine text is much more flexible than images: It can be resized without losing clarity, and background and text colors can be modified to suit the reading preferences of users. Images are more likely to distort and pixelate when resized. In those rare situations where images of text must be used, the text alternative must contain the same text presented in the image.

#### [9] WCAG 2.2 SC 1.4.5 Images of Text (Level AA) requires using real text instead of images of text when the technology can achieve the visual presentation, with exceptions only for images of text that are user-customizable or where the particular presentation is essential.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: If the technologies being used can achieve the visual presentation, text is used to convey information rather than images of text except for the following: Customizable The image of text can be visually customized to the user's requirements; Essential A particular presentation of text is essential to the information being conveyed.

#### [10] Under SC 1.4.5, logotypes (text that is part of a logo or brand name) are considered essential, so logos are exempt from the images-of-text requirement.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Logotypes (text that is part of a logo or brand name) are considered essential.

#### [11] The title attribute is not an acceptable substitute for an image's alt attribute, and duplicating the alt value in title can make some screen readers announce the text twice.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-mozilla6]
Evidence: The title attribute is not an acceptable substitute for the alt attribute. Additionally, avoid duplicating the alt attribute's value in a title attribute declared on the same image. Doing so may cause some screen readers to announce the same text twice, creating a confusing experience.

#### [12] For an informative inline <svg>, MDN recommends role="img" on the outer <svg> element plus a label (for example aria-label), so screen readers treat it as one image described by the label instead of reading its child nodes.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-mozilla7]
Evidence: If you are using embedded SVG images in your page, it is a good idea to set role="img" on the outer <svg> element and give it a label. This will cause screen readers to just consider it as a single entity and describe it using the label, rather than trying to read out all the child nodes:

#### [13] An icon-only button (for example a <button> containing only an SVG icon) has no usable accessible name by default; aria-label can supply one when no visible text exists to reference with aria-labelledby.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-mozilla8]
Evidence: Sometimes, the default accessible name of an element is missing or the accessible name does not accurately describe the contents of the element and there is no content visible in the DOM that can be associated with the object to give it meaning. A common example of such an element is a button containing an SVG icon without any text.

#### [14] WCAG 2.2 SC 1.2.2 Captions (Prerecorded) is Level A and requires captions for all prerecorded audio in synchronized media, except when the media is a media alternative for text that is clearly labeled as such.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Captions are provided for all prerecorded audio content in synchronized media, except when the media is a media alternative for text and is clearly labeled as such.

#### [15] In WCAG, captions differ from dialogue-only subtitles: they must also convey the non-dialogue audio needed to understand the content, including sound effects, music, laughter, and speaker identification and location.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: Captions are similar to dialogue-only subtitles except captions convey not only the content of spoken dialogue, but also equivalents for non-dialogue audio information needed to understand the program content, including sound effects, music, laughter, speaker identification and location.

#### [16] SC 1.2.4 Captions (Live) was intended for broadcast of synchronized media; it does not require that two-way multimedia calls between individuals in web apps be captioned regardless of user needs.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w377]
Evidence: This success criterion was intended to apply to broadcast of synchronized media and is not intended to require that two-way multimedia calls between two or more individuals through web apps must be captioned regardless of the needs of users.

#### [17] W3C WAI states that automatically generated captions do not meet user needs or accessibility requirements unless they are confirmed to be fully accurate; they can be used only as a starting point.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w378]
Evidence: Automatically-generated captions do not meet user needs or accessibility requirements, unless they are confirmed to be fully accurate. Usually they need significant editing.

#### [18] In HTML, a <track> with kind="subtitles" carries only dialogue; if other audio information is important to understanding the video, a subtitles track does not satisfy the captions requirement, so captions should use kind="captions".
Confidence: high · Vote: 0 of 3 refuted · Sources: [w379]
Evidence: captions text tracks provide a text version of dialogue and other sounds important to understanding the video. Subtitles contain only the dialogue. If other audio information is important to understanding the video, a subtitle track will not be sufficient to meet the success criterion.

#### [19] If the kind attribute is omitted from a <track> element, it defaults to subtitles, not captions.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-mozilla9]
Evidence: How the text track is meant to be used. If omitted the default kind is subtitles. If the attribute contains an invalid value, it will use metadata.

#### [20] At Level A (SC 1.2.3) authors may provide either audio description or a full text alternative for prerecorded video, but conforming at Level AA (SC 1.2.5) requires audio description.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w380]
Evidence: At Level A in Success Criterion 1.2.3, authors do have the choice of providing either an audio description or a full text alternative. If they wish to conform at Level AA, under Success Criterion 1.2.5 authors must provide an audio description - a requirement already met if they chose that alternative for 1.2.3, otherwise an additional requirement.

#### [21] Under WCAG 2.2 SC 1.2.1 (Level A), prerecorded audio-only content needs an alternative for time-based media, i.e. a transcript, that presents equivalent information.
Confidence: high · Vote: 1 of 3 refuted · Sources: [w381]
Evidence: Prerecorded Audio-only: An alternative for time-based media [transcript] is provided that presents equivalent information for prerecorded audio-only content.

#### [22] WCAG 2.2 SC 1.4.2 Audio Control (Level A): if audio on a page plays automatically for more than 3 seconds, there must be a mechanism to pause or stop it, or to control its volume independently of the system volume.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w3]
Evidence: If any audio on a web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio, or a mechanism is available to control audio volume independently from the overall system volume level.

#### [23] An HTML <audio> or <video> element with an audio track that has autoplay, lacks muted, and offers no way to pause or stop it is a documented failure of SC 1.4.2 (F93).
Confidence: high · Vote: 0 of 3 refuted · Sources: [w382]
Evidence: This failure occurs when an audio or video element with an audio track contains the autoplay attribute and does not contain the muted attribute, and no controls or commands have been provided to pause or stop the media resource.

#### [24] W3C WAI advises that it is usually best to use an existing media player built for accessibility rather than coding your own, because some players are not accessible.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [w383]
Evidence: Some media players are not accessible to people with disabilities. There are players developed specifically for accessibility. Usually it’s best to use one of these existing players, rather than code your own.

### Caveats

- No W3C or WAI tutorial page dedicated to inline SVG accessibility was found; the SVG and icon-only-button claims rest on MDN Web Docs, which is primary documentation for the web platform but not the WCAG authority. The SVG title/desc elements and their screen-reader support were not covered because no primary source with verifiable support data was read.
- Screen-reader and browser support varies and changes; MDN's img page notes a VoiceOver bug requiring role="img" on <img> elements with SVG sources, but no AT vendor documentation was checked, so that is left out of the claims.
- Specific accessible media players (AblePlayer, OzPlayer, video.js) are named only on the W3C WAI Media Players page, which itself points to a comparison table last updated July 2016; no current, verifiable player comparison was found, so no player is recommended by name.
- Caption quality metrics (accuracy rates, characters per line, reading speed) come from style guides such as the DCMP Captioning Key and BBC Subtitle Guidelines, which are not primary for WCAG and were not used.
- The WAI captions page frames prerecorded captions as Level A and live captions as Level AA; the related 'Does my media need captions' decision content on that page did not extract cleanly as static text, so it was not quoted.
- Extended audio description (1.2.7) and sign language (1.2.6) are Level AAA and out of the AA scope; they were not claimed.
<!-- /theme:images-media-text-alternatives -->

<!-- theme:testing-auditing-conformance-reports -->
## Theme: Testing, auditing & conformance reports

**Research question:** What can automated accessibility tools, Lighthouse scores, W3C evaluation methods (WCAG-EM, ACT Rules), manual keyboard and screen reader testing, and VPAT/ACR reports each establish about a web product's WCAG 2.2 AA conformance?

**Summary.** W3C is explicit that no tool alone can determine conformance; tools assist, and knowledgeable human evaluation is required. Measured evidence on automated coverage depends on the denominator: the GDS audit found the best single tool fully detected about 40% of seeded barriers and 29% were missed by every tool, while Deque reports 57% of real-world issues by volume but automated findings for only 16 of 50 WCAG 2.1 AA criteria. A Lighthouse accessibility score is a weighted pass/fail average of axe-based audits that excludes manual checks, and Lighthouse itself says it does not guarantee accessibility; WCAG-EM 2.0 (July 2026) warns that aggregated scores can mislead and that sample-based evaluation generally cannot support a site-wide conformance claim. ACT Rules (format 1.1, February 2026) harmonise how tools test, but passing them does not prove a criterion is met. Keyboard and screen reader testing fill the gap, with JAWS/NVDA on Chrome dominant in the 2026 WebAIM survey, and a VPAT is an uncertified, self-completed template that becomes an ACR.

### Confirmed findings (survived the 3-vote check)

#### [0] No automated tool can, on its own, determine whether a site meets accessibility standards; W3C says knowledgeable human evaluation is required.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w384]
Evidence: There are evaluation tools that help with evaluation. However, no tool alone can determine if a site meets accessibility standards. Knowledgeable human evaluation is required to determine if a site is accessible.

#### [1] In the UK Government Digital Service audit published February 2017, 42 of the 143 barriers deliberately built into a test page (29%) were missed by all 10 automated tools tested.
Confidence: high · Vote: 0 of 3 refuted · Sources: [accessibility-blog-gov]
Evidence: We found that a large proportion of the barriers we created weren’t picked up by any of the 10 tools we tested – 29% in fact. Of the 143 barriers we created, a total of 42 were missed by all of the tools we tested.

#### [2] In the GDS tool audit results (last updated April 2018), the best automated tool fully detected 40% of the deliberately introduced barriers on a pass/fail basis and the worst detected 13%.
Confidence: high · Vote: 0 of 3 refuted · Sources: [alphagov-github]
Evidence: The best performing tool in this category found 40% of the problems we introduced. Whereas the worst performing tool only picked up 13% of the barriers.

#### [3] As of November 2026 the axe-core README states that axe-core finds on average 57% of WCAG issues automatically; this is the vendor's own figure.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [github2]
Evidence: With axe-core, you can find on average 57% of WCAG issues automatically.

#### [4] Deque's 57% figure measures the share of total issues found (by volume) in first-time audits covering 13,000+ pages/page states and nearly 300,000 issues, not the share of WCAG success criteria that can be tested automatically.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [deque]
Evidence: As previously mentioned, we analyzed 13,000+ pages/page states, and nearly 300,000 issues and found that 57.38% of issues from first-time audit customers could be found from automated testing.

#### [5] Measured by success criteria rather than issue volume, Deque's own study found automated issues for only 16 of the 50 WCAG 2.1 Level AA success criteria, which Deque says supports the common 20-30% coverage estimate.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [deque]
Evidence: In our analysis we found automated issues for 16 out of the 50 Success Criteria under WCAG 2.1 Level AA. This supports the 20 to 30% automated coverage claims that many experts claim today.

#### [6] axe-core reports elements it cannot decide as "incomplete" (needs review), and these results require manual review rather than counting as passes.
Confidence: high · Vote: 0 of 3 refuted · Sources: [github2]
Evidence: Additionally, axe-core will return elements as "incomplete" where axe-core could not be certain, and manual review is needed.

#### [7] As of axe-core 4.14 (November 2026), axe-core's WCAG 2.2 Level A and AA rules (such as target-size) are disabled by default, so a default axe run does not test the WCAG 2.2-only criteria.
Confidence: high · Vote: 0 of 3 refuted · Sources: [raw-githubusercontent]
Evidence: These rules are disabled by default, until WCAG 2.2 is more widely adopted and required.

#### [8] As of November 2026, the Lighthouse accessibility score is a weighted average of pass/fail audits, with weights based on axe user impact assessments.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-chrome]
Evidence: The Lighthouse Accessibility score is a weighted average of all accessibility audits. Weighting is based on axe user impact assessments. Each accessibility audit is pass or fail.

#### [9] A Lighthouse accessibility audit gives no partial credit: if any instance on the page fails (for example one button without an accessible name), the page scores 0 for that audit.
Confidence: high · Vote: 0 of 3 refuted · Sources: [developer-chrome]
Evidence: Unlike the Performance audits, a page doesn't get points for partially passing an accessibility audit. For example, if some buttons on a page have accessible names, but others don't, the page gets a 0 for the Buttons do not have an accessible name audit.

#### [10] RECENT CHANGE: WCAG-EM 2.0 was published as a W3C Group Note on 23 July 2026, superseding the 2014 WCAG-EM 1.0 Working Group Note.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w385]
Evidence: WCAG Evaluation Methodology (WCAG-EM) 2.0 W3C Group Note 23 July 2026

#### [11] WCAG-EM defines a five-step evaluation procedure: define the scope, explore the product, select a representative sample, evaluate the sample, and report the findings.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w385]
Evidence: An evaluation procedure has five steps. Sometimes the order can vary, depending on the type of digital product and the purpose of the evaluation. These are the steps: Define the evaluation scope Explore the target product Select a representative sample set Evaluate the selected sample set Report the findings

#### [12] Because WCAG-EM usually evaluates only a sample, using it alone generally does not allow a WCAG 2 conformance claim for a whole website.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w385]
Evidence: WCAG 2 conformance claims cannot be made for entire websites based upon the evaluation of a selected sub-set of web pages and functionality alone, as it is always possible that there will be unidentified conformance errors on these websites.

#### [13] W3C's WCAG-EM warns that aggregated accessibility scores can be misleading, and notes that WCAG 2 provides no rating scheme.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w385]
Evidence: In fact, aggregated scores can be misleading and do not provide sufficient context and information to understand the actual accessibility of a digital product. For this and other reasons WCAG 2 does not provide a rating scheme.

#### [14] Passing W3C ACT Rules means only that no corresponding failures were detected, not that the content satisfies the WCAG success criterion; a failed ACT rule does mean the requirement is not met.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w386]
Evidence: ACT Rules are designed to check failures in satisfying WCAG 2 success criteria and other accessibility requirements. That is, when content fails ACT Rules, it means that the content does not satisfy the corresponding requirement. However, when content passes ACT Rules, it means that no corresponding failures were detected — it does not necessarily mean that the content satisfies all aspects of the corresponding accessibility requirement.

#### [15] RECENT CHANGE: The Accessibility Conformance Testing (ACT) Rules Format 1.1 was published as a W3C Recommendation in February 2026 (5 February 2026), following version 1.0 from October 2019.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w387] [w388]
Evidence: Accessibility Conformance Testing (ACT) Rules Format 1.1 was published in February 2026

#### [16] W3C's keyboard test procedure (technique G202) is to identify all functionality on the content and check that all of it can be accessed using only the keyboard or keyboard interface.
Confidence: high · Vote: 0 of 3 refuted · Sources: [w389]
Evidence: Identify all functionality on the content. Check that all functionality can be accessed using only the keyboard or keyboard interface.

#### [17] RECENT CHANGE: In WebAIM's Screen Reader User Survey #11 (July-August 2026, 1,780 responses, uncontrolled sample), JAWS was the most commonly used desktop screen reader (69.2%) ahead of NVDA (59.3%), and Narrator was commonly used by 36.1% though primary for only 0.4%.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [webaim]
Evidence: JAWS is again the most commonly used screen reader at 69.2% of respondents outpacing NVDA at 59.3%. Narrator—freely available in Windows—is the primary screen reader of only .4% of respondents, but is commonly used by 36.1% of respondents.

#### [18] In WebAIM's 2026 survey, JAWS with Chrome was the most common screen reader and browser combination by a substantial margin.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [webaim]
Evidence: There are many combinations of browsers and screen readers in use, with JAWS with Chrome the most common by a substantial margin.

#### [19] As of November 2026 (page last updated May 2022), the GOV.UK Service Manual requires services to work, before public beta, with a minimum set of assistive technology and browser combinations listed in a table: JAWS with Chrome or Edge, NVDA with Chrome, Firefox or Edge, VoiceOver on iOS with Safari, TalkBack with Chrome, Windows Magnifier or Apple Zoom, and Dragon with Chrome.
Confidence: medium · Vote: 0 of 3 refuted · Sources: [gov]
Evidence: To meet the Service Standard, your service must work with at least the following combinations of assistive technologies and browsers before it goes into public beta.

#### [20] A VPAT is ITI's blank template; once completed for a specific product it becomes an Accessibility Conformance Report (ACR).
Confidence: high · Vote: 0 of 3 refuted · Sources: [itic]
Evidence: A VPAT® is the template developed by ITI and is used to evaluate and document a product’s accessibility. Once the VPAT is completed for a specific product or service, the finished document is called an Accessibility Conformance Report or ACR.

#### [21] ITI does not review, approve or certify completed VPATs or ACRs, and there is no official VPAT certification; third-party review is optional unless a buyer or agency requires it.
Confidence: high · Vote: 0 of 3 refuted · Sources: [itic]
Evidence: ITI develops and maintains the VPAT template but does not review, approve or certify completed VPATs or ACRs. Third-party review is generally optional, although a customer or government agency may require an independent review as part of a procurement or contract.

#### [22] As of November 2026 the latest VPAT version is VPAT 2.5Rev, released April 2025.
Confidence: high · Vote: 0 of 3 refuted · Sources: [itic]
Evidence: The latest version, VPAT 2.5Rev, was released in April 2025.

#### [23] In the VPAT 2.5Rev template, the conformance level "Not Evaluated" may be used only for WCAG Level AAA criteria, so every Level A and AA criterion in an ACR must be given a determination.
Confidence: high · Vote: 0 of 3 refuted · Sources: [itic1]
Evidence: Not Evaluated: The product has not been evaluated against the criterion. This can only be used in WCAG Level AAA criteria.

### Caveats

- Automated-coverage figures are not comparable: GDS measured seeded barriers on one artificial page (143 barriers/10 tools in the 2017 post; 142 barriers/13 tools on the results page last updated April 2018), while Deque's 57% is a vendor-reported share of issue volume in its own audits. No independent, recent (2024-2026) primary study of tool coverage was found.
- The GDS tool audit is from 2017-2018; tool versions have changed since, so the percentages describe those versions, not current ones.
- WebAIM screen reader survey data is secondary and self-selected (WebAIM: 'The sample was not controlled and may not represent all screen reader users'); survey #11 also had more North American respondents, which raises JAWS share.
- The GOV.UK assistive technology combination table was last updated May 2022 and is based on the 2016 GOV.UK AT survey and WebAIM survey #9; the combination list sits in a table, so the quoted sentence alone does not name the combinations.
- The 'Not Evaluated' claim's evidence is inside the ITI VPAT 2.5Rev WCAG edition .docx (word/document.xml), not an HTML page; a checker must unzip it to find the quote.
- Lighthouse audit weights (e.g. 10/7/3) are on the scoring page but were not turned into claims because they can change between Lighthouse releases; check the page before relying on specific weights.
- Manual keyboard testing guidance is covered only at the procedure level (W3C technique G202); detailed key-by-key test scripts and focus-visibility checks belong to the keyboard-and-focus theme. W3C's Easy Checks keyboard-focus page is currently marked [Draft], so it was not used.
- No primary source was found that quantifies how screen readers differ in behaviour (e.g. browse vs focus mode) for testing purposes; that would need AT vendor documentation not reviewed here.
- Section 508 and EN 301 549 legal requirements for ACRs in procurement were not covered; only ITI's own description of the VPAT/ACR was used.

### Refuted claims (for transparency)

- "Lighthouse's own accessibility category text states that automatic detection finds only a subset of issues and does not guarantee accessibility, so a high or perfect Lighthouse score is not evidence of WCAG conformance." (https://raw.githubusercontent.com/GoogleChrome/lighthouse/main/core/config/default-config.js, 2 of 3 refuted)
<!-- /theme:testing-auditing-conformance-reports -->
