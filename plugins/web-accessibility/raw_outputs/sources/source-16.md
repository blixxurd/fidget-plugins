# w3.org

- **URL:** https://www.w3.org/TR/html-aria/
- **Citation key:** [w36]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl from the Internet Archive snapshot (web.archive.org, captured 2026-11-17) because w3.org served a Cloudflare challenge to curl; main content, verbatim, excerpted

---

**Cut:** the full page runs about 14,000 words, almost all of it the per-element table. Kept verbatim: Abstract, Status, sections 1 to 3, the section 4 introduction with only the table rows for sectioning, landmark, heading, grouping and list elements (article, aside, div, footer, form, h1 to h6, header, hgroup, li, main, menu, nav, ol, section, search, ul), and section 4.1. Cut: the other table rows, sections 4.2 to 7 and the References appendix. The table is rendered as one block per row.

# ARIA in HTML

W3C Recommendation 11 August 2026

## Abstract

This specification defines the authoring rules (author conformance requirements) for the use of [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/) and [Digital Publishing WAI-ARIA Module 1.1](https://www.w3.org/TR/dpub-aria-1.1/) attributes on [HTML] elements. This specification's primary objective is to define requirements for use with conformance checking tools used by authors (i.e., web developers). These requirements will aid authors in their development of web content, including custom interfaces and widgets, which make use of ARIA to complement or extend the features of the host language [HTML].

## Status of This Document

_This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the [W3C standards and drafts index](https://www.w3.org/TR/)._

ARIA in HTML is an [HTML] specification module. Any HTML features, conformance requirements, or terms that this specification module makes reference to, but does not explicitly define, are defined by the HTML Standard.

Since this specification become a W3C Recommendation on 09 December 2021, the following substantive changes have been made:

-  [22 September 2025 - Correction:](https://github.com/w3c/html-aria/pull/560) Clarify role and attributes for the `summary` element.  
-  [23 July 2025 - Addition:](https://github.com/w3c/html-aria/pull/556) Update the `label` element to allow `role` and `aria-*` attributes to be specified when the element is not associated with a labelable element.  
-  [23 July 2025 - Addition:](https://github.com/w3c/html-aria/pull/528) Add the `selectedcontent` element and provide updated allowances for the `button` element when it is used in the context of a customized `select` element.  
-  [23 July 2025 - Correction:](https://github.com/w3c/html-aria/pull/550) Clarify that the `html` element is a `generic` element, and that neither the `document` or `generic` roles are recommended to be used on the element.  
-  [23 December 2024 - Addition:](https://github.com/w3c/html-aria/pull/525) Update the `img` element to allow the `math` role.  
-  [13 December 2024 - Addition:](https://github.com/w3c/html-aria/pull/533) Update to include the `image` role as preferred synonym to the `img` role.  
-  [13 December 2024 - Addition:](https://github.com/w3c/html-aria/pull/507) Clarify the allowance for `aria-hidden` when used with the `hidden` attribute.  
-  [4 October 2023 - Addition:](https://github.com/w3c/html-aria/pull/489) Update the button element and input type=button,image,reset,submit elements to allow the `separator` role.  
-  [3 October 2023 - Correction:](https://github.com/w3c/html-aria/pull/453) Update the `img` element allowances to be based on if the element has an accessible name or not.  
-  [21 August 2023 - Addition:](https://github.com/w3c/html-aria/pull/462) Update the `address` and `hgroup` element allowances per their updated mapping to the `group` role.  
-  [9 July 2023 - Addition:](https://github.com/w3c/html-aria/pull/455) Update the `aside` element to allow the dpub `doc-glossary` role.  
-  [5 July 2023 - Addition:](https://github.com/w3c/html-aria/pull/446) Update the `button`, `input type=button`, `input type=image` `input type=reset`, and `input type=submit` elements to align their allowed roles.  
-  [29 June 2023 - Addition:](https://github.com/w3c/html-aria/pull/469) Update the `s` element allowed roles to indicate use of `role=deletion` on the element would be considered redundnat.  
-  [31 May 2023 - Correction:](https://github.com/w3c/html-aria/pull/435) Conditionally revise allowed `aria-*` attributes and roles on `summary` element.  
-  [31 May 2023 - Correction:](https://github.com/w3c/html-aria/pull/410) Update `li` element role allowances in context to the element's ancestral relationship, or lack of, to a list element parent.  
-  [24 March 2023 - Addition:](https://github.com/w3c/html-aria/pull/401) The `search` element has been added.  
-  [6 March 2023 - Addition:](https://github.com/w3c/html-aria/pull/447) Disallow `aria-hidden=true` on the `body` element.  
-  [13 February 2023 - Addition:](https://github.com/w3c/html-aria/pull/415) Update `figure` element role allowances to include `doc-example`.  
-  [07 November 2022 - Correction:](https://github.com/w3c/html-aria/pull/437) Revisions to 'any role' term description.  
-  [14 July 2022 - Correction:](https://github.com/w3c/html-aria/pull/383) Disallow roles and `aria-*` attributes on the `datalist` element.  
-  [16 April 2022 - Correction:](https://github.com/w3c/html-aria/pull/372) `aria-checked` is not to be used on elements that support the `checked` attribute.  
-  [03 April 2022 - Addition:](https://github.com/w3c/html-aria/pull/402) Identify Naming Prohibited elements.  
-  [06 March 2022 - Addition:](https://github.com/w3c/html-aria/pull/404) Allow `none` and `presentation` roles on `nav` element.  
-  [03 March 2022 - Addition:](https://github.com/w3c/html-aria/pull/403) Restrict role allowances for `div` element when it is a child of a `dl` element.  
-  [12 February 2022 - Addition & Correction:](https://github.com/w3c/html-aria/pull/396) Allow `combobox` role on `button` element. Allow `combobox` and `checkbox` roles on `input type=button` element.  
-  [18 January 2022 - Addition:](https://github.com/w3c/html-aria/pull/391) Added Requirements for deprecated ARIA role, state and property attributes.  
-  [06 January 2022 - Addition:](https://github.com/w3c/html-aria/pull/369) Change allowances for `doc-biblioentry` and `doc-endnote` roles on the `li` element. These roles are deprecated in [Digital Publishing WAI-ARIA Module 1.1](https://www.w3.org/TR/dpub-aria-1.1/).  
-  [13 December 2021 - Correction:](https://github.com/w3c/html-aria/pull/381) Allow `radio` role on `img alt="some text"` element.  
-  [07 December 2021 - Correction:](https://github.com/w3c/html-aria/pull/353) Allow only `none` and `presentation` roles for `wbr` element. Allow only `aria-hidden` global attribute for `br` and `wbr` elements.  
-  [02 December 2021 - Addition:](https://github.com/w3c/html-aria/pull/367) Allow `group` role on `section` element.  
-  [16 November 2021 - Addition:](https://github.com/w3c/html-aria/pull/360) Allow `link` and `button` roles on `area` without `href` element.  
-  [26 October 2021 - Addition:](https://github.com/w3c/html-aria/pull/352) Allow `aria-hidden` attribute on the `picture` element.  

For a complete list of changes made to this specification (including informative and editorial updates) see [all closed pull requests on GitHub](https://github.com/w3c/html-aria/pulls/?q=is%3Apr+is%3Aclosed).

This document was published by the [Accessible Rich Internet Applications Working Group](https://www.w3.org/groups/wg/aria) as a Recommendation using the [Recommendation track](https://www.w3.org/policies/process/20250818/#recs-and-notes).

W3C recommends the wide deployment of this specification as a standard for the Web.

A W3C Recommendation is a specification that, after extensive consensus-building, is endorsed by W3C and its Members, and has commitments from Working Group members to [royalty-free licensing](https://www.w3.org/policies/patent-policy/#sec-Requirements) for implementations. Future updates to this Recommendation may incorporate [new features](https://www.w3.org/policies/process/20250818/#allow-new-features).

This document was produced by a group operating under the [W3C Patent Policy](https://www.w3.org/policies/patent-policy/). W3C maintains a [public list of any patent disclosures](https://www.w3.org/groups/wg/aria/ipr) made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains [Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential) must disclose the information in accordance with [section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the [18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## 1.  Author requirements for use of ARIA in HTML

Authors _MAY_ use the ARIA `role` and `aria-*` attributes to change the exposed meaning ([semantics](https://html.spec.whatwg.org/multipage/dom.html#semantics-2)) of [HTML elements](https://html.spec.whatwg.org/multipage/infrastructure.html#html-elements), in accordance with the requirements defined by WAI-ARIA, except where ARIA features conflict with the _[strong native semantics](https://www.w3.org/TR/wai-aria-1.2/#host_general_conflict)_ or are equal to the _[implicit ARIA semantics](https://www.w3.org/TR/wai-aria-1.2/#implicit_semantics)_ of a given HTML element. The [implicit ARIA semantics](https://www.w3.org/TR/wai-aria-1.2/#implicit_semantics) for the features of HTML are defined by the HTML Accessibility API Mappings specification.

Any constraints for the use of ARIA features in HTML defined by this specification are intended to prevent authors from making assistive technology products report nonsensical user interface (UI) information that does not represent the actual UI of the document.

Authors _MUST NOT_ use the ARIA `role` and `aria-*` attributes in a manner that conflicts with the semantics described in the 4.  Document conformance requirements for use of ARIA attributes in HTML and 4.2  Requirements for use of ARIA attributes in place of equivalent HTML attributes tables. It is _NOT RECOMMENDED_ for authors to set the ARIA `role` and `aria-*` attributes to values that match the [implicit ARIA semantics](https://www.w3.org/TR/wai-aria-1.2/#implicit_semantics) defined in either table. Doing so is unnecessary and can potentially lead to unintended consequences.

## 2. ARIA semantics that extend and diverge from HTML

_This section is non-normative._

Through the use of ARIA, authors can specify semantics that go beyond the current capabilities of native HTML. This can be very useful, as it provides authors the opportunity to create widgets, or expose specific accessible states and properties to native HTML features which would not be possible by the use of HTML alone.

For instance, a `button` element has no native HTML feature to expose a "pressed" state. ARIA allows authors to extend the semantics of the element by specifying the `aria-pressed` attribute, allowing for an aural UI that will match the visual presentation of the control.

In the following example, a `button` element allows for a user to toggle the state of a setting within a web application. The `aria-pressed` attribute is used to augment the `button` element. When in the "pressed" state that information can be exposed to users of assistive technologies.

: Communicate a button's pressed state with ARIA  

```
<button aria-pressed=true>...</button>
```

There are also situations where certain `aria-*` attributes are allowed for use on elements with specific `role`s, while the equivalent native attribute is currently not valid in HTML itself.

For instance, HTML has no direct concept of a disabled hyperlink (`a href` element). Constructs such as `<a href="..." disabled> ... </a>` are not valid, and will not be conveyed to assistive technologies.

ARIA diverges from HTML in this regard and does allow for an `aria-disabled` attribute to be specified on an element with an explicit `role=link`. If an author were to specify an `aria-disabled=true` on an HTML hyperlink, user agents would not functionally treat the hyperlink any differently (it would still be clickable/operable), however it would be exposed to assistive technologies as being in the disabled state.

Similarly, while native HTML `option` elements that are descendants of a `select` can only be set as being `selected`, elements with an explicit `option` role can not only allow the equivalent `aria-selected`, but also the `aria-checked` attribute, supporting widgets/constructs that go beyond the capabilities of a native `select` element.

Unfortunately, in these situations where ARIA and HTML have feature parity, but diverge in allowances, it can create for a misalignment in support, if not also user experiences. In situations where ARIA allows a feature not supported by HTML, it will often be in the author's and ultimately the user's best interest to instead implement as a fully custom ARIA widget.

In the following example, a hyperlink needs to be communicated as being in the disabled state. HTML does not allow for the use of the `disabled` attribute on a hyperlink, and using `aria-disabled=true` would communicate the hyperlink as being disabled to assistive technologies, but would not actually disable the element. The most effective way to both communicate and actually disable a hyperlink would be to remove the `href` from the [`a`](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element) element, creating a placeholder. Then, ARIA can be applied to this placeholder link to communicate the element's intended role and state.

: Communicate a disabled link with ARIA  

```
<a role=link aria-disabled=true>...</a>
```

## 3.  Author guidance to avoid incorrect use of ARIA

_This section is non-normative._

### 3.1  Avoid overriding interactive elements with non-interactive roles

ARIA is useful for revising or correcting the role of an element when a different role is necessary to expose to users. However, it is rarely in the user or author's best interest to try and use ARIA to override an interactive element, for instance a `button`, with a role generally exposed by a non-interactive element. For instance, a heading.

As an example, the following uses a `role=heading` on a [`button`](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) element. This is not allowed, because the `button` element has default functionality that conflicts with user expectations for the heading role.

: Wrong role  

```
<button role="heading">search</button>
```

An author would need to take additional steps to ensure the default functionality and presentation of the `button` was removed, and even doing so may still not be enough to fully suppress the element's implicit features depending on how the user chooses to engage with the web page. E.g., by turning on Windows high contrast themes, or viewing the web page in a browser's reader mode.

### 3.2  Avoid specifying redundant roles

The following example illustrates a [`button`](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) element which has also been provided an explicit `role=button`. Specifying this role is unnecessary, as a "button" element is already exposed with an implicit `button` role. In practice this particular instance of redundancy will likely not have unforeseen side effects, other than unnecessarily making the markup more verbose, and incorrectly signaling to other authors that this practice is useful. Please review the section 3.3  Be cautious of side effects for an example of where specifying unnecessary roles can be problematic.

: Redundant role on button  

```
<!-- Avoid doing this! -->
<button role="button">...</button>
```

Similarly, the following uses a `role=group` on a [`fieldset`](https://html.spec.whatwg.org/multipage/form-elements.html#the-fieldset-element) element, and a `role=main` on a [`main`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-main-element) element. This is unnecessary, because the `fieldset` element is implicitly exposed as a `role=group`, as is the `main` element implicitly exposed as a `role=main`.

: Redundant role on fieldset and main  

```
<!-- Avoid doing this! -->
<fieldset role="group">...</fieldset>
<!-- And similarly this! -->
<main role="main">...</main>
```

The following uses a `role=list` on an [`ul`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-ul-element) element. As the `ul` element has an implicit role of `list`, explicitly adding the role would generally be considered redundant. However, some user agents suppress a list's implicit ARIA semantics if the list markers are removed from the visual presentation of the list items. Generally the redundant declaration of an element's implicit role would not be recommended, but in specific situations such as this, and where the role is necessary to expose, authors can explicitly add the role.

: Redundant role on list  

```
<!-- Generally avoid doing this! -->
<ul role="list">...</ul>
```

### 3.3  Be cautious of side effects

The following uses a `role=button` on a [`summary`](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-summary-element) element. This is unnecessary and can result in cross-platform issues. For instance, preventing the element from correctly exposing its state, and forcing the role of `button`, when it might otherwise be exposed with a platform or browser specific role.

: Unintended consequences  

```
<details>
  <!-- Avoid doing this! -->
  <summary role="button">more information</summary>
  ...
</details>
```

### 3.4 Adhere to the rules of ARIA

[Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/) defines a number of roles which are not meant to be used by authors. Many of these roles are categorized as [Abstract Roles](https://www.w3.org/TR/wai-aria-1.2/#isAbstract) which are explicitly stated as not to be used by authors. The following example illustrates the invalid use of an abstract `select` role, where an author likely meant to use the `combobox` role instead.

: Abstract roles are not for authors  

```
<!-- Do not do this! -->
<div role="select" ...>...</div>
```

ARIA also defines a [`generic` role](https://www.w3.org/TR/wai-aria-1.2/#generic) which is meant to provide feature parity with a number of HTML elements that do not have more specific ARIA semantics of their own. For instance, HTML's [`div`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-div-element) and [`span`](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-span-element) elements, among others. ARIA discourages authors from using the `generic` role as its intended purpose is for use by implementors of user agents.

In the following example, rather than using a `generic` role, authors are advised to use a `div` in place of the `article` element. If changing the HTML element is not possible, specifying a role of `presentation` or `none` would be acceptable alternatives to remove the implicit role of the `article`.

: Do not specify elements as generic  

```
<!-- Avoid doing this! -->
<article role="generic" ...>...</article>
```

Additionally, ARIA specifically mentions in [Conflicts with Host Language Semantics](https://www.w3.org/TR/wai-aria-1.2/#host_general_conflict) that if authors use both native HTML features for exposing states and properties as well as their ARIA counterparts, then the host language features take priority over the explicit ARIA attributes that are also used.

For instance, in the following example an author is using HTML's `input type=checkbox` and has specified an `aria-checked=true`. However, user agents are meant to ignore the `aria-checked` attribute. Instead user agents would expose the state based on the native features of the form control.

: The implicit checked state takes precedent over the explicit ARIA attribute  

```
<!-- Do not do this! -->
<input type="checkbox" checked aria-checked="false">
```

### 3.5 Adhere to the rules of HTML

While ARIA can be used to alter the way HTML features are exposed to users of assistive technologies, these modifications do not change the underlying parsing and allowed content models of HTML. For instance, a [`div`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-div-element) allows an author to specify any role on it. However, this does not mean that the element can then be used in a way that deviates from the rules HTML has defined for the element.

For instance, in the following example an author has specified a role of `link` on a `div` element. While HTML allows for a hyperlink (exposed as a `role=link`) to be a descendant of a `p` element, the HTML parser does not allow a `div` to be a descendant of a `p` element.

: Revised ARIA semantics with invalid HTML nesting  

```
<!-- Do not do this! -->
<p>
  ... <div role=link tabindex=0>...</div> ...
</p>
```

The HTML parser will modify the above markup to be output as the following:

: Unwanted rendered markup with valid alternative solution  

```
<!-- The previous example's markup will render as follows -->
<p>...</p>
<div role=link tabindex=0>...</div>
...
<p></p>
<!-- Instead of a div, use a span. Spans are allowed descendants of p elements! -->
<p>
  ... <span role=link tabindex=0>...</span> ...
</p>
```

While this specification indicates the allowed ARIA attributes that can be specified on each HTML element, this example illustrates that even if a role is allowed, the context in which it is used can still result in potential rendering and accessibility issues.

## 4.  Document conformance requirements for use of ARIA attributes in HTML

The following table provides normative per-element document conformance requirements for the use of ARIA markup in HTML documents. Additionally, it identifies the [implicit ARIA semantics](https://www.w3.org/TR/wai-aria-1.2/#implicit_semantics) that apply to [HTML elements](https://html.spec.whatwg.org/multipage/infrastructure.html#html-elements). The [implicit ARIA semantics](https://www.w3.org/TR/wai-aria-1.2/#implicit_semantics) of these elements are defined in HTML AAM.

Each language feature (element) in a cell in the first column implies the ARIA semantics (role, states, and properties) given in the cell in the second column of the same row. The third cell in each row defines the ARIA `role` values and `aria-*` attributes which authors _MAY_ specify on the element. Where a cell in the third column includes the term _**Any** `role`_ it indicates that any `role` value _MAY_ be used on the element. However, it is _NOT RECOMMENDED_ for authors to specify the implicit role of the element, the `generic` role, or a role deprecated by ARIA on these elements. If a cell in the third column includes the term _**No `role`**_ it indicates that authors _MUST NOT_ overwrite the implicit ARIA semantics, or native semantics of the HTML element.

WAI-ARIA identifies roles which have [prohibited states and properties](https://www.w3.org/TR/wai-aria-1.2/#prohibitedattributes). These roles do not allow certain WAI-ARIA attributes to be specified by authors. HTML elements which expose these implicit WAI-ARIA roles also prohibit authors from specifying these WAI-ARIA attributes.

Elements which are identified as _Naming prohibited_ are those which authors _MUST NOT_ specify an `aria-label` or `aria-labelledby` attribute, unless the element allows for its implicit role to be overwritten by an explicit WAI-ARIA role which allows naming from authors. For more information see 4.1  Requirements for use of ARIA attributes to name elements.

Note

While setting an ARIA `role` and/or `aria-*` attribute that matches the implicit ARIA semantics is _NOT RECOMMENDED_, in some situations explicitly setting these attributes can be helpful – for instance, for user agents that do not expose implicit ARIA semantics for certain elements.

Note

While it is conforming to use [Digital Publishing WAI-ARIA Module 1.1](https://www.w3.org/TR/dpub-aria-1.1/) `role` values as outlined in the following table, the use of these roles is not intended for implementation of websites. If using these role for purposes beyond the scope of the digital publishing industry, further manual testing will be necessary to ensure the intended experience is provided to users.

Rules of ARIA attribute usage by HTML element                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

**Row: [`article`](https://html.spec.whatwg.org/multipage/sections.html#the-article-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=article`

**ARIA role, state and property allowances:**

Roles: `application`, `document`, `feed`, `main`, `none`, `presentation` or `region`. (`article` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`aside`](https://html.spec.whatwg.org/multipage/sections.html#the-aside-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=complementary`

**ARIA role, state and property allowances:**

Roles: `feed`, `none`, `note`, `presentation`, `region` or `search`. (`complementary` is also allowed, but _NOT RECOMMENDED_.)

DPub Roles: [`doc-dedication`](https://www.w3.org/TR/dpub-aria-1.1/#doc-dedication), [`doc-example`](https://www.w3.org/TR/dpub-aria-1.1/#doc-example), [`doc-footnote`](https://www.w3.org/TR/dpub-aria-1.1/#doc-footnote), [`doc-glossary`](https://www.w3.org/TR/dpub-aria-1.1/#doc-glossary), [`doc-pullquote`](https://www.w3.org/TR/dpub-aria-1.1/#doc-pullquote) or [`doc-tip`](https://www.w3.org/TR/dpub-aria-1.1/#doc-tip)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`div`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-div-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=generic`

**ARIA role, state and property allowances:**

If a direct child of a [`dl`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-dl-element) element, only `presentation` or `none`. Otherwise, **any `role`**, though `generic` _SHOULD NOT_ be used.

Naming Prohibited

Otherwise, [global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`footer`](https://html.spec.whatwg.org/multipage/sections.html#the-footer-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

If not a descendant of an `article`, `aside`, `main`, `nav` or `section` element, or an element with `role=article`, `complementary`, `main`, `navigation` or `region` then `role=contentinfo`

Otherwise, `role=generic`

**ARIA role, state and property allowances:**

Roles: `group`, `presentation` or `none`. (If not a descendant of an `article`, `aside`, `main`, `nav` or `section` element, or an element with `role=article`, `complementary`, `main`, `navigation` or `region`, then `role=contentinfo` is also allowed, but _NOT RECOMMENDED_. Otherwise, `role=generic` is also allowed, but _SHOULD NOT_ be used.)

DPub Role: [`doc-footnote`](https://www.w3.org/TR/dpub-aria-1.1/#doc-footnote)

Naming Prohibited if exposed as `generic`.

Otherwise, [global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`form`](https://html.spec.whatwg.org/multipage/forms.html#the-form-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=form`

**ARIA role, state and property allowances:**

Roles: `none`, `presentation` or `search`. (`form` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

Note

A `form` is not exposed as a landmark region unless it has been provided an [accessible name](https://www.w3.org/TR/accname-1.2/#dfn-accessible-name).

**Row: [`h1 to h6`](https://html.spec.whatwg.org/multipage/sections.html#the-h1,-h2,-h3,-h4,-h5,-and-h6-elements)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=heading`, `aria-level` = the number in the element's tag name

**ARIA role, state and property allowances:**

Roles: `none`, `presentation` or `tab`. (`heading` is also allowed, but _NOT RECOMMENDED_.)

DPub Role: [`doc-subtitle`](https://www.w3.org/TR/dpub-aria-1.1/#doc-subtitle)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`header`](https://html.spec.whatwg.org/multipage/sections.html#the-header-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

If not a descendant of an `article`, `aside`, `main`, `nav` or `section` element, or an element with `role=article`, `complementary`, `main`, `navigation` or `region` then `role=banner`

Otherwise, `role=generic`

**ARIA role, state and property allowances:**

Roles: `group`, `none` or `presentation`. (If not a descendant of an `article`, `aside`, `main`, `nav` or `section` element, or an element with `role=article`, `complementary`, `main`, `navigation` or `region`, then `role=banner` is also allowed, but _NOT RECOMMENDED_. Otherwise, `role=generic` is also allowed, but _SHOULD NOT_ be used.)

Naming Prohibited if exposed as `generic`.

Otherwise, [global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`hgroup`](https://html.spec.whatwg.org/multipage/sections.html#the-hgroup-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=group`

**ARIA role, state and property allowances:**

**Any `role`**, though `group` is _NOT RECOMMENDED_.

Otherwise, [global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`li`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-li-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

If the `li` is a child of an element exposed as a `role=list` (e.g., `ul`, `ol`, `menu`): `role=listitem`.

Otherwise, `role=generic`

**ARIA role, state and property allowances:**

**No `role`** other than `listitem`, which is _NOT RECOMMENDED_, if the parent list element has an implicit or explicit `list` role.

Otherwise, **any `role`** if the parent list element does not expose an implicit or explicit `list` role.

Note

See `ul`, `ol`, or `menu` for allowed roles for list elements.

[Global`aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

Authors _SHOULD NOT_ use the following deprecated DPub Roles: [`doc-biblioentry`](https://www.w3.org/TR/dpub-aria-1.1/#doc-biblioentry), [`doc-endnote`](https://www.w3.org/TR/dpub-aria-1.1/#doc-endnote).

**Row: [`main`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-main-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=main`

**ARIA role, state and property allowances:**

**No `role`** other than `main`, which is _NOT RECOMMENDED_.

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the `main` role.

**Row: [`menu`](https://html.spec.whatwg.org/multipage/grouping-content.html#menus)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=list`

**ARIA role, state and property allowances:**

Roles: `group`, `listbox`, `menu`, `menubar`, `none`, `presentation`, `radiogroup`, `tablist`, `toolbar` or `tree`. (`list` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

Authors _SHOULD NOT_ use deprecated `directory` role.

**Row: [`nav`](https://html.spec.whatwg.org/multipage/sections.html#the-nav-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=navigation`

**ARIA role, state and property allowances:**

Roles: `menu`, `menubar`, `none`, `presentation` or `tablist`. (`navigation` is also allowed, but _NOT RECOMMENDED_.)

DPub Roles: [`doc-index`](https://www.w3.org/TR/dpub-aria-1.1/#doc-index), [`doc-pagelist`](https://www.w3.org/TR/dpub-aria-1.1/#doc-pagelist) or [`doc-toc`](https://www.w3.org/TR/dpub-aria-1.1/#doc-toc)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`ol`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-ol-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=list`

**ARIA role, state and property allowances:**

Roles: `group`, `listbox`, `menu`, `menubar`, `none`, `presentation`, `radiogroup`, `tablist`, `toolbar` or `tree`. (`list` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

Authors _SHOULD NOT_ use deprecated `directory` role.

**Row: [`search`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-search-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=search`

**ARIA role, state and property allowances:**

Roles: `form`, `group`, `none`, `presentation` or `region`. (`search` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`section`](https://html.spec.whatwg.org/multipage/sections.html#the-section-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=region` if the [`section`](https://html.spec.whatwg.org/multipage/sections.html#the-section-element) element has an [accessible name](https://www.w3.org/TR/accname-1.2/#dfn-accessible-name)

Otherwise, `role=generic`

**ARIA role, state and property allowances:**

Roles: `alert`, `alertdialog`, `application`, `banner`, `complementary`, `contentinfo`, `dialog`, `document`, `feed`, `group`, `log`, `main`, `marquee`, `navigation`, `none`, `note`, `presentation`, `search`, `status` or `tabpanel`. (`role=region` is also allowed, but _NOT RECOMMENDED_. `role=generic` _SHOULD NOT_ be used.)

DPub Roles: [`doc-abstract`](https://www.w3.org/TR/dpub-aria-1.1/#doc-abstract), [`doc-acknowledgments`](https://www.w3.org/TR/dpub-aria-1.1/#doc-acknowledgments), [`doc-afterword`](https://www.w3.org/TR/dpub-aria-1.1/#doc-afterword), [`doc-appendix`](https://www.w3.org/TR/dpub-aria-1.1/#doc-appendix), [`doc-bibliography`](https://www.w3.org/TR/dpub-aria-1.1/#doc-bibliography), [`doc-chapter`](https://www.w3.org/TR/dpub-aria-1.1/#doc-chapter), [`doc-colophon`](https://www.w3.org/TR/dpub-aria-1.1/#doc-colophon), [`doc-conclusion`](https://www.w3.org/TR/dpub-aria-1.1/#doc-conclusion), [`doc-credit`](https://www.w3.org/TR/dpub-aria-1.1/#doc-credit), [`doc-credits`](https://www.w3.org/TR/dpub-aria-1.1/#doc-credits), [`doc-dedication`](https://www.w3.org/TR/dpub-aria-1.1/#doc-dedication), [`doc-endnotes`](https://www.w3.org/TR/dpub-aria-1.1/#doc-endnotes), [`doc-epigraph`](https://www.w3.org/TR/dpub-aria-1.1/#doc-epigraph), [`doc-epilogue`](https://www.w3.org/TR/dpub-aria-1.1/#doc-epilogue), [`doc-errata`](https://www.w3.org/TR/dpub-aria-1.1/#doc-errata), [`doc-example`](https://www.w3.org/TR/dpub-aria-1.1/#doc-example), [`doc-foreword`](https://www.w3.org/TR/dpub-aria-1.1/#doc-foreword), [`doc-glossary`](https://www.w3.org/TR/dpub-aria-1.1/#doc-glossary), [`doc-index`](https://www.w3.org/TR/dpub-aria-1.1/#doc-index), [`doc-introduction`](https://www.w3.org/TR/dpub-aria-1.1/#doc-introduction), [`doc-notice`](https://www.w3.org/TR/dpub-aria-1.1/#doc-notice), [`doc-pagelist`](https://www.w3.org/TR/dpub-aria-1.1/#doc-pagelist), [`doc-part`](https://www.w3.org/TR/dpub-aria-1.1/#doc-part), [`doc-preface`](https://www.w3.org/TR/dpub-aria-1.1/#doc-preface), [`doc-prologue`](https://www.w3.org/TR/dpub-aria-1.1/#doc-prologue), [`doc-pullquote`](https://www.w3.org/TR/dpub-aria-1.1/#doc-pullquote), [`doc-qna`](https://www.w3.org/TR/dpub-aria-1.1/#doc-qna), [`doc-toc`](https://www.w3.org/TR/dpub-aria-1.1/#doc-toc)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

**Row: [`ul`](https://html.spec.whatwg.org/multipage/grouping-content.html#the-ul-element)**

**Implicit ARIA semantics (explicitly assigning these in markup is _NOT RECOMMENDED_):**

`role=list`

**ARIA role, state and property allowances:**

Roles: `group`, `listbox`, `menu`, `menubar`, `none`, `presentation`, `radiogroup`, `tablist`, `toolbar` or `tree`. (`list` is also allowed, but _NOT RECOMMENDED_.)

[Global `aria-*` attributes](https://www.w3.org/TR/wai-aria-1.2/#global_states) and any `aria-*` attributes applicable to the allowed roles.

Authors _SHOULD NOT_ use the deprecated `directory` role.

_[Rows for other elements cut.]_

### 4.1  Requirements for use of ARIA attributes to name elements

Authors _MAY_ use [`aria-label`](https://www.w3.org/TR/wai-aria-1.2/#aria-label) and [`aria-labelledby`](https://www.w3.org/TR/wai-aria-1.2/#aria-labelledby) attributes to specify [accessible names](https://www.w3.org/TR/accname-1.2/#dfn-accessible-name) for elements which have an implicit or explicit ARIA role which allows naming from authors. [Accessible Rich Internet Applications (WAI-ARIA) 1.2](https://www.w3.org/TR/wai-aria-1.2/) defines [roles which allow naming from authors](https://www.w3.org/TR/wai-aria-1.2/#namefromauthor) as well as [roles where author naming is prohibited](https://www.w3.org/TR/wai-aria-1.2/#namefromprohibited).

Authors _MUST NOT_ specify `aria-label` or `aria-labelledby` on elements with implicit WAI-ARIA roles which cannot be named. HTML elements whose implicit WAI-ARIA roles prohibit naming from authors are identified in 4.  Document conformance requirements for use of ARIA attributes in HTML.

The following markup example demonstrates a selection of HTML elements with implicit ARIA roles that prohibit naming from authors.

: Elements with implicit ARIA roles which prohibit naming from authors  

```
<!-- DO NOT do the following! -->
<p aria-label="...">...</p>
<span aria-label="...">...<span>
<code aria-label="...">...<code>
<div aria-labelledby="...">...</div>
```

The following markup example demonstrates elements which have explicit WAI-ARIA roles which allow naming from authors. Due to the explicit roles specified on these elements, `aria-label` and `aria-labelledby` attributes are allowed.

: Elements with explicit ARIA roles which allow naming from authors  

```
<p role="link" tabindex="0" aria-label="...">...</p>
<span role="button" tabindex="0" aria-label="...">...<span>
<div role="article" aria-labelledby="...">...</div>
```

_[Sections 4.2 to 7 and the References appendix cut.]_
