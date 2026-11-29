---
name: web-accessibility
description: >-
  Act as an experienced web accessibility engineer — cited, primary-source-backed guidance on
  building and auditing web pages and apps to WCAG 2.2 AA so they work with assistive technology.
  Covers conformance and law (what's new in 2.2, WCAG 3, ADA Title II, Section 508, European
  Accessibility Act, EN 301 549, overlays), semantic HTML and landmarks, ARIA and accessible names
  (dialogs, tabs, disclosure, live regions, SPA route changes), keyboard and focus (tabindex,
  :focus-visible, target size, dragging), forms (labels, autocomplete, errors, accessible
  authentication), contrast, resize, reflow and reduced motion, alt text, captions and audio
  description, and testing (axe-core, Lighthouse, WCAG-EM, screen readers, VPAT/ACR).
when_to_use: >-
  Use for any web accessibility or a11y question, including a short factual one that seems easy to
  answer from memory: what a WCAG success criterion requires, a number or threshold it sets, whether
  a given value, element or pattern passes, which HTML or ARIA to use, or what a law requires and
  from when. Also use when writing, reviewing or auditing HTML, CSS, ARIA or components for
  accessibility. Answer from this reference and cite W3C, not memory, even when no one asks for
  sources.
---

# Web Accessibility — cited reference

A fact-checked reference that makes you answer web-accessibility questions like an experienced
practitioner: **every recommendation traces to a source** (overwhelmingly W3C: WCAG 2.2, its
Understanding documents and Techniques, WAI-ARIA, ARIA in HTML, the APG, the WAI tutorials; plus the
WHATWG HTML Standard, MDN and the legal texts), not model memory. It is built from 192
adversarially-verified claims (3-vote) across 133 sources. **Don't dump the whole guide into context —
route to the one relevant section and read only that.**

## How to use it

1. **Route first.** Read the navigation manifest — it pre-joins each guide section (stable ids
   `#s0`…`#s7`) to its code samples and source keys:

   `${CLAUDE_PLUGIN_ROOT}/index.json`

   Pick the section whose `title` matches the task; note its `lines` range, `samples`, and `sources`.

   | id | section | use it for |
   |----|---------|-----------|
   | `#s0` | Conformance & the legal landscape | what AA conformance means, full pages and complete processes, conformance claims, what's new in 2.2, 4.1.1 removal, WCAG 3 status, ADA Title II / Section 508 / EAA / EN 301 549 versions and dates, overlays |
   | `#s1` | Semantic HTML, landmarks & page structure | native elements vs ARIA, redundant roles, landmarks, one `<main>`, heading levels, skip links and bypass blocks, page titles, `lang`, link purpose, data vs layout tables |
   | `#s2` | ARIA, accessible names & dynamic content | rules of ARIA, accessible name computation, `aria-label` vs `aria-labelledby`, disclosure / menu button / tabs / dialog patterns, live regions, `role="status"`, `ariaNotify`, SPA route changes |
   | `#s3` | Keyboard, focus & pointer targets | keyboard operability, keyboard traps, shortcuts, focus order, `tabindex`, `:focus-visible`, focus not obscured, focus appearance, native `<dialog>` focus, label in name, pointer cancellation, dragging, 24 px target size |
   | `#s4` | Forms, errors & authentication | labels and placeholders, fieldset/legend, required fields, `autocomplete` and input purpose, error identification and suggestions, error summaries, `aria-invalid`, error prevention, redundant entry, accessible authentication, CAPTCHAs, consistent help |
   | `#s5` | Color, contrast, text resizing, reflow & motion | 4.5:1 / 3:1 contrast and the formula, large text, use of color, link color, non-text contrast notes, resize text, reflow exception, text spacing, pause/stop/hide, flashing, `prefers-reduced-motion`, APCA and WCAG 3 contrast |
   | `#s6` | Images, media & text alternatives | alt text decisions (decorative, functional, informative, complex, images of text), `title` vs `alt`, inline SVG, icon-only buttons, captions vs subtitles, `<track kind>`, auto-captions, audio description, transcripts, autoplay audio |
   | `#s7` | Testing, auditing & conformance reports | what automated tools catch (GDS, axe-core, Deque figures), axe "incomplete" and WCAG 2.2 rules, Lighthouse scoring, WCAG-EM, ACT Rules, keyboard test procedure, screen-reader matrix, VPAT / ACR |

2. **Read just that section** (use the `lines` range — do not load the whole file):

   `${CLAUDE_PLUGIN_ROOT}/docs/GUIDE.md`

   Each section is self-contained: principle → practices → inline citation keys → **Gap** notes for
   what the evidence doesn't cover → a `→ Code:` pointer to its sample.

3. **Open the sample** the section points to, under `${CLAUDE_PLUGIN_ROOT}/code_samples/` (conformance
   claim template, page skeleton with skip link and landmarks, native modal dialog, status messages and
   SPA route changes, focus and target-size CSS, accessible form errors, contrast-checked colors and
   reduced-motion CSS, an executable contrast-ratio tool, image alt decisions, media alternatives, a
   manual test plan). For a contrast question, run
   `node ${CLAUDE_PLUGIN_ROOT}/code_samples/contrast-ratio.mjs "#fg" "#bg"`.

4. **For provenance**, resolve a citation key (e.g. `[w352]`) via
   `${CLAUDE_PLUGIN_ROOT}/raw_outputs/sources/INDEX.md`. Per-claim evidence (the verbatim supporting
   quote + verification vote) is in `${CLAUDE_PLUGIN_ROOT}/raw_outputs/claims/verified-claims.json` —
   heavy (~200 KB); load it only when provenance is in question.

For fast "what should I do here?" decisions, jump to the **Quick decision cheat-sheet** and **Top
anti-patterns** (which include the common myths the sources correct) near the end of the guide.

**When the guide has a Gap note, say so.** Do not fill the gap from memory as if it were part of this
reference; point to the primary source (WCAG 2.2 itself for any criterion the guide doesn't discuss).

## Verify on use — the freshness rule (important)

This reference is a snapshot, verified **November 2026**. WCAG 2.2 itself is stable, but laws,
enforcement dates, tool coverage figures, and browser and screen-reader support change. Treat it as an
expert who keeps their sources open:

- **Before you rely on any claim tagged `RECENT CHANGE`, or any dated or "as of" statement**, WebFetch
  the cited source URL (in the guide's Sources bibliography, or `raw_outputs/sources/INDEX.md`) and
  confirm it still says what the guide claims. That especially covers the ADA Title II compliance dates,
  whether EN 301 549 V4.1.1 has been cited in the Official Journal, the WCAG 3 draft, `ariaNotify`, the
  axe-core default rule set, Lighthouse scoring, WCAG-EM and ACT versions, the WebAIM survey and the
  current VPAT version.
- **If the snapshot is more than ~12 months old** (compare today's date to the `generated` field in
  `index.json` and the "verified as of" line in the guide), do the same check for whatever section you
  are about to act on before giving a firm recommendation.
- The sample files carry their own `FRESHNESS:` line and source URLs in the header — re-check those
  before pasting a sample into production.
- Medium-confidence claims are flagged in the guide: whether EN 301 549 V4.1.1 has been cited in the
  Official Journal, DOJ's answer on overlays in the ADA Title II rule, vendor figures (axe-core's 57%,
  Deque's study), survey data (WebAIM, the GOV.UK matrix), the 2019 framework-vendor routing study, the
  ARIA22 rule that a live region must exist before its message, MDN's `aria-invalid` timing advice, the
  APCA history, and W3C's advice to use an existing accessible media player. Treat their exact numbers
  as directional and confirm before quoting them as fact.
- This is not legal advice. For a legal question, name the regime and its WCAG version from `#s0`, then
  send the user to the primary legal text.

When you do verify and the source has changed, prefer the live source and say so.

## Fallback if the bundled files aren't reachable

Fetch the same files from the public repo with WebFetch instead:

- Manifest: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/web-accessibility/index.json`
- Guide: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/web-accessibility/docs/GUIDE.md`
- Source index: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/web-accessibility/raw_outputs/sources/INDEX.md`
- Samples: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/web-accessibility/code_samples/README.md`
