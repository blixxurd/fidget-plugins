# w3.org

- **URL:** https://www.w3.org/TR/using-aria/
- **Citation key:** [w35]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl from the Internet Archive snapshot (web.archive.org, captured 2026-11-17) because w3.org served a Cloudflare challenge to curl; main content, verbatim (editor list, table of contents and the References appendix dropped; one link to a personal domain removed)

---

# Using ARIA

W3C Discontinued Draft 24 February 2026

## Abstract

This document is a practical guide for developers on how to add accessibility information to HTML elements using the [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/) specification , which defines a way to make Web content and Web applications more accessible to people with disabilities.

## Status of This Document

_This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the [W3C standards and drafts index](https://www.w3.org/TR/)._

Note

This document is informative only. Resources are for information purposes only, no endorsement implied.

Using ARIA is a Discontinued Draft. the four rules of ARIA are kept for historical purposes and for easier reference, but there are no plans to continue work on this document. For further guidance on how to include accessibility semantics into web design patterns and widgets using ARIA, see the [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/).

This document was published by the [Accessible Rich Internet Applications Working Group](https://www.w3.org/groups/wg/aria) as a Discontinued Draft using the [Recommendation track](https://www.w3.org/policies/process/20250818/#recs-and-notes).

Publication as a Discontinued Draft does not imply endorsement by W3C and its Members.

Publication as a Discontinued Draft implies that this document is no longer intended to advance or to be maintained. It is inappropriate to cite this document as other than abandoned work.

This document was produced by a group operating under the [W3C Patent Policy](https://www.w3.org/policies/patent-policy/). W3C maintains a [public list of any patent disclosures](https://www.w3.org/groups/wg/aria/ipr) made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains [Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential) must disclose the information in accordance with [section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the [18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## 1. Introduction

This document is a practical guide for developers on how to add accessibility information to HTML elements using the [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/) specification, which defines a way to make Web content and Web applications more accessible to people with disabilities. This document demonstrates how to use WAI-ARIA in HTML5, it especially helps with dynamic content and advanced user interface controls developed with Ajax, HTML, JavaScript, and related technologies.

This document provides advice for use of ARIA attributes in [HTML].

For general best-practice information about using ARIA, see the [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/).

The following is a longer list of resources that provide relevant information:

- [ARIA in HTML](https://www.w3.org/TR/html-aria/)
- [ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/)
- [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/)
- [HTML Standard](https://html.spec.whatwg.org/multipage/)
- [HTML5 Accessibility](https://www.html5accessibility.com)

## 2. Notes on ARIA Use in HTML

### 2.1 First Rule of ARIA Use

If you _can_ use a native HTML element [HTML] or attribute with the semantics and behavior you require **already built in**, instead of re-purposing an element and adding an ARIA role, state or property to make it accessible**, then do so**.

**Under what circumstances may this not be possible?**

- If the feature is available in HTML [HTML] but it is not implemented or it is implemented, but [accessibility support](https://www.html5accessibility.com) is not.
- If the visual design constraints rule out the use of a particular native element, because the element cannot be styled as required.
- If the feature is [not currently available in HTML](https://www.tpgi.com/aria-in-html-there-goes-the-neighborhood/#html5na).

### 2.2 Second Rule of ARIA Use

Do not change native semantics, unless you really have to.

For example: Developer wants to build a heading that's a tab.

Do **not** do this:

```
<h2 role=tab>heading tab</h2>
```

**Do** this:

```
<div role=tab><h2>heading tab</h2></div>
```

Note

If a non-interactive element is used as the basis for an interactive element, developers have to add the semantics using ARIA and the appropriate interaction behavior using scripting. In the case of a button, for example, it is **much better** and easier to [Just use a (native HTML) button](https://www.tpgi.com/html5-accessibility-chops-just-use-a-button/).

Note

It is OK to use native HTML elements, that have similar semantics to ARIA roles used, for fallback. For example, using HTML [list elements](https://html.spec.whatwg.org/multipage/grouping-content.html#the-ul-element) for the skeleton of an ARIA-enabled, scripted [tree widget] (link omitted: personal domain).

### 2.3 Third Rule of ARIA Use

All interactive ARIA controls must be usable with the keyboard.

If you create a widget that a user can click or tap or drag or drop or slide or scroll, a user must also be able to navigate to the widget and perform an equivalent action using the keyboard.

All interactive widgets must be scripted to respond to standard keystrokes or keystroke combinations where applicable.

For example, if using `role=button` the element must be able to receive focus and a user must be able to activate the action associated with the element using **both** the enter (on WIN OS) or return (MAC OS) and the space key.

Refer to the [APG Patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) and [Developing a Keyboard Interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) sections of [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/).

### 2.4 Fourth Rule of ARIA Use

Do not use `role="presentation"` or `aria-hidden="true"` on a **focusable** element .

Using either of these on a **focusable** element will result in some users focusing on 'nothing'.

Do **not** do this:

```
<button role=presentation>press me</button>
```

Do **not** do this:

```
<button aria-hidden="true">press me</button>
```

Note

Applying `aria-hidden` to a parent/ancestor of a visible interactive element will also result in the interactive element being hidden, so **don't do this either**:

```
<div aria-hidden="true">
<button>press me</button>
</div>
```

Note

If an interactive element **cannot be seen or interacted with**, then you can apply `aria-hidden`, as long as it's not focusable. For example:

```
 button {opacity:0}

<button tabindex="-1" aria-hidden="true">press me</button>
```

Note

If an interactive element is hidden using `display:none` or `visibility:hidden` (either on the element itself, or any of the element's ancestors), it won't be focusable, and it will also be removed from the [accessibility tree](https://www.w3.org/TR/accname/#dfn-accessibility-tree). This makes the addition of `aria-hidden="true"` or explicitly setting `tabindex="-1"` unnecessary.

## 3. Conformance

As well as sections marked as non-normative, all authoring guidelines, diagrams, examples, and notes in this specification are non-normative. Everything else in this specification is normative.
