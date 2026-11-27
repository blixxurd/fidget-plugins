# Search log: Color, contrast, text resizing, reflow & motion (`visual-design`)

Retrieved 2026-11-27. Pages were fetched with `curl`, converted to plain text, and every
claim's `evidence` string was checked as an exact (whitespace-normalized) substring of the
first source's text before writing `claims.json`.

## Queries and direct fetches

| # | Query / fetch | Purpose |
|---|---------------|---------|
| 1 | `curl https://www.w3.org/TR/WCAG22/` | Normative text of 1.4.1, 1.4.3, 1.4.4, 1.4.10–1.4.13, 2.2.2, 2.3.1, 2.3.3; definitions of contrast ratio, relative luminance, large scale, general/red flash thresholds |
| 2 | `curl` of the ten Understanding WCAG 2.2 pages (contrast-minimum, non-text-contrast, use-of-color, resize-text, reflow, text-spacing, content-on-hover-or-focus, pause-stop-hide, three-flashes-or-below-threshold, animation-from-interactions) | Working-group interpretation: rounding, pt-to-px, placeholder text, boundaries, state colors, reflow exception scope, five-second rule |
| 3 | `curl` of Techniques G183, C39, C28, C36, F78 | Link-color 3:1 technique; prefers-reduced-motion technique; resize/spacing techniques (read, not cited) |
| 4 | `curl https://www.w3.org/TR/mediaqueries-5/` | Definition and status of `prefers-reduced-motion` |
| 5 | `curl` MDN `prefers-reduced-motion` page | Baseline status, value semantics |
| 6 | `curl https://www.w3.org/TR/wcag-3.0/` and the WAI WCAG 3 Introduction | Current WCAG 3 status and contrast algorithm status |
| 7 | Web search: `APCA contrast WCAG 3 status not normative W3C` | Find a primary record of APCA's removal from the WCAG 3 draft |
| 8 | GitHub API: `w3c/silver` PR #663 comments | Locate the W3C staff comment marking the visual contrast (APCA) content for removal |
| 9 | `curl` W3C Silver wiki "Visual Contrast of Text Subgroup" | Check whether the wiki states normative status |
| 10 | `curl` an independent accessibility consultant's blog, "WCAG3 Contrast as of April 2026" | Secondary corroboration of the 2023 removal |

## Sources used

| Source | Quality | Used for |
|--------|---------|----------|
| https://www.w3.org/TR/WCAG22/ (W3C Recommendation, 12 December 2024) | primary | Normative SC text and definitions |
| https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | primary | No rounding; pt-to-px equivalence |
| https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html | primary | Boundaries; state colors; link to G183 |
| https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html | primary | Lightness difference vs. identifying a specific color |
| https://www.w3.org/WAI/WCAG22/Techniques/general/G183 | primary | Link color 3:1 against surrounding text |
| https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html | primary | 1.4.4 (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Understanding/reflow.html | primary | Exception applies only to the excepted section |
| https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html | primary | 1.4.12 (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html | primary | 1.4.13 (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | primary | 2.2.2 (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | primary | 2.3.1 (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | primary | 2.3.3 Level AAA (corroborating source) |
| https://www.w3.org/WAI/WCAG22/Techniques/css/C39 | primary | prefers-reduced-motion as sufficient technique for 2.3.3 |
| https://www.w3.org/TR/mediaqueries-5/ (Working Draft, 19 February 2026) | primary | `prefers-reduced-motion` definition |
| https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion (last modified Jun 10, 2026) | primary | Baseline widely available since January 2020 |
| https://www.w3.org/TR/wcag-3.0/ (Working Draft, 10 September 2026) | primary | Contrast algorithm "yet to be determined" |
| https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/ | primary | WCAG 3 is an incomplete draft (corroborating source) |
| https://github.com/w3c/silver/pull/663#issuecomment-1408914402 | primary (W3C working-group repo, W3C staff comment) | APCA/visual contrast marked for removal, January 2023 |
| https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html | secondary | Corroborates the 2023 removal and the July 2023 draft |

## Read and rejected

| Source | Reason |
|--------|--------|
| https://www.w3.org/WAI/WCAG22/Techniques/css/C28 (em units for containers) | Relevant to 1.4.4 but a technique detail; the normative and Understanding text covered the claim |
| https://www.w3.org/WAI/WCAG22/Techniques/css/C36 (text spacing override) | Advisory detail; kept the claim on the normative values |
| https://www.w3.org/WAI/WCAG22/Techniques/failures/F78 (focus indicator removed) | Belongs to focus visibility (2.4.7), outside this theme |
| https://www.w3.org/WAI/GL/task-forces/silver/wiki/Visual_Contrast_of_Text_Subgroup | Wiki says it "is not to be considered normative"; it is a working space, not a statement of the WCAG 3 draft's current content |
| APCA author's GitHub pages (Myndex/SAPC-APCA, apca-introduction, rebuttal pages) from search results | Advocacy by the algorithm's author, not a W3C statement of status; not needed once the W3C record was found |
| yatil.net "WCAG 3 is not ready yet" and W3C mailing-list posts from search results | Older (2021–2023) or individual commentary; superseded by the September 2026 WCAG 3 draft |

## Claims dropped while drafting (to stay within 25)

- Understanding 1.4.3: the criterion applies to placeholder text and text shown on hover or focus.
- Understanding 1.4.4: one user-agent scaling mechanism (such as zoom) is enough.
- Understanding 2.2.2: auto-updating content has no five-second exception.

All three are verified in the fetched text and can be restored if the theme needs them.
