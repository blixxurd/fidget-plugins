# Search log: Forms, errors & authentication

Theme slug: `forms-errors-authentication`
Date: 2026-11-27
Author: Fidget Softworks, LLC

## Method

The brief named the primary sources, so I fetched them straight from the W3C, WHATWG and MDN sites with `curl` instead of starting from a web search. I turned each page into plain text and checked every `evidence` quote against that text with a script, comparing with whitespace collapsed. All 25 quotes matched exactly.

## Fetches (direct URLs)

| # | URL | Purpose |
|---|-----|---------|
| 1 | https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html | 3.3.2 intent and scope |
| 2 | https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html | 1.3.5 intent, autofill vs heuristics, scope notes |
| 3 | https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html | 3.3.1 intent, native validation notes |
| 4 | https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html | 3.3.3 normative text and intent |
| 5 | https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html | 3.3.4 scope and the reversible/checked/confirmed options |
| 6 | https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html | 3.3.7 intent and exceptions |
| 7 | https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html | 3.3.8 paste, password managers, OTP, CAPTCHA, multi-step |
| 8 | https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html | 3.2.6 scope and limitations |
| 9 | https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html | 1.3.1 required-field example (read, not cited) |
| 10 | https://www.w3.org/WAI/tutorials/forms/labels/ | Label association (read; claim cut to stay within the 25-claim cap) |
| 11 | https://www.w3.org/WAI/tutorials/forms/grouping/ | fieldset/legend, radio groups |
| 12 | https://www.w3.org/WAI/tutorials/forms/instructions/ | Placeholder vs label |
| 13 | https://www.w3.org/WAI/tutorials/forms/validation/ | Required fields |
| 14 | https://www.w3.org/WAI/tutorials/forms/notifications/ | Error summaries, role=alert |
| 15 | https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill | autocomplete mantles, meaning of "off" |
| 16 | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete | Tokens, password-manager behavior, accessibility notes |
| 17 | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/required | Required attribute and visible indication (read, not cited) |
| 18 | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid | When to set aria-invalid |
| 19 | https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset | fieldset reference (read, not cited) |

## In-page text searches

On the plain-text copies I searched for: `placeholder`, `required`, `fieldset`, `legend`, `aria-label`, `associat`, `off`, `new-password`, `one-time-code`, `webauthn`, `section-`, `aria-invalid`, `aria-errormessage`, `asterisk`, and the WHATWG anchors `autofill-expectation-mantle` and `autofill`.

## Sources used (cited in claims.json)

- W3C Understanding WCAG 2.2: 3.3.2, 1.3.5, 3.3.1, 3.3.3, 3.3.4, 3.3.7, 3.3.8, 3.2.6 (primary)
- W3C WAI Forms Tutorial: Instructions, Grouping, Validation, Notifications (primary, informative)
- WHATWG HTML Standard, Autofill (primary)
- MDN aria-invalid (secondary)

## Sources read but not cited, or rejected

- **MDN autocomplete**: read in full. It was cited in a draft claim saying browsers ignore `autocomplete="off"` on login fields, but that claim was cut to stay within the 25-claim cap. MDN is secondary for WCAG questions, and its statement that made-up autocomplete values "fail the WCAG requirement" is MDN's own reading, so I did not use it as a WCAG claim.
- **MDN required**: duplicated the WAI validation tutorial, which is the W3C source, so the tutorial was used instead.
- **MDN fieldset**: the reference page adds nothing on accessibility beyond the WAI grouping tutorial.
- **Understanding 1.3.1 Info and Relationships**: has a required-fields example that uses color plus an asterisk. It belongs to another theme (structure and relationships), so it is not cited here.
- **WAI Labeling Controls tutorial**: its claim about `for`/`id` association was cut to stay within the 25-claim cap. It is listed in the caveats.
- **No blogs or vendor articles were used.** Primary sources covered the whole scope, so no secondary commentary was needed.
