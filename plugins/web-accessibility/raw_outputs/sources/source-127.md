# w3.org

- **URL:** https://www.w3.org/TR/act-rules-format/
- **Citation key:** [w388]
- **Quality:** primary
- **Angle/theme:** Testing, auditing & conformance reports
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim. The browser User-Agent request hit a Cloudflare challenge (HTTP 403); a plain curl request without that User-Agent returned the page; long document trimmed, see the note below

---

> **Cut by the archivist:** the full specification runs past 10,000 words. Kept: the title block, Abstract, Status of this document, sections 1-3, the opening of section 4 (ACT Rule Structure) through 4.3 Rule Type, 5 Rule Accuracy, 6 Harmonization, and Appendix 3 Change History. Cut: the editor list and document metadata, sections 4.4-4.15, 7 Privacy Considerations, 8 Security Considerations, 9 Definitions, Appendix 1 (JSON-LD and EARL), Appendix 2 Acknowledgments, Conformance, Index and References.

# Accessibility Conformance Testing (ACT) Rules Format 1.1

[W3C Recommendation](https://www.w3.org/standards/types/#REC), 5 February 2026

This version:

[https://www.w3.org/TR/2026/REC-act-rules-format-1.1-20260205/](https://www.w3.org/TR/2026/REC-act-rules-format-1.1-20260205/)

## Abstract

Accessibility Conformance Testing (ACT) Rules Format 1.1 defines a format for writing accessibility test rules. The test rules can be used for developing automated testing tools and manual testing methodologies. This document provides a common format that allows anyone involved in accessibility testing to document and share their testing procedures in a robust and understandable manner. This enables transparency and harmonization of testing methods, including methods implemented by accessibility test tools.

## Status of this document

*This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the [W3C standards and drafts index](https://www.w3.org/TR/).*

This document was published by the [Accessibility Guidelines Working Group](https://www.w3.org/groups/wg/ag/) as a Recommendation using the [Recommendation track](https://www.w3.org/policies/process/20250818/#recs-and-notes).

A W3C Recommendation is a specification that, after extensive consensus-building, is endorsed by W3C and its Members, and has commitments from Working Group members to [royalty-free licensing](https://www.w3.org/policies/patent-policy/#sec-Requirements) for implementations.

W3C recommends the wide deployment of this specification as a standard for the Web.

ACT Rules Format 1.1 includes two major changes with respect to the [ACT Rules Format 1.0](https://www.w3.org/TR/act-rules-format-1.0/). It now allows for:

- Two types of accessibility requirements: conformance requirements and secondary requirements.

- Subjective applicability.

ACT Rules Format 1.1 is not fully backwards compatible with 1.0. The two versions of the specification coexist, although the Working Group encourages writers to write test rules that are compatible with ACT Rules Format 1.1.

There have been no changes since ACT Rules Format 1.1 was published as a Candidate Recommendation 19 August 2025.

All ACT Rules that are published on the WAI website are now compatible with this version of the ACT Rules Format.

The group addressed feedback received during the Horizontal Review Process. For details, see:

- Changes since ACT Rules Format First Public Working Draft

- Changes since ACT Rules Format 1.0

- Complete [Diff between ACT Rules Format 1.1 and 1.0](https://services.w3.org/htmldiff?doc1=https%3A%2F%2Fwww.w3.org%2FTR%2Fact-rules-format-1.0%2F&doc2=https%3A%2F%2Fw3c.github.io%2Fwcag-act%2Fact-rules-format.html)

This document was produced by a group operating under the [W3C Patent Policy](https://www.w3.org/policies/patent-policy/). W3C maintains a [public list of any patent disclosures](https://www.w3.org/groups/wg/ag/ipr/) made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains [Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential) must disclose the information in accordance with [section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the [18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## 1. Introduction

There are currently many test procedures and tools available which aid their users in testing web content for conformance to accessibility standards such as the [Web Content Accessibility Guidelines](https://www.w3.org/WAI/standards-guidelines/wcag/) [WCAG22]. As the Web develops in both size and complexity, these procedures and tools are essential for managing the accessibility of resources available on the Web.

ACT Rules Format provides guidance that is intended to enable a consistent interpretation of how to test conformance to WCAG and other accessibility requirements documents, and to promote consistent results in accessibility testing. Act Rules Format is designed to describe both manual tests, and automated tests that are performed by accessibility testing tools.

Documenting how to test accessibility requirements will result in transparent accessibility tests that have reproducible test results. ACT Rules Format defines the requirements for these test descriptions, known as Accessibility Conformance Testing Rules (ACT Rules).

An ACT Rule is a plain language description of how to test a specific type of content for a specific aspect of an accessibility requirement. An ACT Rule describes what kind of content it applies to and which conditions are true about the applicable elements for them to meet all expectations of the rule. In the context of WCAG, ACT Rules test for failures in satisfying success criteria. Such failures are often described in [common failures](https://www.w3.org/TR/WCAG22/#wcag-2-layers-of-guidance) documented for WCAG. ACT Rules are written for the testing process and are usually more specific than common failures.

ACT Rules Format defines the requirements and rule structure for the types of information each rule needs to include in order to be called an ACT Rule. The structure of the ACT rule is defined in the ACT Rule Structure section. Each ACT Rule also contains a plain language description of the type of content under test, the test to perform, and the expected result. Where the test result affects conformance, the rule documents the particular requirement being tested. The resulting outcomes from the test can be used to help determine conformance or non-conformance to the requirement. Examples are also written as part of the ACT rule to provide a way to verify that implementations of the rule can successfully determine the expected outcomes.

## 2. Scope

The ACT Rules Format defined in this specification is designed for rules that can be used in testing content created using web technologies, such as [Hypertext Markup Language](https://html.spec.whatwg.org/multipage/) [HTML], [Cascading Style Sheets](https://www.w3.org/TR/css/) [css-2018], [Accessible Rich Internet Applications](https://www.w3.org/WAI/standards-guidelines/aria/) [WAI-ARIA], [Scalable Vector Graphics](https://www.w3.org/TR/SVG/) [SVG2], [EPUB 3](https://www.w3.org/TR/epub/) [epub-33], and more. The ACT Rules Format is designed to be technology agnostic, meaning that it can conceivably be used to describe test rules for other technologies.

The ACT Rules Format can be used to describe ACT Rules dedicated to testing the accessibility requirements defined in the Web Content Accessibility Guidelines [WCAG22], which are specifically designed for web content. Other accessibility requirements applicable to web technologies can also be testable with ACT Rules. For example, ACT Rules could be developed to test the conformance of web-based user agents to the [User Agent Accessibility Guidelines](https://www.w3.org/WAI/standards-guidelines/uaag/) [UAAG20]. The ACT Rules Format might not always be suitable to describe tests for other types of accessibility requirements.

### 2.1. Backward Compatibility

ACT Rules Format 1.1 is largely, but not fully, backward compatible with 1.0. ACT Rules Format 1.1 introduces requirements that are not part of 1.0. It also allows a few things that were not allowed under 1.0, such as subjective applicability. A detailed list of changes is available under Change History.

## 3. ACT Rule Types

In accessibility, there are often different technical solutions to make the same type of content accessible. For example, there are multiple methods for giving an `img` element in HTML an accessible name. Multiple solutions could be tested in a single rule; however, such a rule tends to be quite complex, making it difficult to understand and maintain. The ACT Rules Format solves this by providing two types of rules:

- Atomic rules describe how to test a specific type of solution. It contains a precise definition of what elements, nodes or other "parts" of a test subject are to be tested, and when those test targets are considered to pass or fail the rule. These rules are to be kept small and *atomic*. This means that atomic rules test a single "condition" and do so without using the outcomes from other rules.

- Composite rules describe how the outcomes of multiple atomic rules can be combined into a single outcome for each test target. A composite rule can have multiple "conditions", each of these tested in a separate atomic rule. The logic in the composite rule describes how any one of these satisfying conditions, or some combination of them, is used to determine a single outcome.

Composite rules cannot contain other composite rules. Any time a nested composite rule would be needed, all of the relevant atomic rules can be combined directly into the new composite rule.

Using multiple input rules in a composite rule:

> Each HTML `video` element meets all expectations from at least one of the following rules:
> 
> - Video elements have a transcript
> 
> - Video elements have an audio description
> 
> - Video elements have a description track

Not all atomic rules have to be part of a composite rule. Composite rules are used when the outcomes of multiple atomic rules need to be combined to determine if a test subject does not satisfy an accessibility requirement.

The separation between atomic rules and composite rules creates a division of responsibilities. Atomic rules test if web content is correctly implemented in a particular solution. Composite rules can test if a combination of outcomes from other atomic rules satisfy the accessibility requirement, in part or as a whole.

## 4. ACT Rule Structure

An ACT Rule *must* consist of at least the following items:

- Descriptive Title

- Rule Identifier

- Rule Description

- Rule Type

- Accessibility Requirements Mapping

- Rule Input, which is one of the following:

    - Input Aspects (for atomic rules) OR

    - Input Rules (for composite rules)

- Applicability

- Expectations

- Background

    - Assumptions

    - Accessibility Support

    - Related Rules (optional)

    - Other Resources (optional)

- Examples

- Rule Versions

- ACT Rules Format Version

- Glossary

An ACT Rule MAY also contain:

- Related Rules (optional) under Background

- Other Resources (optional) under Background

- Issues List (optional)

- Implementations (optional)

- Acknowledgments (optional)

The ACT Rules format does not prescribe what format ACT Rules can be written in (e.g. HTML, DOCX, PDF, etc.). However, ACT Rules *must* be written in a document that conforms to the Web Content Accessibility Guidelines [WCAG22] or a comparable accessibility standard. This ensures that ACT Rules are accessible to people with disabilities. ACT Rule examples are allowed to contain inaccessible content. If any example contains accessibility issues listed in [WCAG 2.2 Section 5.2.5 Non-Interference](https://www.w3.org/TR/WCAG22/#cc5), users *must* be warned of this in advance. ACT Rules should use a [localizable](https://www.w3.org/TR/i18n-glossary/#dfn-localisation) format, such that a rule can contain multiple language representations or so that translations of the rule can be created.

### 4.1. Rule Identifier

An ACT Rule *must* have an identifier that is unique within its ruleset. The identifier can be any text, URL, a database identifier, etc.

Identifiers that are also used as filenames; They include a technology directory, followed by a handle that includes an element name or attribute:

> - html+svg/video-alternative
> 
> - html+svg/meta-no-refresh
> 
> - html+svg/unique-id

In addition to the identifier, each new release of an ACT Rule *must* be versioned with either a date or a number. A reference to the previous version of that rule *must* be available. The identifier *must not* be changed when the rule is updated. For substantial changes, a new rule *should* be created with a new identifier, and the old rule *should* be deprecated.

Updating a rule:

> When updating a rule that is about buttons, to now also be about links, menu items and tabs, the buttons rule is deprecated. As a replacement, a new rule is created that is applicable to all those elements.

### 4.2. Rule Description

An ACT Rule *must* have a description that is in plain language which provides a brief explanation of what the rule does.

Regardless of the data format in which a rule is written, the description needs to include metadata specifying its language and base paragraph direction. Most markup languages or document formats have built-in provisions for indicating these. For more details, see [string-meta].

Rule description:

> This rule checks that the HTML page has a title

### 4.3. Rule Type

An ACT Rule *must* have a rule type which is one of the following:

- Atomic rule

- Composite rule

Refer to the Rule Type section for detailed definitions of the rule types.

## 5. Rule Accuracy

This section is *non-normative*.

While examples can be used to determine if an ACT Rule was correctly implemented, they do not guarantee that implementations will never produce incorrect results. When writing ACT Rules, it is almost inevitable that edge cases will be overlooked. Technologies are always evolving, and content authors are constantly coming up with new and unexpected ways to use them. Some examples of causes for inaccuracy are:

- Assumptions were made about the test subject that turned out to be untrue

- Technologies were used in an unusual and difficult to predict manner

- Technologies have changes, or aspects of the technologies were overlooked

- The accessibility requirement was not correctly interpreted

There are two types of inaccuracies that can produce incorrect results. Inaccuracies in the **implementation** can be addressed with examples, but inaccuracies in the **ACT Rule itself** cannot. After all, rule inaccuracies come from the rule author being unaware of a particular edge case.

When a test result incorrectly indicates non-conformance to an accessibility requirement, this is known as a false positive. Opposite, when a rule incorrectly indicates conformance, this is a false negative. A percentage of false positives and false negatives can be calculated by comparing it to results from an accessibility audit:

- **False positives:** This is the percentage of test targets, that were `failed` by the rule, but satisfy the accessibility requirements.

- **False negatives:** This is the percentage of test targets, that were `passed` by the rule, but do not satisfy the accessibility requirements.

The ever present possibility of false positives and false negatives with ACT Rules means they will likely require ongoing maintenance. Designing a process for maintaining ACT Rules is outside the scope of the ACT Rules Format, which is limited to the rules themselves. Nevertheless, it is suggested that rule authors work out a process for maintaining their rules.

## 6. Harmonization

This section is *non-normative*.

While the ACT Rules Format is designed to stimulate harmonization, there are no direct requirement in the ACT Rules Format that prevent a rule author from writing rules inconsistent with already established ACT Rules. Neither are there requirements for ACT Rules to have a certain number of implementations, or to have a certain level of accuracy. This allows quality requirements to be different for different rulesets, and allows them to develop over time.

Harmonization occurs when a group of rule implementors collectively accept the validity of an ACT Rule. For example, a community group of accessibility testing tool vendors could declare they have harmonized on a particular set of ACT Rules. Such a group can set acceptance criteria for rules, and have quality requirements that go beyond the ACT Rules Format.

Acceptance criteria for a group working on EPUB rules:

> - An ACT EPUB Rule is harmonized when it is approved by members of 3 organizations, AND
> 
> - An ACT EPUB Rule is harmonized when it has 2 independent implementations

An example of such a process is the [WCAG ACT Review Process](https://w3c.github.io/wcag-act/wcag-ruleset-review-process).

## Appendix 3: Change History

This section is *non-normative*.

### Changes Since [ACT Rules Format 1.1 First Public Working Draft](https://www.w3.org/TR/2024/WD-act-rules-format-1.1-20240618/)

- **2 Scope** Clarify that ACT Rules Format 1.1 is not fully backward compatible with 1.0

- **4.9 Examples** Clarify that input rule test cases must be consistent with conformance requirements

- **All** Test cases renamed to examples

- **All** Examples now only follow [Bikeshed’s](https://speced.github.io/bikeshed/) automatic numbering

- **Appendix 1: Expressing ACT Rule results with JSON-LD and EARL** Add markup for the examples in this section to render correctly

- **4.2. Rule Description** Add assumption that text has metadata specifying its language and writing direction

- **4. ACT Rules Structure** Reinforce that ACT rules are localizable

- **4.1. Rule Identifier** Clarifications for determining if a rule identifier is unique

- **4.4.1.2. Secondary Requirements** Secondary requirements explanation no longer required in background section.

- **9. Definitions** Update cantTell and Untested definitions.

- **4.12. Glossary** Allow for internal and external

- **7. Privacy Considerations** Added

- **8. Security Considerations** Added

### Changes Since [ACT Rules Format 1.0](https://www.w3.org/TR/act-rules-format-1.0/)

- **4. Rule Structure** Accessibility Support and Assumptions sections are now subsections of Background.

- **4.4. Accessibility Requirements Mapping** Accessibility requirements are now categorized as either Conformance requirements or Secondary requirements.

- **4.6 Applicability** Subjective applicability statements are now allowed. Objective and plain language requirements have been reduced to *should* instead of *must*.

- **4.8. Background** New optional Related Rules and Other Resources subsections have been added

- **4.10. Change Log** The Change Log has been renamed to Rule Versions

- **4.11 ACT Rules Format Version** New requirement to identify ACT Rules Format version compatibility

- **4.14. Implementations** New section has been added, including a method for determining consistency with ACT Rules

- **7. Definitions** The Outcome definition is updated to include cantTell and untested

- **Overall** Links to W3C specifications are updated to their latest recommendation

All changes from the previous published version can be viewed using the [Editor’s draft to Rules Format 1.0 Recommendation diff link](https://services.w3.org/htmldiff?doc1=https://www.w3.org/TR/act-rules-format/&doc2=https://w3c.github.io/wcag-act/act-rules-format.html)
