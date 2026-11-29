# w3.org

- **URL:** https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/
- **Citation key:** [w3]
- **Quality:** primary
- **Angle/theme:** Controlling AI access
- **Retrieval:** Fetched 2026-11-27 with WebFetch (curl got an HTTP 403 Cloudflare challenge); main content, verbatim as WebFetch returned it.

---

_Main content as returned by WebFetch, asked for the text verbatim. WebFetch passes the page through a model, so formatting (and possibly small details) may differ from the original HTML; the specification's table of contents and the W3C page chrome are not included. Email addresses (the mailing-list address and the placeholder addresses in the examples) are replaced with [email address omitted], and the personal author names in the reference list are removed._

# TDM Reservation Protocol (TDMRep)

## Abstract

This specification defines a simple and practical Web protocol, capable of expressing the reservation of rights relative to text & data mining (TDM) applied to lawfully accessible Web content, and to ease the discovery of TDM licensing policies associated with such content.

This initiative is a technical answer to the constraints set by the Article 4 of the new [European Directive on copyright and related rights in the Digital Single Market](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0790&from=EN).

## Status of This Document

_This section is non-normative._

This specification was published by the [Text and Data Mining Reservation Protocol Community Group](https://www.w3.org/groups/cg/tdmrep). It is not a W3C Standard nor is it on the W3C Standards Track. Please note that under the [W3C Community Final Specification Agreement (FSA)](https://www.w3.org/community/about/agreements/final/) other conditions apply. Learn more about [W3C Community and Business Groups](https://www.w3.org/community/).

[GitHub Issues](https://github.com/w3c/tdm-reservation-protocol/issues/) are preferred for discussion of this specification. Alternatively, you can send comments to our mailing list. Please send them to [email address omitted] (subscribe, [archives](https://lists.w3.org/Archives/Public/public-tdmrep/)).

## 1. Introduction

_This section is non-normative._

In addition to their significance in the context of scientific research, text and data mining techniques (TDM) are widely used both by private and public entities to analyse large amounts of data (including copyright protected content like text, images, video etc.) in different areas of life and for various purposes, including for government services, complex business decisions and the development of new applications or technologies.

In a digital environment, TDM usage of copyright protected works can be subject to different terms and conditions, depending on the legal framework. In generic terms, an act of reproduction is required before TDM can be applied on content accessible on the Web; international laws stipulate that such act of reproduction is subject to authorization by rightsholders. So far, analyzing and processing the terms and conditions of a website, contacting rightsholders, seeking for permission and concluding licensing agreements require time and resources.

In such context, a machine-readable solution which streamlines the communication of TDM rights and licenses available for online copyrighted content is necessary to facilitate the development of TDM applications and reduce the risks of legal uncertainty for TDM actors. Such a solution, that shall rely on a consensus by rightsholders and TDM actors, will optimize the capacity of TDM actors to lawfully access and process useful content at large scale.

The Directive on copyright and related rights in the Digital Single Market or [EU Directive 2019/790](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0790&from=EN), better known as the "CDSM Directive" (CDSM meaning Copryright in the Digital Single Market), introduces two exceptions or limitations to the rights of rightsholders on lawfully accessible content, for reproductions and extractions for the purposes of TDM:

In its Article 3, a mandatory exception for research organisations and cultural heritage institutions which carry out TDM for the purposes of scientific research.

In its Article 4, an exception for any organisation willing to carry out TDM for any purpose other than scientific research, including commercial purposes, which applies on the condition that the use of content for TDM has not been expressly reserved by their rightsholders in an appropriate manner, such as machine-readable means.

These TDM exceptions apply to TDM usage in the European Union in relation to content from European and foreign rightsholders. Outside of the EU, where the CDSM legislation does not apply, the said exception does not apply: exclusive rights of rightsholders to authorize acts of reproduction are maintained. In such cases, no TDM can be performed without the explicit authorisation of these rightsholders: in these countries, the absence of a reservation of rights by rightsholders cannot be considered as an implicit authorization to reproduce copyrighted content for TDM purpose, and advocating fair use or a similar rule is legally uncertain, as these actions are judged on a case-per-case basis.

The "opt-out" mechanism introduced by the CDSM Directive is therefore a real opportunity for TDM actors and publishers across countries to define a machine-readable technique able to express not only if TDM rights on specific Web content are reserved or not, but also how rightsholders can be contacted and which licenses are available, if any. This is a tremendous help for TDM actors from all countries looking for legal certainty.

## 2. Terminology

_This section is non-normative._

**Rightsholder**: Person or organization that owns the legal rights to something, in our case Web resources [Wiktionary](https://en.wiktionary.org/wiki/rightsholder).

**Publisher**: Person or organization that makes Web resources available to the public.

**TDM Actor**: Person or organization practicing TDM (on Web resources in our case).

**TDM Agent**: Software accessing Web resources for TDM purposes.

**TDM License**: Description of the terms and conditions by which a TDM Actor can process a given Web resource.

**TDM Policy**: Description of the kind of TDM Licenses a TDM Actor may obtain from a Rightsholder.

**TDM Rights**: Rights to process a Web resource via TDM techniques, for a certain purpose (e.g scientific research, commercial).

**Web Resource**: Identifiable thing available on the Web [Wikipedia](https://en.wikipedia.org/wiki/Web_resource). Web resources are located using URLs.

**Web page**: Web resource formatted in HTML.

## 3. Conformance

_This section is non-normative._

As well as sections marked as non-normative, all authoring guidelines, diagrams, examples, and notes in this specification are non-normative. Everything else in this specification is normative.

The key words _MAY_, _MUST_, _SHOULD_, and _SHOULD NOT_ in this document are to be interpreted as described in [BCP 14](https://datatracker.ietf.org/doc/html/bcp14) [RFC2119] [RFC8174] when, and only when, they appear in all capitals, as shown here.

## 4. Requirements

_This section is non-normative._

The technical specification shall:

- Specify how rightsholders can declare the reservation of TDM Rights on each individual Web resource they controls.
- Specify how rightsholders can indicate the location of a TDM Policy associated with each individual Web resource they controls.
- Specify a machine-readable format for TDM Policies.

## 5. Declaring the reservation of TDM Rights

The goal of this protocol is to allow a rightsholder to declare his choice regarding text & data mining of Web resources he controls, thereby allowing recipients of that declaration to adjust their scraping behavior, or to reach a separate agreement with the rightsholder that satisfies all parties.

Such a preference is expressed via two complementary properties, `tdm-reservation` and `tdm-policy`.

### 5.1 tdm-reservation

`tdm-reservation` is an boolean value.

| tdm-reservation | meaning |
|---|---|
| 1 | TDM rights are reserved. If a TDM Policy is set, TDM Agents _MAY_ use it to get information on how they can acquire from the rightsholder an authorization to mine the content. |
| 0 | TDM rights are not reserved. TDM agents can mine the content for TDM purposes without having to contact the rightsholder. |

Other values are considered protocol errors. In such a case the TDM Agents _MUST_ consider that `tdm-reservation` is `unset`.

> **Note:** The "opt-out" option specified by the Article 4 of the CDSM Directive is expressed by the use of `tdm-reservation` with value equal `1`.

### 5.2 tdm-policy

`tdm-policy` is a URL pointing to a TDM Policy set by the rightsholder.

> **Note:** The presence of `tdm-policy` when the value of `tdm-reservation` is `0` is not considered a protocol error. TDM Agents _SHOULD NOT_ process `tdm-policy` in this case.

A TDM Policy is considered human readable if its content-type is `text/html`. It is considered machine-readable if its content-type is either `application/json` or `application/ld+json`.

> **Note:** Being unable to access or parse a TDM Policy is not considered a protocol error. In such a case, the TDM Agent _MUST_ consider that there is no way to know at this time which conditions would allow it to process the resource.

## 6. Protocol

This specification provides four complementary techniques for expressing rightsholders' choices. These techniques correspond to different situations and technical skills a Publisher may have. The first two techniques are independant from the nature and format of the content on which an "opt-out" is applied. The other one refer to formats seen as particularly important in the publishing industry: HTML and EPUB.

### 6.1 TDM File on the Origin Server

The TDM file on the origin server is a mechanism for declaring site-wide righsholder's choices in a file hosted on the Web server a TDM Agent wishes to mine. Checking this file is the first thing an TDM Agent must do (see section Processing Priority).

An origin server that receives a valid GET request targeting this resource _MUST_ send either a successful response containing a machine-readable representation of the site-wide righsholder's choices, as defined below, or a sequence of redirects that leads to such a representation. Failure to provide access to such a representation implies that the origin server does not implement this protocol.

This specification defines a JSON file named `tdmrep.json`, which _MUST_ be hosted in the `/.well-known` repository of a Web server.

This file contains an array of JSON objects; each object represents a rule and accepts three properties:

- _location_: a pattern matching the path of a set of files hosted on the server, associated with the sibling TDM properties.
- _tdm-reservation_: a TDM reservation value associated with the current pattern.
- _tdm-policy_: an optional TDM Policy value associated with the current pattern.

> **Note:** In each rule, `location` and `tdm-reservation` are mandatory, `tdm-policy` is optional.

To evaluate if the URL of a Web resource is subject to a given pattern, a TDM Agent _MUST_ match the paths inferred from the pattern against the URL. The matching _SHOULD_ be case sensitive. The most specific match found _MUST_ be used. The most specific match is the first in sequence.

If no match is found, a TDM Agent _MUST_ consider that `tdm-reservation` is `unset` for the given URL.

If a percent-encoded US-ASCII character is encountered in the URI, it _MUST_ be unencoded prior to comparison, unless it is a reserved character in the URI as defined by RFC3986 or the character is outside the unreserved character range. The match evaluates positively if and only if the end of the path from the rule is reached before a difference in octets is encountered.

#### 6.1.1 Use of regular expressions

There are many variants of regular expressions. In order to simplify the work of TDM Agents, this specification is re-using the specification and wording of the [robots.txt draft-koster-rep-00 2.2.3](https://tools.ietf.org/html/draft-koster-rep-00#section-2.2.3).

TDM Agents _MUST_ allow the following special characters:

| Character | Description | Example |
|---|---|---|
| "$" | Designates the end of the match pattern. | "tdm-policy: /this/path/exactly$" |
| "\*" | Designates 0 or more instances of any character. | "tdm-policy: /this/\*/then" |

If TDM Agents match special characters verbatim in the URI, they _MUST_ use "%" encoding. For example:

| Pattern | URI |
|---|---|
| /path/foo-%24 | https://provider.com/path/foo-$ |

> **Note:** This URL matching notation is subject to interpretation. For the sake of interoperability, TDM Agents should follow the rules detailed by Google in [How Google interprets the robots.txt specification](https://developers.google.com/search/docs/advanced/robots/robots_txt), section "URL matching based on path values".

#### 6.1.2 Examples

_This section is non-normative._

**Example 1**

In the following example, a rightsholder wants to "opt-out" for every file present on a Web server.

`tdmrep.json` is therefore simply structured as:

```json
[
  {
  "location": "/",
  "tdm-reservation": 1
  }
]
```

> **Note:** Note the brackets at the start and end of the file. They indicate that this is a JSON array, and they are mandatory even if you express only one rule. In this example, the provider has decided not to offer a TDM policy.

**Example 2**

In the following example, a Web server is hosting three groups of files. The rightsholder of the first group of files (PDF documents) wants to express that TDM rights are reserved on these files with no way to acquire a TDM License. The rightsholder of the second group of files (html pages) wants to express that TDM rights are reserved with a TDM Policy. TDM rights are not reserved for all JPEG images contained in the third group.

In this example, the first group is a set of files stored in /directory-a; the second group is stored in /directory-b/html and the third group in /directory-b/images.

`tdmrep.json` is therefore structured as:

```json
[
  {
  "location": "/directory-a/",
  "tdm-reservation": 1
  },
  {
  "location": "/directory-b/html/",
  "tdm-reservation": 1,
  "tdm-policy":"https://provider.com/policies/policy.json"
  },
  {
  "location": "/directory-b/images/*.jpg",
  "tdm-reservation": 0
  }
]
```

### 6.2 TDM Header Field in HTTP Responses

The TDM Header Field is a mechanism for declaring a choice in an HTTP response ([RFC7230]).

`tdm-reservation` and the optional `tdm-policy` are two properties added to the HTTP header of the response to a GET or HEAD request.

> **Note:** This is currently the preferred technique for implementing the protocol, as it is simple and already integrated in the swpawning.ai API.

**Example 3**

In the following example, the rightsholder expresses that TDM rights are reserved on these files with no way to acquire a TDM License. The server returns a `tdm-reservation` header field with value `1`.

```http
HTTP/1.1 200 OK
Date: Wed, 14 Jul 2021 12:07:48 GMT
Content-type: image/jpg
tdm-reservation: 1
```

**Example 4**

In the following example, a TDM License may be acquired. The server returns a `tdm-reservation` header field with value `1` and a `tdm-policy` header field pointing to a TDM Policy.

```http
HTTP/1.1 200 OK
Date: Wed, 14 Jul 2021 12:07:48 GMT
Content-type: text/html
tdm-reservation: 1
tdm-policy: https://provider.com/policies/policy.json
```

### 6.3 TDM Metadata in HTML Content

This technique provides a way to embed the righsholder's choice in html content.

`tdm-reservation` is expressed as value of the `name` attribute of a `meta` element and `tdm-policy` is expressed as value of the `name` attribute of a second `meta` element.

**Example 5**

In the following example, an html document is associated with a TDM Policy:

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="tdm-reservation" content="1">
    <meta name="tdm-policy" content="https://provider.com/policies/policy.json">
    <title>Document title</title>
  </head>
  <body>
    ...
    <!-- body content -->
    ...
  </body>
</html>
```

### 6.4 TDM Metadata in EPUB 2 files

This technique provides a way to embed the rightsholder's choice into an EPUB 2 file.

`tdm:reservation` and the optional `tdm:policy` are two metadata elements added to the metadata section of the EPUB Package Document, using the `<meta>` element and the associated `name` and `content` properties.

These properties cover TDM rights for every resource in the package, and this specification does not cover the definition of specific TDM rights for the different resources present in the package.

**Example 6**

In the following example, the rightsowner signals that he reserves TDM rights on every resource of the EPUB file, but a TDM License may be acquired.

```xml
<package version="2.0" ...>
  <metadata ...>
    <dc:title>Document title</dc:title>
    <meta name="tdm:reservation" content="1" />
    <meta name="tdm:policy" content="https://provider.com/policies/policy.json" />
  </metadata>
</package>
```

### 6.5 TDM Metadata in EPUB 3 files

This technique provides a way to embed the rightsholder's choice into an EPUB 3 file.

`tdm:reservation` and the optional `tdm:policy` are two properties added to the metadata section of the EPUB Package Document, using the `<meta>` element and the associated `property` attribute. They both use the `tdm` prefix, which is a shorthand mapping for the `http://www.w3.org/ns/tdmrep#` URL.

These properties cover TDM rights for every resource in the package, and this specification does not cover the definition of specific TDM rights for the different resources present in the package.

**Example 7**

In the following example, the rightsowner signals that he reserves TDM rights on every resource of the EPUB file, but a TDM License may be acquired.

```xml
<package prefix="tdm: http://www.w3.org/ns/tdmrep#" ...>
  <metadata ...>
    <dc:title>Document title</dc:title>
    <meta property="tdm:reservation">1</meta>
    <meta property="tdm:policy">https://provider.com/policies/policy.json</meta>
  </metadata>
</package>
```

### 6.6 TDM Metadata in PDF files

This technique provides a way to embed the rightsholder's choice into a PDF file.

`tdm:reservation` and the optional `tdm:policy` are two elements added to the XMP metadata section of the PDF. They both use the `tdm` namespace prefix, which is a shorthand mapping for the `http://www.w3.org/ns/tdmrep/` URL.

These properties cover TDM rights for every page in the document.

**Example 8**

In the following example, the rightsowner signals that he reserves TDM rights on the PDF document, but a TDM License may be acquired.

```xml
<rdf:RDF xmlns:rdf=http://www.w3.org/1999/02/22-rdf-syntax-ns#>
<rdf:Description rdf:about=""
  ...
  xmlns:tdm="http://www.w3.org/ns/tdmrep/">
      <tdm:reservation>1</tdm:reservation>
      <tdm:policy>https://publisher.com/policies/policy.json</tdm:policy>
    </rdf:Description>
  </rdf:RDF>
```

> **Note:** A PDF/A validator will raise errors if TDMRep properties are present in the XMP metadata section of a PDF document.

### 6.7 Processing priority

Rightsholders _SHOULD_ only use one of the techniques specified in the previous section. In case TDM rights are expressed using several techniques on a given Web Server, TDM Agents need a way to unambiguously define rightsholder's choices. This is why the following processing rules are specified.

A TDM Agent _MUST_ check the presence of a TDM file on the origin server before it starts scraping the content of the Web server.

> **Note:** A TDM Agent must keep in cache the content of the TDM file, usually as an in-memory object, to optimize further processing.

A TDM Agent _MUST_ check the presence of a TDM Header Field in every http header it gets from fetching a resource on the Web server. The values of `tdm-reservation` and `tdm-policy` found in this header supercede any value inferred from a TDM file on the origin server.

A TDM Agent _MUST_ check the presence of TDM Metadata in every html file fetched from the Web server. The values of `tdm-reservation` and `tdm-policy` found here supercede previous values.

A TDM Agent _MUST_ check the presence of TDM Metadata in every EPUB or PDF file fetched from the Web server. The values of `tdm:reservation` and `tdm:policy` found here supercede previous values.

At every step, the absence of `tdm-reservation` and `tdm-policy` _MUST_ not reset current values.

## 7. Expressing a TDM Policy

Policies are machine-readable structures referenced from the `tdm-policy` property defined in the specification. They provide ways for TDM Actors to contact content rightsholder and they offer details about available TDM licenses. Thus, they facilitate the acquisition of TDM licenses from rightsholders by TDM Actors.

The format of policies defined in this specification is a profile of the Open Digital Rights Language 2.2 [ODRL].

> **Note:** This specification assumes basic knowledge of JSON-LD and the ODRL model and vocabulary.

### 7.1 Specification of the TDM Policy

#### 7.1.1 JSON-LD context and identifier of a Policy

The `@context` of a Policy _MUST_ be an array of two values: `http://www.w3.org/ns/odrl.jsonld` and `http://www.w3.org/ns/tdmrep.jsonld`.

A policy identifier _MUST_ also be added to the policy, expressed as a URI.

> **Note:** It is not required that the policy identifier is dereferencable. Our recommendation is to use the domain name of the Web server, add "/policies/", and add a number to it, just in case you decided later to manage different license policies. An alternative solution is to use as identifier the URL of the Terms of Use of the Web Site, where the TDM policy is described in human language.

**Example 9**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ]
  "uid": "https://provider.com/policies/1",
  ...
}
```

#### 7.1.2 Type of a Policy

The `@type` of a Policy _MUST_ have `Offer` as value.

**Example 10**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "uid": "https://provider.com/policies/1",
  "@type": "Offer",
  ...
}
```

#### 7.1.3 Identification of the profile

A Policy _MUST_ have a `profile` property with value `http://www.w3.org/ns/tdmrep`

**Example 11**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "uid": "https://provider.com/policies/1",
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  ...
}
```

> **Note:** The value of the `profile` property is not dereferencable. This is simply an identifier in the form of a URL.

#### 7.1.4 Assigner

A Policy _MUST_ contain one `assigner` property. The `assigner` property of the Offer _MUST_ use a limited number of vCard properties ([vcard-rdf]):

- "fn": full name of the rightsholder, as a string
- "nickname": acronym of the rightsholder, as a string
- "hasEmail": email address of the rightsholder, as a URI starting with "mailto:"
- "hasAddress": postal address of the righsholder, as an object containing "vcard:street-address", "vcard:postal-code", "vcard:locality" and "vcard:country-name", which have string values
- "hasTelephone": telephone of the rightsholder, as a URI starting with "tel:"
- "hasURL": URL of a Web page containing information about TDM License acquisition.

**Example 12**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "uid": "https://provider.com/policies/1",
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "assigner": {
    "uid": "https://provider.com",
    "vcard:fn": "Provider Name",
    "vcard:nickname": "PRV",
    "vcard:hasEmail": "mailto:[email address omitted]",
    "vcard:hasAddress": {
      "vcard:street-address": "111 Street Address",
      "vcard:postal-code": "5555",
      "vcard:locality": "Espérance",
      "vcard:country-name": "France"
    },
    "vcard:hasTelephone": "tel:+61755555555",
    "vcard:hasURL": "https://provider.com/tdm/licensing.html"
  }
  ...,
}
```

#### 7.1.5 Permissions

A Policy _MUST_ contain one `permission` property, which represents an array of permissions. A Policy _SHOULD_ not contain any `obligation` or `prohibition` property.

##### 7.1.5.1 Expressing the target of a permission

A permission _MAY_ have a `target` property. If present, the `target` property _MUST_ be a URI identifying the collection of resources associated with the permission.

> **Note:** This property is optional. It can be used by a publisher to identify a collection of resources on which a specific permission applies. If present, it should be used by TDM Agents in their messages to publishers.

The target URI is not necessarily dereferenceable, even if it is a URL. Accessing such URL may end with an http error: this is not a processing error.

**Example 13**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  ...
  "permission": [{
    "target": "https://provider.com/research-papers",
    ...
    }
  ]
}
```

###### 7.1.5.1.1 Expressing the action of a permission

The mandatory action of a permission, which is expressed via the `action` property, _MUST_ be the following:

###### 7.1.5.1.1.1 tdm:mine

_Definition_: analyse, via automated analytical technique, text and data in digital form in order to generate information which includes but is not limited to patterns, trends and correlations.

_Label_: Text & Data Mine

_Identifier_: http://www.w3.org/ns/tdmrep#mine

_Included in_: http://www.w3.org/ns/odrl/2/use

**Example 14**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  ...
  "permission": [{
    "action": "tdm:mine"
    }
  ]
}
```

##### 7.1.5.2 Expressing the duty to contact the rightsholder before getting a permission

The duty to obtain verifiable consent before performing TDM on content is expressed by adding an `duty` property to the Policy. The duty is expressed as an `action` property with an `obtainConsent` value.

**Example 15**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  ...
  "permission": [{
      "action": "tdm:mine",
      "duty": [{
        "action": "obtainConsent"
        }
      ]
    }
  ]
}
```

##### 7.1.5.3 Expressing the duty to compensate financially the rightsholder

The duty to compensate financially the mining of content is expressed by adding a `duty` property to the Permission. The duty is expressed as an `action` property with a `compensate` value.

**Example 16**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  ...,
  "permission": [{
      "action": "tdm:mine",
      "duty": [{
        "action": "compensate"
        }
      ]
    }
  ]
}
```

##### 7.1.5.4 Expressing a constraint on the type of usage

The permission to mine content for a given type of usage only is expressed by adding a `constraint` property to the Policy. The usage type is expressed as a `purpose` value on a `leftOperand` property, the `operator` property takes `eq` as value and the `rightOperand` property takes one of the following values:

> **Note:** The following properties, `tdm:research` and `tdm:non-research`, are experimental at this point. They have been discussed in the context of the use of the TDM Reservation Protocol outside Europe, where TDM by scientific research organizations and for research purposes is legally allowed without restriction. They may well be soon replaced by other kinds of constraints of mining purposes.

###### 7.1.5.4.1 tdm:research

_Definition_: designates research purposes.

_Label_: Research purpose

_Identifier_: http://www.w3.org/ns/tdmrep#research

_Included in_: http://www.w3.org/ns/odrl/2/rightOperand

###### 7.1.5.4.2 tdm:non-research

_Definition_: designates non-research purposes, including commercial ones.

_Label_: Non-research purpose

_Identifier_: http://www.w3.org/ns/tdmrep#non-research

_Included in_: http://www.w3.org/ns/odrl/2/rightOperand

**Example 17**

```json
{
  "@context": [
    "http://www.w3.org/ns/odrl.jsonld",
    "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  ...
  "permission": [{
      "action": "tdm:mine",
      "constraint": [{
        "leftOperand": "purpose",
        "operator": "eq",
        "rightOperand": "tdm:research"
        }
      ]
    }
  ]
}
```

### 7.2 Full Examples

_This section is non-normative._

In this example, the rightsholder requires TDM Actors to contact him for obtaining licensing rights. The rightsholder provides detailed contact information using the W3C vCard Ontology.

Important note: TDM Actors which benefit from the Article 3 of the CDSM Directive do not have to comply to this requirement.

**Example 18**

```json
{
    "@context": [
      "http://www.w3.org/ns/odrl.jsonld",
      "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  "assigner": {
    "uid": "https://provider.com",
    "vcard:fn": "Provider",
    "vcard:hasEmail": "mailto:[email address omitted]",
    "vcard:hasAddress": {
      "vcard:street-address": "111 Street Address",
      "vcard:postal-code": "5555",
      "vcard:locality": "Espérance",
      "vcard:country-name": "France"
    },
    "vcard:hasTelephone": "tel:+61755555555",
    "vcard:hasURL": "https://provider.com/tdm/licensing.html"
  },
  "permission": [{
    "action": "tdm:mine",
    "duty": [{
      "action": "obtainConsent"
      }
    ]
  }
]
}
```

> **Note:** There is no mandatory property in the previous example. Just keep the properties you really see as useful. The `vcard:hasURL` property is especially useful if a Web page explains in human language what is the publisher's TDM policy.

In this example, the rightsholder expresses that non-research Actors from any country can mine its content if they agree to pay a fee.

**Example 19**

```json
{
    "@context": [
      "http://www.w3.org/ns/odrl.jsonld",
      "http://www.w3.org/ns/tdmrep.jsonld"
  ],
  "@type": "Offer",
  "profile": "http://www.w3.org/ns/tdmrep",
  "uid": "https://provider.com/policies/1",
  "assigner": {
    "uid": "https://provider.com",
    "vcard:fn": "Provider",
    "vcard:hasEmail": "mailto:[email address omitted]",
  },
  "permission": [{
      "action": "tdm:mine",
      "duty": [{
        "action": "compensate"
        }
      ],
      "constraint": [{
        "leftOperand": "purpose",
        "operator": "eq",
        "rightOperand": "tdm:non-research"
        }
      ]
    }
  ]
}
```

## A. References

### A.1 Normative references

**[ODRL]** [Open Digital Rights Language (ODRL) Version 1.1](https://www.w3.org/TR/odrl). W3C. 19 September 2002. W3C Working Group Note. URL: https://www.w3.org/TR/odrl

**[RFC2119]** [Key words for use in RFCs to Indicate Requirement Levels](https://www.rfc-editor.org/rfc/rfc2119). IETF. March 1997. Best Current Practice. URL: https://www.rfc-editor.org/rfc/rfc2119

**[RFC7230]** [Hypertext Transfer Protocol (HTTP/1.1): Message Syntax and Routing](https://httpwg.org/specs/rfc7230.html). IETF. June 2014. Proposed Standard. URL: https://httpwg.org/specs/rfc7230.html

**[RFC8174]** [Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words](https://www.rfc-editor.org/rfc/rfc8174). IETF. May 2017. Best Current Practice. URL: https://www.rfc-editor.org/rfc/rfc8174

**[vcard-rdf]** [vCard Ontology - for describing People and Organizations](https://www.w3.org/TR/vcard-rdf/). W3C. 22 May 2014. W3C Working Group Note. URL: https://www.w3.org/TR/vcard-rdf/
