# w3.org

- **URL:** https://www.w3.org/TR/WCAG-EM/
- **Citation key:** [w385]
- **Quality:** primary
- **Angle/theme:** Testing, auditing & conformance reports
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim. The browser User-Agent request hit a Cloudflare challenge (HTTP 403); a plain curl request without that User-Agent returned the page; long document trimmed, see the note below

---

> **Cut by the archivist:** the full document runs past 10,000 words. Kept: the title block, Abstract, Introduction (including Relation to WCAG 2 conformance claims), and the Evaluation procedure from its overview through Step 5.5. Cut: the editor list and document metadata, Status of This Document, Using this methodology, Scope of applicability, the sub-steps of Step 2 (2.1-2.5) and Step 3 (3.1-3.3), Glossary, Background reading, Acknowledgments and References.

# WCAG Evaluation Methodology (WCAG-EM) 2.0

[W3C Group Note](https://www.w3.org/standards/types#NOTE) 23 July 2026

This version:

[https://www.w3.org/TR/2026/NOTE-wcag-em-2-20260723/](https://www.w3.org/TR/2026/NOTE-wcag-em-2-20260723/)

Previous version

[https://www.w3.org/TR/2014/NOTE-WCAG-EM-20140710/](https://www.w3.org/TR/2014/NOTE-WCAG-EM-20140710/)

## Abstract

This document describes a methodology with a step-by-step process to evaluate how well digital products conform to [Web Content Accessibility Guidelines (WCAG) 2](https://www.w3.org/WAI/standards-guidelines/wcag/).

It provides technology-agnostic guidance to define the evaluation scope, explore the target product, select a representative sample set from products, evaluate the selected sample set, and report the evaluation findings. This procedure is suitable for use in different evaluation contexts, including self-assessment and third-party evaluation.

This document does not define feature-specific instructions, as the WCAG success criteria and [supporting documents](https://www.w3.org/WAI/standards-guidelines/wcag/docs/) cover those. It also does not define additional WCAG 2 requirements, nor does it replace or supersede them in any way.

## Introduction

This document describes a process to comprehensively evaluate whether a representative sampling of a digital product conforms to [Web Content Accessibility Guidelines (WCAG) 2](https://www.w3.org/TR/WCAG22/).

Accessibility evaluations of digital products can be necessary in many situations, such as before releasing, acquiring, or redesigning a product, and for periodic monitoring of the accessibility performance of a product over time.

Several factors can impact an evaluation, including:

- the type of digital product (for example, website, mobile application, kiosk, document),

- the size of a digital product, its complexity, and which technologies it uses (for example, HTML, WAI-ARIA, PDF, EPUB),

- the degree of knowledge the evaluators have about how the product was designed and developed, and

- the main purpose for the evaluation (for example, to issue an accessibility statement, to plan a redesign process, to perform research).

This document takes these factors into account and highlights several considerations for evaluators. It provides a common framework for accessibility evaluations that acts as a roadmap, helping evaluators apply good practice, avoid commonly made mistakes, and achieve more comparable results.

This document does not replace the need for quality assurance throughout all phases of product development. **It also does not in any way add to or change the requirements defined by the normative WCAG 2 standard**, nor does it provide instructions on feature-by-feature evaluation of web content. The methodology can be used together with techniques to meet WCAG 2 success criteria, such as the [Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Techniques/), but does not require this or any other specific set of techniques.

### Target audience

This methodology is designed for anyone who wants to follow a common approach for evaluating the conformance of a representative sample of a digital product to WCAG 2. This includes:

- consultants who want to analyze and report the accessibility conformance of a representative sample of a digital product in order to inform owners,

- accessibility evaluation service providers who want to evaluate a representative sample of a digital product in order to validate accessibility conformance,

- developers who want to evaluate the accessibility conformance of a representative sample of their digital products in order to monitor or improve them,

- product owners, procurers, and suppliers who want to learn about the accessibility conformance of a representative sample of their digital products,

- compliance and quality assurance managers who want to ensure that they meet quality and policy requirements,

- accessibility monitoring activities used to benchmark and to compare accessibility conformance over time,

- accessibility researchers and disability advocates who want to explore accessibility conformance practices,

- accessibility trainers and educators who want to teach approaches for evaluating the accessibility of a representative sample of a digital product, and

- content authors, designers, and others who want to learn more about digital accessibility and evaluation.

### Relation to WCAG 2 conformance claims

WCAG 2.2 defines [conformance requirements](https://www.w3.org/TR/WCAG22/#conformance-reqs) for individual web pages (and, in some cases, sets of web pages), but does not describe how to evaluate entire websites. It also defines how to make optional [conformance claims](https://www.w3.org/TR/WCAG22/#conformance-claims) to cover individual web pages, a series of web pages such as a multi-page form, and multiple related web pages such as a website. This applies when all web pages that are in the scope of a conformance claim have each been evaluated or created in a process that ensures that they each satisfy all the conformance requirements.

**WCAG 2 conformance claims cannot be made for entire websites based upon the evaluation of a selected sub-set of web pages and functionality alone**, as it is always possible that there will be unidentified conformance errors on these websites. In practice, in the majority of uses of this evaluation methodology, only a sample from a digital product is selected for evaluation. Thus, in the majority of situations, **using this methodology alone does not result in being able to make WCAG 2 conformance claims**. Guidance on making statements about the outcomes from using this methodology is provided in Step 5.3: Provide an evaluation statement (optional).

## Evaluation procedure

An evaluation procedure has five steps. Sometimes the order can vary, depending on the type of digital product and the purpose of the evaluation.

These are the steps:

1. Define the evaluation scope

2. Explore the target product

3. Select a representative sample set

4. Evaluate the selected sample set

5. Report the findings

Evaluators can proceed from one step to the next, and may return to any preceding step as new information is revealed to them during the process.

### Step 1: Define the evaluation scope

**Methodology Requirement 1:** Define the evaluation scope according to Methodology Requirement 1.1, Methodology Requirement 1.2, and Methodology Requirement 1.3, and optionally Methodology Requirement 1.4.

Usually, this step involves the evaluation commissioner (who may or may not be the product's owner), to align expectations, and an initial exploration of the product.

#### Step 1.1: Define the scope of the digital product

**Methodology Requirement 1.1:** Define the target digital product according to Scope of applicability, so that for each [view](https://www.w3.org/TR/wcag-3.0/#dfn-view) it is unambiguous whether it is within the scope of evaluation or not.

Define the target product, taking into account the considerations in Scope of applicability, for example:

- All content on [https://example-museum.org](https://example-museum.org).

- All content on Example's Museum Shop, located on [https://shop.example-museum.org](https://shop.example-museum.org), except for the Temporary Art Collection

It is important to be clear and unambiguous in this step, and avoid any doubt regarding which views are in scope. Using formalizations including [regular expressions](https://en.wikipedia.org/wiki/Regular_expression) and listings of web addresses (URIs) is recommended where possible.

It is also important to document any particular aspects of the target product to support its identification. This includes:

- use of third-party content and services,

- mobile and language versions of the product, and

- parts of the product, especially those that may not be easily identifiable as such — for example, an online shop that has a different web address but is still considered to be part of the target product,

- content or functionality related to specific WCAG success criteria,

- content or functionality that may be subject to additional guidelines.

#### Step 1.2: Define the conformance target

**Methodology Requirement 1.2:** Select a target WCAG 2 [conformance level](https://www.w3.org/TR/WCAG22/#cc1) (A, AA, or AAA) for the evaluation.

Note

WCAG 2 Level AA is the generally accepted and recommended target.

Note

It is often useful to evaluate beyond the conformance target of the digital product. For example, a product might meet individual requirements from a higher conformance level. Documenting this information can help plan future improvements more effectively.

#### Step 1.3: Define an accessibility support baseline

**Methodology Requirement 1.3:** Define the web browser, assistive technologies and other [user agents](https://www.w3.org/TR/WCAG22/#dfn-user-agents) for which features provided on the digital product are to be [accessibility supported](https://www.w3.org/TR/WCAG22/#dfn-accessibility-supported).

Particularly for new technologies it is not always possible to ensure that every accessibility feature provided on a digital product, such as a “Show captions” function in a media player, is supported by every possible combination of operating system, web browser, assistive technology, and other user agents. WCAG 2 does not pre-define which combinations of features and technologies must be supported as this depends on the particular context of the product, including its language, the technologies that are used to create the content, and the user agents currently available. [Understanding Accessibility Support](https://www.w3.org/WAI/WCAG22/Understanding/conformance#accessibility-support) provides more guidance on the WCAG 2 concept of *accessibility support*.

During this step the evaluator determines the minimum set of combinations of operating systems, web browsers, assistive technologies, and other applications/user agents that the product is expected to work with, and that is in-line with the WCAG 2 guidance on accessibility support (linked above). This step is carried out in consultation with the evaluation commissioner to ensure common expectation for the targeted level of accessibility support. The product's owner and product's developer may also have such a list of combinations that the product was designed to support, which could be a starting point for this step. Depending on the purpose of the evaluation such a list may need to be updated. For example, the list may need to be updated to assess how well the product works with more current browsers.

Note

This initial definition of the baseline does not limit the evaluator from using additional operating systems, web browsers, assistive technologies and other user agents at a later point. For example, the evaluator may use additional combinations to evaluate content that was not identified at this early stage of the evaluation process. In this case the baseline is extended with the additional tools that were used.

Note

For some products in closed networks, such as an intranet product, where both the users and the computers used to access the product are known, this baseline may be limited to the operating systems, applications, web browsers and assistive technologies used within this closed network. However, in most cases this baseline is ideally broader to cover the majority of current user agents used by people with disabilities in any applicable particular geographic region and language community.

#### Step 1.4: Define additional evaluation requirements (optional)

**Methodology Requirement 1.4:** Define any additional evaluation requirements agreed by the evaluator and evaluation commissioner (optional).

An evaluation commissioner may be interested in additional information beyond what is needed to evaluate the extent of conformance of the target product to WCAG 2. For example, an evaluation commissioner might be interested in:

- evaluation of additional views beyond what is needed to form a representative sample set from the target digital product,

- reports of all occurrences of issues rather than representative examples of the types of issues on the target digital product,

- analysis of particular use cases, situations, and user groups for interacting with the target digital product,

- description of possible solutions to the issues encountered beyond the scope of the evaluation,

- evaluation involving users with disabilities, and

- adherence to specific documentation or reporting templates.

Such additional evaluation requirements that are agreed on with the evaluator need to be clarified early on and documented. This also needs to be reflected in the resulting report. For example, additional requirements may be needed later to clarify how the selection of the sample set was carried out.

### Step 2: Explore the target digital product

**Methodology Requirement 2:** Explore the digital product to be evaluated according to Methodology Requirement 2.1, Methodology Requirement 2.2, Methodology Requirement 2.3, Methodology Requirement 2.4, and Methodology Requirement 2.5.

During this step the evaluator explores the target product to be evaluated, to develop an initial understanding of the product and its use, purpose, and functionality. Much of this will not be immediately apparent to evaluators, in particular to those from outside the development team. In some cases it is also not possible to exhaustively identify and list all functionality, types of views, and technologies used to realize the product. Involvement of product owners and product developers can help evaluators make their explorations more effective.

Note

Carrying out initial cursory checks during this step helps identify views that are relevant for more detailed evaluation later on. For example, an evaluator may identify views that seem to be lacking color contrast, document structure, or consistent navigation, and note them down for more detailed evaluation later on.

Note

To carry out this step it is critical that the evaluator has access to all the relevant parts of the product. For example, it may be necessary to create an account and ensure that the product's configuration is representative. When products display data, it may be necessary to pre-fill realistic data before starting the evaluation.

### Step 3: Select a representative sample set

**Methodology Requirement 3:** Select a representative sample set from the digital product according to Methodology Requirement 3.1, Methodology Requirement 3.2, and Methodology Requirement 3.3.

Select a sample set that is representative of the target product to be evaluated. This helps ensure that the evaluation results reflect the accessibility performance of the digital product with reasonable confidence.

Note

If feasible, it is recommended to evaluate the entire digital product. The sampling procedure may then be skipped.

There are also other specific cases where it makes sense to skip the sampling procedure, and evaluate the entire digital product instead. Such cases include when the digital product:

- has a small number of views — for example in some native apps or kiosks, and

- cannot meaningfully be split into views — for example in certain kinds of documents.

When the sampling procedure is skipped, use the entire product as “selected sample set” in the remaining steps of this evaluation process.

The actual size of the sample set needed to evaluate a digital product depends on many factors, including the following:

- **Size of the digital product** — products with more pages or views typically require a larger sample set to evaluate.

- **Age of the digital product** — older digital products tend to have more (often not easy to find) content with different levels of complexity, consistency, and design and development processes, so a larger sample set is typically required to evaluate.

- **Complexity of the digital product** — higher complexity requires a larger sample set to evaluate; consider the following:

    - **How interactive the content is** — products with content that is rich in interaction require larger sample sets to cover the functions provided by a sample and the different states that individual samples can have.

    - **How the content is generated** — products with content that is aggregated from different sources or that is processed as it is served (at runtime) typically require larger sample sets to cover the combinations of content that can be generated.

    - **How the content is implemented** — products that are available in different versions, served according to users and their preferences, or that adapt to access devices require larger sample sets to cover these different situations.

- **Consistency of the product** — lower consistency requires a larger sample set to evaluate; consider the following:

    - **Variety of sample types** — products with a broader variety of sample types (see Step 2.3: Identify the types of samples) require larger sample sets to evaluate.

    - **Variety of functionality** — digital products with a broader variety of functionality (see Step 2.2: Identify essential functionality of the digital product), in particular different types of applications, require larger sample sets to evaluate.

    - **Variety of technologies** — digital products with a broader variety of technologies in use (see Step 2.4: Identify technologies relied upon) require larger sample sets to evaluate.

    - **Variety of coding styles** — products with a broader variety of coding styles (typically these are from different scripts that generate the code, templates, and web page authors) require larger sample sets to evaluate.

- **Adherence to development processes** — lower adherence requires a larger sample set to evaluate; consider the following:

    - **Formalization of the process** — products with formalized development and quality assurance processes tend to show more consistency in the coding and quality of the samples so that they typically require smaller sample sets to evaluate.

    - **Training for the developers** — products with designers, developers, and content authors who receive regular training tend to have more consistent accessibility performance, so they typically require smaller sample sets to evaluate.

    - **Development tools being used** — products that are developed and maintained using a consistent set of tools such as a content management system (CMS) also tend to be more consistent and require smaller sample sets to evaluate.

    - **Number of authors** — products that are developed and maintained by a more confined set of authors, including content editors, tend to be more consistent and require smaller sample sets to evaluate.

- **Required level of confidence** — higher confidence in the evaluation results often requires evaluation of a larger sample set.

- **Availability of prior evaluation findings** — smaller sample sets may be required when evaluators have access to prior evaluation findings, including test results from manual and automated accessibility testing.

The selection carried out during this step relies initially on the exploration carried out in Step 2: Explore the target digital product. The selection is also continually refined during the following Step 4: Evaluate the selected sample set, as the evaluator learns more about the particular implementation aspects of the target product.

### Step 4: Evaluate the selected sample set

**Methodology Requirement 4:** Evaluate the selected sample set according to Methodology Requirement 4.1, Methodology Requirement 4.2, and Methodology Requirement 4.3.

During this step the evaluator evaluates (in detail) all of the samples selected in Step 3: Select a representative sample set, and compares the structured sample set to the randomly selected sample set. The evaluation is carried out according to the five WCAG 2 [conformance requirements](https://www.w3.org/TR/WCAG22/#conformance-reqs) at the target conformance level defined in Step 1.2: Define the conformance target.

The five WCAG 2.2 conformance requirements are:

1. [Conformance Level](https://www.w3.org/TR/WCAG22/#cc1)

2. [Full pages](https://www.w3.org/TR/WCAG22/#cc2)

3. [Complete processes](https://www.w3.org/TR/WCAG22/#cc3)

4. [Only Accessibility-Supported Ways of Using Technologies](https://www.w3.org/TR/WCAG22/#cc4)

5. [Non-Interference](https://www.w3.org/TR/WCAG22/#cc5)

Further guidance on evaluating against these conformance requirements is provided in the following sections. The [WCAG 2 Layers of Guidance](https://www.w3.org/TR/WCAG22/#wcag-2-layers-of-guidance) and [Understanding Conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance) provide more background and guidance on the WCAG 2 conformance requirements, which is beyond the scope of this document.

Note

Carrying out this step requires deep understanding of the WCAG 2 conformance requirements and the expertise described in section Required expertise.

#### Step 4.1: Check all initial samples

**Methodology Requirement 4.1:** Check that each sample that is not within or at the end of a complete process conforms to each of the five WCAG 2 conformance requirements at the target conformance level.

For each sample selected in Step 3: Select a representative sample set that is not within or at the end of a complete process, check its conformance with each of the five WCAG conformance requirements, with the target conformance level defined in Step 1.2: Define the conformance target. This includes all components of the sample without activating any functions, entering any data, or otherwise initiating a process. Such functionality and interaction, including samples that are within or the end of a complete process, will be evaluated in the subsequent step.

Note

Many samples will have components, such as the header, navigation bars, search form, and others that occur repeatedly. While the requirement is to check [full pages](https://www.w3.org/TR/WCAG22/#cc2), typically these components do not need to be re-evaluated on each occurrence unless they appear or behave differently, or when additional evaluation requirements are defined in Step 1.4: Define additional evaluation requirements (optional).

##### WCAG 2 success criteria

There are typically several ways to determine whether WCAG 2 success criteria have been met or not met. W3C/WAI provides one set of (non-normative) [Techniques for WCAG 2.2](https://www.w3.org/WAI/WCAG22/Techniques/), which documents ways of meeting particular WCAG 2 success criteria. It also includes documented *common failures*, which are known ways in which content does not meet particular WCAG 2 success criteria. [Understanding Techniques for WCAG success criteria](https://www.w3.org/WAI/WCAG22/Understanding/) provides more guidance on the WCAG 2 concept of *Techniques*.

Evaluators can use such documented guidance to check whether particular web content meets or fails to meet WCAG 2 success criteria. Documented techniques and failures can also be useful background in evaluation reports. However, it is not required to use the particular set of techniques and failures documented by W3C/WAI. In fact, evaluators do not need to follow any techniques and failures at all. Evaluators might use other approaches to evaluate whether WCAG 2 success criteria have been met or not met. For example, evaluators may utilize specific testing instructions and protocols that meet the [requirements for sufficient techniques](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques#sufficient-techniques), and that may be publicly documented or only available to the evaluators. More guidance on the use of techniques is provided in the previously linked [Understanding Techniques for WCAG Success Criteria](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques).

Note

WCAG 2 success criteria are each formulated as a “testable statement that will be either true or false when applied to specific web content”. When there is no content presented to the user that relates to specific success criteria (for example, no video on the web page), then the success criteria are "satisfied" according to WCAG 2. Optionally, an evaluation report can specifically indicate success criteria for which there is no relevant content, for example, with "not present". [Understanding Conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance) provides more background and guidance.

##### Conforming alternate versions

Content on a sample might have alternate versions. For example, video content may be provided in a version with and without captions. In some cases an entire sample set (or series of them) may be provided as an alternate version to an initial sample. Conformance to WCAG 2 can be achieved with the help of alternate versions that meet the requirements listed in the WCAG 2 definition for [conforming alternate version](https://www.w3.org/TR/WCAG22/#dfn-conforming-alternate-versions). For example, a web page with video content without captions could still meet WCAG 2 by providing an alternate version for the video that qualifies to be a *conforming alternate version*. [Understanding Conforming Alternate Versions](https://www.w3.org/WAI/WCAG22/Understanding/conformance#conforming-alt-versions) provides further guidance on conforming alternate versions that is beyond the scope of this document.

Note

Alternate versions are not considered to be separate samples but part of the content. Samples are evaluated together with their alternate versions as one unit ([full page](https://www.w3.org/TR/WCAG22/#cc2)).

##### Accessibility support

Content on a sample needs to be provided in a way that is *accessibility supported* (either directly or through an alternate version). For example, the captions for a video need to be provided in a way that they can be displayed to users. The WCAG 2 definition for [accessibility supported](https://www.w3.org/TR/WCAG22/#dfn-accessibility-supported) defines specific requirements for the use of [web content technologies](https://www.w3.org/TR/WCAG22/#dfn-technologies) to qualify as accessibility-supported. [Understanding Accessibility Support Web Technology Uses](https://www.w3.org/WAI/WCAG22/Understanding/conformance#documented-lists) provides further guidance on accessibility support that is beyond the scope of this document. However, WCAG 2 does not define a particular threshold or set of software that a digital product needs to support for accessibility. The definition of such a baseline depends on several parameters including the purpose, target audience, and language of the digital product. The baseline used to evaluate a particular digital product is defined in Step 1.3: Define an accessibility support baseline.

##### Non-interference

Content on a sample may not conform to WCAG 2, even though the sample as a whole might still conform to WCAG 2. For example, information and functionality may be provided using [web content technologies](https://www.w3.org/TR/WCAG22/#dfn-technologies) that are not yet widely supported by assistive technologies or in a way that is not supported by assistive technologies, accompanied by a conforming alternate version for the information and functionality that is accessibility supported. In this case the non-conforming content must not negatively interfere with the conforming content so that the sample can conform to WCAG 2. The WCAG 2 conformance requirement for [non-interference](https://www.w3.org/TR/WCAG22/#cc5) defines specific requirements for content to qualify as non-interfering. [Understanding Requirement 5](https://www.w3.org/WAI/WCAG22/Understanding/conformance#conf-req5) provides further guidance on non-interference that is beyond the scope of this document.

#### Step 4.2: Check all complete processes

**Methodology Requirement 4.2:** Check that all interaction for each sample that is part of a [complete process](https://www.w3.org/TR/WCAG22/#cc3) conforms to each of the five WCAG 2 conformance requirements at the target conformance level.

For each complete process identified in Step 3.3: Include complete processes, follow the identified default and branch sequences of samples, and evaluate each according to Step 4.1: Check all initial samples. However, in this case it is not necessary to evaluate all content but only the content that changes along the process.

Functionality, entering data, notifications, and other interaction is part of this check. In particular, it includes:

- interaction with forms, input elements, dialog boxes, and other components,

- confirmations for input, error messages, and other feedback from user interaction, and

- behavior using different settings, preferences, devices, and interaction parameters.

#### Step 4.3: Compare structured and random sample sets

**Methodology Requirement 4.3:** Check that each sample in the randomly selected sample set does not show types of content and outcomes that are not represented in the structured sample set.

While the individual occurrences of WCAG 2 success criteria will vary between the structured and randomly selected sample sets, the randomly selected sample set should not show new *types* of content not present in the structured sample set. Also the outcomes from evaluating the randomly selected sample set should not show new findings to those of the structured sample set. If the randomly selected sample set shows new types of content or new evaluation findings then it is an indication that the structured sample set was not sufficiently representative of the content provided on the website. In this case evaluators need to go back to Step 3: Select a representative sample set to select additional samples that reflect the newly identified types of content and findings. Also the findings of Step 2: Explore the target digital product might need to be adjusted accordingly. This step is repeated until the structured sample set is adequately representative of the content provided on the digital product.

### Step 5: Report the evaluation findings

**Methodology Requirement 5:** Report the evaluation findings according to Methodology Requirement 5.1 and optionally Methodology Requirement 5.2, Methodology Requirement 5.3, Methodology Requirement 5.4, and Methodology Requirement 5.5.

While evaluation findings are reported at the end of the process, documenting them is carried out throughout the evaluation process to ensure verifiable outcomes. The documentation typically has varying levels of confidentiality. For example, documenting the specific methods used to evaluate individual requirements might remain limited to the evaluator while reports about the outcomes from these checks are typically made available to the evaluation commissioner. Product owners might further choose to make public statements about the outcomes from evaluation according to this methodology.

#### Step 5.1: Document the outcomes of each step

**Methodology Requirement 5.1:** Document each outcome of the steps defined in Step 1: Define the evaluation scope, Step 2: Explore the target digital product, Step 3: Select a representative sample set, and Step 4: Evaluate the selected sample set.

For transparency, replicability of the evaluation results and justifications for any statements made based on this evaluation, it is essential to document the outcomes for each of the previous steps (including all sub-sections).

[WCAG-EM-Report-Tool] helps generate reports based on the steps in this document.

This **documentation does not need to be public**, the level of confidentiality is usually determined by the evaluation commissioner.

Include at least the following:

- **About the evaluation**

    - Name of the evaluator (optionally including contact details)

    - Name of the evaluation commissioner

    - Date of the evaluation (completion date or duration period)

    - Optional: Version number and/or unique identifier of the evaluation

    - Optional: List of dates, such as the date of the initial report and dates of repeat evaluations

    - Optional: Name of the person, team or organization responsible for the digital product (this may be different from the evaluation commissioner)

    - Optional: Methodology used for evaluation

- **Evaluation scope**

    - Scope of the digital product defined in Step 1.1: Define the scope of the digital product

    - Conformance target defined in Step 1.2: Define the conformance target

    - Accessibility support baseline defined in Step 1.3: Define an accessibility support baseline

    - Additional requirements, if any, defined in Step 1.4: Define additional evaluation requirements (optional)

- **Digital product exploration**

    - Technologies relied upon identified in Step 2.4: Identify technologies relied upon

    - Optional: Common views identified in Step 2.1: Identify common views of the digital product

    - Optional: Essential functionality identified in Step 2.2: Identify essential functionality of the digital product

    - Optional: Variety of sample types identified in Step 2.3: Identify the types of samples

    - Optional: Other relevant samples identified in Step 2.5: Identify other relevant samples

- **Representative sample set**

    - Pages or views selected through structured sampling in Step 3.1: Include a structured sample set

    - Randomly selected samples and selection method used in Step 3.2: Include a randomly selected sample set

    - Complete processes selected in Step 3.3: Include complete processes

- **Sample set evaluated**

    - Evaluation outcomes from Step 4.1: Check all initial samples

    - Evaluation outcomes from Step 4.2: Check all complete processes

    - Evaluation outcomes from Step 4.3: Compare structured and random sample sets

Note

As part of documenting evaluation outcomes, clear issue descriptions, steps to reproduce, severity of the findings, screenshots and/or videos can help teams resolve issues more quickly.

Note

Depending on the desired granularity of the report documentation, the outcomes of Step 4: Evaluate the selected sample set may be provided for each evaluated sample, or aggregated over the entire sample set. Reports should include at least one example for each conformance requirement and WCAG 2 Success Criterion not met. It is also good practice for evaluators to indicate issues that occur repeatedly.

Reports may also include additional information depending on any additional evaluation requirements defined in Step 1.4: Define additional evaluation requirements (optional). For example, an evaluation commissioner may request a report indicating every failure occurrence for every sample, more information about the nature and the causes of the identified failures, or repair suggestions to remedy the failures.

#### Step 5.2: Record the evaluation specifics (optional)

**Methodology Requirement 5.2:** Archive the samples evaluated, and record the evaluation tools, web browsers, assistive technologies, other software, and methods used to evaluate them (optional).

While optional, it is good practice for evaluators to keep record of the evaluation specifics. For example, evaluators may need to keep a record of the evaluation specifics to support conflict resolution in the case of dispute. This includes archiving the samples evaluated, and recording the evaluation tools, web browsers, assistive technologies, other software, and methods used to evaluate them. This recording is typically kept internal and not shared by the evaluator unless otherwise agreed on in Step 1.4: Define additional evaluation requirements (optional).

Records of the evaluation specifics could include any of the following:

- Copies of the files and resources of the samples;

  Note

  Some tools can save the dynamically generated or modified content — the Document Object Model (DOM) — as displayed during the evaluation, rather than the initial content of the files and resources, which is often different;

- Screenshots of the samples;

- Description of the path to locate the samples, especially when they are part of a process;

- Description of the settings, input, and actions used to generate or navigate to the samples.

- Specific test credentials (user-IDs, etc.) required to replicate a unique data set or workflow;

- Names and versions of the evaluation tools, web browsers and add-ons, assistive technology, and other software used;

- The methods, procedures, and techniques used to evaluate conformance to WCAG 2.

Note

This recording may apply globally for the entire evaluation, to individual samples, or to individual checks carried out within the evaluated sample set. A table or grid may be useful to record what was used for the different samples evaluated.

Note

Records of the evaluation specifics may include sensitive information such as internal code, passwords, and copies of data. They may need particular security and privacy precautions.

#### Step 5.3: Provide an evaluation statement (optional)

**Methodology Requirement 5.3:** Provide a statement describing the outcomes of the conformance evaluation (optional).

**Reminder:** In the majority of situations, using this methodology alone does not result in [WCAG 2 conformance claims](https://www.w3.org/TR/WCAG22/#conformance-claims) for the target digital product; see Relation to WCAG 2 Conformance Claims for more background.

Product owners may wish to make public statements about the outcomes from evaluations following this methodology. This can be done when at least every non-optional methodology requirement is satisfied, the conformance target defined in Step 1.2: Define the conformance target is satisfied by all samples evaluated (in Step 4: Evaluate the selected sample set), and the product owner commits to ensuring the validity and maintaining the accuracy of the evaluation statement made.

An evaluation statement according to this methodology includes at least the following information:

1. **Date** of when the evaluation statement was issued;

2. **Guidelines title, version and URI:** "Web Content Accessibility Guidelines 2.2 at [https://www.w3.org/TR/WCAG22/](https://www.w3.org/TR/WCAG22/)";

3. **Conformance level evaluated**: Level A, AA or AAA, as defined in Step 1.2: Define the conformance target;

4. **Definition of the digital product** as defined in Step 1.1: Define the scope of the digital product;

5. **Technologies relied upon** as identified in Step 2.4: Identify technologies relied upon;

6. **Accessibility support baseline** as defined in Step 1.3: Define an accessibility support baseline.

Evaluation statements according to this methodology can also be made when only [partial conformance](https://www.w3.org/TR/WCAG22/#conformance-partial) to WCAG 2 has been achieved. In such cases the evaluation statements also include the following information:

1. **Digital product areas** that do not conform to WCAG 2;

2. **Reason for not conforming to WCAG 2:** "third-party content" or "lack of accessibility support for languages".

Note

Note: it is essential for evaluation statements and accompanying documentation, such as a conformance report, to be itself published in an accessible format.

#### Step 5.4: Provide an aggregated score (optional)

**Methodology Requirement 5.4:** Provide an Aggregated score (optional).

While aggregated scores provide a numerical indicator to help communicate progress over time, there is currently no single metric that is known to address the required reliability, accuracy, and practicality. In fact, aggregated scores can be misleading and do not provide sufficient context and information to understand the actual accessibility of a digital product. For this and other reasons WCAG 2 does not provide a rating scheme. A [W3C Research Report on Web Accessibility Metrics](https://www.w3.org/TR/accessibility-metrics-report/) provides more background on on-going research, different approaches, and limitations of scoring metrics that are beyond the scope of this document. Whenever a score is provided, it is essential that the scoring approach is documented and made available to the evaluation commissioner along with the report, to facilitate transparency and repeatability.

#### Step 5.5: Provide machine-readable reports (optional)

**Methodology Requirement 5.5:** Provide machine-readable reports of the evaluation results (optional).

Machine-readable reports facilitate processing the evaluation results by authoring, accessibility evaluation tools, and quality assurance tools. The [Evaluation and Report Language (EARL)](https://www.w3.org/WAI/standards-guidelines/earl/) is a machine-readable format that was specifically designed for this purpose. It is recommended to use EARL for providing machine-readable reports. See also [Understanding Metadata](https://www.w3.org/WAI/WCAG22/Understanding/understanding-metadata) from WCAG 2 to learn more about uses of metadata, including machine-readable reports, such as EARL.
