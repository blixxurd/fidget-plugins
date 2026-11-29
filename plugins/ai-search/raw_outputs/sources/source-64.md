# rslstandard.org

- **URL:** https://rslstandard.org/rsl
- **Citation key:** [rslstandard1]
- **Quality:** primary
- **Angle/theme:** llms.txt & emerging standards
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); main content, verbatim, with the edits noted below

---

> Edits: The full specification runs to about 15,000 words; kept the front matter, Abstract, Status, Sections 1-2 (introduction, examples, terminology), Section 3 overview, 3.4-3.6 (licensing vocabularies, permits, prohibits) and Section 4 (associating licenses with assets, including robots.txt, HTTP header and HTML association). Cut Sections 3.1.1-3.3.2, 3.7-3.17 (payment, reporting, legal and other elements), 5 (Open License Protocol), 6 (Crawler Authorization Protocol), 7 (Encrypted Media Standard), 8-12 and Appendix A. Editor names withheld; contact email removed.

# Really Simple Licensing (RSL) 1.0 Specification

|  |  |
| --- | --- |
| **Document** | RSL-SPEC-1.0 |
| **Category** | Industry Specification |
| **Status** | Recommendation |
| **Published** | 2025-12-10 |
| **Obsoletes** | — |
| **Updates** | — |
| **URI** | <https://rslstandard.org/rsl> |
| **Namespace** | `https://rslstandard.org/rsl` |
| **Latest Version** | <https://rslstandard.org/rsl/latest/> |
| **Previous Version** | <https://rslstandard.org/rsl/0.9/> |
| **Editors** | [names withheld] |
| **Issue Tracker** | <https://github.com/rslstandard/rsl/issues> |
| **Errata** | <https://rslstandard.org/rsl/errata> |

## Abstract

This document defines the **Really Simple Licensing (RSL) 1.0** protocol, a standardized XML vocabulary and associated discovery and authorization mechanisms for expressing **machine-readable usage, licensing, payment, and legal terms** that govern how digital assets may be accessed or licensed by AI systems and automated agents. RSL provides an open, interoperable mechanism for license discovery, automated authorization and acquisition, rights verification, and auditable proof of permission across publishers, platforms, and automated clients.

## Status of This Document

This document was published by the [RSL Technical Steering Committee (TSC)](https://rslstandard.org/about) as a **Recommendation**. A Recommendation is considered stable, has received broad review, and is suitable for implementation and deployment. Future revisions may supersede or update this specification. Errata and change history are maintained at: <https://rslstandard.org/rsl/errata>.

All interested parties are invited to provide implementation and bug reports and other comments through the TSC [Issue tracker](https://github.com/rslstandard/rsl/issues). These will be discussed by the RSL TSC and considered in any future versions of this specification.

## 1. Introduction

Really Simple Licensing (RSL) is an open, XML-based standard that enables publishers and platforms to define machine-readable usage, licensing, and legal terms of service for digital assets on the web. RSL builds on the ideas of the [RSS](https://www.rssboard.org/rss-draft-1) syndication format and the Robots Exclusion Protocol [[RFC 9309](https://datatracker.ietf.org/doc/html/rfc9309)] to provide an interoperable way for websites, creators, crawlers, and agents to declare how their content MUST be accessed, processed, or compensated.

RSL defines:

- A core XML vocabulary for describing usage, licensing, and legal terms of service (`rsl` namespace).
- Integrations with existing discovery mechanisms such as `robots.txt`, HTTP headers, RSS feeds, and HTML `<link>` and `<script>`elements.
- Standard network protocols for license acquisition and enforcement, including:
  - **Open License Protocol (OLP)**: an OAuth 2.0 extension for acquiring and validating RSL licenses.
  - **Crawler Authorization Protocol (CAP)**: an HTTP authorization scheme for licensed crawlers.
  - **Encrypted Media Standard (EMS)**: a format for securely encrypting and licensing digital assets.

RSL enables content owners, platforms, crawlers, and agents to:

- Define machine-readable usage, licensing, compensation, and legal rules governing how digital assets may be accessed or processed by AI systems and automated agents.
- Automate license discovery, authorization, acquisition, and proof-of-permission, enabling lawful AI content use at Internet scale.
- Verify rights, maintain audit trails, and provide transparent evidence of authorization to support contractual and regulatory compliance.
- Protect proprietary or paywalled content through secure encryption.
- Demonstrate scalable compliance across millions of sources through a consistent, interoperable licensing and authorization framework.

### 1.1 Examples

This section provides non-normative examples illustrating how RSL expresses common licensing scenarios for digital publishers.

**Example: Prohibit AI Use and Search Summaries**

The publisher allows access to its site for indexing and linking in search results, but prohibits any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/">
    <license>
      <prohibits type="usage">ai-all</prohibits>
    </license>
  </content>
</rsl>
```

**Example: AI Use Requires a Custom License**

The publisher allows access to its site for indexing and linking in search results, but requires obtaining a royalty license through the publisher’s licensing endpoint for any use by AI systems, including model training or reuse of the content in grounding, retrieval, or generative search summaries.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/">
    <license>
      <permits type="usage">ai-all</permits>
      <payment>
        <custom>https://example.com/ai-license-request</custom>
      </payment>
    </license>
  </content>
</rsl>
```

**Example: Pay-Per-Crawl License**

The publisher requires payment through a third-party platform (`example.com`) each time an automated agent wants to crawl content on its site.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/" server="https://api.example.com">
    <license>
      <payment type="crawl">
        <standard>https://example.com/pay-per-crawl</standard>
      </payment>
    </license>
  </content>
</rsl>
```

**Example: Attribution-Only License**

The publisher permits free reuse of the content on its site, provided that visible credit and a functional link to the original source are included.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/">
    <license>
      <payment type="attribution">
        <standard>https://creativecommons.org/licenses/by/4.0/</standard>
      </payment>
    </license>
  </content>
</rsl>
```

### 1.2 Scope and Extensibility

The core RSL specification defines a declarative, machine-readable format for terms of service and a set of standard discovery mechanisms for associating those licenses with digital assets on the web. These capabilities, the RSL XML vocabulary, and the discovery methods described in [Section 4](#_4-associating-rsl-licenses-with-digital-assets), are the required foundation of any conformant RSL implementation.

The accompanying Open License Protocol, Crawler Authorization Protocol, and Encrypted Media Standard protocols are OPTIONAL extensions that provide additional content rights enforcement, authorization, or encryption functions. Implementers MAY adopt RSL as a licensing and discovery framework without implementing any of these network protocols.

For example, a publishing or hosting platform that already operates its own licensing server can expose RSL licenses to ensure its terms are discoverable and machine-readable while continuing to use its existing authorization or payment infrastructure.

This layered approach ensures that RSL remains interoperable, incremental, and compatible with both open-web and proprietary licensing ecosystems.

RSL documents MAY include elements, attributes, and tokens from XML namespaces other than the RSL namespace. Such constructs are considered **extensions**. RSL processors MUST ignore any extensions they do not recognize, including their contents, for RSL Core conformance and evaluation. Extensions MUST NOT change the meaning of elements defined in this specification. An extension profile MAY impose additional conformance requirements on RSL elements used within its extension elements.

### 1.3 Versioning and Namespace Policy

This specification defines version 1.0 of the Really Simple Licensing (RSL) standard and establishes the permanent namespace <https://rslstandard.org/rsl>.

Future revisions of RSL MAY be published under incremented namespace URIs (for example, `/1.1/`, `/2.0/`) to maintain backward compatibility. Each versioned namespace is stable and immutable once published. Implementations referencing this namespace can rely on its definitions and semantics remaining unchanged over time.

## 2. Terminology and Conventions

The keywords MUST, MUST NOT, REQUIRED, SHOULD, MAY, and OPTIONAL follow [[RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119)] and [[RFC 8174](https://datatracker.ietf.org/doc/html/rfc8174)].

### 2.1 Core Terms

| Term | Definition |
| --- | --- |
| **RSL License** | An XML document conforming to this specification that defines rights and payment terms for one or more digital assets. |
| **License Server** | A web service, acting as an OAuth Authorization Server that implements the RSL Open License Protocol (OLP) for issuing, validating, and managing licenses. |
| **Resource Server** | Hosts the licensed digital asset and enforces access control or payment requirements based on License Tokens. |
| **License Token** | An OAuth access token with `token_type` set to `"License"`, used over HTTP with the `License` authentication scheme. |
| **Client** | A web crawler, agent, or application that retrieves, parses, or processes digital content subject to RSL licenses. |
| **Publisher** | The owner or controller of digital assets who defines their RSL licensing terms. |
| **Asset** | Any digital work, including web pages, images, videos, datasets, and software code, that is identified by a URL and covered by an RSL license. |

### 2.2 Namespace and Media Type

The XML namespace name for this specification is:

```
https://rslstandard.org/rsl
```

All RSL documents MUST declare this namespace as the default namespace on the root `<rsl>` element and SHOULD NOT use a prefix.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  ...
</rsl>
```

The media type associated with RSL documents is:

```
application/rsl+xml
```

RSL documents SHOULD be served with this media type when transmitted over HTTP or other Internet protocols that support media types.

Implementations MUST identify RSL documents by their XML namespace and MUST NOT rely solely on the media type. An implementation MUST NOT reject an otherwise valid RSL document solely because it is served with a different or missing media type.

## 3. RSL Documents

An RSL document, also called a *license*, defines machine-readable licensing terms for one or more digital assets, extension declarations defined by profiles or modules that build on RSL, or both. Each RSL document MUST conform to the [XML 1.0](https://www.w3.org/TR/xml/) specification and declare the RSL namespace, as described in [Section 2.2](#_2-2-namespace-and-media-type).

All RSL implementations MUST recognize the RSL namespace URI as the authoritative identifier for the standard. Only elements and attributes defined in this namespace participate in RSL license evaluation; outside an extension that the processor does not recognize, any unknown element or attribute in the RSL namespace MUST render the document non-conformant, and elements from other namespaces MUST be ignored for RSL Core evaluation.

**Example**

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/">
    <license>
      <prohibits type="usage">ai-train ai-input</prohibits>
    </license>
  </content>
</rsl>
```

### 3.1 Overview and Structure

An RSL document consists of a `<rsl>` root element containing one or more `<content>` elements, one or more extension elements from non-RSL namespaces, or both. Each `<content>` element identifies a digital asset or group of assets and defines one or more `<license>` elements describing the permitted uses, restrictions, payment terms, and reporting requirements for those assets.

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content>
    <license>
      <permits/>
      <prohibits/>
      <payment>
        <standard/>
        <custom/>
        <amount/>
        <accepts/>
      </payment>
      <reporting/>
      <legal/>
    </license>
    <schema/>
    <alternate/>
    <copyright/>
    <terms/>
  </content>
</rsl>
```

#### 3.1.1 License Evaluation and Conflict Resolution

An RSL document MAY contain multiple `<content>` and `<license>` elements, as well as multiple licensing terms, that apply to the same asset or request. The order in which these elements or terms appear in the document MUST NOT affect their interpretation.

An RSL processor MUST evaluate all applicable licensing terms together to determine the effective license.

When multiple declarations apply to the same scope, more specific declarations, such as those with narrower asset scope or more constrained usage or user classes, MUST take precedence over less specific declarations.

_[Sections 3.1.1 to 3.3.2 cut]_

This vocabulary is used with `<permits type="usage">` and `<prohibits type="usage">`.

| Token | Definition |
| --- | --- |
| `all` | Any automated processing, including AI training and search. |
| `ai-all` | Any use by AI systems, including training, inference, indexing, retrieval, generation, grounding, or model evaluation. This term explicitly includes the `ai-train`, `ai-input`, and `ai-index` usage types defined below, as well as other AI-related uses not yet enumerated. |
| `ai-train` | Training or fine-tuning AI models. |
| `ai-input` | Input into AI models, including retrieval-augmented generation, grounding, or other use of the content to produce generative AI responses or search summaries. |
| `ai-index` | Inclusion in an AI system’s internal index or retrieval database. |
| `search` | Building a search index and providing search results (e.g., returning hyperlinks and short excerpts from your website's contents). Search does not include providing AI-generated search summaries. |

#### 3.4.1.2 User Vocabulary

The `user` vocabulary defines constraints on the categories of users or operators under which automated use of a digital asset is permitted or prohibited. User classification applies to the entity or operational context responsible for the automated use, not the ultimate audience or beneficiary of any output derived from the asset.

This vocabulary is used with `<permits type="user">` and `<prohibits type="user">`.

| Token | Definition |
| --- | --- |
| `commercial` | General commercial use. |
| `non-commercial` | Non-commercial purposes. |
| `education` | Educational use in schools or universities. |
| `government` | Government or public sector purposes. |
| `personal` | Individual or personal use only. |

### 3.5 `<permits>`: Allowed Uses

The `<permits>` element specifies which activities, users, or jurisdictions are explicitly allowed under this license. A `<license>` element MAY contain at most one `<permits>` element for each distinct value of the `type` attribute. If a `<permits>` element exists for a given `type`, only the listed values, separated by one or more spaces, are allowed. This element positively enumerates what a Client MAY do with the content, overriding implicit restrictions.

| Attribute | Description |
| --- | --- |
| `type="usage"` | **Optional**. Defines categories of automated use for the digital asset that are explicitly permitted. The allowed values and their normative definitions are specified in [Section 3.4.1.1 (Usage Vocabulary)](./rsl#_3-4-1-1-usage-vocabulary). |
| `type="user"` | **Optional**. Restricts license to certain classes of end users. The allowed values and their normative definitions are specified in [Section 3.4.1.2 (User Vocabulary)](#_3-4-1-2-user-vocabulary). |
| `type="geo"` | **Optional**. Restricts usage to within specified [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) country or region codes (e.g., `US`, `DE`). |

**Example**

The following example illustrates how multiple `<permits>` elements define the allowed activities, user classes, and geographic scope for a license.

```xml
<license>
  <permits type="usage">ai-input</permits>
  <permits type="user">non-commercial education</permits>
  <permits type="geo">US DE</permits>
</license>
```

The first `<permits>` element authorizes AI input uses (e.g., retrieval-augmented generation or grounding) and prohibits all other uses. The second limits access to non-commercial and educational users. The third restricts the license to U.S. and German jurisdictions, using ISO 3166-1 alpha-2 country codes.

### 3.6 `<prohibits>`: Disallowed Uses

The `<prohibits>` element lists activities that are explicitly forbidden, even if they would otherwise be permitted. A `<license>` element MAY contain at most one `<prohibits>` element for each distinct value of the `type` attribute. This element negatively enumerates what a Client MUST NOT do with the content. If both `<permits>` and `<prohibits>` appear for the same `type`, prohibitions take precedence.

| Attribute | Description |
| --- | --- |
| `type="usage"` | **Optional**. Defines categories of automated use for the digital asset that are explicitly prohibited. The allowed values and their normative definitions are specified in [Section 3.4.1.1 (Usage Vocabulary)](./rsl#_3-4-1-1-usage-vocabulary). |
| `type="user"` | **Optional**. Restricts license to exclude certain classes of end users. The allowed values and their normative definitions are specified in [Section 3.4.1.2 (User Vocabulary)](#_3-4-1-2-user-vocabulary). |
| `type="geo"` | **Optional**. Restricts usage by excluding specified [ISO 3166-1 alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) country or region codes (e.g., `US`, `DE`). |

**Example**

The following example illustrates how the `<prohibits>` element explicitly forbids certain uses, user types, and geographic regions—even when other activities are permitted under the license. The first `<prohibits>` forbids any AI model training, grounding, or generation using the content. The second excludes commercial users, limiting access to non-commercial or educational contexts. The third restricts access within the European Union (EU) region (which might be covered by a different license), following ISO 3166-1 alpha-2 codes.

```xml
<license>
  <prohibits type="usage">ai-train ai-input</prohibits>
  <prohibits type="user">commercial</prohibits>
  <prohibits type="geo">EU</prohibits>
</license>
```

### 3.7 `<payment>`: Compensation Terms

The `<payment>` element defines how a licensee MUST compensate the licensor for permitted uses of the enclosing license. If omitted, the license is assumed to be `free`. If the parent `<content>` element defines a `server` attribute, clients MUST obtain a license from the License Server, **regardless of the payment `type`**, including when `type="free"` or `type="attribution"`. This requirement allows the License Server to maintain a consistent registry of licensees and usage events for all licensed content.

| Attribute | Description |
| --- | --- |
| `type` | **Optional**. MUST be one of the following values:   • `purchase`: One-time payment.   • `subscription`: Recurring payment for access.   • `training`: Payment every time the content is used for AI training.   • `crawl`: Payment every time the content is crawled.   • `use`: Payment each time the content contributes to an AI-generated output, including use in inference, grounding, or generation processes.   • `contribution`: A good faith monetary or in-kind contribution that supports the development or maintenance of the assets, or the broader content ecosystem.   • `attribution`: Licensees MUST provide visible credit and a functional link to the original source.   • `free`: No payment or attribution required. |

#### Child Elements

The `<payment>` element MAY include zero or one of each of the following child elements, in any combination or order.

| Child | Purpose |
| --- | --- |
| `<standard>` | Points to a public or collective license (e.g., [Creative Commons](https://creativecommons.org/)). |

_[Sections 3.7 to 3.17 cut]_

| **RSS module** | `<rsl:content>` inside `<item>` | Declares licensing terms for content distributed through RSS or syndication feeds. |
| **Media or data file** | File metadata (e.g., XMP, ID3, EPUB `<metadata>`) | Embeds the license in the digital asset so that licensing metadata travels with the file. |

Clients MUST check all available association points and MAY cache previously retrieved licenses according to standard caching semantics.

### 4.3 Normative Behavior for Clients

A conformant client accessing any web resource or asset MUST:

1. Identify the governing RSL license using one of the supported discovery methods.
2. Retrieve or extract the referenced license file.
3. Validate its XML structure and confirm that it conforms to the RSL namespace.
4. Interpret all `<permits>`, `<prohibits>`, `<payment>`, and `<reporting>` elements to determine permitted uses and applicable obligations.
5. Obtain a license token from the associated License Server if required (`server` attribute present).
6. Honor all specified usage, user, and geographic restrictions.
7. Respect payment, attribution, and reporting requirements before accessing, copying, or processing the asset.

A Client that cannot obtain a valid RSL document for the asset MUST treat the asset as unlicensed.

### 4.4 `robots.txt` License Association

RSL extends the Robots Exclusion Protocol (REP) [[RFC 9309](https://datatracker.ietf.org/doc/html/rfc9309)] with a new directive, `License`, that associates a website or section of a website with one or more governing RSL license documents.

The `License` directive MAY be specified either:

- globally (outside any `User-agent` group), in which case it applies to all clients, or
- within a `User-agent` group, in which case it applies only to clients that select that group under REP group selection rules.

#### 4.4.1 Syntax

The `License` directive specifies an absolute URL that resolves to a valid RSL license document. ABNF [[RFC 5234](https://datatracker.ietf.org/doc/html/rfc5234)] and absolute-URI [[RFC 3986](https://datatracker.ietf.org/doc/html/rfc3986)]:

ini
```
license-directive = "License" ":" OWS absolute-URI OWS
```

- The value MUST be an absolute URI.
- Comments (`# …`) follow standard REP conventions and are ignored.
- Multiple `License` directives MAY appear in a single `robots.txt` file; each provides an additional candidate license for clients to discover and evaluate.

#### 4.4.2 Semantics

The `License` directive declares the location(s) of one or more RSL license documents that define the licensing terms for content under the website’s control.

Scope is determined by placement:

- **Group-scoped**: A `License` directive that appears within a `User-agent` group applies only to clients that select that group under [[RFC 9309](https://datatracker.ietf.org/doc/html/rfc9309)].
- **Global**: A `License` directive that appears outside any `User-agent` group applies to all clients.

If a client selects a `User-agent` group that contains one or more `License` directives, the client MUST treat those group-scoped directives as the candidate license set for that client, and MUST ignore any global `License` directives.

If the selected `User-agent` group contains no `License` directives, the client MUST use any global `License` directives as the candidate license set.

The `License` directive does not modify the access permissions expressed by `Allow` or `Disallow` fields. It solely identifies the governing license document(s). Clients MUST retrieve and interpret these licenses before accessing or processing any content from the origin.

#### 4.4.3 Multiple Directives and Precedence

If multiple `License` directives are present in the applicable scope (group-scoped for the selected `User-agent` group, otherwise global), clients MAY retrieve each listed license document. The effective license for any given resource is determined according to [Section 4.9](#_4-9-precedence-and-specificity).

If no valid License directive exists, Clients SHOULD attempt other discovery mechanisms ([Section 4.2](#_4-2-discovery-and-association-mechanisms)). If none succeed, the resource MUST be treated as unlicensed for the purposes of this specification.

#### 4.4.4 Examples

In this example, all crawlers accessing any resource under `/` MUST first retrieve and interpret `https://example.com/license.xml` and comply with its defined terms.

**robots.txt**

```
License: https://example.com/license.xml
User-agent: *
Allow: /
```

**license.xml**

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/">
    <license>
      <permits type="usage">search</permits>
      <payment type="attribution"/>
    </license>
  </content>
</rsl>
```

In this example, `ExampleBot` MUST first retrieve and interpret `https://example.com/examplebot-license.xml`. All other crawlers MUST first retrieve and interpret `https://example.com/default-license.xml`.

**robots.txt**

```
User-agent: ExampleBot
Allow: /
License: https://example.com/examplebot-license.xml

User-agent: *
Allow: /
License: https://example.com/default-license.xml
```

### 4.5 HTTP Header License Association

Servers MAY associate a returned resource with its governing RSL license using the HTTP `Link` header. The `Link` header `rel` attribute MUST be `"license"`, the `type` attribute MUST be `"application/rsl+xml"`, and the target MUST be an absolute URL to a valid RSL license file.

This mechanism applies equally to non-HTML responses (e.g., JSON, images, video, datasets) and enables license discovery at the protocol layer without requiring an HTML `<link>` or `<script>` association.

**Example Response**

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=UTF-8
Link: <https://example.com/license.xml>; rel="license"; type="application/rsl+xml"
```

### 4.6 HTML License Association

RSL licenses can be associated with HTML content using either a **linked RSL license file** with a `<link>` element or an **embedded RSL license** with a `<script>` element.

An HTML license association applies to the parent element containing the `<link>` or `<script>` element and its descendants. When the parent element is `<head>`, the association applies to the containing HTML document.

#### 4.6.1 Linked License Association

A linked license uses a `<link>` element to associate an HTML element and its descendants with an external RSL license document. The `rel` attribute MUST be `"license"`, the `type` attribute MUST be `"application/rsl+xml"`, and the `href` value MUST be an absolute URL pointing to a valid RSL license file. The same RSL license document MAY be associated with multiple HTML documents or elements.

A linked RSL document MAY include `<content>` elements with explicit `url` values that identify the governed asset or asset scope. To apply the same linked RSL document to the scope established by each HTML `<link>` association, the linked RSL document MAY use `<content url="">`. The empty `url` value identifies the scope established by the HTML `<link>` association rather than a separately identified asset URL. When a linked RSL document uses a path-based `url` value, the path is interpreted relative to the origin of the HTML content that established the association, not the origin of the linked RSL document.

Note that the use of `<link rel="license">` outside `<head>` is an RSL client extension; authors requiring conforming HTML SHOULD use inline license associations for element-scoped licensing.

**Example**

This example shows a linked RSL license associated with an HTML document. In the linked RSL document, `<content url="">` identifies the scope established by the HTML `<link>` association, allowing the same RSL license document to be referenced by multiple HTML documents.

Example linked associationExample linked RSL license

```html
<head>
  <link rel="license" type="application/rsl+xml"
        href="https://example.com/rsl-license.xml">
</head>
```

```xml
<rsl xmlns="https://rslstandard.org/rsl">
  <content url="">
    <license>
      ...
    </license>
  </content>
</rsl>
```

#### 4.6.2 Inline License Association

An inline license uses a `<script>` element with `type="application/rsl+xml"` to associate an HTML element and its descendants with a complete embedded RSL license document. The embedded RSL document MUST include exactly one `<content>` element.

The embedded RSL document MAY specify a non-empty `url` value to provide a canonical identifier for the governed HTML content. When the license is intended to remain associated with that content across locations, copies, syndicated uses, license acquisition, caching, or provenance, the `url` attribute MUST specify a stable canonical URL that uniquely identifies the licensed content.

To apply an inline RSL license to the scope established by the placement of the HTML `<script>` element, the embedded RSL document MAY use `<content url="">`. The empty `url` value identifies the scope established by the inline association rather than a separately identified asset URL.

**Example**

This example shows an inline RSL license associated with a syndicated article contained in a `<section>` element. The `<content url>` value identifies the syndicated article by its canonical URL, allowing the license to remain associated with that content across locations, copies, or syndicated uses while preserving provenance.

```html
<section>
  <h2>Syndicated Article</h2>
  <p>...</p>

  <script type="application/rsl+xml">
    <rsl xmlns="https://rslstandard.org/rsl">
      <content url="https://syndicator.example.com/articles/123">
        <license>
          <prohibits type="usage">ai-all</prohibits>
        </license>
      </content>
    </rsl>
  </script>
</section>
```

### 4.7 RSS License Association

RSL can be used within **RSS feeds** to associate license information with standardized, machine-readable catalogs of digital assets, including articles, images, podcasts, videos, or datasets. When included in a feed, RSL functions as an **RSS module** that extends the RSS `<item>` element with explicit licensing metadata.

The `<rss>` root element MUST declare the namespace `xmlns:rsl="https://rslstandard.org/rsl"`. Each `<item>` describing a licensed asset SHOULD include an `<rsl:content>` element that identifies the asset and contains a corresponding `<rsl:license>` element describing the applicable terms. To preserve the authority model used by RSL discovery mechanisms, the `url` attribute of `<rsl:content>` MUST identify an asset governed by the same origin that publishes the feed and MAY be either a path or an absolute URL. All RSL elements within the feed MUST use the `rsl:` prefix.

This mechanism allows publishers to expose large collections of content through a familiar syndication format while adding structured information about permitted uses, payments, and license servers. Clients consuming RSS feeds containing RSL metadata MUST retrieve and parse the `<rsl:license>` element for each `<item>` and comply with its defined terms before downloading or processing the referenced asset.

**Example**

This example shows an RSS feed item that identifies the Iris dataset as a licensed asset. The `<rsl:content>` element specifies the dataset file URL, and the nested `<rsl:license>` element declares that the dataset is available under a free license.

```xml
<rss xmlns:rsl="https://rslstandard.org/rsl" version="2.0">
  <channel>
    <title>Datasets</title>
    <item>
      <title>Iris dataset</title>
      <link>https://ics.uci.edu/dataset/53/iris</link>
      <rsl:content url="/public/53/iris.zip">
        <rsl:license>
          <rsl:payment type="free"/>
        </rsl:license>
      </rsl:content>
    </item>
  </channel>
</rss>
```

### 4.8 Media and Data File Association

RSL licenses MAY be embedded directly in the metadata facility of media or data files. Embedded media and data file association applies RSL licensing terms to the containing file.

The embedded RSL document MUST specify a stable canonical URL in the `url` attribute of the `<rsl:content>` element. This value identifies the containing file for license evaluation, license acquisition, caching, and provenance across locations, copies, or syndicated uses.

An embedded RSL license fragment MUST:

- Be valid XML in the `https://rslstandard.org/rsl` namespace.
- Be enclosed in an `<rsl:rsl>` element that declares `xmlns:rsl="https://rslstandard.org/rsl"`, with all child elements namespace-qualified (for example, `rsl:content`, `rsl:license`) when embedded in a non-RSL container.
- Include exactly one `<rsl:content>` element.
- Specify a non-empty, stable canonical URL in the `url` attribute of the `<rsl:content>` element.
- Conform to all structural and processing requirements of this specification.
- Be stored in a metadata facility appropriate to the container format (e.g., EPUB `<metadata>`, XMP for image/PDF, ID3/atoms for audio/video, PNG `iTXt`, or equivalent).

**EPUB Example**

This example shows an embedded RSL license in an EPUB document that applies licensing terms for AI training to the EPUB document. The `url` attribute of the `<rsl:content>` element specifies `https://press.example.com/example-book.epub` as the canonical RSL asset identifier for the document, allowing the license to remain associated with the same asset regardless of the location from which the EPUB file is retrieved and preserving provenance for the associated content.

```xml
<package version="3.0"
         xmlns="http://www.idpf.org/2007/opf"
         xmlns:dc="http://purl.org/dc/elements/1.1/"
         xmlns:rsl="https://rslstandard.org/rsl">
  <metadata>
    <dc:title>Scaling People: Tactics for Company Building</dc:title>
    <rsl:rsl>
      <rsl:content url="https://press.example.com/example-book.epub"
                   server="https://api.example.com">
        <rsl:license>
          <rsl:permits type="usage">ai-train</rsl:permits>
          <rsl:payment type="crawl">
            <rsl:standard>https://example.com/license</rsl:standard>
          </rsl:payment>
        </rsl:license>
      </rsl:content>
    </rsl:rsl>
  </metadata>
</package>
```

### 4.9 Precedence and Specificity

When multiple licenses are discoverable for the same asset (for example, both a site-wide license in `robots.txt` and a page-specific embedded license):

- For `robots.txt` associations, a group-scoped `License` directive for the selected `User-agent` group takes precedence over a global `License` directive.
- The most specific license (e.g., page-level) takes precedence over broader site-level licenses.
- If two licenses define conflicting terms, clients MUST honor the most restrictive combination of rights.
- Publishers SHOULD ensure consistency across discovery channels to avoid ambiguity.

### 4.10 Enforcement and Compliance

Servers MAY enforce licensing compliance through paywalls, [bot management services](https://en.wikipedia.org/wiki/Bot_prevention), or the RSL **Crawler Authorization Protocol (CAP)** ([Section 6](#_6-crawler-authorization-protocol-cap)) and **Open License Protocol (OLP)** ([Section 5](#_5-open-license-protocol-olp)). A server receiving requests for licensed content MAY respond with a `401 Unauthorized` or  `402 Payment Required` status code when access to a resource is contingent on obtaining a license.

The response SHOULD include either:

- a response body with `Content-Type: application/rsl+xml` containing an inline RSL license document representing a dynamic or request-specific license.
- a `Link` header pointing to the governing RSL license (`rel="license"; type="application/rsl+xml"`), or

These mechanisms enable clients to discover applicable terms and proceed with license acquisition or renewal before retrying the request.

**Example Response: Inline License**

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/rsl+xml
Cache-Control: no-store

<rsl xmlns="https://rslstandard.org/rsl">
  <content url="/article/123.html" 
           server="https://api.example.com">
    <license>
      <permits type="usage">search</permits>
      <payment type="crawl">
        <amount currency="USD">0.015</amount>
      </payment>
    </license>
  </content>
</rsl>
```

**Example Response: Linked License**

```http
HTTP/1.1 402 Payment Required
Content-Type: application/json
Link: <https://example.com/license.xml>; rel="license"; type="application/rsl+xml"
```

## 5. Open License Protocol (OLP)

The RSL **Open License Protocol (OLP)** defines a set of Web APIs for acquiring, validating, and enforcing RSL licenses. It replaces proprietary or ad-hoc solutions with a uniform, open protocol for clients and license servers to exchange licensing information using secure HTTPS endpoints. OLP extends the OAuth 2.0 authorization framework [[RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)] and related specifications to support machine-readable licensing.

OLP enables:

- **License acquisition**: allowing clients to obtain verifiable authorization to access or use digital assets governed by RSL licenses.
- **License validation**: enabling publishers and resource servers to confirm that a license token is valid and covers the requested asset.
- **Key retrieval**: providing secure distribution of encryption keys for assets protected under the Encrypted Media Standard (EMS).

The OLP layer operationalizes the RSL metadata model by defining how that metadata is acted upon by network participants through authenticated API calls. Together, these layers form a **complete lifecycle** for digital rights on the open web: declaration, discovery, licensing, and enforcement.

OLP endpoints are implemented by RSL License Servers, which MAY be operated by individual publishers, publishing platforms, licensing agencies, or other parties that manage digital asset rights. License servers are identified by the `server` attribute on the `<content>` element of an RSL license. Each `<content>` element in an RSL license MAY include a `server` attribute that points to an HTTPS endpoint implementing the OLP protocol. Clients accessing a licensed asset MUST have previously acquired a license or used that endpoint to obtain a license before accessing or processing the associated content.

### 5.1 Protocol Architecture

The RSL ecosystem consists of four interacting entities:

OLP extends OAuth 2.0 to represent licenses as tokens and to bind them to specific digital assets. The ecosystem involves four roles that align with standard OAuth components:

| RSL Role | Purpose | OAuth Analog |
| --- | --- | --- |
| **Publisher** | Defines licensing terms for digital assets via an RSL document. | *Resource Owner* (policy authority) |
| **Client** | Automated agent/crawler requesting access to digital assets under a license. | *OAuth Client* (confidential or public) |
| **License Server** | Implements the Open License Protocol (OLP) to issue license tokens and enforces payment requirements on behalf of Publishers. | *Authorization Server (AS)* |
| **Resource Server** | Web server or CDN that serves the licensable digital assets and enforces license controls. | *Resource Server (RS)* |

A typical interaction proceeds as follows:

1. The Client discovers the RSL license associated with an asset using one of the discovery mechanisms defined in [Section 4](#_4-associating-rsl-licenses-with-digital-assets) (e.g., `robots.txt`, HTTP `Link`, or embedded RSL).
2. If the `server` attribute in the `<content>` element is set, the client sends a licensing request to that License server’s `/token` endpoint, **unless** it has already obtained a license, or accepted the terms of a `<standard>` or `<custom>` license that governs the asset.
3. The License Server authenticates the Client, evaluates the request against the publisher’s terms, and issues a License Token.
4. If the content is encrypted, the Client uses the `/key` endpoint of the License Server to obtain a decryption key governed by the license.

This model preserves the decentralized nature of the web while ensuring that every automated interaction with licensed content is traceable, auditable, and compliant with the publisher’s terms. License servers MAY support additional operational features, such as registration, billing, or reporting, but these are outside the normative scope of this specification.

All OLP communications MUST occur over HTTPS, and clients MUST authenticate according to OAuth 2.0 client authentication procedures before any license-related requests.

_[Sections 5 to 12 and Appendix A cut]_
