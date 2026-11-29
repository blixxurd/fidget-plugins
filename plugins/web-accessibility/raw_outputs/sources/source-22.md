# html.spec.whatwg.org

- **URL:** https://html.spec.whatwg.org/multipage/grouping-content.html
- **Citation key:** [html-spec-whatwg1]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim, excerpted

---

**Cut:** the full section runs about 8,400 words. Kept verbatim: the 4.4 introduction, 4.4.5 to 4.4.8 (ol, ul, menu, li) and 4.4.14 to 4.4.16 (main, search, div); 4.4.14 holds the quoted main-element rules. Cut: 4.4.1 to 4.4.4 (p, hr, pre, blockquote) and 4.4.9 to 4.4.13 (dl, dt, dd, figure, figcaption). Browser-support annotations and the page navigation are dropped.

### 4.4 Grouping content

_[4.4.1 to 4.4.4 (p, hr, pre, blockquote) cut.]_

#### 4.4.5 The _`ol`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: If the element's children include at least one `li` element: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected.

**[Content model](dom.html#concept-element-content-model):**
: Zero or more `li` and [script-supporting](dom.html#script-supporting-elements-2) elements.

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)
: `reversed` — Number the list backwards
: `start` — Starting value of the list
: `type` — Kind of list marker

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-ol).
: [For implementers](https://w3c.github.io/html-aam/#el-ol).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default) with attributes `reversed`, `start`, `type`.

**[DOM interface](dom.html#concept-element-dom):**
:  

```
[Exposed=Window]
interface HTMLOListElement : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions, Reflect] attribute boolean reversed;
  [CEReactions, Reflect, ReflectDefault=1] attribute long start;
  [CEReactions, Reflect] attribute DOMString type;

  // also has obsolete members
};
```

The `ol` element [represents](dom.html#represents) a list of items, where the items have been intentionally ordered, such that changing the order would change the meaning of the document.

The items of the list are the `li` element child nodes of the `ol` element, in [tree order](https://dom.spec.whatwg.org/#concept-tree-order).

The _`reversed`_ attribute is a [boolean attribute](common-microsyntaxes.html#boolean-attribute). If present, it indicates that the list is a descending list (..., 3, 2, 1). If the attribute is omitted, the list is an ascending list (1, 2, 3, ...).

The _`start`_ attribute, if present, must be a [valid integer](common-microsyntaxes.html#valid-integer). It is used to determine the starting value of the list.

An `ol` element has a _starting value_, which is an integer determined as follows:

1. If the `ol` element has a `start` attribute:

1. Let parsed be the result of [parsing the value of the attribute as an integer](common-microsyntaxes.html#rules-for-parsing-integers).
2. If parsed is not an error, then return parsed.

2. If the `ol` element has a `reversed` attribute, then return the number of owned `li` elements.
3. Return 1.

The _`type`_ attribute can be used to specify the kind of marker to use in the list, in the cases where that matters (e.g. because items are to be [referenced](dom.html#referenced) by their number/letter). The attribute, if specified, must have a value that is [identical to](https://infra.spec.whatwg.org/#string-is) one of the characters given in the first cell of one of the rows of the following table. The `type` attribute represents the state given in the cell in the second column of the row whose first cell matches the attribute's value; if none of the cells match, or if the attribute is omitted, then the attribute represents the decimal state.

| Keyword | State | Description | Examples for values 1-3 and 3999-4001 |
|---|---|---|---|
| _`1`_ (U+0031) | _decimal_ | Decimal numbers | 1. | 2. | 3. | ... | 3999. | 4000. | 4001. | ... |
| _`a`_ (U+0061) | _lower-alpha_ | Lowercase latin alphabet | a. | b. | c. | ... | ewu. | ewv. | eww. | ... |
| _`A`_ (U+0041) | _upper-alpha_ | Uppercase latin alphabet | A. | B. | C. | ... | EWU. | EWV. | EWW. | ... |
| _`i`_ (U+0069) | _lower-roman_ | Lowercase roman numerals | i. | ii. | iii. | ... | mmmcmxcix. | i̅v̅. | i̅v̅i. | ... |
| _`I`_ (U+0049) | _upper-roman_ | Uppercase roman numerals | I. | II. | III. | ... | MMMCMXCIX. | I̅V̅. | I̅V̅I. | ... |

User agents should render the items of the list in a manner consistent with the state of the `type` attribute of the `ol` element. Numbers less than or equal to zero should always use the decimal system regardless of the `type` attribute.

For CSS user agents, a mapping for this attribute to the ['list-style-type'](https://drafts.csswg.org/css-lists/#propdef-list-style-type) CSS property is given [in the Rendering section](rendering.html#decohints) (the mapping is straightforward: the states above have the same names as their corresponding CSS values).

It is possible to redefine the default CSS list styles used to implement this attribute in CSS user agents; doing so will affect how list items are rendered.

Due to [ReflectDefault](common-dom-interfaces.html#xattr-reflectdefault) the `start` IDL attribute does not necessarily match the list's starting value, in cases where the `start` content attribute is omitted and the `reversed` content attribute is specified.

The following markup shows a list where the order matters, and where the `ol` element is therefore appropriate. Compare this list to the equivalent list in the `ul` section to see an example of the same items using the `ul` element.

```
<p>I have lived in the following countries (given in the order of when
I first lived there):</p>
<ol>
 <li>Switzerland
 <li>United Kingdom
 <li>United States
 <li>Norway
</ol>
```

Note how changing the order of the list changes the meaning of the document. In the following example, changing the relative order of the first two items has changed the birthplace of the author:

```
<p>I have lived in the following countries (given in the order of when
I first lived there):</p>
<ol>
 <li>United Kingdom
 <li>Switzerland
 <li>United States
 <li>Norway
</ol>
```

#### 4.4.6 The _`ul`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: If the element's children include at least one `li` element: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected.

**[Content model](dom.html#concept-element-content-model):**
: Zero or more `li` and [script-supporting](dom.html#script-supporting-elements-2) elements.

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-ul).
: [For implementers](https://w3c.github.io/html-aam/#el-ul).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default).

**[DOM interface](dom.html#concept-element-dom):**
:  

```
[Exposed=Window]
interface HTMLUListElement : HTMLElement {
  [HTMLConstructor] constructor();

  // also has obsolete members
};
```

The `ul` element [represents](dom.html#represents) a list of items, where the order of the items is not important — that is, where changing the order would not materially change the meaning of the document.

The items of the list are the `li` element child nodes of the `ul` element.

The following markup shows a list where the order does not matter, and where the `ul` element is therefore appropriate. Compare this list to the equivalent list in the `ol` section to see an example of the same items using the `ol` element.

```
<p>I have lived in the following countries:</p>
<ul>
 <li>Norway
 <li>Switzerland
 <li>United Kingdom
 <li>United States
</ul>
```

Note that changing the order of the list does not change the meaning of the document. The items in the snippet above are given in alphabetical order, but in the snippet below they are given in order of the size of their current account balance in 2007, without changing the meaning of the document whatsoever:

```
<p>I have lived in the following countries:</p>
<ul>
 <li>Switzerland
 <li>Norway
 <li>United Kingdom
 <li>United States
</ul>
```

#### 4.4.7 The _`menu`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: If the element's children include at least one `li` element: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected.

**[Content model](dom.html#concept-element-content-model):**
: Zero or more `li` and [script-supporting](dom.html#script-supporting-elements-2) elements.

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-menu).
: [For implementers](https://w3c.github.io/html-aam/#el-menu).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default).

**[DOM interface](dom.html#concept-element-dom):**
:  

```
[Exposed=Window]
interface HTMLMenuElement : HTMLElement {
  [HTMLConstructor] constructor();

  // also has obsolete members
};
```

The `menu` element [represents](dom.html#represents) a toolbar consisting of its contents, in the form of an unordered list of items (represented by `li` elements), each of which represents a command that the user can perform or activate.

The `menu` element is simply a semantic alternative to `ul` to express an unordered list of commands (a "toolbar").

In this example, a text-editing application uses a `menu` element to provide a series of editing commands:

```
<menu>
 <li><button onclick="copy()"><img src="copy.svg" alt="Copy"></button></li>
 <li><button onclick="cut()"><img src="cut.svg" alt="Cut"></button></li>
 <li><button onclick="paste()"><img src="paste.svg" alt="Paste"></button></li>
</menu>
```

Note that the styling to make this look like a conventional toolbar menu is up to the application.

#### 4.4.8 The _`li`_ element

**[Categories](dom.html#concept-element-categories):**
: None.

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Inside `ol` elements.
: Inside `ul` elements.
: Inside `menu` elements.

**[Content model](dom.html#concept-element-content-model):**
: [Flow content](dom.html#flow-content-2).

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: An `li` element's [end tag](syntax.html#syntax-end-tag) can be omitted if the `li` element is immediately followed by another `li` element or if there is no more content in the parent element.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)
: If the element is not a child of an `ul` or `menu` element: `value` — Ordinal value of the list item

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-li).
: [For implementers](https://w3c.github.io/html-aam/#el-li).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default) with attributes `value`.

**[DOM interface](dom.html#concept-element-dom):**
:  

```
[Exposed=Window]
interface HTMLLIElement : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions, Reflect] attribute long value;

  // also has obsolete members
};
```

The `li` element [represents](dom.html#represents) a list item. If its parent element is an `ol`, `ul`, or `menu` element, then the element is an item of the parent element's list, as defined for those elements. Otherwise, the list item has no defined list-related relationship to any other `li` element.

The _`value`_ attribute, if present, must be a [valid integer](common-microsyntaxes.html#valid-integer). It is used to determine the ordinal value of the list item, when the `li`'s list owner is an `ol` element.

---

Any element whose [computed value](https://drafts.csswg.org/css-cascade/#computed-value) of ['display'](https://drafts.csswg.org/css2/#display-prop) is 'list-item' has a _list owner_, which is determined as follows:

1. If the element is not [being rendered](rendering.html#being-rendered), return null; the element has no list owner.

2. Let ancestor be the element's parent.
3. If the element has an `ol`, `ul`, or `menu` ancestor, set ancestor to the closest such ancestor element.
4. Return the closest inclusive ancestor of ancestor that produces a [CSS box](https://drafts.csswg.org/css-display/#css-box).

Such an element will always exist, as at the very least the [document element](https://dom.spec.whatwg.org/#document-element) will always produce a [CSS box](https://drafts.csswg.org/css-display/#css-box).

To determine the _ordinal value_ of each element owned by a given list owner owner, perform the following steps:

1. Let i be 1.
2. If owner is an `ol` element, let numbering be owner's starting value. Otherwise, let numbering be 1.
3. _Loop_: If i is greater than the number of list items that owner owns, then return; all of owner's owned list items have been assigned ordinal values.
4. Let item be the ith of owner's owned list items, in [tree order](https://dom.spec.whatwg.org/#concept-tree-order).

5. If item is an `li` element that has a `value` attribute:

1. Let parsed be the result of [parsing the value of the attribute as an integer](common-microsyntaxes.html#rules-for-parsing-integers).
2. If parsed is not an error, then set numbering to parsed.

6. The ordinal value of item is numbering.
7. If owner is an `ol` element, and owner has a `reversed` attribute, decrement numbering by 1; otherwise, increment numbering by 1.
8. Increment i by 1.
9. Go to the step labeled _loop_.

---

The element's `value` IDL attribute does not directly correspond to its ordinal value; it simply [reflects](common-dom-interfaces.html#reflect) the content attribute. For example, given this list:

```
<ol>
 <li>Item 1
 <li value="3">Item 3
 <li>Item 4
</ol>
```

The ordinal values are 1, 3, and 4, whereas the `value` IDL attributes return 0, 3, 0 on getting.

The following example, the top ten movies are listed (in reverse order). Note the way the list is given a title by using a `figure` element and its `figcaption` element.

```
<figure>
 <figcaption>The top 10 movies of all time</figcaption>
 <ol>
  <li value="10"><cite>Josie and the Pussycats</cite>, 2001</li>
  <li value="9"><cite lang="sh">Црна мачка, бели мачор</cite>, 1998</li>
  <li value="8"><cite>A Bug's Life</cite>, 1998</li>
  <li value="7"><cite>Toy Story</cite>, 1995</li>
  <li value="6"><cite>Monsters, Inc</cite>, 2001</li>
  <li value="5"><cite>Cars</cite>, 2006</li>
  <li value="4"><cite>Toy Story 2</cite>, 1999</li>
  <li value="3"><cite>Finding Nemo</cite>, 2003</li>
  <li value="2"><cite>The Incredibles</cite>, 2004</li>
  <li value="1"><cite>Ratatouille</cite>, 2007</li>
 </ol>
</figure>
```

The markup could also be written as follows, using the `reversed` attribute on the `ol` element:

```
<figure>
 <figcaption>The top 10 movies of all time</figcaption>
 <ol reversed>
  <li><cite>Josie and the Pussycats</cite>, 2001</li>
  <li><cite lang="sh">Црна мачка, бели мачор</cite>, 1998</li>
  <li><cite>A Bug's Life</cite>, 1998</li>
  <li><cite>Toy Story</cite>, 1995</li>
  <li><cite>Monsters, Inc</cite>, 2001</li>
  <li><cite>Cars</cite>, 2006</li>
  <li><cite>Toy Story 2</cite>, 1999</li>
  <li><cite>Finding Nemo</cite>, 2003</li>
  <li><cite>The Incredibles</cite>, 2004</li>
  <li><cite>Ratatouille</cite>, 2007</li>
 </ol>
</figure>
```

While it is conforming to include heading elements (e.g. [`h1`](sections.html#the-h1,-h2,-h3,-h4,-h5,-and-h6-elements)) inside `li` elements, it likely does not convey the semantics that the author intended. A heading starts a new section, so a heading in a list implicitly splits the list into spanning multiple sections.

_[4.4.9 to 4.4.13 (dl, dt, dd, figure, figcaption) cut.]_

#### 4.4.14 The _`main`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected, but only if it is a hierarchically correct `main` element.

**[Content model](dom.html#concept-element-content-model):**
: [Flow content](dom.html#flow-content-2).

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-main).
: [For implementers](https://w3c.github.io/html-aam/#el-main).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default).

**[DOM interface](dom.html#concept-element-dom):**
: Uses [`HTMLElement`](dom.html#htmlelement).

The `main` element [represents](dom.html#represents) the dominant contents of the document.

A document must not have more than one `main` element that does not have the [`hidden`](interaction.html#attr-hidden) attribute specified.

A _hierarchically correct `main` element_ is one whose ancestor elements are limited to [`html`](semantics.html#the-html-element), [`body`](sections.html#the-body-element), `div`, [`form`](forms.html#the-form-element) without an [accessible name](https://w3c.github.io/accname/#dfn-accessible-name), and [autonomous custom elements](custom-elements.html#autonomous-custom-element). Each `main` element must be a hierarchically correct `main` element.

In this example, the author has used a presentation where each component of the page is rendered in a box. To wrap the main content of the page (as opposed to the header, the footer, the navigation bar, and a sidebar), the `main` element is used.

```
<!DOCTYPE html>
<html lang="en">
<title>RPG System 17</title>
<style>
 header, nav, aside, main, footer {
   margin: 0.5em; border: thin solid; padding: 0.5em;
   background: #EFF; color: black; box-shadow: 0 0 0.25em #033;
 }
 h1, h2, p { margin: 0; }
 nav, main { float: left; }
 aside { float: right; }
 footer { clear: both; }
</style>
<header>
 <h1>System Eighteen</h1>
</header>
<nav>
 <a href="../16/">← System 17</a>
 <a href="../18/">RPXIX →</a>
</nav>
<aside>
 <p>This system has no HP mechanic, so there's no healing.
</aside>
<main>
 <h2>Character creation</h2>
 <p>Attributes (magic, strength, agility) are purchased at the cost of one point per level.</p>
 <h2>Rolls</h2>
 <p>Each encounter, roll the dice for all your skills. If you roll more than the opponent, you win.</p>
</main>
<footer>
 <p>Copyright © 2013
</footer>
</html>
```

In the following example, multiple `main` elements are used and script is used to make navigation work without a server roundtrip and to set the [`hidden`](interaction.html#attr-hidden) attribute on those that are not current:

```
<!doctype html>
<html lang=en-CA>
<meta charset=utf-8>
<title> … </title>
<link rel=stylesheet href=spa.css>
<script src=spa.js async></script>
<nav>
 <a href=/>Home</a>
 <a href=/about>About</a>
 <a href=/contact>Contact</a>
</nav>
<main>
 <h1>Home</h1>
 …
</main>
<main hidden>
 <h1>About</h1>
 …
</main>
<main hidden>
 <h1>Contact</h1>
 …
</main>
<footer>Made with ❤️ by <a href=https://example.com/>Example 👻</a>.</footer>
```

#### 4.4.15 The _`search`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected.

**[Content model](dom.html#concept-element-content-model):**
: [Flow content](dom.html#flow-content-2).

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-search).
: [For implementers](https://w3c.github.io/html-aam/#el-search).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default).

**[DOM interface](dom.html#concept-element-dom):**
: Uses [`HTMLElement`](dom.html#htmlelement).

The `search` element [represents](dom.html#represents) a part of a document or application that contains a set of form controls or other content related to performing a search or filtering operation. This could be a search of the web site or application; a way of searching or filtering search results on the current web page; or a global or Internet-wide search function.

It's not appropriate to use the `search` element just for presenting search results, though suggestions and links as part of "quick search" results can be included as part of a search feature. Rather, a returned web page of search results would instead be expected to be presented as part of the main content of that web page.

In the following example, the author is including a search form within the [`header`](sections.html#the-header-element) of the web page:

```
<header>
  <h1><a href="/">My fancy blog</a></h1>
  ...
  <search>
    <form action="search.php">
      <label for="query">Find an article</label>
      <input id="query" name="q" type="search">
      <button type="submit">Go!</button>
    </form>
  </search>
</header>
```

In this example, the author has implemented their web application's search functionality entirely with JavaScript. There is no use of the [`form`](forms.html#the-form-element) element to perform server-side submission, but the containing `search` element semantically identifies the purpose of the descendant content as representing search capabilities.

```
<search>
  <label>
    Find and filter your query
    <input type="search" id="query">
  </label>
  <label>
    <input type="checkbox" id="exact-only">
    Exact matches only
  </label>

  <section>
    <h3>Results found:</h3>
    <ul id="results">
      <li>
        <p><a href="services/consulting">Consulting services</a></p>
        <p>
          Find out how can we help you improve your business with our integrated consultants, Bob and Bob.
        </p>
      </li>
      ...
    </ul>
    <!--
      when a query returns or filters out all results
      render the no results message here
    -->
    <output id="no-results"></output>
  </section>
</search>
```

In the following example, the page has two search features. The first is located in the web page's [`header`](sections.html#the-header-element) and serves as a global mechanism to search the web site's content. Its purpose is indicated by its specified [`title`](semantics.html#the-title-element) attribute. The second is included as part of the main content of the page, as it represents a mechanism to search and filter the content of the current page. It contains a heading to indicate its purpose.

```
<body>
  <header>
    ...
    <search title="Website">
      ...
    </search>
  </header>
  <main>
    <h1>Hotels near your location</h1>
     <search>
       <h2>Filter results</h2>
       ...
     </search>
     <article>
      <!-- search result content -->
    </article>
  </main>
</body>
```

#### 4.4.16 The _`div`_ element

**[Categories](dom.html#concept-element-categories):**
: [Flow content](dom.html#flow-content-2).
: [Palpable content](dom.html#palpable-content-2).

**[Contexts in which this element can be used](dom.html#concept-element-contexts):**
: Where [flow content](dom.html#flow-content-2) is expected.
: As a child of a `dl` element.
: As a descendant of an [`option`](form-elements.html#the-option-element) element, an [`optgroup`](form-elements.html#the-optgroup-element) element, or a [`select`](form-elements.html#the-select-element) element.

**[Content model](dom.html#concept-element-content-model):**
: If the element is a child of a `dl` element: One or more `dt` elements followed by one or more `dd` elements, optionally intermixed with [script-supporting elements](dom.html#script-supporting-elements-2).
: Otherwise, if the element is a descendant of an [`option`](form-elements.html#the-option-element) element, an [`optgroup`](form-elements.html#the-optgroup-element) element, or a [`select`](form-elements.html#the-select-element) element: [transparent](dom.html#transparent).
: Otherwise: [flow content](dom.html#flow-content-2).

**[Tag omission in text/html](dom.html#concept-element-tag-omission):**
: Neither tag is omissible.

**[Content attributes](dom.html#concept-element-attributes):**
: [Global attributes](dom.html#global-attributes)

**[Accessibility considerations](dom.html#concept-element-accessibility-considerations):**
: [For authors](https://w3c.github.io/html-aria/#el-div).
: [For implementers](https://w3c.github.io/html-aam/#el-div).

**[Sanitization](dom.html#concept-element-sanitization):**
: [Default](dynamic-markup-insertion.html#sanitizer-category-default).

**[DOM interface](dom.html#concept-element-dom):**
:  

```
[Exposed=Window]
interface HTMLDivElement : HTMLElement {
  [HTMLConstructor] constructor();

  // also has obsolete members
};
```

The `div` element has no special meaning at all. It [represents](dom.html#represents) its children. It can be used with the [`class`](dom.html#classes), [`lang`](dom.html#attr-lang), and [`title`](dom.html#attr-title) attributes to mark up semantics common to a group of consecutive elements. It can also be used in a `dl` element, wrapping groups of `dt` and `dd` elements.

Authors are strongly encouraged to view the `div` element as an element of last resort, for when no other element is suitable. Use of more appropriate elements instead of the `div` element leads to better accessibility for readers and easier maintainability for authors.

For example, a blog post would be marked up using [`article`](sections.html#the-article-element), a chapter using [`section`](sections.html#the-section-element), a page's navigation aids using [`nav`](sections.html#the-nav-element), and a group of form controls using [`fieldset`](form-elements.html#the-fieldset-element).

On the other hand, `div` elements can be useful for stylistic purposes or to wrap multiple paragraphs within a section that are all to be annotated in a similar way. In the following example, we see `div` elements used as a way to set the language of two paragraphs at once, instead of setting the language on the two paragraph elements separately:

```
<article lang="en-US">
 <h1>My use of language and my cats</h1>
 <p>My cat's behavior hasn't changed much since her absence, except
 that she plays her new physique to the neighbors regularly, in an
 attempt to get pets.</p>
 <div lang="en-GB">
  <p>My other cat, coloured black and white, is a sweetie. He followed
  us to the pool today, walking down the pavement with us. Yesterday
  he apparently visited our neighbours. I wonder if he recognises that
  their flat is a mirror image of ours.</p>
  <p>Hm, I just noticed that in the last paragraph I used British
  English. But I'm supposed to write in American English. So I
  shouldn't say "pavement" or "flat" or "colour"...</p>
 </div>
 <p>I should say "sidewalk" and "apartment" and "color"!</p>
</article>
```
