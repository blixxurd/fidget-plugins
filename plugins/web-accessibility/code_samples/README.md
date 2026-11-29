# Code samples

HTML, CSS, ARIA and JavaScript patterns, plus two text templates. Each opens with a dense header
comment (thesis, guide section, source keys with URLs, its exact verification level and a `FRESHNESS`
line), so it's useful even read as an excerpt. Every source key cited in a sample's comments appears in
its header and resolves through [`../index.json`](../index.json) and
[`../raw_outputs/sources/INDEX.md`](../raw_outputs/sources/INDEX.md). Lines marked `(impl.)` are
implementation choices, not sourced claims.

**Verification level:** every sample is **structurally validated in CI** by
[`../scripts/validate-samples.mjs`](../scripts/validate-samples.mjs) (Node standard library only, no
installs). For HTML that means static markup checks: `lang` and `<title>`, unique ids and resolving id
references, `alt` on every image, labels on every form control, radios in a `<fieldset>` with a
`<legend>`, named buttons, dialogs and `role="img"`, headings that never skip a level going down, no
positive `tabindex`, no `aria-hidden` on focusable elements, no `aria-live="assertive"`, `<track>` with
an explicit `kind`, and autoplaying media muted. Each sample also gets checks for the pattern it exists
to show. CSS gets brace, color/background-pair, focus-outline and target-spacing checks.
**`contrast-ratio.mjs` is executed** against values that follow from the WCAG 2.2 formula, and the
color pairs declared in `color-and-motion.css` are computed with it. No sample is rendered in a browser
or tested with a screen reader: this is spec-shape validation, not an assistive-technology test. All
samples were verified against their sources in **November 2026**; re-check the cited sources for a
sample more than ~12 months old, and re-check any RECENT CHANGE or "as of" line now (see the skill's
verify-on-use rule).

## Sample → section map

(This table is a projection of [`../index.json`](../index.json); keep them in sync.)

| Sample | Guide section | Verification |
|--------|---------------|--------------|
| [`conformance-claim.txt`](conformance-claim.txt) | [#s0 Conformance & the legal landscape](../docs/GUIDE.md#s0) | structural (six claim components present) |
| [`page-structure.html`](page-structure.html) | [#s1 Semantic HTML, landmarks & page structure](../docs/GUIDE.md#s1), [#s3 Keyboard, focus & pointer targets](../docs/GUIDE.md#s3) | static markup checks |
| [`modal-dialog.html`](modal-dialog.html) | [#s2 ARIA, accessible names & dynamic content](../docs/GUIDE.md#s2), [#s3 Keyboard, focus & pointer targets](../docs/GUIDE.md#s3) | static markup checks |
| [`dynamic-content.html`](dynamic-content.html) | [#s2 ARIA, accessible names & dynamic content](../docs/GUIDE.md#s2) | static markup checks |
| [`focus-and-targets.css`](focus-and-targets.css) | [#s3 Keyboard, focus & pointer targets](../docs/GUIDE.md#s3) | structural CSS checks |
| [`form-errors.html`](form-errors.html) | [#s4 Forms, errors & authentication](../docs/GUIDE.md#s4) | static markup checks |
| [`color-and-motion.css`](color-and-motion.css) | [#s5 Color, contrast, text resizing, reflow & motion](../docs/GUIDE.md#s5) | structural CSS checks + contrast pairs computed |
| [`contrast-ratio.mjs`](contrast-ratio.mjs) | [#s5 Color, contrast, text resizing, reflow & motion](../docs/GUIDE.md#s5) | **executed** in CI (Node 20+) |
| [`image-alternatives.html`](image-alternatives.html) | [#s6 Images, media & text alternatives](../docs/GUIDE.md#s6) | static markup checks |
| [`media-alternatives.html`](media-alternatives.html) | [#s6 Images, media & text alternatives](../docs/GUIDE.md#s6) | static markup checks |
| [`manual-test-checklist.txt`](manual-test-checklist.txt) | [#s7 Testing, auditing & conformance reports](../docs/GUIDE.md#s7) | structural (required items present) |

Run the contrast tool directly:

```bash
node code_samples/contrast-ratio.mjs "#767676" "#ffffff"
```
