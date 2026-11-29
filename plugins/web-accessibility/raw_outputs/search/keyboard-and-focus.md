# Search log: Keyboard, focus & pointer targets (keyboard-and-focus)

Researched 2026-11-27 by Fidget Softworks, LLC. Pages were fetched directly with `curl`
(no search engine needed: the prioritized sources have stable, known URLs). Each page was
converted to plain text, and every `evidence` quote in
`../claims/keyboard-and-focus/claims.json` was checked by script against that text
(whitespace-normalized) before the file was written.

## Fetches run

| # | Request | Purpose |
|---|---|---|
| 1 | `https://www.w3.org/WAI/WCAG22/Understanding/{keyboard, no-keyboard-trap, character-key-shortcuts, focus-order, focus-visible, focus-not-obscured-minimum, focus-appearance, label-in-name, pointer-cancellation, dragging-movements, target-size-minimum, bypass-blocks}.html` | SC text plus Intent for every criterion in scope, and 2.4.1 for skip links |
| 2 | `https://www.w3.org/WAI/WCAG22/Techniques/general/G1` | Skip link technique |
| 3 | `https://www.w3.org/WAI/WCAG22/Techniques/html/H102` | Modal dialogs with the HTML dialog element |
| 4 | `https://www.w3.org/WAI/WCAG22/Techniques/css/C45` | `:focus-visible` technique |
| 5 | `https://www.w3.org/WAI/WCAG22/Techniques/failures/F44` | Positive tabindex failure |
| 6 | `https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/` | Tab sequence, tabindex values, roving tabindex, disabled focusability |
| 7 | `https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/` | Modal dialog keyboard interaction and focus return |
| 8 | `https://html.spec.whatwg.org/multipage/interactive-elements.html` | dialog element, showModal, close steps, dialog focusing steps |
| 9 | `https://html.spec.whatwg.org/multipage/interaction.html` | Inert subtrees, inert attribute, tabindex attribute |
| 10 | MDN: `tabindex`, `<dialog>`, `inert`, `:focus-visible` | Practitioner cross-checks |
| 11 | `https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/` | Which in-scope criteria are new in 2.2 |

## Sources used (cited in claims.json)

All primary: W3C WCAG 2.2 Understanding documents (12), W3C WCAG Techniques G1, H102, C45,
the W3C ARIA Authoring Practices Guide (keyboard interface practice, modal dialog pattern),
the WHATWG HTML Standard (two multipage sections), and MDN Web Docs (tabindex, dialog, inert)
as the browser-vendor-maintained reference.

## Read but not cited

| Source | Reason |
|---|---|
| WCAG Technique F44 (positive tabindex failure) | Fetched; the APG text on positive tabindex was more direct and quotable, so F44 was not needed as a claim source. |
| MDN `:focus-visible` | Fetched; C45 (W3C) states the same browser heuristic with WCAG context, so the W3C page was preferred. |
| What's New in WCAG 2.2 | Fetched; confirms 2.4.11, 2.4.13, 2.5.7 and 2.5.8 are new in 2.2 and the 5 October 2023 publication date, but no claim was spent on version history to stay within the 25-claim cap. |
| APG text on disabled-control focusability (`aria-disabled`) | Read; relevant but outside the theme's listed scope, left for another theme. |

## Rejected

| Source | Reason |
|---|---|
| Third-party blogs and articles on skip links, focus traps and positive tabindex (for example the "Don't use tabindex greater than 0" article linked from MDN) | Secondary; primary W3C/WHATWG text covers the same points. |
| WCAG Understanding for 2.4.12 Focus Not Obscured (Enhanced) and 2.5.5 Target Size (Enhanced) | AAA criteria outside the theme's AA focus; mentioned only in caveats. |
