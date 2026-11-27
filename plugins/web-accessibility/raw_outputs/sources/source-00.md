# w3.org

- **URL:** https://www.w3.org/TR/WCAG22/
- **Citation key:** [w3]
- **Quality:** primary
- **Angle/theme:** Conformance & the legal landscape
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); W3C Recommendation of 12 December 2024; main content, verbatim excerpt

---

_Excerpt. The full Recommendation runs about 24,000 words. Kept: Abstract; Introduction sections "WCAG 2 Layers of Guidance" and "Comparison with WCAG 2.1"; success criteria 1.2.2, 1.3.1, 1.4.1-1.4.5, 1.4.12, 2.2.2, 2.3.1, 2.3.3, 2.4.2, 3.1.1, 3.1.2 and 4.1.1; section 5 Conformance (5.1-5.3); glossary entries captions, contrast ratio, programmatically determined link context and relative luminance. Cut: status section, all other success criteria and glossary entries, the privacy, security and partial-conformance sections, input purposes, change log, acknowledgments and references._

## Abstract

Web Content Accessibility Guidelines (WCAG) 2.2 covers a wide range of recommendations for making web content more accessible. Following these guidelines will make content more accessible to a wider range of people with disabilities, including accommodations for blindness and low vision, deafness and hearing loss, limited movement, speech disabilities, photosensitivity, and combinations of these, and some accommodation for learning disabilities and cognitive limitations; but will not address every user need for people with these disabilities. These guidelines address accessibility of web content on any kind of device (including desktops, laptops, kiosks, and mobile devices). Following these guidelines will also often make web content more usable to users in general.

WCAG 2.2 success criteria are written as testable statements that are not technology-specific. Guidance about satisfying the success criteria in specific technologies, as well as general information about interpreting the success criteria, is provided in separate documents. See [Web Content Accessibility Guidelines (WCAG) Overview](https://www.w3.org/WAI/standards-guidelines/wcag/) for an introduction and links to WCAG technical and educational material.

WCAG 2.2 extends [Web Content Accessibility Guidelines 2.1](https://www.w3.org/TR/WCAG21/) [WCAG21], which was published as a W3C Recommendation June 2018. Content that conforms to WCAG 2.2 also conforms to WCAG 2.0 and WCAG 2.1. The WG intends that for policies requiring conformance to WCAG 2.0 or WCAG 2.1, WCAG 2.2 can provide an alternate means of conformance. The publication of WCAG 2.2 does not deprecate or supersede WCAG 2.0 or WCAG 2.1. While WCAG 2.0 and WCAG 2.1 remain W3C Recommendations, the W3C advises the use of WCAG 2.2 to maximize future applicability of accessibility efforts. The W3C also encourages use of the most current version of WCAG when developing or updating web accessibility policies.

### WCAG 2 Layers of Guidance

The individuals and organizations that use WCAG vary widely and include web designers and developers, policy makers, purchasing agents, teachers, and students. In order to meet the varying needs of this audience, several layers of guidance are provided including overall *principles*, general *guidelines*, testable *success criteria* and a rich collection of *sufficient techniques*, *advisory techniques*, and *documented common failures* with examples, resource links and code.

- **Principles** - At the top are four principles that provide the foundation for web accessibility: *perceivable, operable, understandable, and robust*. See also [Understanding the Four Principles of Accessibility](https://www.w3.org/WAI/WCAG22/Understanding/intro#understanding-the-four-principles-of-accessibility).
- **Guidelines** - Under the principles are guidelines. The 13 guidelines provide the basic goals that authors should work toward in order to make content more accessible to users with different disabilities. The guidelines are not testable, but provide the framework and overall objectives to help authors understand the success criteria and better implement the techniques.
- **Success Criteria** - For each guideline, testable success criteria are provided to allow WCAG 2.2 to be used where requirements and conformance testing are necessary such as in design specification, purchasing, regulation, and contractual agreements. In order to meet the needs of different groups and different situations, three levels of conformance are defined: A (lowest), AA, and AAA (highest). Additional information on WCAG levels can be found in [Understanding Levels of Conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance#levels).
- **Sufficient and Advisory Techniques** - For each of the *guidelines* and *success criteria* in the WCAG 2.2 document itself, the working group has also documented a wide variety of *techniques*. The techniques are informative and fall into two categories: those that are *sufficient* for meeting the success criteria and those that are *advisory*. The advisory techniques go beyond what is required by the individual success criteria and allow authors to better address the guidelines. Some advisory techniques address accessibility barriers that are not covered by the testable success criteria. Where common failures are known, these are also documented. See also [Sufficient and Advisory Techniques in Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques).

All of these layers of guidance (principles, guidelines, success criteria, and sufficient and advisory techniques) work together to provide guidance on how to make content more accessible. Authors are encouraged to view and apply all layers that they are able to, including the advisory techniques, in order to best address the needs of the widest possible range of users.

Note that even content that conforms at the highest level (AAA) will not be accessible to individuals with all types, degrees, or combinations of disability, particularly in the cognitive, language, and learning areas. Authors are encouraged to consider the full range of techniques, including the advisory techniques, [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/), as well as to seek relevant advice about current best practice to ensure that web content is accessible, as far as possible, to this community. [Metadata](https://www.w3.org/WAI/WCAG22/Understanding/understanding-metadata) may assist users in finding content most suitable for their needs.

### Comparison with WCAG 2.1

WCAG 2.2 was initiated with the goal to continue the work of WCAG 2.1: Improving accessibility guidance for three major groups: users with cognitive or learning disabilities, users with low vision, and users with disabilities on mobile devices. Many ways to meet these needs were proposed and evaluated, and a set of these were refined by the Working Group. Structural requirements inherited from WCAG 2.0, clarity and impact of proposals, and timeline led to the final set of success criteria included in this version. The Working Group considers that WCAG 2.2 incrementally advances web content accessibility guidance for all these areas, but underscores that not all user needs are met by these guidelines.

WCAG 2.2 builds on and is backwards compatible with WCAG 2.1, meaning web pages that conform to WCAG 2.2 are at least as accessible as pages that conform to WCAG 2.1. Requirements have been added that build on 2.1 and 2.0. WCAG 2.2 has removed one success criterion, 4.1.1 Parsing. Authors that are required by policy to conform with WCAG 2.0 or 2.1 will be able to update content to WCAG 2.2, but may need to continue to test and report 4.1.1. Authors following more than one version of the guidelines should be aware of the following additions.

#### New Features in WCAG 2.2

WCAG 2.2 extends WCAG 2.1 by adding new success criteria, definitions to support them, and guidelines to organize the additions. This additive approach helps to make it clear that sites which conform to WCAG 2.2 also conform to WCAG 2.1. The Accessibility Guidelines Working Group recommends that sites adopt WCAG 2.2 as their new conformance target, even if formal obligations mention previous versions, to provide improved accessibility and to anticipate future policy changes.

The following success criteria are new in WCAG 2.2:

- 2.4.11 Focus Not Obscured (Minimum) (AA)
- 2.4.12 Focus Not Obscured (Enhanced) (AAA)
- 2.4.13 Focus Appearance (AAA)
- 2.5.7 Dragging Movements (AA)
- 2.5.8 Target Size (Minimum) (AA)
- 3.2.6 Consistent Help (A)
- 3.3.7 Redundant Entry (A)
- 3.3.8 Accessible Authentication (Minimum) (AA)
- 3.3.9 Accessible Authentication (Enhanced) (AAA)

The new success criteria may reference new terms that have also been added to the glossary and form part of the normative requirements of the success criteria.

WCAG 2.2 also introduces new sections detailing aspects of the specification which may impact privacy and security.

#### Numbering in WCAG 2.2

In order to avoid confusion for implementers for whom backwards compatibility to WCAG 2 versions is important, new success criteria in WCAG 2.2 have been appended to the end of the set of success criteria within their guideline. This avoids the need to change the section number of success criteria from WCAG 2, which would be caused by inserting new success criteria between existing success criteria in the guideline, but it means success criteria in each guideline are no longer grouped by conformance level. The order of success criteria within each guideline does not imply information about conformance level; only the conformance level indicator (A / AA / AAA) on the success criterion itself indicates this. The [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) will provide a way to view success criteria grouped by conformance level, along with many other filter and sort options.

#### Conformance to WCAG 2.2

WCAG 2.2 uses the same conformance model as WCAG 2.0. It is intended that sites that conform to WCAG 2.2 also conform to WCAG 2.0 and WCAG 2.1, which means they meet the requirements of any policies that reference WCAG 2.0 or WCAG 2.1, while also better meeting the needs of users on the current Web.

## 1. Perceivable (excerpt)

#### Success Criterion 1.2.2 Captions (Prerecorded)

[Understanding Captions (Prerecorded)](https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html) |
[How to Meet Captions (Prerecorded)](https://www.w3.org/WAI/WCAG22/quickref/#captions-prerecorded)

(Level A)

Captions are provided for all prerecorded
audio content in synchronized media, except when the media is a media alternative for text and is clearly labeled as such.

#### Success Criterion 1.3.1 Info and Relationships

[Understanding Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html) |
[How to Meet Info and Relationships](https://www.w3.org/WAI/WCAG22/quickref/#info-and-relationships)

(Level A)

Information, structure, and relationships conveyed through presentation can be programmatically determined or are available in text.

#### Success Criterion 1.4.1 Use of Color

[Understanding Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) |
[How to Meet Use of Color](https://www.w3.org/WAI/WCAG22/quickref/#use-of-color)

(Level A)

Color is not used as the only visual means of conveying information, indicating an
action, prompting a response, or distinguishing a visual element.

Note

This success criterion addresses color perception specifically. Other forms of perception are covered in Guideline 1.3 including programmatic access to color and other visual presentation coding.

#### Success Criterion 1.4.2 Audio Control

[Understanding Audio Control](https://www.w3.org/WAI/WCAG22/Understanding/audio-control.html) |
[How to Meet Audio Control](https://www.w3.org/WAI/WCAG22/quickref/#audio-control)

(Level A)

If any audio on a web page plays automatically for more than 3 seconds, either a mechanism is available to pause or stop the audio, or a mechanism is available to control audio
volume independently from the overall system volume level.

Note

Since any content that does not meet this success criterion can interfere with a user's
ability to use the whole page, all content on the web page (whether or not it is used
to meet other success criteria) must meet this success criterion. See Conformance Requirement 5: Non-Interference.

#### Success Criterion 1.4.3 Contrast (Minimum)

[Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) |
[How to Meet Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/quickref/#contrast-minimum)

(Level AA)

The visual presentation of text and images of text has a contrast ratio of at least 4.5:1, except for the following:

Large Text
:   Large-scale text and images of large-scale text have a contrast ratio of at least 3:1;

Incidental
:   Text or images of text that are part of an inactive user interface component, that are pure decoration, that are not visible to anyone, or that are part of a picture that contains significant
    other visual content, have no contrast requirement.

Logotypes
:   Text that is part of a logo or brand name has no contrast requirement.

#### Success Criterion 1.4.4 Resize Text

[Understanding Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) |
[How to Meet Resize Text](https://www.w3.org/WAI/WCAG22/quickref/#resize-text)

(Level AA)

Except for captions and images of text, text can be resized without assistive technology up to 200 percent without loss of content or functionality.

#### Success Criterion 1.4.5 Images of Text

[Understanding Images of Text](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text.html) |
[How to Meet Images of Text](https://www.w3.org/WAI/WCAG22/quickref/#images-of-text)

(Level AA)

If the technologies being used can achieve the visual presentation, text is used to convey information rather than images of text except for the following:

Customizable
:   The image of text can be visually customized to the user's requirements;

Essential
:   A particular presentation of text is essential to the information being conveyed.

Note

Logotypes (text that is part of a logo or brand name) are considered essential.

#### Success Criterion 1.4.12 Text Spacing

[Understanding Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) |
[How to Meet Text Spacing](https://www.w3.org/WAI/WCAG22/quickref/#text-spacing)

(Level AA)

In content implemented using markup languages that support the following text style properties, no loss of content or functionality occurs by setting all of the following and by changing no other style property:

- Line height (line spacing) to at least 1.5 times the font size;
- Spacing following paragraphs to at least 2 times the font size;
- Letter spacing (tracking) to at least 0.12 times the font size;
- Word spacing to at least 0.16 times the font size.

Exception: Human languages and scripts that do not make use of one or more of these text style properties in written text can conform using only the properties that exist for that combination of language and script.

Note 1

Content is not required to use these text spacing values. The requirement is to ensure that when a user overrides the authored text spacing, content or functionality is not lost.

Note 2

Writing systems for some languages use different text spacing settings, such as paragraph start indent. Authors are encouraged to follow locally available guidance for improving readability and legibility of text in their writing system.

## 2. Operable (excerpt)

#### Success Criterion 2.2.2 Pause, Stop, Hide

[Understanding Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) |
[How to Meet Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/quickref/#pause-stop-hide)

(Level A)

For moving, blinking, scrolling, or auto-updating information, all of the following are true:

Moving, blinking, scrolling
:   For any moving, blinking or scrolling information that (1) starts automatically, (2)
    lasts more than five seconds, and (3) is presented in parallel with other content,
    there is a mechanism for the user to pause, stop, or hide it unless the movement, blinking, or scrolling is part of an activity
    where it is essential; and

Auto-updating
:   For any auto-updating information that (1) starts automatically and (2) is presented
    in parallel with other content, there is a mechanism for the user to pause, stop,
    or hide it or to control the frequency of the update unless the auto-updating is part
    of an activity where it is essential.

Note 1

For requirements related to flickering or flashing content, refer to Guideline 2.3.

Note 2

Since any content that does not meet this success criterion can interfere with a user's
ability to use the whole page, all content on the web page (whether it is used to
meet other success criteria or not) must meet this success criterion. See Conformance Requirement 5: Non-Interference.

Note 3

Content that is updated periodically by software or that is streamed to the user agent
is not required to preserve or present information that is generated or received between
the initiation of the pause and resuming presentation, as this may not be technically
possible, and in many situations could be misleading to do so.

Note 4

An animation that occurs as part of a preload phase or similar situation can be considered
essential if interaction cannot occur during that phase for all users and if not indicating
progress could confuse users or cause them to think that content was frozen or broken.

#### Success Criterion 2.3.1 Three Flashes or Below Threshold

[Understanding Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) |
[How to Meet Three Flashes or Below Threshold](https://www.w3.org/WAI/WCAG22/quickref/#three-flashes-or-below-threshold)

(Level A)

Web pages do not contain anything that flashes more than three times in any one second period,
or the flash is below the general flash and red flash thresholds.

Note

Since any content that does not meet this success criterion can interfere with a user's
ability to use the whole page, all content on the web page (whether it is used to
meet other success criteria or not) must meet this success criterion. See Conformance Requirement 5: Non-Interference.

#### Success Criterion 2.3.3 Animation from Interactions

[Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) |
[How to Meet Animation from Interactions](https://www.w3.org/WAI/WCAG22/quickref/#animation-from-interactions)

(Level AAA)

Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed.

#### Success Criterion 2.4.2 Page Titled

[Understanding Page Titled](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html) |
[How to Meet Page Titled](https://www.w3.org/WAI/WCAG22/quickref/#page-titled)

(Level A)

Web pages have titles that describe topic or purpose.

## 3. Understandable (excerpt)

#### Success Criterion 3.1.1 Language of Page

[Understanding Language of Page](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html) |
[How to Meet Language of Page](https://www.w3.org/WAI/WCAG22/quickref/#language-of-page)

(Level A)

The default human language of each web page can be programmatically determined.

#### Success Criterion 3.1.2 Language of Parts

[Understanding Language of Parts](https://www.w3.org/WAI/WCAG22/Understanding/language-of-parts.html) |
[How to Meet Language of Parts](https://www.w3.org/WAI/WCAG22/quickref/#language-of-parts)

(Level AA)

The human language of each passage or phrase in the content can be programmatically determined except for proper names, technical terms, words of indeterminate language, and words
or phrases that have become part of the vernacular of the immediately surrounding
text.

## 4. Robust (excerpt)

#### Success Criterion 4.1.1 Parsing (Obsolete and removed)

[Understanding Parsing (Obsolete and removed)](https://www.w3.org/WAI/WCAG22/Understanding/parsing.html) |
[How to Meet Parsing (Obsolete and removed)](https://www.w3.org/WAI/WCAG22/quickref/#parsing)

Note

This criterion was originally adopted to address problems that assistive technology had directly parsing HTML. Assistive technology no longer has any need to directly parse HTML. Consequently, these problems either no longer exist or are addressed by other criteria. This criterion no longer has utility and is removed.

## 5. Conformance

This section lists requirements for conformance to WCAG 2.2. It also gives information about how to make conformance claims, which are optional. Finally, it describes what it means to be accessibility supported, since only accessibility-supported ways of using technologies can be relied upon for conformance. [Understanding Conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance) includes further explanation of the accessibility-supported concept.

### 5.1 Interpreting Normative Requirements

The main content of WCAG 2.2 is normative and defines requirements that impact conformance claims. Introductory material, appendices, sections marked as "non-normative", diagrams, examples, and notes are informative (non-normative). Non-normative material provides advisory information to help interpret the guidelines but does not create requirements that impact a conformance claim.

The key words *MAY*, *MUST*, *MUST NOT*, *NOT RECOMMENDED*, *RECOMMENDED*, *SHOULD*, and *SHOULD NOT* are to be interpreted as described in [RFC2119].

### 5.2 Conformance Requirements

In order for a web page to conform to WCAG 2.2, all of the following conformance requirements must be satisfied:

#### 5.2.1 Conformance Level

One of the following levels of conformance is met in full.

- For Level A conformance (the minimum level of conformance), the web page
  satisfies all the Level A success criteria, or a conforming alternate version is provided.
- For Level AA conformance, the web page satisfies all the Level A and Level AA success criteria, or a Level AA conforming alternate version is provided.
- For Level AAA conformance, the web page satisfies all the Level A, Level AA and Level AAA success criteria, or a Level AAA conforming alternate version is provided.

Note 1

Although conformance can only be achieved at the stated levels, authors are encouraged to report (in their claim) any progress toward meeting success criteria from all levels beyond the achieved level of conformance.

Note 2

It is not recommended that Level AAA conformance be required as a general policy for entire sites because it is not possible to satisfy all Level AAA success criteria for some content.

#### 5.2.2 Full pages

Conformance (and conformance level) is for full web page(s) only, and cannot be achieved if part of a web page is excluded.

Note 1

For the purpose of determining conformance, alternatives to part of a page's content are considered part of the page when the alternatives can be obtained directly from the page, e.g., a long description or an alternative presentation of a video.

Note 2

Authors of web pages that cannot conform due to content outside of the author's control may consider a Statement of Partial Conformance.

Note 3

A full page includes each variation of the page that is automatically presented by the page for various screen sizes (e.g. variations in a responsive web page). Each of these variations needs to conform (or needs to have a conforming alternate version) in order for the entire page to conform.

#### 5.2.3 Complete processes

When a web page is one of a series of web pages presenting a process (i.e., a sequence of steps that need to be completed in order to accomplish an activity), all web pages in the process conform at the specified level or better. (Conformance is not possible at a particular level if any page in the process does not conform at that level or better.)

Example

An online store has a series of pages that are used to select and purchase products. All pages in the series from start to finish (checkout) conform in order for any page that is part of the process to conform.

#### 5.2.4 Only Accessibility-Supported Ways of Using Technologies

Only accessibility-supported ways of using technologies are relied upon to satisfy the success criteria. Any information or functionality that is provided in a way that is not accessibility supported is also available in a way that is accessibility supported. (See [Understanding accessibility support](https://www.w3.org/WAI/WCAG22/Understanding/conformance#accessibility-support).)

#### 5.2.5 Non-Interference

If  technologies  are used in a way that is not accessibility supported, or if they are used in a non-conforming way, then they do not block the ability of users to access the rest of the page. In addition, the web page as a whole continues to meet the conformance requirements under each of the following conditions:

1. when any technology that is not relied upon is turned on in a user agent,
2. when any technology that is not relied upon is turned off in a user agent, and
3. when any technology that is not relied upon is not supported by a user agent

In addition, the following success criteria apply to all content on the page, including content that is not otherwise relied upon to meet conformance, because failure to meet them could interfere with any use of the page:

- **1.4.2 - Audio Control**,
- **2.1.2 - No Keyboard Trap**,
- **2.3.1 - Three Flashes or Below Threshold**, and
- **2.2.2 - Pause, Stop, Hide**.

Note

If a page cannot conform (for example, a conformance test page or an example page), it cannot be included in the scope of conformance or in a conformance claim.

For more information, including examples, see [Understanding Conformance Requirements](https://www.w3.org/WAI/WCAG22/Understanding/conformance#conformance-requirements).

### 5.3 Conformance Claims (Optional)

Conformance is defined only for web pages. However, a conformance claim may be made to cover one page, a series of pages, or multiple related web pages.

#### 5.3.1 Required Components of a Conformance Claim

Conformance claims are **not required**. Authors can conform to WCAG 2.2 without making a claim. However, if a conformance claim is made, then the conformance claim **must** include the following information:

1. **Date** of the claim
2. **Guidelines title, version and URI**  "Web Content Accessibility Guidelines 2.2 at <https://www.w3.org/TR/WCAG22/>"
3. **Conformance level** satisfied: (Level A, AA or AAA)
4. **A concise description of the web pages**, such as a list of URIs for which the claim is made, including whether subdomains are included in the claim.

   Note 1

   The web pages may be described by list or by an expression that describes all of the URIs included in the claim.

   Note 2

   Web-based products that do not have a URI prior to installation on the customer's website may have a statement that the product would conform when installed.
5. A list of the **web content technologies
   relied upon**.

Note 3

If a conformance logo is used, it would constitute a claim and must be accompanied by the required components of a conformance claim listed above.

#### 5.3.2 Optional Components of a Conformance Claim

In addition to the required components of a conformance claim above, consider providing additional information to assist users. Recommended additional information includes:

- A list of success criteria beyond the level of conformance claimed that have been met. This information should be provided in a form that users can use, preferably machine-readable metadata.
- A list of the specific technologies that are " *used but not relied upon*."
- A list of user agents, including assistive technologies that were used to test the content.
- A list of specific accessibility characteristics of the content, provided in machine-readable metadata.
- Information about any additional steps taken that go beyond the success criteria to enhance accessibility.
- A machine-readable metadata version of the list of specific technologies that are relied upon.
- A machine-readable metadata version of the conformance claim.

Note 1

Refer to [Understanding Conformance Claims](https://www.w3.org/WAI/WCAG22/Understanding/conformance#conformance-claims) for more information and example conformance claims.

Note 2

Refer to [Understanding Metadata](https://www.w3.org/WAI/WCAG22/Understanding/understanding-metadata) for more information about the use of metadata in conformance claims.

## 6. Glossary (excerpt)

**captions**

:   synchronized visual and/or text alternative for both speech and non-speech audio information needed to understand the media content

    Note 1

    Captions are similar to dialogue-only subtitles except captions convey not only the
    content of spoken dialogue, but also equivalents for non-dialogue audio information
    needed to understand the program content, including sound effects, music, laughter,
    speaker identification and location.

    Note 2

    Closed Captions are equivalents that can be turned on and off with some players.

    Note 3

    Open Captions are any captions that cannot be turned off. For example, if the captions
    are visual equivalent images of text embedded in video.

    Note 4

    Captions should not obscure or obstruct relevant information in the video.

    Note 5

    In some countries, captions are called subtitles.

    Note 6

    Audio descriptions can be, but do not need to be, captioned since they are descriptions of information
    that is already presented visually.

**contrast ratio**

:   (L1 + 0.05) / (L2 + 0.05), where

    - L1 is the relative luminance of the lighter of the colors, and
    - L2 is the relative luminance of the darker of the colors.

    Note 1

    Contrast ratios can range from 1 to 21 (commonly written 1:1 to 21:1).

    Note 2

    Because authors do not have control over user settings as to how text is rendered
    (for example font smoothing or anti-aliasing), the contrast ratio for text can be
    evaluated with anti-aliasing turned off.

    Note 3

    For the purpose of Success Criteria 1.4.3 and 1.4.6, contrast is measured with respect
    to the specified background over which the text is rendered in normal usage. If no
    background color is specified, then white is assumed.

    Note 4

    Background color is the specified color of content over which the text is to be rendered
    in normal usage. It is a failure if no background color is specified when the text
    color is specified, because the user's default background color is unknown and cannot
    be evaluated for sufficient contrast. For the same reason, it is a failure if no text
    color is specified when a background color is specified.

    Note 5

    When there is a border around the letter, the border can add contrast and would be
    used in calculating the contrast between the letter and its background. A narrow border
    around the letter would be used as the letter. A wide border around the letter that
    fills in the inner details of the letters acts as a halo and would be considered background.

    Note 6

    WCAG conformance should be evaluated for color pairs specified in the content that
    an author would expect to appear adjacent in typical presentation. Authors need not
    consider unusual presentations, such as color changes made by the user agent, except
    where caused by authors' code.

**programmatically determined link context**

:   additional information that can be programmatically determined from relationships with a link, combined with the link text, and presented to users in different modalities

    Example

    In HTML, information that is programmatically determinable from a link in English
    includes text that is in the same [paragraph](https://html.spec.whatwg.org/multipage/dom.html#paragraph),
    list item, or table cell as the link or in a table header cell that is associated with the table cell that contains the link.

    Note

    Since screen readers interpret punctuation, they can also provide the context from
    the current sentence, when the focus is on a link in that sentence.

**relative luminance**

:   the relative brightness of any point in a colorspace, normalized to 0 for darkest
    black and 1 for lightest white

    Note 1

    For the sRGB colorspace, the relative luminance of a color is defined as L = 0.2126
    \* **R** + 0.7152 \* **G** + 0.0722 \* **B** where **R**, **G** and **B** are defined as:

    - if RsRGB <= 0.04045 then **R** = RsRGB/12.92 else **R** = ((RsRGB+0.055)/1.055) ^ 2.4
    - if GsRGB <= 0.04045 then **G** = GsRGB/12.92 else **G** = ((GsRGB+0.055)/1.055) ^ 2.4
    - if BsRGB <= 0.04045 then **B** = BsRGB/12.92 else **B** = ((BsRGB+0.055)/1.055) ^ 2.4

    and RsRGB, GsRGB, and BsRGB are defined as:

    - RsRGB = R8bit/255
    - GsRGB = G8bit/255
    - BsRGB = B8bit/255

    The "^" character is the exponentiation operator. (Formula taken from
    [SRGB].)

    Note 2

    Before May 2021 the value of 0.04045 in the definition was different (0.03928). It was taken from an older version of the specification and has been updated. It has no practical effect on the calculations in the context of these guidelines.

    Note 3

    Almost all systems used today to view web content assume sRGB encoding. Unless it
    is known that another color space will be used to process and display the content,
    authors should evaluate using sRGB colorspace. If using other color spaces, see [Understanding Success Criterion 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).

    Note 4

    If dithering occurs after delivery, then the source color value is used. For colors
    that are dithered at the source, the average values of the colors that are dithered
    should be used (average R, average G, and average B).

    Note 5

    Tools are available that automatically do the calculations when testing contrast and
    flash.

    Note 6

    A separate page giving the relative luminance definition using MathML to display the formulas is available.
