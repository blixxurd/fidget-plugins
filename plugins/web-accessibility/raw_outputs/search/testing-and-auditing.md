# Search log: Testing, auditing & conformance reports

Theme slug: `testing-and-auditing`
Date: 2026-11-27
Author: Fidget Softworks, LLC

Method: I fetched pages directly with `curl` from the sources the brief named, then followed their links to the owning documents (W3C TR and WAI pages, the axe-core and Lighthouse source repos, the ITI VPAT template). I converted each page to plain text and checked every `evidence` string verbatim against that text, with whitespace collapsed. All 25 quotes matched. I did not use a general web search engine. Discovery was by URL and by links from the prioritized sources.

## Lookups run

| # | Lookup (URL fetched or query intent) | Result |
|---|---|---|
| 1 | w3.org/WAI/test-evaluate/ (evaluation overview) | Used: "no tool alone can determine" |
| 2 | w3.org/WAI/test-evaluate/tools/selecting/ | Read; overlaps #1, so no claim kept (false or misleading results quote noted) |
| 3 | w3.org/WAI/test-evaluate/conformance/ | Read; pointer page to WCAG-EM and the report tool, so no claim |
| 4 | w3.org/WAI/test-evaluate/easy-checks/ and /keyboard-focus/ | Rejected: the keyboard-focus page is marked "[Draft]" |
| 5 | w3.org/TR/WCAG-EM/ (resolves to WCAG-EM 2.0, Group Note 23 July 2026) | Used: publication date, five steps, sample-based claims limit, aggregated scores |
| 6 | w3.org/WAI/standards-guidelines/act/ | Used: ACT Rules Format 1.1 published February 2026 |
| 7 | w3.org/WAI/standards-guidelines/act/rules/ | Read; confirms ACT Rules are informative (the about page covers the same point) |
| 8 | w3.org/WAI/standards-guidelines/act/rules/about/ | Used: passing ACT Rules does not prove a criterion is met |
| 9 | w3.org/TR/act-rules-format/ | Used as a second source: W3C Recommendation, 5 February 2026 |
| 10 | w3.org/TR/WCAG22/ and Understanding/conformance | Read; "conformance claims optional" and "automated plus human" lines dropped to stay within 25 claims and inside this theme |
| 11 | WCAG22 Techniques G202 | Used: keyboard test procedure |
| 12 | WCAG22 Understanding 2.1.2 No Keyboard Trap | Read; non-interference claim dropped as belonging to the keyboard-and-focus theme |
| 13 | github.com/dequelabs/axe-core README | Used: 57% average, "incomplete" needs manual review |
| 14 | axe-core doc/rule-descriptions.md (raw, v4.14.1) | Used: WCAG 2.2 rules disabled by default |
| 15 | axe-core doc/API.md (raw) | Read; confirms "incomplete" means "needs review" (README quote used instead) |
| 16 | deque.com/automated-accessibility-testing-coverage/ | Used: 57.38% by issue volume; 16 of 50 WCAG 2.1 AA criteria |
| 17 | accessibility.blog.gov.uk 2017 tool audit post | Used: 29% (42 of 143) missed by all 10 tools |
| 18 | alphagov.github.io/accessibility-tool-audit/ | Used: best 40%, worst 13% (last updated 13 April 2018) |
| 19 | developer.chrome.com Lighthouse accessibility scoring | Used: weighted average, pass/fail, no partial credit |
| 20 | developer.chrome.com Lighthouse manual-check pages (logical-tab-order, focusable-controls) and Lighthouse overview | Read; no subset or guarantee statement on these pages |
| 21 | GoogleChrome/lighthouse core/config/default-config.js (raw) | Used: "Automatic detection can only detect a subset of issues" |
| 22 | webaim.org/projects/screenreadersurvey10/ | Read, then superseded by survey #11 (July-August 2026) |
| 23 | webaim.org/projects/screenreadersurvey11/ | Used (secondary): JAWS and NVDA usage; JAWS with Chrome |
| 24 | gov.uk Service Manual: testing with assistive technologies | Used: minimum AT and browser combinations |
| 25 | gov.uk Service Manual: testing for accessibility | Read; "you'll miss some issues if you only do automated testing" (covered by W3C) |
| 26 | gov.uk: doing a basic accessibility check | Read; keyboard key list (Tab, Enter, space, Esc, arrows) not kept, G202 used instead |
| 27 | itic.org/policy/accessibility/vpat | Used: VPAT vs ACR, no certification, 2.5Rev April 2025 |
| 28 | itic.org VPAT 2.5Rev WCAG edition page, then the .docx template | Used: "Not Evaluated" allowed only for AAA |

## Sources used

| Source | Quality | What it supports |
|---|---|---|
| https://www.w3.org/WAI/test-evaluate/ | primary | Tools cannot determine conformance alone |
| https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/ | primary | GDS audit, 29% missed by all tools |
| https://alphagov.github.io/accessibility-tool-audit/ | primary | GDS audit results, 40% best and 13% worst |
| https://github.com/dequelabs/axe-core | primary (vendor) | 57% claim; "incomplete" results |
| https://www.deque.com/automated-accessibility-testing-coverage/ | primary (vendor study) | Method behind the 57% figure; 16 of 50 criteria |
| https://raw.githubusercontent.com/dequelabs/axe-core/develop/doc/rule-descriptions.md | primary | WCAG 2.2 rules off by default |
| https://developer.chrome.com/docs/lighthouse/accessibility/scoring | primary | How the Lighthouse score is computed |
| https://raw.githubusercontent.com/GoogleChrome/lighthouse/main/core/config/default-config.js | primary | Lighthouse's own subset and no-guarantee statement |
| https://www.w3.org/TR/WCAG-EM/ | primary | WCAG-EM 2.0 |
| https://www.w3.org/WAI/standards-guidelines/act/rules/about/ | primary | What passing or failing ACT Rules means |
| https://www.w3.org/WAI/standards-guidelines/act/ | primary | ACT Rules Format 1.1 date |
| https://www.w3.org/TR/act-rules-format/ | primary | ACT Rules Format 1.1 Recommendation date |
| https://www.w3.org/WAI/WCAG22/Techniques/general/G202 | primary | Keyboard test procedure |
| https://webaim.org/projects/screenreadersurvey11/ | secondary | Screen reader and browser usage, 2026 |
| https://www.gov.uk/service-manual/technology/testing-with-assistive-technologies | primary (UK government guidance) | Which AT and browser combinations to test |
| https://www.itic.org/policy/accessibility/vpat | primary | VPAT and ACR definitions; no certification; current version |
| https://www.itic.org/dotAsset/67270ffc-91e8-4812-9481-8067621f24fd.docx | primary | VPAT 2.5Rev conformance terms |

## Sources rejected

- **W3C Easy Checks, Visible Keyboard Focus** (w3.org/WAI/test-evaluate/easy-checks/keyboard-focus/): the page is titled "[Draft]", so it is not settled guidance.
- **WebAIM Screen Reader Survey #10** (2023-24): superseded by survey #11 (July-August 2026). Used only to cross-check trends.
- **W3C "Selecting Web Accessibility Evaluation Tools"**: valid, but its point repeats the evaluation overview. Dropped to keep one claim per point.
- **Lighthouse manual-check pages** (logical-tab-order, focusable-controls): last updated 2019, and they hold how-to steps rather than scoring facts. The scoring page and source config were better.
- **axe-core API.md**: supports the "incomplete" behaviour, but the README states it more directly.
- **GOV.UK "testing for accessibility" and "basic accessibility check"**: accurate, but they repeat W3C primary statements already used. The W3C technique was preferred for keyboard testing.
- **Comments on the GDS blog post**: user-generated, not authoritative (for example the remark that 71% is "surprisingly large").
- **WCAG 2.2 conformance section and Understanding Conformance**: accurate, but they fit the conformance and principles theme better. Cut to keep the claim count at 25.
- **Understanding 2.1.2 No Keyboard Trap**: belongs to the keyboard-and-focus theme. Cut to keep the count at 25.
- **WCAG-EM Step 3.2 (10% random sample) and Step 1.3 (accessibility support baseline)**: verified, but cut to stay within 25 claims.

## Notes for skeptics

- WCAG-EM: https://www.w3.org/TR/WCAG-EM/ now serves WCAG-EM 2.0 (Group Note, 23 July 2026), not the 2014 version 1.0.
- axe-core: the README quote appears in bold on GitHub. The rendered text matches the quote without the `**` markdown.
- Lighthouse: the subset and no-guarantee quote is the `a11yCategoryDescription` UI string in default-config.js. It keeps its markdown link markup verbatim.
- GOV.UK AT combinations: the combinations sit in the table directly after the quoted sentence.
- VPAT "Not Evaluated": the quote is in `word/document.xml` inside the .docx (unzip to search).
