# Web Accessibility — cited reference

> A fact-checked reference on **building web pages and apps that meet WCAG 2.2 AA and work with
> assistive technology**. Every factual statement is cited to its source (mostly W3C: WCAG 2.2, its
> Understanding documents and Techniques, WAI-ARIA, ARIA in HTML, the ARIA Authoring Practices Guide and
> the WAI tutorials; plus the WHATWG HTML Standard, MDN, and the legal texts) and traceable through
> [`../raw_outputs/`](../raw_outputs/) to a verbatim supporting quote in the
> [verified-claim ledger](../raw_outputs/claims/verified-claims.json).

**Verified as of November 2026** — 192 claims that survived a 3-vote adversarial check, citing 127 of
the 133 indexed sources (the other six were read but back no surviving claim; see [Sources](#sources)).

This is the synthesized **product**. The raw evidence — fetched source text and the 3-vote
adversarially-verified claim ledger — lives in [`../raw_outputs/`](../raw_outputs/) (start with its
[`README`](../raw_outputs/README.md) and the [source index](../raw_outputs/sources/INDEX.md)).

## Contents

- [0. Conformance & the legal landscape](#s0)
- [1. Semantic HTML, landmarks & page structure](#s1)
- [2. ARIA, accessible names & dynamic content](#s2)
- [3. Keyboard, focus & pointer targets](#s3)
- [4. Forms, errors & authentication](#s4)
- [5. Color, contrast, text resizing, reflow & motion](#s5)
- [6. Images, media & text alternatives](#s6)
- [7. Testing, auditing & conformance reports](#s7)
- [Quick decision cheat-sheet](#quick-decision-cheat-sheet) · [Top anti-patterns](#top-anti-patterns) · [Sources](#sources)

> Stable anchors: each numbered section has a short id (`#s0`…) that survives title edits.
> Code samples and [`../index.json`](../index.json) link to these. Line numbers are derived.
>
> **Freshness contract.** WCAG 2.2 itself is a published W3C Recommendation ([WCAG overview][w32]);
> what moves is everything around it — laws and their dates, tool coverage, browser and screen-reader
> support. Re-check any claim tagged **RECENT CHANGE** and any "as of" statement against the cited URL
> before you rely on it (see the skill's verify-on-use rule).
>
> **Gaps are stated, not filled.** Where the evidence holds no surviving claim, the section says so in a
> **Gap** note. For any WCAG criterion this guide does not discuss, go to WCAG 2.2 itself
> ([WCAG 2.2][w3]).

---

<a id="s0"></a>
## 0. Conformance & the legal landscape

**Principle.** Build to **WCAG 2.2 Level AA in full** — every Level A and AA success criterion, on whole
pages and whole processes. Then check which version the law that applies to you names: the US rules
cited here name WCAG 2.1 or 2.0, and the EU route to WCAG 2.2 runs through a standard whose citation in
the Official Journal this research could not confirm as of November 2026.

**How WCAG 2.2 is built**

- Four principles (perceivable, operable, understandable, robust) sit at the top, with 13 guidelines
  under them. The guidelines are not testable; they frame the **testable success criteria**, which come
  at three levels: A (lowest), AA and AAA (highest). ([WCAG 2.2][w3])
- **Level AA conformance** means a page satisfies every Level A and every Level AA success criterion (or
  a Level AA conforming alternate version is provided); the level must be met in full. ([WCAG 2.2][w3])
- **Full pages only.** Conformance cannot be achieved if any part of a page is excluded. **Complete
  processes:** when a page is one step in a multi-page process such as a checkout, every page in that
  process must conform at the claimed level for any page in it to conform. ([WCAG 2.2][w3])
- **Accessibility-supported uses only.** Conformance may rely only on accessibility-supported ways of
  using a technology; anything provided in a way that is not accessibility supported must also be
  available in a way that is. ([WCAG 2.2][w3])
- **A conformance claim is optional**, but a claim that is made must include the date, the guidelines'
  title, version and URI, the level, a description of the pages covered, and the technologies relied
  upon. ([WCAG 2.2][w3])

**What changed in 2.2, and what WCAG 3 means for you**

- WCAG 2.2 became a W3C Recommendation on **5 October 2023**; an updated edition was published on
  **12 December 2024**. ([WCAG overview][w32]; [What's new in 2.2][w31])
- It adds **nine success criteria** to WCAG 2.1, six of them at Level A or AA:

  | New in 2.2 | Level | Covered in |
  |---|---|---|
  | 3.2.6 Consistent Help | A | [§4](#s4) |
  | 3.3.7 Redundant Entry | A | [§4](#s4) |
  | 2.4.11 Focus Not Obscured (Minimum) | AA | [§3](#s3) |
  | 2.5.7 Dragging Movements | AA | [§3](#s3) |
  | 2.5.8 Target Size (Minimum) | AA | [§3](#s3) |
  | 3.3.8 Accessible Authentication (Minimum) | AA | [§4](#s4) |
  | 2.4.12, 2.4.13, 3.3.9 | AAA | 2.4.13 in [§3](#s3), 3.3.9 in [§4](#s4) |

  ([WCAG 2.2][w3]; [What's new in 2.2][w31])
- It **removes 4.1.1 Parsing** as obsolete; otherwise the WCAG 2.0 and 2.1 success criteria carry over
  essentially unchanged. ([What's new in 2.2][w31]; [WCAG 2.2][w3])
- **WCAG 3 is not a reason to wait (as of November 2026).** It is an incomplete draft that W3C says will
  change and is meant to become a W3C Standard in a few years; W3C's advice is that the best way to
  prepare for it is to meet WCAG 2.2 now. W3C also states that WCAG 3 will not supersede WCAG 2, and that
  WCAG 2 will not be deprecated until several years after WCAG 3 is finalized.
  ([WCAG 3 introduction][w33]; [WCAG 3 Working Draft][w34])

**Which WCAG version the law names (as of November 2026)**

| Regime | Scope | Technical standard | Dates and status |
|---|---|---|---|
| **ADA Title II** (US DOJ, 2024 rule) | Web content and mobile apps of state and local governments | **WCAG 2.1 Level AA**, not 2.2 ([ADA.gov fact sheet][ada]; [2024 final rule][federalregister]) | **RECENT CHANGE:** a DOJ interim final rule effective April 20, 2026 moved the compliance dates. Public entities with a total population of 50,000 or more: **April 26, 2027** (previously April 24, 2026). Under 50,000, and special district governments: **April 26, 2028** (previously April 26, 2027). ([2026 date extension][federalregister1]; [ADA.gov fact sheet][ada]) |
| **Section 508** (Revised Standards) | Federal agencies' electronic content | **WCAG 2.0 Level A and AA**, not 2.1 or 2.2 ([U.S. Access Board][access-board]; [Section508.gov][section508]) | As of November 2026 |
| **European Accessibility Act** (Directive (EU) 2019/882) | Its listed services provided to consumers after **28 June 2025**, including consumer banking and e-commerce services | Products and services that conform to **harmonised standards** whose references are published in the Official Journal of the EU are presumed to meet the Act's requirements, to the extent those standards cover them ([Directive text][publications-europa]; [EUR-Lex][eur-lex-europa]) | Microenterprises that provide services are exempt. Some website and app content is out of scope, including pre-recorded time-based media and office file formats published before 28 June 2025. ([Directive text][publications-europa]; [EUR-Lex][eur-lex-europa]) |
| **EN 301 549 V4.1.1** (ETSI) | European standard | **RECENT CHANGE:** dated 2026-09 and adopted 24 August 2026, it updates its web, non-web document and non-web software clauses (9, 10 and 11) to align with **WCAG 2.2** ([EN 301 549 V4.1.1][etsi]; [WCAG overview][w32]) | **RECENT CHANGE:** it gives a presumption of conformity with the EAA only after it is cited in the Official Journal under that Directive. As of November 2026 this research could not confirm that the citation has been published (medium confidence). ([EN 301 549 V4.1.1][etsi]) |

- **WCAG 2.1 still means 4.1.1.** Although WCAG 2.2 removed 4.1.1 Parsing, the ADA Title II rule adopts
  WCAG 2.1, so conformance to 4.1.1 is still required under that rule. ([2024 final rule][federalregister])

**Overlays: what regulators have said**

- Commenters on the 2024 ADA Title II rule raised concerns about accessibility overlays and automated
  checkers. DOJ's answer: the rule sets a technical standard that content must meet, and does not address
  the internal policies or procedures entities use to meet it (medium confidence).
  ([2024 final rule][federalregister])
- In **January 2025** the FTC alleged that accessiBe's AI overlay plug-in, accessWidget, did not make all
  user websites WCAG-compliant despite the company's claims, and that those claims were false, misleading
  or unsubstantiated; the proposed order required a $1 million payment. ([FTC, Jan 2025][ftc])
- The FTC's **final order of April 2025** bars accessiBe from claiming that its automated products can
  make any website WCAG-compliant, or keep it compliant over time, unless it has evidence to support the
  claim. ([FTC, Apr 2025][ftc1])

> **Gap.** No surviving claim covers other parts of US disability law beyond the ADA Title II rule and
> Section 508, national laws outside the US and EU, EAA member-state transposition or transitional
> periods, or any W3C or EU regulator position on overlays (none was found). Treat these as unverified
> here and go to the primary source.

→ Code: `code_samples/conformance-claim.txt`

---

<a id="s1"></a>
## 1. Semantic HTML, landmarks & page structure

**Principle.** Put the structure in the markup, not only in the look. 1.3.1 Info and Relationships
(Level A) requires that information, structure and relationships conveyed through presentation be
programmatically determinable or available in text ([WCAG 2.2][w3]), and the first rule of ARIA is to
use a native HTML element or attribute that already has the semantics and behavior you need instead of
repurposing another element with ARIA ([Using ARIA][w35]).

> **RECENT CHANGE (2026).** *Using ARIA*, the source of the four rules of ARIA, has been a W3C
> **Discontinued Draft** since 24 February 2026 (as of November 2026). The rules are kept for historical
> reference, and W3C points to the ARIA Authoring Practices Guide for further guidance. ([Using ARIA][w35])

**Key practices**

- **Don't restate native semantics.** As of November 2026, ARIA in HTML says it is NOT RECOMMENDED to set
  a role or `aria-*` attribute to a value matching the element's implicit semantics, such as
  `role="main"` on `<main>`. One sanctioned exception: an explicit `role="list"` on a `<ul>`, because some
  user agents drop a list's implicit semantics when its list markers are removed visually.
  ([ARIA in HTML][w36])
- **Links are `<a href>`.** Emulating links by attaching JavaScript event handlers to non-link elements is
  a documented WCAG failure (F42): such pseudo-links may not be keyboard focusable or appear in assistive
  technology links lists, and the `a` and `area` elements are the ones intended for links. ([F42][w37])
- **Headings: never skip a level going down.** As of November 2026 the WHATWG HTML Standard makes a
  downward skip non-conforming: each heading's level must be less than, equal to, or exactly one greater
  than the heading before it, so `<h1>` followed by `<h3>` is invalid. W3C WAI gives the softer version:
  avoid skipped ranks such as `<h2>` straight to `<h4>`, though skipping is fine when closing subsections
  (an `<h2>` after an `<h4>`). ([HTML Standard: sections][html-spec-whatwg]; [WAI headings tutorial][w38])
- **2.4.6 Headings and Labels (AA) does not require headings to exist.** It requires that the headings
  you provide be descriptive; whether heading markup is correct is assessed under 1.3.1.
  ([Understanding 2.4.6][w39])
- **Landmarks.**
  - At most one `<main>` without the `hidden` attribute per document, and `<main>` may only have `html`,
    `body`, `div`, an unnamed `form`, or autonomous custom elements as ancestors.
    ([HTML Standard: grouping content][html-spec-whatwg1])
  - A `<header>` is exposed as the **banner** landmark only when it is not inside `article`, `aside`,
    `main`, `nav` or `section` (or the equivalent ARIA roles); otherwise it maps to `role=generic`.
    ([ARIA in HTML][w36])
  - A `<section>` is a **region** landmark only when it has an accessible name; an unnamed `<section>` is
    `role=generic`. ([ARIA in HTML][w36])
  - Label regions when there are two of the same type (such as two `<nav>` menus); a unique region such as
    `<main>` needs no extra label. ([WAI page regions tutorial][w310])
- **2.4.1 Bypass Blocks does not demand a skip link.** Its sufficient techniques include grouping repeated
  material with ARIA landmarks (ARIA11) or headings at the start of each section (H69), alongside skip
  links (G1). A skip link does not have to be visible until it receives keyboard focus, though G1 says
  keeping it visible at all times is preferable. ([Understanding 2.4.1][w311]; [G1][w340])
- **Page titles.** 2.4.2 Page Titled (A) requires titles that describe the page's topic or purpose
  ([WCAG 2.2][w3]). In single-page apps, where views change without a new URI, the Understanding
  document says to update the title dynamically to reflect the current view ([Understanding 2.4.2][w312])
  — see [§2](#s2) for route-change announcements.
- **Language.** 3.1.1 Language of Page (A): the default human language must be programmatically
  determinable — in HTML, via the `lang` attribute. 3.1.2 Language of Parts (AA): the language of each
  passage or phrase must be too, except proper names, technical terms, words of indeterminate language,
  and words that have become part of the surrounding language. ([WCAG 2.2][w3])
- **Link purpose in context (2.4.4, A).** In HTML, the programmatically determined link context includes
  text in the same paragraph, list item or table cell as the link, or an associated table header cell.
  ([WCAG 2.2][w3])
- **Reading order (1.3.2 Meaningful Sequence, A)** only has to be programmatic where order affects
  meaning, and only one correct order needs to be provided. ([Understanding 1.3.2][w313])
- **Tables.** In data tables, mark header cells with `<th>` and data cells with `<td>`; complex tables may
  also need `scope`, `id` and `headers` attributes ([WAI tables tutorial][w314]). For layout, the HTML
  Standard says tables must not be used as layout aids — layout tables are non-conforming, and CSS grid,
  flexbox and similar are the alternatives ([HTML Standard: tables][html-spec-whatwg2]). WCAG is more
  lenient: a layout table is not itself a 1.3.1 failure (F43) as long as it carries no structural markup
  such as `<th>` or `<caption>`; the failure is using structural markup to signal relationships that do
  not exist ([F43][w315]). HTML conformance and WCAG conformance are separate tests; meet both.

> **Gap.** Two structure claims were dropped by the skeptics and are not used here: that a page should
> generally have a single `<h1>` (resting on MDN, a secondary source, for an HTML-conformance point), and
> W3C's detailed `scope="col"`/`"row"` versus `headers` guidance (the claim overstated its source). List
> markup beyond the `role="list"` exception, and how screen readers announce landmarks, were not verified.

→ Code: `code_samples/page-structure.html`

---

<a id="s2"></a>
## 2. ARIA, accessible names & dynamic content

**Principle.** ARIA changes what assistive technology is told, not what the browser does: a role adds no
keyboard behavior or styling. Reach for native HTML first, treat every custom role as a promise to script
its behavior, name controls from their visible text, and announce changes through a live region that is
already on the page.

**Rules for using ARIA**

- **Native first.** If a native HTML element or attribute already has the semantics and behavior you
  need, use it instead of re-purposing another element and adding a role, state or property.
  ([Using ARIA][w35]) **RECENT CHANGE:** as of November 2026 *Using ARIA* is a Discontinued Draft dated
  24 February 2026; its rules are kept for historical reference, and the ARIA Working Group points
  developers to the ARIA Authoring Practices Guide (APG). ([Using ARIA][w35])
- **A role is a promise.** An ARIA role adds no keyboard behavior or styling: `role="button"` on a `div` is
  a promise that you have also written the JavaScript for the keyboard interactions a button is expected
  to have. ([APG: Read Me First][w316]; [Using ARIA][w35])
- **Never hide a focusable element.** Don't put `role="presentation"` or `aria-hidden="true"` on a focusable
  element; some users will then focus on "nothing". ([Using ARIA][w35])
- **No redundant roles.** ARIA in HTML marks as NOT RECOMMENDED a role or `aria-*` value that only repeats
  the element's implicit semantics (e.g. `role="button"` on `<button>`), calling it unnecessary and a
  possible source of unintended consequences. ([ARIA in HTML][w36])
- **4.1.2 Name, Role, Value is aimed mainly at custom components.** Standard HTML controls already meet it when
  used according to specification. ([Understanding 4.1.2][w320])

**Accessible names**

- **Some roles cannot be named.** Authors must not use `aria-label` or `aria-labelledby` on elements whose
  implicit role prohibits naming. ([ARIA in HTML][w36]; [WAI-ARIA 1.2][w317])
- **Name from visible text.** When label text is available in the DOM (typically visible text), WAI-ARIA
  1.2 says authors SHOULD use `aria-labelledby` and SHOULD NOT use `aria-label`. ([WAI-ARIA 1.2][w317])
- **`aria-label` overrides content.** On roles that take their name from content, such as buttons and
  links, `aria-label` hides that content from assistive technology users; the APG strongly recommends
  against it except in rare cases ([APG: names and descriptions][w319]). It can also break 2.5.3 Label in
  Name — see [§3](#s3).
- **`title` is a last resort.** In the accessible name computation, a tooltip attribute such as HTML
  `title` is used only when nothing else, including the element's subtree content, has produced a name.
  ([Accessible Name Computation 1.2][w318])

**Widget patterns (APG)**

| Pattern | What the ARIA must say | Source |
|---|---|---|
| Disclosure (show/hide) | The control is a button; `aria-expanded="true"` while the content is visible, `"false"` while hidden; `aria-controls` pointing at the content is optional | [APG disclosure][w321] |
| Menu button | `aria-haspopup="menu"` (or `"true"`); `aria-expanded` true while the menu is displayed, false while hidden; the element holding the items has `role="menu"` | [APG menu button][w324] |
| Tabs | Each tab's `aria-controls` refers to its tab panel; the active tab has `aria-selected="true"`, every other tab `"false"` | [APG tabs][w325] |
| Modal dialog | An element with role dialog MUST have an accessible name, via `aria-label` or `aria-labelledby`. When it closes, focus returns to the element that opened it, unless that element no longer exists or the workflow makes another target more logical | [WAI-ARIA 1.2][w317]; [APG modal dialog][w326] |

- **Prefer the native `<dialog>`.** With it, the browser itself moves focus into the modal, returns focus
  to the invoking element when it closes, keeps focus inside the dialog (and browser chrome), makes the
  outside content inert and closes on Escape — all things a custom ARIA dialog has to script.
  ([H102][w327]) Focus details are in [§3](#s3).

**Status messages and live regions**

- **4.1.3 Status Messages (AA)** requires status messages to be programmatically determinable through role
  or properties, so assistive technology can present them **without moving focus** to them.
  ([Understanding 4.1.3][w328])
- `role="status"` carries an implicit `aria-live` value of `polite` and an implicit `aria-atomic` value of
  `true`. ([WAI-ARIA 1.2][w317]; [ARIA22][w329])
- **The container comes first.** The live-region container (for example the `role="status"` element) must
  already be in the page before the message is inserted into it; ARIA22's test checks that the role is
  present before the message occurs (medium confidence; one skeptic dissented). ([ARIA22][w329])
- **Polite by default.** Authors SHOULD NOT use `aria-live="assertive"` unless the interruption is
  imperative; polite regions are announced at the next graceful opportunity. ([WAI-ARIA 1.2][w317])

> **RECENT CHANGE (May 2026).** As of November 2026, WCAG 2.2 lists technique ARIA27,
> `document.ariaNotify` (added 11 May 2026), as sufficient for 4.1.3 — but the technique itself says
> `ariaNotify` is still experimental (as of April 2026) and should be used only as a progressive
> enhancement alongside a live region. ([ARIA27][w330]; [WCAG repository commit][github])

**Single-page-app route changes (as of November 2026)**

- **Retitle every view** (2.4.2, above in [§1](#s1)). SvelteKit announces each client-side navigation by
  injecting a live region that reads out the new page name, taken from `<title>` — so each page needs a
  unique, descriptive title. ([Understanding 2.4.2][w312]; [SvelteKit docs][svelte])
- **Move focus yourself.** Neither Nuxt nor Vue Router moves focus after a client-side navigation; focus
  stays where it was (usually the link just activated) unless the app moves it. ([Nuxt docs][nuxt])
- **Where to put it:** in 2019 user testing of client-side routing techniques with people with
  disabilities, published on a framework vendor's blog, moving focus to a heading on route change was
  found to be the best experience (medium confidence; secondary source). ([Gatsby user testing][gatsbyjs])

> **Gap.** No W3C normative text in this evidence covers focus placement or announcements on SPA route
> changes; the practice above rests on framework documentation and one vendor-published study. A claim
> that site navigation menus should use the disclosure pattern rather than `role="menu"` was dropped (it
> overstated the APG), so this guide does not settle that choice. Support for these patterns in specific
> browser and screen-reader combinations was not researched.

→ Code: `code_samples/modal-dialog.html`, `code_samples/dynamic-content.html`

---

<a id="s3"></a>
## 3. Keyboard, focus & pointer targets

**Principle.** Everything must work from a keyboard, focus must stay visible and never be entirely hidden,
and pointer input must be forgiving: activate on the up-event, give dragging a single-pointer
alternative, and make targets at least 24 by 24 CSS pixels or space them out.

**Keyboard operation**

- **2.1.1 Keyboard (A):** all functionality must be operable through a keyboard interface without
  specific timings for individual keystrokes. The only exception is when the underlying function needs
  path-dependent input (not just the endpoints), such as freehand drawing. ([Understanding 2.1.1][w331])
- **2.1.2 No Keyboard Trap (A):** focus must be able to leave any component it can reach using only the
  keyboard; if leaving needs more than unmodified arrow or Tab keys or other standard exit methods, tell
  the user how. Constraining focus inside a modal dialog or popover does **not** fail 2.1.2, provided the
  user knows how to leave. ([Understanding 2.1.2][w332])
- **2.1.4 Character Key Shortcuts (A):** a shortcut that uses only letter, punctuation, number or symbol
  characters must be able to be turned off, be remappable to include a non-printable key such as Ctrl or
  Alt, or be active only while its component has focus. It also covers sequences of character keys, such
  as G then A in quick succession. ([Understanding 2.1.4][w333])

**Focus order and `tabindex`**

- **Source order is the main lever.** Without scripting or `tabindex`, the sequential navigation order is
  the order components appear in the content stream (2.4.3 Focus Order). ([Understanding 2.4.3][w334])
- **Never use a positive `tabindex`.** The APG strongly advises against values 1 to 32767, because
  elements with `tabindex="0"` and natively focusable elements are placed in the tab sequence after every
  element with a positive value. ([APG keyboard interface][w335]; [HTML Standard: interaction][html-spec-whatwg3];
  [MDN tabindex][developer-mozilla1])
- **`tabindex="-1"`** leaves an element out of the Tab sequence but still lets script focus it with
  `element.focus()` — the pattern for programmatically focused targets such as a dialog heading or an
  error message. ([APG keyboard interface][w335]; [MDN tabindex][developer-mozilla1])
- **`tabindex` cannot remove focusability.** As of November 2026 the HTML Standard says the only ways for an
  author to make an element non-focusable are disabling it or making it inert.
  ([HTML Standard: interaction][html-spec-whatwg3])
- **Roving tabindex** for composite widgets: the one element of the component in the tab sequence has
  `tabindex="0"`, every other focusable element in it has `tabindex="-1"`. ([APG keyboard interface][w335])

**Focus visibility**

- **2.4.7 Focus Visible (AA)** requires a mode of operation where the keyboard focus indicator is visible,
  and the Understanding document says the indicator must not be time limited: once shown, it stays.
  ([Understanding 2.4.7][w336])
- **Style with `:focus-visible`** — a WCAG sufficient technique (C45) for 2.4.7. Browsers always show
  `:focus-visible` styles during keyboard navigation but generally not after a mouse or pointer
  interaction, except on elements such as inputs that take keyboard input. ([C45][w337])
- **2.4.11 Focus Not Obscured (Minimum) (AA, new in 2.2)** requires only that a focused component is not
  *entirely* hidden by author-created content; partly obscured can still pass. A sticky notification such
  as a cookie banner fails if it entirely obscures the focused component; documented ways to pass include
  making the banner modal or using scroll padding so it does not overlap other content.
  ([Understanding 2.4.11][w338])
- **2.4.13 Focus Appearance is AAA** (not required for AA): an indicator area at least as large as a 2 CSS
  pixel thick perimeter of the unfocused component, with at least 3:1 contrast between the same pixels in
  the focused and unfocused states. ([Understanding 2.4.13][w339])
- **Skip links** need not be visible until they receive keyboard focus, though G1 says always visible is
  preferable. ([G1][w340]; [Understanding 2.4.1][w311])

**Modal dialogs and focus**

- Opening a `<dialog>` with `showModal()` makes every node outside the dialog **inert** — the browser does
  it (as of November 2026). ([HTML Standard: interaction][html-spec-whatwg3]; [H102][w327];
  [MDN dialog][developer-mozilla2])
- When a native modal dialog closes, the browser returns focus to the invoking element if it is still on
  the page; the APG expects the same of custom modal dialogs. ([H102][w327]; [APG modal dialog][w326];
  [HTML Standard: dialog element][html-spec-whatwg4])
- Put `autofocus` on the dialog descendant the user is expected to interact with immediately after it
  opens, or on the `<dialog>` itself if there is no such element, rather than relying on the default
  dialog focusing steps (as of November 2026). ([HTML Standard: dialog element][html-spec-whatwg4];
  [MDN dialog][developer-mozilla2])

**Pointer input and targets**

- **2.5.3 Label in Name (A):** for a component with a visible text label, the accessible name must contain
  the text presented visually. Because `aria-label` and `aria-labelledby` take precedence over visible
  text in the name calculation, the Understanding document says to avoid `aria-label`, or use it
  carefully, when a visible label already exists. ([Understanding 2.5.3][w341])
- **2.5.2 Pointer Cancellation:** the Understanding document recommends generic click/activation events;
  the JavaScript `click` event fires on release of the primary button (an up-event) and is
  device-independent. ([Understanding 2.5.2][w342])
- **2.5.7 Dragging Movements (AA, new in 2.2):** a keyboard alternative to dragging does not by itself
  pass; it passes only if the alternative also gives controls that can be clicked or tapped with a single
  pointer. ([Understanding 2.5.7][w343])
- **2.5.8 Target Size (Minimum) (AA, new in 2.2):** pointer targets of at least **24 by 24 CSS pixels**
  unless an exception applies. The first is spacing: an undersized target passes if a 24 CSS pixel
  diameter circle centered on its bounding box does not intersect another target or another undersized
  target's circle. ([Understanding 2.5.8][w344])

> **Gap.** Only the spacing exception to 2.5.8 is verified here; check the Understanding document for the
> others. No surviving claim covers the other pointer criteria under guideline 2.5, how to hide a skip link
> until focus, or whether a given screen reader passes single-key shortcuts through. A claim contrasting
> `inert` with `disabled` was dropped (it overstated the HTML Standard).

→ Code: `code_samples/focus-and-targets.css`, `code_samples/modal-dialog.html`, `code_samples/page-structure.html`

---

<a id="s4"></a>
## 4. Forms, errors & authentication

**Principle.** Every field gets a label that everyone can see, and every field about the user exposes its
purpose to autofill; when input goes wrong, the page says in text what is wrong and how to fix it; and
signing in never forces anyone to remember, transcribe or solve something.

**Labels, grouping and required fields**

- **3.3.2 Labels or Instructions (A) applies to every field, optional or required** — in its normative
  text, "requires" means "accepts", "expects" or "allows". ([Understanding 3.3.2][w345])
- **The label must be visible.** A control named only through `aria-label` can pass 4.1.2 yet fail 3.3.2,
  because the label reaches only assistive technology users, not all users. ([Understanding 3.3.2][w345])
- **Placeholder is not a label:** screen readers do not treat placeholder text as a label, and placeholder
  instructions disappear once the user starts typing. ([WAI forms: instructions][w346])
- **Group radio buttons** with `<fieldset>`, with `<legend>` as the group's heading — the WAI forms
  tutorial says always. ([WAI forms: grouping][w354])
- **Mark required fields twice:** in the visible label text (such as "(required)") and with the HTML
  `required` attribute, which indicates it programmatically. ([WAI forms: validation][w355])

**Input purpose and autocomplete (1.3.5 Identify Input Purpose, AA)**

- What counts is whether an input **exposes its purpose programmatically**, for example with a valid
  `autocomplete` token; a browser that autofills by guessing from heuristics does not satisfy 1.3.5.
  ([Understanding 1.3.5][w347])
- It applies only to inputs that collect information **about the user**; a field for someone else's data
  need not expose its purpose even if that purpose is on the WCAG Input Purposes list.
  ([Understanding 1.3.5][w347])
- Switching off autofill doesn't excuse you: the Understanding document points to turning autocomplete
  off at the form level while still giving each input an explicit purpose. ([Understanding 1.3.5][w347])
- As of November 2026, the HTML Standard defines `autocomplete="off"` as signalling that a control's data
  is particularly sensitive, will never be reused (such as a one-time key), or that the page supplies its
  own autocomplete mechanism. ([HTML Standard: autofill][html-spec-whatwg5])

**Errors: identify, suggest, prevent**

- **3.3.1 Error Identification (A):** a detected error must be described **in text**; re-displaying a
  failed form with no hint that submission failed is not enough. Color or icons may be added alongside the
  text. ([Understanding 3.3.1][w348])
- **Native HTML validation meets 3.3.1, with drawbacks:** only the first error is exposed per submission,
  and default messages may be too generic to meet 3.3.3. ([Understanding 3.3.1][w348])
- **Say how to fix it.** "Email is not valid" satisfies 3.3.1 but not 3.3.3; a message that also says how
  to fix the input can satisfy both. **3.3.3 Error Suggestion (AA)** requires known correction suggestions
  to be given, unless that would jeopardize the security or purpose of the content.
  ([Understanding 3.3.1][w348]; [Understanding 3.3.3][w349])
- **Error summary:** for errors inserted without a page reload, the WAI forms tutorial recommends a summary
  list at the top of the form in a container with `role="alert"`, each error linking to its field.
  ([WAI forms: notifications][w356])
- **`aria-invalid` timing:** MDN advises against setting `aria-invalid="true"` on empty required fields
  until the user has tried to submit, and recommends setting it from validation together with a message
  that suggests a fix (medium confidence; secondary source). ([MDN aria-invalid][developer-mozilla4])
- **3.3.4 Error Prevention (Legal, Financial, Data) (AA)** applies to pages that create legal commitments or
  financial transactions, modify or delete user-controllable stored data, or submit test responses. It is
  met by any one of: reversible submissions, checking input with a chance to correct, or a
  review-confirm-correct step before finalizing. It does **not** require a confirmation on every save or
  ordinary edit; for user data, the aim is to prevent mass loss such as deleting a file or record.
  ([Understanding 3.3.4][w350])

**Don't make people repeat themselves (3.3.7 Redundant Entry, A, new in 2.2)**

- Browser autocomplete does **not** satisfy 3.3.7: the site itself must supply information already
  entered, or not ask for it again. ([Understanding 3.3.7][w351])
- It doesn't require storing information between sessions, but one process can span domains — a checkout
  that hands off to a third-party payment provider is in scope. ([Understanding 3.3.7][w351])

**Sign-in without a cognitive test (3.3.8 Accessible Authentication (Minimum), AA, new in 2.2)**

- **Blocking paste** into authentication fields, or asking for selected characters of a password (the
  1st, 3rd and 5th), fails 3.3.8 unless another method is available. ([Understanding 3.3.8][w352])
- **One-time codes:** a two-factor step that requires manually transcribing a code is not compliant; users
  must at least be able to paste it, and user agents must be able to fill the field automatically.
  ([Understanding 3.3.8][w352])
- **Username and password can pass** if the browser and third-party password managers can fill the
  fields; a form that meets 1.3.5 and has proper accessible names should be reliably recognized and
  autofilled. ([Understanding 3.3.8][w352])
- **CAPTCHAs:** recognizing objects, or picking content the user supplied themselves, is excepted at AA
  (3.3.8) but not at AAA (3.3.9 Accessible Authentication (Enhanced)); math or logic puzzles are not
  excepted at either level. ([Understanding 3.3.8][w352])
- **Every step counts**, including multi-factor steps and account recovery: there must be a path through
  authentication that does not rely on a cognitive function test. ([Understanding 3.3.8][w352])

**Help (3.2.6 Consistent Help, A, new in 2.2)**

- 3.2.6 does not require a site to provide help. It requires that a help mechanism repeated across a set of
  pages appears in the same relative order; leaving help off some pages is not a violation.
  ([Understanding 3.2.6][w353])

> **Gap.** Specific `autocomplete` token values (for names, email, passwords, one-time codes) were not made
> claims; the HTML Standard's token table is in the fetched source text
> ([HTML Standard: autofill][html-spec-whatwg5]). The exceptions to 3.3.7 are not covered — read the
> Understanding document before deciding a re-entry is allowed. How specific screen readers announce
> required, invalid and legend text, and whether `aria-required` is still needed alongside `required`,
> were not verified.

→ Code: `code_samples/form-errors.html`

---

<a id="s5"></a>
## 5. Color, contrast, text resizing, reflow & motion

**Principle.** Contrast is a hard threshold computed from a formula; color is never the only signal;
layouts must survive users resizing text and overriding spacing; and motion that starts on its own must be
stoppable.

**Text contrast (1.4.3 Contrast (Minimum), AA)**

- Text and images of text need at least **4.5:1**; large-scale text and images of it at least **3:1**.
  ([WCAG 2.2][w3]; [Understanding 1.4.3][w357])
- **No requirement** for text in inactive user interface components, pure decoration, text not visible to
  anyone, text that is part of a picture with significant other visual content, or text in a logo or
  brand name. ([WCAG 2.2][w3])
- **Large-scale** means at least 18pt, or 14pt bold — approximately 24 CSS px and 18.5 CSS px (1pt =
  1.333px). ([Understanding 1.4.3][w357]; [WCAG 2.2][w3])
- **The formula.** Contrast ratio = (L1 + 0.05) / (L2 + 0.05), where L1 is the relative luminance of the
  lighter color and L2 of the darker, giving 1:1 to 21:1. For sRGB, L = 0.2126 R + 0.7152 G + 0.0722 B,
  with each 8-bit channel divided by 255 and linearized (value / 12.92 at or below 0.04045, otherwise
  ((value + 0.055) / 1.055) ^ 2.4). ([WCAG 2.2][w3])
- **Never round.** 4.5:1 and 3:1 are thresholds and computed values are not rounded: 4.499:1 does not meet
  4.5:1. ([Understanding 1.4.3][w357])
- **Set both colors.** Specifying a text color without a background color (or the reverse) is a failure,
  because the user's default color is unknown. ([WCAG 2.2][w3])

> **As of November 2026.** WCAG 3 is a Working Draft (10 September 2026) whose text
> contrast requirement uses a placeholder because the contrast algorithm is yet to be determined, so **no
> WCAG 3 contrast method is normative** ([WCAG 3 Working Draft][w34]; [WCAG 3 introduction][w33]). APCA
> was exploratory content in early WCAG 3 drafts and was marked for removal in January 2023, under the
> rule that exploratory content without working-group support to advance within six months is removed
> automatically (medium confidence). ([W3C pull-request comment][github1]; [blog, April 2026][adrianroselli])
> Measure conformance with the WCAG 2.2 formula above.

**Non-text contrast (1.4.11, AA) and use of color (1.4.1, A)**

- 1.4.11 does **not** require a visible boundary around a control that already has visible content, such
  as text or a sufficiently contrasting icon — but such a control still needs a sufficiently contrasting
  focus indicator. ([Understanding 1.4.11][w358])
- State colors that never appear next to each other need not contrast 3:1 with one another: visited links
  need not contrast with the default link color, nor hover indicators with the default state.
  ([Understanding 1.4.11][w358])
- **1.4.1 Use of Color (A)** forbids color as the only visual means of conveying information, indicating
  an action, prompting a response, or distinguishing a visual element. ([WCAG 2.2][w3];
  [Understanding 1.4.1][w359])
- **Inline links:** if links are told apart from surrounding text only by color (no underline or other
  indicator), technique G183 requires at least 3:1 contrast between the link color and the surrounding
  text color. ([G183][w360]; [Understanding 1.4.11][w358])
- A 3:1 lightness difference counts as an additional visual distinction for 1.4.1, but content that relies
  on identifying a particular color (a green outline for valid, red for invalid) still needs another
  visual indicator whatever the contrast. ([Understanding 1.4.1][w359])

> **Gap.** The claim stating 1.4.11's core requirement and its exceptions was dropped (it left out one of
> the criterion's exceptions), so this guide does not state the full 1.4.11 rule — read it in WCAG 2.2. Contrast over gradients, background images and semi-transparent colors was
> not researched.

**Resize, reflow and spacing**

- **1.4.4 Resize Text (AA):** text other than captions and images of text can be resized up to 200 percent
  without assistive technology and without loss of content or functionality. ([WCAG 2.2][w3];
  [Understanding 1.4.4][w361])
- **1.4.10 Reflow:** content that needs two-dimensional layout (data tables, maps, diagrams, video, games,
  presentations) is excepted, but only that section; surrounding headings, paragraphs and pagination must
  still reflow. ([Understanding 1.4.10][w362])
- **1.4.12 Text Spacing (AA):** no loss of content or functionality when a user sets line height to at
  least 1.5 times the font size, spacing after paragraphs to at least 2 times, letter spacing to at least
  0.12 times and word spacing to at least 0.16 times. ([WCAG 2.2][w3]; [Understanding 1.4.12][w363])

> **Gap.** The claim giving 1.4.10's width requirement was dropped because it left out the
> two-dimensional exception, so this guide states no reflow width; use the criterion text in WCAG 2.2.
> The claim on 1.4.13 Content on Hover or Focus was dropped too (it left out an exception), so this guide
> does not cover hover or focus pop-ups. Browser-specific zoom behavior was not verified.

**Motion and flashing**

- **2.2.2 Pause, Stop, Hide (A):** moving, blinking or scrolling information that starts automatically,
  lasts more than five seconds and is shown in parallel with other content needs a pause, stop or hide
  mechanism, unless the motion is essential. ([WCAG 2.2][w3]; [Understanding 2.2.2][w365])
- **2.3.1 Three Flashes or Below Threshold (A):** nothing may flash more than three times in any one-second
  period unless the flash is below the general and red flash thresholds; as a non-interference criterion
  it applies to all content on the page. ([WCAG 2.2][w3]; [Understanding 2.3.1][w366])
- **2.3.3 Animation from Interactions is AAA** (not required for AA): motion animation triggered by
  interaction can be disabled unless essential. ([WCAG 2.2][w3]; [Understanding 2.3.3][w367])
- **`prefers-reduced-motion`.** As of November 2026, Media Queries Level 5 (a W3C Working Draft) defines it
  with the values `no-preference` and `reduce`, where `reduce` means the user has asked for an interface
  that removes or replaces motion-based animation that triggers vestibular discomfort or distraction
  ([Media Queries 5][w369]; [C39][w368]). MDN lists it as Baseline widely available, supported across
  browsers since January 2020 ([MDN prefers-reduced-motion][developer-mozilla5]).

→ Code: `code_samples/color-and-motion.css`, `code_samples/contrast-ratio.mjs`

---

<a id="s6"></a>
## 6. Images, media & text alternatives

**Principle.** Every non-text thing gets a text alternative that serves the same purpose, or is built so
assistive technology ignores it when it is pure decoration. Time-based media needs real captions and, at
AA, audio description; prerecorded audio-only content needs a transcript; and sound must never start on
its own without a way to stop it.

**Images**

- **1.1.1 Non-text Content (A):** every piece of non-text content presented to the user needs a text
  alternative that serves the equivalent purpose, subject to listed exceptions. Content that is pure
  decoration, used only for visual formatting, or not presented to users must be implemented so assistive
  technology can ignore it, rather than described. ([Understanding 1.1.1][w370])
- **Decorative `<img>`: `alt=""`.** Omitting `alt` entirely is not a substitute, because some screen readers
  then announce the file name. ([WAI: decorative images][w371]) Using file names or placeholder text as
  alternative text is a documented failure (F30) of 1.1.1 and 1.2.1. ([Understanding 1.1.1][w370])
- **Write alt for the image's job:**

  | Image type | The alt text should… | Source |
  |---|---|---|
  | Functional (in a link or button) | Name the action or destination, not the picture: "print this page", not "printer"; "search", not "magnifying lens" | [WAI decision tree][w372]; [WAI: functional images][w373] |
  | Informative | Convey the meaning the image carries in context — typically not a literal description | [WAI: informative images][w374] |
  | Complex (graph, chart, diagram, map) | Come in two parts: a short description identifying the image (and, where appropriate, where the long description is), plus a long description of the essential information | [WAI: complex images][w375] |
  | Image of text (unavoidable) | Contain the same text shown in the image; W3C recommends real text styled with CSS wherever possible | [WAI: images of text][w376] |

- **1.4.5 Images of Text (AA):** use real text instead of images of text when the technology can achieve
  the visual presentation, except for user-customizable images of text or where the particular
  presentation is essential. Logotypes are considered essential, so logos are exempt. ([WCAG 2.2][w3])
- **`title` is not `alt`.** The title attribute is not an acceptable substitute, and duplicating the alt
  value in `title` can make some screen readers announce the text twice. ([MDN img][developer-mozilla6])
- **Inline `<svg>` that informs:** MDN recommends `role="img"` on the outer `<svg>` plus a label (for
  example `aria-label`), so screen readers treat it as one image described by the label rather than
  reading its child nodes. ([MDN img role][developer-mozilla7])
- **Icon-only buttons** (a `<button>` containing only an SVG icon) have no usable accessible name by
  default; `aria-label` can supply one when no visible text exists to reference with `aria-labelledby`.
  ([MDN aria-label][developer-mozilla8])

**Captions, audio description, transcripts**

- **1.2.2 Captions (Prerecorded) (A):** captions for all prerecorded audio in synchronized media, except
  when the media is a clearly labeled media alternative for text. ([WCAG 2.2][w3])
- **Captions are not subtitles.** Captions must also convey the non-dialogue audio needed to understand
  the content: sound effects, music, laughter, and speaker identification and location. ([WCAG 2.2][w3])
- **Use `<track kind="captions">`.** A `kind="subtitles"` track carries only dialogue, so if other audio
  matters it does not satisfy the captions requirement ([H95][w379]). If `kind` is omitted it defaults to
  `subtitles`, not `captions` ([MDN track][developer-mozilla9]).
- **Automatic captions are a starting point.** W3C WAI says automatically generated captions do not meet
  user needs or accessibility requirements unless confirmed fully accurate. ([WAI captions][w378])
- **1.2.4 Captions (Live)** was intended for broadcast of synchronized media; it does not require two-way
  multimedia calls between individuals in web apps to be captioned regardless of user needs.
  ([Understanding 1.2.4][w377])
- **Audio description:** at Level A (1.2.3) you may provide either audio description or a full text
  alternative for prerecorded video; **AA (1.2.5) requires audio description.** ([Understanding 1.2.5][w380])
- **Audio-only (1.2.1, A):** prerecorded audio-only content needs a transcript presenting equivalent
  information. ([WAI transcripts][w381])
- **Use an existing accessible player.** W3C WAI says it is usually best to use an existing media player
  built for accessibility rather than code your own, because some players are not accessible (medium
  confidence). ([WAI media players][w383])

**Sound that plays by itself**

- **1.4.2 Audio Control (A):** if audio plays automatically for more than 3 seconds, there must be a way to
  pause or stop it, or to control its volume independently of the system volume. ([WCAG 2.2][w3])
- An `<audio>` or `<video>` with an audio track, `autoplay`, no `muted`, and no way to pause or stop it is
  a documented failure (F93). ([F93][w382])

> **Gap.** No W3C page dedicated to inline SVG was found, so the SVG and icon-button guidance rests on MDN;
> SVG `<title>`/`<desc>` support was not covered. No media player is recommended by name, caption quality
> metrics (accuracy, line length, reading speed) were not researched, and the AAA media criteria are out of
> scope.

→ Code: `code_samples/image-alternatives.html`, `code_samples/media-alternatives.html`

---

<a id="s7"></a>
## 7. Testing, auditing & conformance reports

**Principle.** Tools find some issues and are silent on the rest. Conformance takes knowledgeable human
evaluation — keyboard and screen-reader testing against a defined method — and an honest report per
criterion, not a score.

**What automated tools can and can't tell you**

- **No automated tool can, on its own, determine whether a site meets accessibility standards;** W3C says
  knowledgeable human evaluation is required. ([WAI: test & evaluate][w384])
- **Coverage depends on what you count** — the published figures are not comparable:
  - UK GDS audit (February 2017): 42 of the 143 barriers deliberately built into a test page (29%) were
    missed by **all 10** automated tools tested. ([GDS blog][accessibility-blog-gov])
  - GDS results (last updated April 2018): the best tool fully detected **40%** of the barriers on a
    pass/fail basis, the worst **13%**. These figures describe the tool versions of that time.
    ([GDS audit results][alphagov-github])
  - The axe-core README (as of November 2026) says it finds on average **57%** of WCAG issues
    automatically — the vendor's own figure (medium confidence). ([axe-core README][github2])
  - That 57% is the share of issues **by volume** in Deque's first-time audits (13,000+ pages or page
    states, nearly 300,000 issues), not the share of success criteria. Counted by criteria, Deque's study
    found automated issues for only **16 of the 50** WCAG 2.1 AA criteria, which Deque says supports the
    common 20–30% estimate (medium confidence). ([Deque coverage study][deque])
- **"Incomplete" means "check by hand."** axe-core reports elements it cannot decide as incomplete (needs
  review); those need manual review and do not count as passes. ([axe-core README][github2])
- **A default axe run skips WCAG 2.2.** As of axe-core 4.14 (November 2026), its WCAG 2.2 Level A and AA
  rules (such as `target-size`) are disabled by default, so a default run does not test the 2.2-only
  criteria. ([axe-core rule descriptions][raw-githubusercontent])
- **How Lighthouse scores (as of November 2026):** a weighted average of pass/fail audits, weighted by axe
  user-impact assessments, with **no partial credit** — one failing instance (say, one button without an
  accessible name) scores the page 0 for that audit. ([Lighthouse accessibility scoring][developer-chrome])

**Method: WCAG-EM and ACT Rules**

- **RECENT CHANGE:** WCAG-EM 2.0 was published as a W3C Group Note on **23 July 2026**, superseding the 2014
  WCAG-EM 1.0. ([WCAG-EM 2.0][w385])
- WCAG-EM's five steps: **define the scope, explore the product, select a representative sample, evaluate
  the sample, report the findings.** ([WCAG-EM 2.0][w385])
- Because WCAG-EM usually evaluates a sample, using it alone generally does **not** allow a WCAG 2
  conformance claim for a whole website. It also warns that aggregated accessibility scores can mislead,
  and notes that WCAG 2 provides no rating scheme. ([WCAG-EM 2.0][w385])
- **ACT Rules:** passing a W3C ACT rule means only that no corresponding failures were detected, not that
  the content satisfies the success criterion; a failed ACT rule does mean the requirement is not met.
  ([About ACT Rules][w386]) **RECENT CHANGE:** the ACT Rules Format 1.1 became a W3C Recommendation on
  5 February 2026, following 1.0 from October 2019. ([ACT overview][w387]; [ACT Rules Format 1.1][w388])

**Manual testing**

- **Keyboard (technique G202):** identify all functionality on the content, then check that all of it can
  be reached using only the keyboard or keyboard interface. ([G202][w389]) The criteria to check are in
  [§3](#s3).
- **Which screen readers to test with:**
  - **RECENT CHANGE:** in WebAIM's Screen Reader User Survey #11 (July–August 2026, 1,780 responses,
    uncontrolled sample), JAWS was the most commonly used desktop screen reader (69.2%) ahead of NVDA
    (59.3%); Narrator was commonly used by 36.1% but primary for only 0.4%. JAWS with Chrome was the most
    common screen reader and browser combination by a substantial margin (medium confidence; survey data).
    ([WebAIM survey #11][webaim])
  - As of November 2026 (page last updated May 2022), the GOV.UK Service Manual requires services to work,
    before public beta, with at least: JAWS with Chrome or Edge; NVDA with Chrome, Firefox or Edge;
    VoiceOver on iOS with Safari; TalkBack with Chrome; Windows Magnifier or Apple Zoom; and Dragon with
    Chrome (medium confidence). ([GOV.UK Service Manual][gov])

**Conformance reports: VPAT and ACR**

- A **VPAT** is ITI's blank template; completed for a specific product, it becomes an **Accessibility
  Conformance Report (ACR)**. ([ITI VPAT][itic])
- **There is no official VPAT certification.** ITI does not review, approve or certify completed VPATs or
  ACRs; third-party review is optional unless a buyer or agency requires it. ([ITI VPAT][itic])
- As of November 2026 the latest version is **VPAT 2.5Rev**, released April 2025. ([ITI VPAT][itic]) In
  its template, "Not Evaluated" may be used only for Level AAA criteria, so every Level A and AA criterion
  in an ACR needs a determination. ([VPAT 2.5Rev WCAG template][itic1])

> **Gap.** A claim that Lighthouse's own category text rules out a high score as evidence of conformance
> was dropped (it drew a stronger conclusion than the source states). No independent, recent (2024–2026) study
> of tool coverage was found. How screen readers differ in behavior for testing purposes (for example
> browse versus focus mode), and Section 508 or EN 301 549 procurement requirements for ACRs, were not
> covered.

→ Code: `code_samples/manual-test-checklist.txt`

---

<a id="quick-decision-cheat-sheet"></a>
## Quick decision cheat-sheet

| If you're deciding… | Default to… | Because |
|---|---|---|
| Which standard to build to | WCAG 2.2 Level AA: every A and AA criterion, on whole pages and whole processes | AA must be met in full; WCAG 3 is a draft and W3C says meeting 2.2 now is the best preparation ([WCAG 2.2][w3]; [WCAG 3 introduction][w33]) |
| Which WCAG a US rule names | ADA Title II: WCAG 2.1 AA, 4.1.1 included. Section 508: WCAG 2.0 AA | Neither had moved to 2.2 as of November 2026 ([ADA.gov fact sheet][ada]; [2024 final rule][federalregister]; [U.S. Access Board][access-board]) |
| Something clickable | `<button>` or `<a href>`, never a `div` with a handler | A role adds no behavior; JS pseudo-links are failure F42 ([APG: Read Me First][w316]; [F42][w37]) |
| Naming a control with visible text | The native label, or `aria-labelledby`; keep the visible words in the name | `aria-label` overrides content and can break Label in Name ([WAI-ARIA 1.2][w317]; [Understanding 2.5.3][w341]) |
| Naming an icon-only button | `aria-label` on the button | There is no visible text to reference ([MDN aria-label][developer-mozilla8]) |
| A modal | Native `<dialog>` with `showModal()`, `autofocus` on the first control the user needs | The browser handles focus in and out, the inert background and Escape ([H102][w327]; [HTML Standard: dialog element][html-spec-whatwg4]) |
| A status message ("Saved", "3 results") | A `role="status"` container present at page load; polite | 4.1.3 without moving focus; assertive only if imperative; the container-first timing is medium confidence ([ARIA22][w329]; [WAI-ARIA 1.2][w317]) |
| An SPA route change | Update `<title>`, then move focus to the new view's heading | Title per view; routers may leave focus behind; user testing favored heading focus (medium confidence) ([Understanding 2.4.2][w312]; [Nuxt docs][nuxt]; [Gatsby user testing][gatsbyjs]) |
| `tabindex` values | Only `0` and `-1` | Positive values reorder the whole tab sequence ([APG keyboard interface][w335]) |
| Focus styling | `:focus-visible`, always shown, never timed out | 2.4.7 indicator must not be time limited; C45 ([Understanding 2.4.7][w336]; [C45][w337]) |
| A sticky header or cookie banner | `scroll-padding`, or make the banner modal | 2.4.11 fails if the focused item is entirely hidden ([Understanding 2.4.11][w338]) |
| Small targets | At least 24 × 24 CSS px, or spacing so 24 px circles don't intersect | 2.5.8 Target Size (Minimum) ([Understanding 2.5.8][w344]) |
| Drag and drop | Add single-pointer click or tap controls | A keyboard alternative alone doesn't satisfy 2.5.7 ([Understanding 2.5.7][w343]) |
| Form labels | A visible `<label>` for every field, optional or not | Placeholder isn't a label; `aria-label`-only fails 3.3.2 ([Understanding 3.3.2][w345]; [WAI forms: instructions][w346]) |
| Form errors | Text saying what's wrong and how to fix it, plus a `role="alert"` summary linking to fields | 3.3.1 and 3.3.3; WAI notifications pattern ([Understanding 3.3.1][w348]; [WAI forms: notifications][w356]) |
| Login and 2FA | Allow paste and password managers; no transcription, no puzzles | 3.3.8 ([Understanding 3.3.8][w352]) |
| Text contrast | At least 4.5:1 (3:1 for large text), WCAG 2.2 formula, never rounded | 1.4.3; no WCAG 3 contrast method is normative ([Understanding 1.4.3][w357]; [WCAG 3 Working Draft][w34]) |
| Inline links | Underline them (or keep 3:1 against surrounding text) | Color alone fails 1.4.1 ([G183][w360]) |
| Animation | Honor `prefers-reduced-motion`; pause, stop or hide auto-motion over 5 s | 2.2.2 is Level A ([WCAG 2.2][w3]; [MDN prefers-reduced-motion][developer-mozilla5]) |
| Image alt text | Decorative: `alt=""`. Functional: the action. Informative: the meaning | WAI images tutorial ([WAI: decorative images][w371]; [WAI: functional images][w373]; [WAI: informative images][w374]) |
| Video captions | `<track kind="captions">`, human-checked | `kind` defaults to subtitles; auto-captions aren't enough ([MDN track][developer-mozilla9]; [WAI captions][w378]) |
| "Are we accessible?" | WCAG-EM plus keyboard and screen-reader testing, reported per criterion | No tool alone decides; aggregated scores mislead ([WAI: test & evaluate][w384]; [WCAG-EM 2.0][w385]) |

<a id="top-anti-patterns"></a>
## Top anti-patterns

The first group are common myths the sources correct.

- ❌ **Myth: "Our scanner, or a Lighthouse 100, says we're accessible."** No automated tool alone can
  determine conformance ([WAI: test & evaluate][w384]); Deque's own data found automated issues for only
  16 of 50 WCAG 2.1 AA criteria (medium confidence; [Deque coverage study][deque]); WCAG 2 has no rating
  scheme ([WCAG-EM 2.0][w385]).
- ❌ **Myth: "An overlay makes the site compliant."** The FTC's April 2025 final order bars accessiBe from
  claiming its automated products can make any website WCAG-compliant without evidence
  ([FTC, Apr 2025][ftc1]); DOJ's Title II rule sets a technical standard the content must meet
  (medium confidence; [2024 final rule][federalregister]).
- ❌ **Myth: "Wait for WCAG 3."** It is an incomplete draft, it will not supersede WCAG 2, and W3C says
  meeting 2.2 now is the best preparation. ([WCAG 3 introduction][w33])
- ❌ **Myth: "4.1.1 Parsing is gone, so ignore it."** It is gone from 2.2 but still required under the
  ADA Title II rule, which adopts WCAG 2.1. ([2024 final rule][federalregister])
- ❌ **Myth: "Every page needs a skip link."** 2.4.1 can also be met with landmarks or headings.
  ([Understanding 2.4.1][w311])
- ❌ **Myth: "2.4.6 requires headings."** It requires that the headings you provide be descriptive.
  ([Understanding 2.4.6][w39])
- ❌ **Myth: "More ARIA is more accessible."** Redundant roles are NOT RECOMMENDED, a role adds no
  behavior, and `aria-hidden` on a focusable element leaves users focused on nothing.
  ([ARIA in HTML][w36]; [APG: Read Me First][w316]; [Using ARIA][w35])
- ❌ **Myth: "Trapping focus in a modal violates No Keyboard Trap."** Not if the user knows how to leave.
  ([Understanding 2.1.2][w332])
- ❌ **Myth: "A keyboard alternative covers dragging."** 2.5.7 needs single-pointer controls.
  ([Understanding 2.5.7][w343])
- ❌ **Myth: "Browser autofill takes care of it."** Heuristic autofill doesn't meet 1.3.5, and browser
  autocomplete doesn't meet 3.3.7. ([Understanding 1.3.5][w347]; [Understanding 3.3.7][w351])
- ❌ **Myth: "4.499:1 rounds up to 4.5:1."** Thresholds are not rounded. ([Understanding 1.4.3][w357])
- ❌ **Myth: "APCA is the new contrast standard."** No WCAG 3 contrast method is normative, and APCA was
  marked for removal from the WCAG 3 drafts in 2023 (medium confidence). ([WCAG 3 Working Draft][w34];
  [W3C pull-request comment][github1])
- ❌ **Myth: "Our VPAT is certified."** There is no official VPAT certification; ITI certifies nothing.
  ([ITI VPAT][itic])
- ❌ **Positive `tabindex`** — it pushes every other focusable element to the back of the tab order.
  ([APG keyboard interface][w335])
- ❌ **Placeholder-only fields** — not a label for screen readers, and gone once typing starts.
  ([WAI forms: instructions][w346])
- ❌ **Blocking paste in password or code fields** — fails 3.3.8. ([Understanding 3.3.8][w352])
- ❌ **Missing alt, or a file name as alt** — some screen readers read the file name; file-name alt is
  failure F30. ([WAI: decorative images][w371]; [Understanding 1.1.1][w370])
- ❌ **`<track>` without `kind`, or unreviewed auto-captions** — it defaults to subtitles, and automatic
  captions don't meet requirements until confirmed accurate. ([MDN track][developer-mozilla9]; [WAI captions][w378])
- ❌ **Autoplaying sound with no way to stop it** — failure F93. ([F93][w382])
- ❌ **Text color without a background color** — a failure, since the user's default is unknown.
  ([WCAG 2.2][w3])

## Sources

Primary sources are W3C (WCAG 2.2 and its Understanding documents and Techniques, WAI-ARIA 1.2, ARIA in
HTML, the Accessible Name Computation, the ARIA Authoring Practices Guide, the WAI tutorials, WCAG-EM and
ACT), the WHATWG HTML Standard, MDN, ETSI, the EU Official Journal, US DOJ, Access Board and FTC
publications, ITI, and the tool and framework vendors' own documentation (axe-core, Lighthouse, SvelteKit,
Nuxt). Survey and audit data come from WebAIM, the UK Government Digital Service and Deque. Four cited
sources are rated secondary in the source index (MDN's aria-invalid page, the WebAIM survey, a 2019
framework-vendor study and a 2026 blog post); each is flagged as medium confidence where used, as is every
other medium-confidence claim. Each key is defined once; per-claim verbatim quotes and 3-vote verification live in [`../raw_outputs/claims/verified-claims.json`](../raw_outputs/claims/verified-claims.json).

Six indexed sources were read but back no surviving claim, so nothing in this guide rests on them:
[MDN's heading elements page][developer-mozilla], [MDN's `inert` page][developer-mozilla3], the APG
[disclosure navigation menu example][w322] and [navigation menubar example][w323],
[Understanding 1.4.13 Content on Hover or Focus][w364], and
[Lighthouse's default configuration file][raw-githubusercontent1].

[w32]: https://www.w3.org/WAI/standards-guidelines/wcag/
[w3]: https://www.w3.org/TR/WCAG22/
[w31]: https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
[w33]: https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/
[w34]: https://www.w3.org/TR/wcag-3.0/
[ada]: https://www.ada.gov/resources/2024-03-08-web-rule/
[federalregister]: https://www.federalregister.gov/documents/2024/04/24/2024-07758/nondiscrimination-on-the-basis-of-disability-accessibility-of-web-information-and-services-of-state
[federalregister1]: https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web
[access-board]: https://www.access-board.gov/ict/
[section508]: https://www.section508.gov/manage/laws-and-policies/
[publications-europa]: https://publications.europa.eu/resource/cellar/6eb3ceb5-8905-11e9-9369-01aa75ed71a1.0006.03/DOC_1
[eur-lex-europa]: https://eur-lex.europa.eu/eli/dir/2019/882/oj/eng
[etsi]: https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf
[ftc]: https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-order-requires-online-marketer-pay-1-million-deceptive-claims-its-ai-product-could-make-websites
[ftc1]: https://www.ftc.gov/news-events/news/press-releases/2025/04/ftc-approves-final-order-requiring-accessibe-pay-1-million
[w35]: https://www.w3.org/TR/using-aria/
[w36]: https://www.w3.org/TR/html-aria/
[w37]: https://www.w3.org/WAI/WCAG22/Techniques/failures/F42
[html-spec-whatwg]: https://html.spec.whatwg.org/multipage/sections.html
[w38]: https://www.w3.org/WAI/tutorials/page-structure/headings/
[developer-mozilla]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements
[w39]: https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels.html
[html-spec-whatwg1]: https://html.spec.whatwg.org/multipage/grouping-content.html
[w310]: https://www.w3.org/WAI/tutorials/page-structure/labels/
[w311]: https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html
[w340]: https://www.w3.org/WAI/WCAG22/Techniques/general/G1
[w312]: https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html
[w313]: https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence.html
[w314]: https://www.w3.org/WAI/tutorials/tables/
[html-spec-whatwg2]: https://html.spec.whatwg.org/multipage/tables.html
[w315]: https://www.w3.org/WAI/WCAG22/Techniques/failures/F43
[w316]: https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/
[w320]: https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html
[w317]: https://www.w3.org/TR/wai-aria-1.2/
[w319]: https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/
[w318]: https://www.w3.org/TR/accname-1.2/
[w321]: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
[w322]: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
[w323]: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/examples/menubar-navigation/
[w324]: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
[w325]: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
[w326]: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
[w327]: https://www.w3.org/WAI/WCAG22/Techniques/html/H102
[w328]: https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
[w329]: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22
[w330]: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA27
[github]: https://github.com/w3c/wcag/commit/7d72cb56ab1b98f2947b051ccc716a6b01815dee
[svelte]: https://svelte.dev/docs/kit/accessibility
[nuxt]: https://nuxt.com/docs/4.x/guide/best-practices/accessibility
[gatsbyjs]: https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing
[w331]: https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html
[w332]: https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html
[w333]: https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html
[w334]: https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html
[w335]: https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/
[html-spec-whatwg3]: https://html.spec.whatwg.org/multipage/interaction.html
[developer-mozilla1]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/tabindex
[w336]: https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html
[w337]: https://www.w3.org/WAI/WCAG22/Techniques/css/C45
[w338]: https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
[w339]: https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
[developer-mozilla2]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
[developer-mozilla3]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inert
[html-spec-whatwg4]: https://html.spec.whatwg.org/multipage/interactive-elements.html
[w341]: https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html
[w342]: https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html
[w343]: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
[w344]: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
[w345]: https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html
[w346]: https://www.w3.org/WAI/tutorials/forms/instructions/
[w354]: https://www.w3.org/WAI/tutorials/forms/grouping/
[w355]: https://www.w3.org/WAI/tutorials/forms/validation/
[w347]: https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html
[html-spec-whatwg5]: https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill
[w348]: https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html
[w349]: https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html
[w356]: https://www.w3.org/WAI/tutorials/forms/notifications/
[developer-mozilla4]: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-invalid
[w350]: https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html
[w351]: https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html
[w352]: https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html
[w353]: https://www.w3.org/WAI/WCAG22/Understanding/consistent-help.html
[w357]: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[github1]: https://github.com/w3c/silver/pull/663#issuecomment-1408914402
[adrianroselli]: https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html
[w358]: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
[w359]: https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html
[w360]: https://www.w3.org/WAI/WCAG22/Techniques/general/G183
[w361]: https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
[w362]: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
[w363]: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
[w364]: https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
[w365]: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
[w366]: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html
[w367]: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
[w369]: https://www.w3.org/TR/mediaqueries-5/
[w368]: https://www.w3.org/WAI/WCAG22/Techniques/css/C39
[developer-mozilla5]: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
[w370]: https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html
[w371]: https://www.w3.org/WAI/tutorials/images/decorative/
[w372]: https://www.w3.org/WAI/tutorials/images/decision-tree/
[w373]: https://www.w3.org/WAI/tutorials/images/functional/
[w374]: https://www.w3.org/WAI/tutorials/images/informative/
[w375]: https://www.w3.org/WAI/tutorials/images/complex/
[w376]: https://www.w3.org/WAI/tutorials/images/textual/
[developer-mozilla6]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img
[developer-mozilla7]: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/img_role
[developer-mozilla8]: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label
[w379]: https://www.w3.org/WAI/WCAG22/Techniques/html/H95
[developer-mozilla9]: https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/track
[w378]: https://www.w3.org/WAI/media/av/captions/
[w377]: https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html
[w380]: https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html
[w381]: https://www.w3.org/WAI/media/av/transcripts/
[w383]: https://www.w3.org/WAI/media/av/player/
[w382]: https://www.w3.org/WAI/WCAG22/Techniques/failures/F93
[w384]: https://www.w3.org/WAI/test-evaluate/
[accessibility-blog-gov]: https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/
[alphagov-github]: https://alphagov.github.io/accessibility-tool-audit/
[github2]: https://github.com/dequelabs/axe-core
[deque]: https://www.deque.com/automated-accessibility-testing-coverage/
[raw-githubusercontent]: https://raw.githubusercontent.com/dequelabs/axe-core/develop/doc/rule-descriptions.md
[developer-chrome]: https://developer.chrome.com/docs/lighthouse/accessibility/scoring
[raw-githubusercontent1]: https://raw.githubusercontent.com/GoogleChrome/lighthouse/main/core/config/default-config.js
[w385]: https://www.w3.org/TR/WCAG-EM/
[w386]: https://www.w3.org/WAI/standards-guidelines/act/rules/about/
[w387]: https://www.w3.org/WAI/standards-guidelines/act/
[w388]: https://www.w3.org/TR/act-rules-format/
[w389]: https://www.w3.org/WAI/WCAG22/Techniques/general/G202
[webaim]: https://webaim.org/projects/screenreadersurvey11/
[gov]: https://www.gov.uk/service-manual/technology/testing-with-assistive-technologies
[itic]: https://www.itic.org/policy/accessibility/vpat
[itic1]: https://www.itic.org/dotAsset/67270ffc-91e8-4812-9481-8067621f24fd.docx
