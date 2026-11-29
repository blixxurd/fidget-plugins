# w3.org

- **URL:** https://www.w3.org/TR/wcag-3.0/
- **Citation key:** [w34]
- **Quality:** primary
- **Angle/theme:** Conformance & the legal landscape
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); W3C Working Draft of 10 September 2026; main content, verbatim excerpt

---

_Excerpt. The full Working Draft runs about 33,700 words. Kept: Abstract, Status of This Document, 1 Introduction, guideline 2.2.1 Text appearance (which holds the contrast editor's note), and 3 Conformance. Cut: all other guidelines, 4 Reporting, the glossary, appendices, acknowledgments and references._

## Abstract

W3C Accessibility Guidelines (WCAG) 3.0 will provide a wide range of recommendations for making web content more accessible to users with disabilities. Following these guidelines will address many of the needs of users with blindness, low vision and other vision impairments; deafness and hearing loss; limited movement and dexterity; speech disabilities; sensory disorders; cognitive and learning disabilities; and combinations of any of these disabilities. These guidelines address the accessibility of web content on desktops, laptops, tablets, mobile devices, wearable devices, and other Web of Things devices. The guidelines apply to various types of web content, including static, dynamic, interactive, and streaming content; audiovisual media; virtual and augmented reality; and alternative access presentation and control. These guidelines also address related web tools such as user agents (browsers and assistive technologies), content management systems, authoring tools, and testing tools.

Each guideline in this standard provides information on accessibility practices that address documented user needs of people with disabilities. Guidelines are supported by multiple requirements and assertions to determine whether the need has been met. Guidelines are also supported by technology-specific methods to meet each requirement or assertion.

To keep pace with changing technology, this specification is expected to be updated regularly and might introduce new methods, requirements, and guidelines to address new needs as technologies evolve. For entities that make formal claims of conformance to these guidelines, several tiers of reporting are available to address the diverse nature of digital content and the type of testing that is performed.

For an overview of WCAG 3 and links to WCAG technical and educational material, see [WCAG 3 Introduction](https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/).

## Status of This Document

*This section describes the status of this
document at the time of its publication. A list of current W3C
publications and the latest revision of this technical report can be found
in the
[W3C standards and drafts index](https://www.w3.org/TR/).*

This is an update to W3C Accessibility Guidelines (WCAG) 3.0. It includes all requirements that have reached the developing status.

To comment, [file an issue in the wcag3 GitHub repository](https://github.com/w3c/wcag3/issues/new). Create separate GitHub issues for each comment, rather than commenting on multiple topics in a single issue. It is free to create a GitHub account to file issues. If filing issues in GitHub is not feasible, email [email address omitted] ([comment archive](https://lists.w3.org/Archives/Public/public-agwg-comments/)).

In-progress updates to the guidelines can be viewed in the [public Editor's Draft](https://w3c.github.io/wcag3/guidelines/).

This document was published by the [Accessibility Guidelines Working Group](https://www.w3.org/groups/wg/ag) as
a Working Draft using the
[Recommendation
track](https://www.w3.org/policies/process/20250818/#recs-and-notes).

Publication as
a Working Draft does not imply endorsement
by W3C and its Members.

This is a draft document and may be updated, replaced, or obsoleted by other
documents at any time. It is inappropriate to cite this document as other
than a work in progress.

This document was produced by a group
operating under the
[W3C Patent
Policy](https://www.w3.org/policies/patent-policy/).
W3C maintains a
[public list of any patent disclosures](https://www.w3.org/groups/wg/ag/ipr)
made in connection with the deliverables of
the group; that page also includes
instructions for disclosing a patent. An individual who has actual
knowledge of a patent that the individual believes contains
[Essential Claim(s)](https://www.w3.org/policies/patent-policy/#def-essential)
must disclose the information in accordance with
[section 6 of the W3C Patent Policy](https://www.w3.org/policies/patent-policy/#sec-Disclosure).

This document is governed by the
[18 August 2025 W3C Process Document](https://www.w3.org/policies/process/20250818/).

## 1. Introduction

*This section (with its subsections) provides advice only and does not specify guidelines, meaning it is informative or non-normative.*

 Plain language summary of "Introduction"

*This summary is non-normative.*

- W3C Accessibility Guidelines (WCAG) 3.0 shows ways to make web content and apps usable by people with
  disabilities. WCAG 3 is a newer standard than the Web Content Accessibility Guidelines (WCAG) 2.
- WCAG 3 does not replace WCAG 2. WCAG 2 is used around the world and will still be required by different countries for a long time to come.
- Meeting WCAG 2 at AA level means you will be close to meeting WCAG 3, but there may be differences.
- This draft only includes requirements that have reached the developing status. This means that we have a general agreement on the topic but not all the details are worked out.
- We would like feedback on this draft. You can raise a [GitHub issue](https://github.com/w3c/wcag3/issues) or email [email address omitted]

End of summary for "Introduction"

### 1.1 About this draft

This draft includes an updated list of the potential guidelines, requirements, and assertions. It also includes updates to conformance. While this draft has moved closer toward completion, it still has several years of work. Details will change and we encourage comments based on the questions below.

Requirements and assertions at the Exploratory status are not included in this Working Draft. If you would like to see the complete list, please review the [Editor's Draft](https://w3c.github.io/wcag3/guidelines/).

Please consider the following questions when reviewing this draft:

- Are there user needs which are not covered?
- The conformance model has been updated, there are several questions in the [WCAG 3 Introduction](https://www.w3.org/WAI/standards-guidelines/wcag/wcag3-intro/)
- Is the "applies when" and "except when" format for requirements understandable and useful?
- Does the increased granularity of the requirements help understanding and application or would consolidating requirements be a better approach?
- Do the changes to conformance and reporting better support adoption and use?

To provide feedback, please open a new issue in the [WCAG 3 GitHub repository](https://github.com/w3c/wcag3/issues). Create a separate GitHub issue for each topic, rather than commenting on multiple topics in a single issue.

If it's not feasible for you to use GitHub, email your comments to [email address omitted] ([comment archive](https://lists.w3.org/Archives/Public/public-agwg-comments/)). Please put your comments in the body of the message, not as an attachment.

#### 1.1.1 Draft requirements

The list of requirements is longer than the list of success criteria in WCAG 2. This is because:

- the intent at this stage is to be as inclusive as possible of potential requirements, and
- WCAG 3 requirements are more granular than WCAG 2 success criteria.

The final set of requirements in WCAG 3 will be different from what is in this draft. Requirements are likely to be added, combined, and removed. We also expect changes to the text of the requirements. Not all of the requirements will be used to meet the base level of conformance.

#### 1.1.2 Section status levels

As part of the WCAG 3 drafting process, each normative section of this document is given a status. This status is used to indicate how far along in the development this section is, how ready it is for experimental adoption, and what kind of feedback the Accessibility Guidelines (AG) Working Group is looking for.

- **Placeholder**: This content is temporary. It showcases the type of content to expect here. All of this is expected to be replaced. No feedback is needed on placeholder content.
- **Exploratory**: This content is not refined; details and definitions may be missing. The working group is exploring what direction to take with this section. Feedback should be about the proposed direction.
- **Developing**: This content has been roughly agreed on in terms of what is needed for this section, although not all high-level concerns have been settled. Details have been added, but are yet to be worked out. Feedback should be focused on ensuring the section is usable and reasonable, in a broad sense.
- **Refining**: This content is ready for wide public review and experimental adoption. The working group has reached consensus on this section. Feedback should be focused on the feasibility of implementation.
- **Mature**: This content is believed by the working group to be ready for recommendation. Feedback on this section should be focused on edge-case scenarios that the working group may not have anticipated.

### 1.2 About WCAG 3

This specification presents a new model and guidelines to make web content and applications accessible to people with disabilities. W3C Accessibility Guidelines (WCAG) 3.0 supports a wide set of user needs, uses new approaches to testing, and allows frequent maintenance of guidelines and related content to keep pace with accelerating technology changes. WCAG 3 supports this evolution by focusing on the functional needs of users. These needs are then supported by guidelines that are written as outcome statements, requirements, assertions, and technology-specific methods to meet those needs.

WCAG 3 is a successor to [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) [WCAG22] and previous versions, but does not deprecate WCAG 2. It will also incorporate some content from and partially extend  [User Agent Accessibility Guidelines 2.0](https://www.w3.org/TR/UAAG20/) [UAAG20] and  [Authoring Tool Accessibility Guidelines 2.0](https://www.w3.org/TR/ATAG20/) [ATAG20]. These earlier versions provided a flexible model that kept them relevant for over 15 years. However, changing technology and changing needs of people with disabilities have led to the need for a new model to address content accessibility more comprehensively and flexibly.

There are many differences between WCAG 2 and WCAG 3. The WCAG 3 guidelines address the accessibility of web content on desktops, laptops, tablets, mobile devices, wearable devices, and other Web of Things devices. The guidelines apply to various types of web content, including static, dynamic, interactive, and streaming content; visual and auditory media; virtual and augmented reality; and alternative access presentation and control methods. These guidelines also address related web tools such as user agents (browsers and assistive technologies), content management systems, authoring tools, and testing tools.

Each guideline in this standard provides information on accessibility practices that address documented user needs of people with disabilities. Guidelines are supported by multiple requirements to determine whether the need has been met. Guidelines are also supported by technology-specific methods to meet each requirement.

Content that conforms to WCAG 2.2 Level A and Level AA is expected to meet most of the minimum conformance level of this new standard but, since WCAG 3 includes additional tests and different scoring mechanics, additional work will be needed to reach full conformance. Since the new standard will use a different conformance model, the Accessibility Guidelines (AG) Working Group expects that some organizations may wish to continue using WCAG 2, while others may wish to migrate to the new standard. For those that wish to migrate to WCAG 3, the Working Group will provide transition support materials, which may use mapping and other approaches to facilitate migration.

## 2. Guidelines (excerpt)

#### Guideline 2.2.1 Text appearance

Users can read visually rendered text.

Editor's note

AGWG remains committed to providing Text Appearance guidance for multiple
scripts and/or languages. To support our internationalization goals, AGWG is exploring
ways to:

- not require WCAG 3 to be republished when metrics are added for more scripts/languages,
- make script/language-specific metrics normative,
- meet the needs of different scripts and languages by allowing flexibility in which metrics are required and in their values, and
- preserve backward compatibility.

**We need help from people with expertise in non-Latin scripts and languages.** For example, the Text Appearance guideline includes provisions on line height and spacing, and these provisions need to work for Latin-based and non-Latin-based scripts and languages.

We are updating the [WCAG 3 wiki on evidence and research needed](https://github.com/w3c/wcag3/wiki/Evidence-and-Research-Needed#) to include specific areas we need to work through to ensure that the Text Appearance provisions meet the needs of users with disabilities worldwide. If you are aware of research in this area and/or would like to partner with us on this work, please email [email address omitted]

##### Blocks of text readable (minimum) Developing

Core requirement

The default/authored presentation of blocks of text meets the minimum @@ [values to be determined] for:

- inline margin
- block margin
- line length
- line height

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Blocks of text readable (minimum) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Blocks%20of%20text%20readable%20(minimum)%22)

##### Text style readable (minimum) Developing

Core requirement

The default/authored presentation of text style property meets the minimum @@ [values to be determined] for:

- typeface
- font size
- font width
- text decoration
- letter spacing
- capitalization
- end-of-line hyphenation

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Text style readable (minimum) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20style%20readable%20(minimum)%22)

##### Text contrast sufficient (minimum) Developing

Core requirement

The default visual presentation of text meets @@[contrast measure to be determined].

**Applies when** text is presented, including text embedded in an image format.

**Except when** the text is:

- also present elsewhere in the page/view which meets the requirement
- part of an inactive interactive element
- pure decoration
- not visible to anyone
- part of a picture that includes significant other visual content
- part of a logo or brand name

Note

Transparency can cause testing issues, but should be tested as the rendered color.

Editor's note

The contrast algorithm used in WCAG 3 is yet to be determined. For this draft, the requirement assumes the algorithm will include a size/weight factor. If the algorithm does not include size/weight, it will need to be added to this requirement text.

A separate requirement may be needed if red/green color vision deficiency (CVD) is not accounted for within the contrast algorithm.

  [Text contrast sufficient (minimum) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20contrast%20sufficient%20(minimum)%22)

##### Blocks of text adjustable Developing

Core requirement

The presentation of blocks of text can be adjusted, without loss of content or functionality, to meet the @@ [values to be determined] for:

- inline margin
- block margin
- line length
- line height
- justification

Note

The requirement is that the text is manipulable and the style attributes can be overridden.

**Except when** the style attribute is hard-coded, such as raw text that is capitalized or hyphenated.

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Blocks of text adjustable issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Blocks%20of%20text%20adjustable%22)

##### Text style adjustable Developing

Core requirement

The presentation of text style properties can be adjusted, without loss of content or functionality, to meet the @@ [values to be determined] for:

- typeface
- font width
- text decoration
- capitalization
- automatic end-of-line hyphenation

Note

The requirement is that the text is manipulable and the style attributes can be overridden.

**Except when** the text style property is hard-coded, such as raw text that is capitalized or hyphenated.

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Text style adjustable issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20style%20adjustable%22)

##### Text size adjustable Developing

Core requirement

Text can be increased in size to at least 200% of the platform’s default body-text size.

**Except when** the same text is available elsewhere in the page/view which can be increased to at least 200% of the platform’s default body-text size.

  [Text size adjustable issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20size%20adjustable%22)

##### Text color adjustable Developing

Core requirement

The foreground and background color of text can be adjusted without losing content or functionality.

Note

The requirement is that the text is manipulable and the colors can be overridden. That could be achieved by the user-agent (including operating system, browser, and assistive technology), or provided by the content author.

**Applies when** text is presented, including text embedded in an image format.

**Except when** the text is:

- also present elsewhere in the page/view which meets the requirement
- part of an inactive interactive element
- pure decoration
- not visible to anyone
- part of a picture that includes significant other visual content
- part of a logo

  [Text color adjustable issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20color%20adjustable%22)

##### Blocks of text readable (enhanced) Developing

Supplemental requirement

The default/authored presentation of blocks of text meets the enhanced @@ [values to be determined] for:

- inline margin
- block margin
- line length
- line height

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Blocks of text readable (enhanced) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Blocks%20of%20text%20readable%20(enhanced)%22)

##### Text style readable (enhanced) Developing

Supplemental requirement

The default/authored presentation of text style properties meets the enhanced @@ [values to be determined] for:

- typeface
- font size
- font width
- text decoration
- letter spacing
- capitalization
- end-of-line hyphenation

Editor's note

If you are aware of research in this area, especially involving non-Latin scripts, please email [email address omitted]

  [Text style readable (enhanced) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20style%20readable%20(enhanced)%22)

##### Text contrast sufficient (enhanced) Developing

Supplemental requirement

The default visual presentation of text meets @@[contrast measure to be determined, at a higher level than the core requirement for Text contrast sufficient (minimum)].

Editor's note

The contrast algorithm used in WCAG 3 is yet to be determined. For this draft, the requirement assumes the algorithm will include a size/weight factor. If the algorithm does not include size/weight, it will need to be added to this requirement text.

**Applies when** text is presented, including text embedded in an image format.

**Except when** the text is:

- also present elsewhere in the page/view which meets the requirement
- part of an inactive interactive element
- pure decoration
- not visible to anyone
- part of a picture that includes significant other visual content
- part of a logo

  [Text contrast sufficient (enhanced) issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20contrast%20sufficient%20(enhanced)%22)

##### Text customizations retained Developing

Supplemental requirement

Content that is exported, saved, or printed retains user-applied text-appearance customizations.

**Applies when** the page/view can be exported, saved, or printed.

Example 1

Examples of interoperable formats

- PDF
- HTML
- SVG
- OpenDocument

Example 2

Examples of non-interoperable formats

- Scriptable Network Graphics
- DOCX, unless you know your audience has the required software (for example, you’re writing internal documents for your company which provides employees with the necessary software)
- Java object code
   [Text customizations retained issues](https://github.com/w3c/wcag3/issues?q=state%3Aopen%20label%3A%22P%20-%20Text%20customizations%20retained%22)

## 3. ConformanceDeveloping

*This section (with its subsections) provides requirements which must be followed to conform to the specification, meaning it is normative.*

As well as sections marked as non-normative, all authoring guidelines, diagrams, examples, and notes in this specification are non-normative. Everything else in this specification is normative.

The key words *MAY*, *MUST*, and *SHOULD* in this document
are to be interpreted as described in
[BCP 14](https://www.rfc-editor.org/info/bcp14)
[RFC2119] [RFC8174]
when, and only when, they appear in all
capitals, as shown here.

 Plain language summary of "Conformance"

*This summary is non-normative.*

You might want to make a claim that your content or digital product meets the WCAG 3 guidelines. When it meets the guidelines, you can make a "conformance claim".

To make a formal conformance claim, you *MUST* apply the guidelines to a clearly defined part of your content. Conformance claims are not required. Your content can conform to WCAG 3, even if you do not want to make a claim.

WCAG 3 has two types of content:

- **Normative:** Rules you *MUST* follow to meet the guidelines.
- **Informative:** Information that helps you understand or apply those rules — this is also called non-normative.

WCAG 3 uses three kinds of provisions:

- **Core requirements:** The main things you *MUST* do.
- **Supplemental requirements:** Additional things that you can do to make things more accessible.
- **Assertions:** Statements saying that you have done something to improve the accessibility of your content or product.

In addition, WCAG 3 provides recommended practices. Recommended practices provide important guidance that often save time and improve accessibility. They might not always apply in every situation. Recommended practices are not necessary to conform to WCAG 3.

The methods you use to satisfy WCAG 3 *MUST* be accessibility supported. This means a method only counts toward conformance if browsers and assistive technologies (AT) in general use support it. WCAG 3 uses accessibility support sets to identify which browsers and AT are used to evaluate methods. The default accessibility support set in WCAG 3 is for web methods. The accessibility support set *MUST* be included in conformance claims.

When evaluating accessibility, WCAG 3 applies to a clearly defined part of your content — such as specific pages/views, or processes — so you can scope your claim to exactly what was tested.

Each core requirement, supplemental requirement, and assertion is linked to different functional limitations. These cover a broad range of disabilities and help explain who benefits from the work to meet them.

End of summary for "Conformance"

This section defines the requirements for conformance to WCAG 3 and explains how to make an optional conformance claim. It also explains what it means to be accessibility supported, since only accessibility supported ways of using technologies can be relied on for conformance.

Editor's note

Conformance defines how to meet the standard. Conformance with a standard is not the same as compliance with legal requirements. Historically, conformance, reporting, and compliance have often been confused. In WCAG 3, we are setting out to provide clear guidance in each of these areas in a manner that is appropriate for W3C.

To this end, the AG Working Group will produce the following as part of the WCAG 3 effort:

- a normative, narrowly defined conformance model describing how to conform with WCAG 3,
- informative guidance for reporting and testing progress toward and beyond conformance, and
- informative advice for policymakers on how they could use WCAG 3 when writing policy.

This approach provides flexibility so the working group can suggest ways to use WCAG to better track progress toward and beyond conformance, and encourage adoption of accessibility practices.

### 3.1 Interpreting normative provisions

The provisions of WCAG 3 are normative and define requirements that impact conformance claims. Introductory material, appendices, sections marked as "non-normative", diagrams, examples, and notes are informative (non-normative). Non-normative material provides advisory information to help interpret the guidelines but does not create requirements that impact a conformance claim.

#### 3.1.1 Types of provisions

WCAG 3 consists of three types of provisions.

**Core requirements** — requirements that *MUST* be met to conform. These include requirements that ensure:

- content is detectable by user agents and assistive technologies (AT),
- content can be conveyed to multiple senses and can be operated by multiple input methods,
- content does not cause direct and immediate physical harm, and
- necessary support is available, such as captions, text alternatives, and expanded forms of abbreviations.

**Supplemental requirements** — requirements that build on the core set, not required for conformance. These include:

- requirements that improve the accessibility of content beyond core requirements,
- a stricter form of a comparable core requirement, and
- requirements that are disproportionately burdensome to implement.

**Assertions** — documented statements that can be made about specific accessibility practices an organization follows to improve the accessibility of the content or product.

#### 3.1.2 Recommended Practices

In addition to requirements and assertions, WCAG 3 includes Recommended practices. A recommended practice can take the form of a provision or a method. It provides guidance for improving accessibility or making implementation more effective, but might not always apply in every situation.

Recommended practices are integrated with requirements, assertions and methods and are clearly marked as recommended practices.

Recommended practices are informative and do not need to be satisfied to conform.

### 3.2 Conformance requirements

Editor's note

This update to WCAG 3 moves the concept of leveling from conformance to reporting. To keep this clear, we refer to "reporting tiers" to distinguish them from previous "conformance levels". Approaches to reporting progress towards conformance and achievements beyond conformance are explored in Section 4.

For a specified conformance scope to conform to WCAG 3, all core requirements *MUST* be satisfied.

#### 3.2.1 Accessibility supported

Many methods, such as those using ARIA to convey semantics or CSS to style content, are only effective when they are supported by the user agents (UAs) and assistive technologies (ATs) of real users.

The UA and AT used by people with disabilities vary by language and region, and might be restricted in closed environments such as behind firewalls or on Self-Service Transaction Machines (SSTM). As a result, it is important to understand which UA and AT support which methods and clearly state which UA and AT are assumed on conformance statements. The concept that methods are supported by users' assistive technologies as well as the accessibility features in browsers and other user agents is referred to as "accessibility supported".

##### 3.2.1.1 Accessibility support set

WCAG 3 includes the concept of "accessibility support sets". This is the set of UAs, ATs, and accessibility settings that the AG Working Group tests when determining methods that support a requirement.

WCAG 3 uses two accessibility support sets:

1. **Default accessibility support set** — a set of common browsers, assistive technologies, and accessibility supported settings that support English content. The default accessibility support set supports web methods. Additional sets might be created for technologies such as mobile or extended reality (XR).
2. **Alternative accessibility support set** — people, organizations, or regional regulators can also specify an alternative accessibility support set. This is a different set of browsers, assistive technologies, and accessibility settings that support the intended languages, regions and technologies when the default accessibility support set does not provide that support.

Editor's note

While the AG Working Group will strive to ensure that requirements have as broad support as possible, it might not be possible for every requirement to be met on every combination of UA and AT. The working group will only include core requirements in WCAG 3 if they include at least one method that works with the default web accessibility support set at the time of publication.

The accessibility support set *MUST* be included in conformance claims. If working in a closed environment, with non-web technologies, or in a region that relies on UA and AT outside the AGWG default accessibility support set defined in WCAG 3, we also RECOMMEND including the accessibility support set in public accessibility statements. For example, if when claiming conformance for a SSTM that uses a non-standard way to provide text to speech, then the accessibility support set used *SHOULD* be included in the conformance claim and we recommend including it in public statements about the SSTM accessibility.

Editor's note

- The default accessibility support set has not yet been defined.
- Informative documentation will be needed to specify how people can create their own alternative accessibility support set.
- Maintenance of the accessibility support set over time needs additional discussion.
- An exception for long-present bugs in assistive technology and user agents is still under discussion.

#### 3.2.2 Defined conformance scope

A conformance claim is not required in order to conform to WCAG 3. If making a conformance claim, WCAG 3 requires the guidelines be applied to a specified scope. Evaluation is completed and conformance is determined based on one or more of the following scopes.

Conformance claims *MAY* be scoped to a product, site, subsite, application, or other defined set of content or functionality. The conformance scope *MUST* clearly identify the product, page/view, content, functionality, or components that are included in the scope. Where the scope represents only part of a product, site, or page/view, the scope *SHOULD* also identify the boundaries of the evaluation. Within the stated scope, everything that can be tested *MUST* be included. When possible, also describe what is outside of the scope.

WCAG 3 defines several ways to declare a limited scope: pages/views, processes, paths, and components. When using one of these more limited scopes, the scope *MUST* describe its boundaries with a level of specificity appropriate to the scope being defined.

Editor's note

Limited conformance scopes, such as paths and components, are still being defined. These limited scopes will be defined in forthcoming informative documentation along with information about which requirements apply to each limited conformance scope and how to handle inapplicable or untestable requirements.

When claiming conformance for a process, all unique steps in the process *MUST* be represented in the set of pages/views. Pages/views outside of the process *MAY* also be included in the scope.
