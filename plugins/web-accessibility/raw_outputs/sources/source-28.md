# html.spec.whatwg.org

- **URL:** https://html.spec.whatwg.org/multipage/tables.html
- **Citation key:** [html-spec-whatwg2]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl (desktop-browser User-Agent); main content, verbatim, trimmed: kept the 4.9 introduction and sections 4.9.1-4.9.4, 4.9.9-4.9.11 and 4.9.13; cut 4.9.5-4.9.8 (tbody, thead, tfoot, tr) and 4.9.12 (processing model), plus the page navigation and MDN annotation boxes.

---

_Trimmed: this capture keeps the table, caption, colgroup, col, td, th and shared td/th attribute sections plus the examples; sections 4.9.5-4.9.8 (tbody, thead, tfoot, tr) and 4.9.12 (processing model) are cut._

# HTML Standard

### 4.9 Tabular data

#### 4.9.1 The *`table`* element

Element/table

Support in all current engines.

Firefox1+Safari1+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

HTMLTableElement

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

**Categories:
: Flow content.
: Palpable content.

**Contexts in which this element can be used:
: Where flow content is expected.

**Content model:
: In this order: optionally a `caption` element, followed by zero or more `colgroup` elements, followed optionally by a `thead` element, followed by either zero or more `tbody` elements or one or more `tr` elements, followed optionally by a `tfoot` element, optionally intermixed with one or more script-supporting elements.

**Tag omission in text/html:
: Neither tag is omissible.

**Content attributes:
: Global attributes

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default.

**DOM interface:
: ```
[Exposed=Window]
interface *HTMLTableElement* : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions] attribute HTMLTableCaptionElement? caption;
  HTMLTableCaptionElement createCaption();
  [CEReactions] undefined deleteCaption();

  [CEReactions] attribute HTMLTableSectionElement? tHead;
  HTMLTableSectionElement createTHead();
  [CEReactions] undefined deleteTHead();

  [CEReactions] attribute HTMLTableSectionElement? tFoot;
  HTMLTableSectionElement createTFoot();
  [CEReactions] undefined deleteTFoot();

  [SameObject] readonly attribute HTMLCollection tBodies;
  HTMLTableSectionElement createTBody();

  [SameObject] readonly attribute HTMLCollection rows;
  HTMLTableRowElement insertRow(optional long index = -1);
  [CEReactions] undefined deleteRow(long index);

  // also has obsolete members
};
```

****************

The `table` element represents data with more than one dimension, in the form of a table.

The `table` element takes part in the table model. Tables have rows, columns, and cells given by their descendants. The rows and columns form a grid; a table's cells must completely cover that grid without overlap.

Precise rules for determining whether this conformance requirement is met are described in the description of the table model.

Authors are encouraged to provide information describing how to interpret complex tables. Guidance on how to provide such information is given below.

Tables must not be used as layout aids. Historically, some web authors have misused tables in HTML as a way to control their page layout. This usage is non-conforming, because tools attempting to extract tabular data from such documents would obtain very confusing results. In particular, users of accessibility tools like screen readers are likely to find it very difficult to navigate pages with tables used for layout.

There are a variety of alternatives to using HTML tables for layout, such as CSS grid layout, CSS flexible box layout ("flexbox"), CSS multi-column layout, CSS positioning, and the CSS table model. [CSS]

---

Tables can be complicated to understand and navigate. To help users with this, user agents should clearly delineate cells in a table from each other, unless the user agent has classified the table as a (non-conforming) layout table.

Authors and implementers are encouraged to consider using some of the table design techniques described below to make tables easier to navigate for users.

User agents, especially those that do table analysis on arbitrary content, are encouraged to find heuristics to determine which tables actually contain data and which are merely being used for layout. This specification does not define a precise heuristic, but the following are suggested as possible indicators:

| Not a good indicator (both layout and non-layout tables have historically been given this attribute) |
|---|

It is quite possible that the above suggestions are wrong. Implementers are urged to provide feedback elaborating on their experiences with trying to create a layout table detection heuristic.

If a `table` element has a (non-conforming) `summary` attribute, and the user agent has not classified the table as a layout table, the user agent may report the contents of that attribute to the user.

---

**`table.caption [ = value ]`

HTMLTableElement/caption

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+
: Returns the table's `caption` element.

Can be set, to replace the `caption` element.

**`caption = table.createCaption()`

HTMLTableElement/createCaption

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table has a `caption` element, and returns it.

**`table.deleteCaption()`

HTMLTableElement/deleteCaption

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table does not have a `caption` element.

**`table.tHead [ = value ]`

HTMLTableElement/tHead

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+
: Returns the table's `thead` element.

Can be set, to replace the `thead` element. If the new value is not a `thead` element, throws a "`HierarchyRequestError`" `DOMException`.

**`thead = table.createTHead()`

HTMLTableElement/createTHead

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table has a `thead` element, and returns it.

**`table.deleteTHead()`

HTMLTableElement/deleteTHead

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table does not have a `thead` element.

**`table.tFoot [ = value ]`

HTMLTableElement/tFoot

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+
: Returns the table's `tfoot` element.

Can be set, to replace the `tfoot` element. If the new value is not a `tfoot` element, throws a "`HierarchyRequestError`" `DOMException`.

**`tfoot = table.createTFoot()`

HTMLTableElement/createTFoot

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table has a `tfoot` element, and returns it.

**`table.deleteTFoot()`

HTMLTableElement/deleteTFoot

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Ensures the table does not have a `tfoot` element.

**`table.tBodies`

HTMLTableElement/tBodies

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Returns an `HTMLCollection` of the `tbody` elements of the table.

**`tbody = table.createTBody()`

HTMLTableElement/createTBody

Support in all current engines.

Firefox25+Safari6+Chrome20+

---

Opera?Edge79+

---

Edge (Legacy)12+Internet Explorer9+

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android?

: Creates a `tbody` element, inserts it into the table, and returns it.

**`table.rows`

HTMLTableElement/rows

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

: Returns an `HTMLCollection` of the `tr` elements of the table.

**`tr = table.insertRow([ index ])`

HTMLTableElement/insertRow

Support in all current engines.

Firefox1+Safari4+Chrome1+

---

Opera10+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS3+Chrome Android?WebView Android37+Samsung Internet?Opera Android10.1+
: Creates a `tr` element, along with a `tbody` if required, inserts them into the table at the position given by the argument, and returns the `tr`.

The position is relative to the rows in the table. The index −1, which is the default if the argument is omitted, is equivalent to inserting at the end of the table.

If the given position is less than −1 or greater than the number of rows, throws an "`IndexSizeError`" `DOMException`.

**`table.deleteRow(index)`

HTMLTableElement/deleteRow

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+
: Removes the `tr` element with the given position in the table.

The position is relative to the rows in the table. The index −1 is equivalent to deleting the last row of the table.

If the given position is less than −1 or greater than the index of the last row, or if there are no rows, throws an "`IndexSizeError`" `DOMException`.

****

****

**

****

**

****

To *create a table element* given a `table` element tableElement and a string localName, return the result of creating an element given tableElement's node document, localName, and the HTML namespace.

The *`caption`* getter steps are to return the first `caption` element child of this, if any; otherwise null.

The `caption` setter steps are:

1.

Remove the first `caption` element child of this, if any.
2.

If the given value is not null, then insert it as the first node of this.

The *`createCaption()`* method steps are:

1.

If this has a `caption` element child, then return the first such element.
2.

Let caption be the result of creating a table element given this and "`caption`".
3.

Insert caption as the first node of this.
4.

Return caption.

The *`deleteCaption()`* method steps are to remove the first `caption` element child of this, if any.

The *`tHead`* getter steps are to return the first `thead` element child of this, if any; otherwise null.

The `tHead` setter steps are:

1.

If the given value is neither null nor a `thead` element, then throw a "`HierarchyRequestError`" `DOMException`.
2.

Remove the first `thead` element child of this, if any.
3.

If the given value is not null, then insert it immediately before the first element child of this that is neither a `caption` element nor a `colgroup` element, if any; otherwise insert it at the end of this.

The *`createTHead()`* method steps are:

1.

If this has a `thead` element child, then return the first such element.
2.

Let thead be the result of creating a table element given this and "`thead`".
3.

Insert thead immediately before the first element child of this that is neither a `caption` element nor a `colgroup` element, if any; otherwise insert thead at the end of this.
4.

Return thead.

The *`deleteTHead()`* method steps are to remove the first `thead` element child of this, if any.

The *`tFoot`* getter steps are to return the first `tfoot` element child of this, if any; otherwise null.

The `tFoot` setter steps are:

1.

If the given value is neither null nor a `tfoot` element, then throw a "`HierarchyRequestError`" `DOMException`.
2.

Remove the first `tfoot` element child of this, if any.
3.

If the given value is not null, then insert it at the end of this.

The *`createTFoot()`* method steps are:

1.

If this has a `tfoot` element child, then return the first such element.
2.

Let tfoot be the result of creating a table element given this and "`tfoot`".
3.

Insert tfoot at the end of this.
4.

Return tfoot.

The *`deleteTFoot()`* method steps are to remove the first `tfoot` element child of this, if any.

The *`tBodies`* getter steps are to return an `HTMLCollection` rooted at this, whose filter matches only `tbody` elements that are children of this.

The *`createTBody()`* method steps are:

1.

Let tbody be the result of creating a table element given this and "`tbody`".
2.

Insert tbody immediately after the last `tbody` element child of this, if any; otherwise insert tbody at the end of this.
3.

Return tbody.

The *`rows`* getter steps are to return an `HTMLCollection` rooted at this, whose filter matches only `tr` elements that are either children of this, or children of `thead`, `tbody`, or `tfoot` elements that are themselves children of this. The elements in the collection must be ordered such that those elements whose parent is a `thead` are included first, in tree order, followed by those elements whose parent is either this or a `tbody` element, again in tree order, followed finally by those elements whose parent is a `tfoot` element, still in tree order.

The *`insertRow(index)`* method steps are:

1.

If index is less than −1 or greater than the number of elements in the `rows` collection, then throw an "`IndexSizeError`" `DOMException`.
2.

Let tr be the result of creating a table element given this and "`tr`".
3.

If the `rows` collection has zero elements in it, and this has no `tbody` elements in it:

1.

Let tbody be the result of creating a table element given this and "`tbody`".
2.

Append tr to tbody.
3.

Append tbody to this.

4.

Otherwise, if the `rows` collection has zero elements in it, then append tr to the last `tbody` element in this.
5.

Otherwise, if index is −1 or equal to the number of items in the `rows` collection, then append tr to the parent of the last `tr` element in the `rows` collection.
6.

Otherwise, insert tr immediately before the indexth `tr` element in the `rows` collection, in the same parent.
7.

Return tr.

The *`deleteRow(index)`* method steps are:

1.

If index is less than −1 or greater than or equal to the number of elements in the `rows` collection, then throw an "`IndexSizeError`" `DOMException`.
2.

If index is −1, then remove the last element in the `rows` collection from its parent, or do nothing if the `rows` collection is empty.
3.

Otherwise, remove the indexth element in the `rows` collection from its parent.

Here is an example of a table being used to mark up a Sudoku puzzle. Observe the lack of headers, which are not necessary in such a table.

```
<style>
 #sudoku { border-collapse: collapse; border: solid thick; }
 #sudoku colgroup, table#sudoku tbody { border: solid medium; }
 #sudoku td { border: solid thin; height: 1.4em; width: 1.4em; text-align: center; padding: 0; }
</style>
<h1>Today's Sudoku</h1>
<table id="sudoku">
 <colgroup><col><col><col>
 <colgroup><col><col><col>
 <colgroup><col><col><col>
 <tbody>
  <tr> <td> 1 <td>   <td> 3 <td> 6 <td>   <td> 4 <td> 7 <td>   <td> 9
  <tr> <td>   <td> 2 <td>   <td>   <td> 9 <td>   <td>   <td> 1 <td>
  <tr> <td> 7 <td>   <td>   <td>   <td>   <td>   <td>   <td>   <td> 6
 <tbody>
  <tr> <td> 2 <td>   <td> 4 <td>   <td> 3 <td>   <td> 9 <td>   <td> 8
  <tr> <td>   <td>   <td>   <td>   <td>   <td>   <td>   <td>   <td>
  <tr> <td> 5 <td>   <td>   <td> 9 <td>   <td> 7 <td>   <td>   <td> 1
 <tbody>
  <tr> <td> 6 <td>   <td>   <td>   <td> 5 <td>   <td>   <td>   <td> 2
  <tr> <td>   <td>   <td>   <td>   <td> 7 <td>   <td>   <td>   <td>
  <tr> <td> 9 <td>   <td>   <td> 8 <td>   <td> 2 <td>   <td>   <td> 5
</table>
```

##### 4.9.1.1 Techniques for describing tables

For tables that consist of more than just a grid of cells with headers in the first row and headers in the first column, and for any table in general where the reader might have difficulty understanding the content, authors should include explanatory information introducing the table. This information is useful for all users, but is especially useful for users who cannot see the table, e.g. users of screen readers.

Such explanatory information should introduce the purpose of the table, outline its basic cell structure, highlight any trends or patterns, and generally teach the user how to use the table.

For instance, the following table:

*Table caption:* Characteristics with positive and negative sides

| Passing |
|---|

...might benefit from a description explaining the way the table is laid out, something like "Characteristics are given in the second column, with the negative side in the left column and the positive side in the right column".

There are a variety of ways to include this information, such as:

**In prose, surrounding the table
: ```
**<p>In the following table, characteristics are given in the second
column, with the negative side in the left column and the positive
side in the right column.</p>**
<table>
 <caption>Characteristics with positive and negative sides</caption>
 <thead>
  <tr>
   <th id="n"> Negative
   <th> Characteristic
   <th> Positive
 <tbody>
  <tr>
   <td headers="n r1"> Sad
   <th id="r1"> Mood
   <td> Happy
  <tr>
   <td headers="n r2"> Failing
   <th id="r2"> Grade
   <td> Passing
</table>
```

**In the table's `caption`
: ```
<table>
** <caption>
  <strong>Characteristics with positive and negative sides.</strong>
  <p>Characteristics are given in the second column, with the
  negative side in the left column and the positive side in the right
  column.</p>**
 </caption>
 <thead>
  <tr>
   <th id="n"> Negative
   <th> Characteristic
   <th> Positive
 <tbody>
  <tr>
   <td headers="n r1"> Sad
   <th id="r1"> Mood
   <td> Happy
  <tr>
   <td headers="n r2"> Failing
   <th id="r2"> Grade
   <td> Passing
</table>
```

**In the table's `caption`, in a `details` element
: ```
<table>
 <caption>
  <strong>Characteristics with positive and negative sides.</strong>
**  <details>
   <summary>Help</summary>
   <p>Characteristics are given in the second column, with the
   negative side in the left column and the positive side in the right
   column.</p>
  </details>**
 </caption>
 <thead>
  <tr>
   <th id="n"> Negative
   <th> Characteristic
   <th> Positive
 <tbody>
  <tr>
   <td headers="n r1"> Sad
   <th id="r1"> Mood
   <td> Happy
  <tr>
   <td headers="n r2"> Failing
   <th id="r2"> Grade
   <td> Passing
</table>
```

**Next to the table, in the same `figure`
: ```
<figure>
 <figcaption>Characteristics with positive and negative sides</figcaption>
** <p>Characteristics are given in the second column, with the
 negative side in the left column and the positive side in the right
 column.</p>**
 <table>
  <thead>
   <tr>
    <th id="n"> Negative
    <th> Characteristic
    <th> Positive
  <tbody>
   <tr>
    <td headers="n r1"> Sad
    <th id="r1"> Mood
    <td> Happy
   <tr>
    <td headers="n r2"> Failing
    <th id="r2"> Grade
    <td> Passing
 </table>
</figure>
```

**Next to the table, in a `figure`'s `figcaption`
: ```
<figure>
 <figcaption>
  <strong>Characteristics with positive and negative sides</strong>
**  <p>Characteristics are given in the second column, with the
  negative side in the left column and the positive side in the right
  column.</p>**
 </figcaption>
 <table>
  <thead>
   <tr>
    <th id="n"> Negative
    <th> Characteristic
    <th> Positive
  <tbody>
   <tr>
    <td headers="n r1"> Sad
    <th id="r1"> Mood
    <td> Happy
   <tr>
    <td headers="n r2"> Failing
    <th id="r2"> Grade
    <td> Passing
 </table>
</figure>
```

**********

Authors may also use other techniques, or combinations of the above techniques, as appropriate.

The best option, of course, rather than writing a description explaining the way the table is laid out, is to adjust the table such that no explanation is needed.

In the case of the table used in the examples above, a simple rearrangement of the table so that the headers are on the top and left sides removes the need for an explanation as well as removing the need for the use of `headers` attributes:

```
<table>
 <caption>Characteristics with positive and negative sides</caption>
 <thead>
  <tr>
   <th> Characteristic
   <th> Negative
   <th> Positive
 <tbody>
  <tr>
   <th> Mood
   <td> Sad
   <td> Happy
  <tr>
   <th> Grade
   <td> Failing
   <td> Passing
</table>
```

##### 4.9.1.2 Techniques for table design

Good table design is key to making tables more readable and usable.

In visual media, providing column and row borders and alternating row backgrounds can be very effective to make complicated tables more readable.

For tables with large volumes of numeric content, using monospaced fonts can help users see patterns, especially in situations where a user agent does not render the borders. (Unfortunately, for historical reasons, not rendering borders on tables is a common default.)

In speech media, table cells can be distinguished by reporting the corresponding headers before reading the cell's contents, and by allowing users to navigate the table in a grid fashion, rather than serializing the entire contents of the table in source order.

Authors are encouraged to use CSS to achieve these effects.

User agents are encouraged to render tables using these techniques whenever the page does not use CSS and the table is not classified as a layout table.

#### 4.9.2 The *`caption`* element

Element/caption

Support in all current engines.

Firefox1+Safari4+Chrome1+

---

Opera?Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android?

HTMLTableCaptionElement

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

**Categories:
: None.

**Contexts in which this element can be used:
: As the first element child of a `table` element.

**Content model:
: Flow content, but with no descendant `table` elements.

**Tag omission in text/html:
: A `caption` element's end tag can be omitted if the `caption` element is not immediately followed by ASCII whitespace or a comment.

**Content attributes:
: Global attributes

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default.

**DOM interface:
: ```
[Exposed=Window]
interface *HTMLTableCaptionElement* : HTMLElement {
  [HTMLConstructor] constructor();

  // also has obsolete members
};
```

****************

The `caption` element represents the title of the `table` that is its parent, if it has a parent and that is a `table` element.

The `caption` element takes part in the table model.

When a `table` element is the only content in a `figure` element other than the `figcaption`, the `caption` element should be omitted in favor of the `figcaption`.

A caption can introduce context for a table, making it significantly easier to understand.

Consider, for instance, the following table:

| 12 |
|---|

In the abstract, this table is not clear. However, with a caption giving the table's number (for reference in the main prose) and explaining its use, it makes more sense:

```
<caption>
<p>Table 1.
<p>This table shows the total score obtained from rolling two
six-sided dice. The first row represents the value of the first die,
the first column the value of the second die. The total is given in
the cell that corresponds to the values of the two dice.
</caption>
```

This provides the user with more context:

*Table caption:*

Table 1.

This table shows the total score obtained from rolling two six-sided dice. The first row represents the value of the first die, the first column the value of the second die. The total is given in the cell that corresponds to the values of the two dice.

| 12 |
|---|

#### 4.9.3 The *`colgroup`* element

Element/colgroup

Support in all current engines.

Firefox1+Safari4+Chrome1+

---

Opera?Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android?

HTMLTableColElement

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

**Categories:
: None.

**Contexts in which this element can be used:
: As a child of a `table` element, after any `caption` elements and before any `thead`, `tbody`, `tfoot`, and `tr` elements.

**Content model:
: If the `span` attribute is present: Nothing.
: If the `span` attribute is absent: Zero or more `col` and `template` elements.

**Tag omission in text/html:
: A `colgroup` element's start tag can be omitted if the first thing inside the `colgroup` element is a `col` element, and if the element is not immediately preceded by another `colgroup` element whose end tag has been omitted. (It can't be omitted if the element is empty.)
: A `colgroup` element's end tag can be omitted if the `colgroup` element is not immediately followed by ASCII whitespace or a comment.

**Content attributes:
: Global attributes
: `span` — Number of columns spanned by the element

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default with attributes `span`.

**DOM interface:
: ```
[Exposed=Window]
interface *HTMLTableColElement* : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions, Reflect, ReflectDefault=1, ReflectRange=(1, 1000)] attribute unsigned long *span*;

  // also has obsolete members
};
```

****************

The `colgroup` element represents a group of one or more columns in the `table` that is its parent, if it has a parent and that is a `table` element.

If the `colgroup` element contains no `col` elements, then the element may have a *`span`* content attribute specified, whose value must be a valid non-negative integer greater than zero and less than or equal to 1000.

The `colgroup` element and its `span` attribute take part in the table model.

#### 4.9.4 The *`col`* element

Element/col

Support in all current engines.

Firefox1+Safari4+Chrome1+

---

Opera?Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android?

**Categories:
: None.

**Contexts in which this element can be used:
: As a child of a `colgroup` element that doesn't have a `span` attribute.

**Content model:
: Nothing.

**Tag omission in text/html:
: No end tag.

**Content attributes:
: Global attributes
: `span` — Number of columns spanned by the element

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default with attributes `span`.

**DOM interface:
: Uses `HTMLTableColElement`, as defined for `colgroup` elements.****************

If a `col` element has a parent and that is a `colgroup` element that itself has a parent that is a `table` element, then the `col` element represents one or more columns in the column group represented by that `colgroup`.

The element may have a *`span`* content attribute specified, whose value must be a valid non-negative integer greater than zero and less than or equal to 1000.

The `col` element and its `span` attribute take part in the table model.

#### 4.9.9 The *`td`* element

Element/td

Support in all current engines.

Firefox1+Safari1+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

HTMLTableCellElement

Support in all current engines.

Firefox1+Safari3+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet Explorer5.5+

---

Firefox Android?Safari iOS1+Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

**Categories:
: None.

**Contexts in which this element can be used:
: As a child of a `tr` element.

**Content model:
: Flow content.

**Tag omission in text/html:
: A `td` element's end tag can be omitted if the `td` element is immediately followed by a `td` or `th` element, or if there is no more content in the parent element.

**Content attributes:
: Global attributes
: `colspan` — Number of columns that the cell is to span
: `rowspan` — Number of rows that the cell is to span
: `headers` — The header cells for this cell

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default with attributes `colspan`, `headers`, `rowspan`.

**DOM interface:
: ```
[Exposed=Window]
interface *HTMLTableCellElement* : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions, Reflect, ReflectDefault=1, ReflectRange=(1, 1000)] attribute unsigned long *colSpan*;
  [CEReactions, Reflect, ReflectDefault=1, ReflectRange=(0, 65534)] attribute unsigned long *rowSpan*;
  [CEReactions, Reflect] attribute DOMString *headers*;
  readonly attribute long cellIndex;

  [CEReactions] attribute DOMString scope; // only conforming for th elements
  [CEReactions, Reflect] attribute DOMString *abbr*;  // only conforming for th elements

  // also has obsolete members
};
```

The `HTMLTableCellElement` interface is also used for `th` elements.

****************

The `td` element represents a data cell in a table.

The `td` element and its `colspan`, `rowspan`, and `headers` attributes take part in the table model.

User agents, especially in non-visual environments or where displaying the table as a 2D grid is impractical, may give the user context for the cell when rendering the contents of a cell; for instance, giving its position in the table model, or listing the cell's header cells (as determined by the algorithm for assigning header cells). When a cell's header cells are being listed, user agents may use the value of `abbr` attributes on those header cells, if any, instead of the contents of the header cells themselves.

In this example, we see a snippet of a web application consisting of a grid of editable cells (essentially a simple spreadsheet). One of the cells has been configured to show the sum of the cells above it. Three have been marked as headings, which use `th` elements instead of `td` elements. A script would attach event handlers to these elements to maintain the total.

```
<table>
 <tr>
  <th><input value="Name">
  <th><input value="Paid ($)">
 <tr>
  <td><input value="Jeff">
  <td><input value="14">
 <tr>
  <td><input value="Britta">
  <td><input value="9">
 <tr>
  <td><input value="Abed">
  <td><input value="25">
 <tr>
  <td><input value="Shirley">
  <td><input value="2">
 <tr>
  <td><input value="Annie">
  <td><input value="5">
 <tr>
  <td><input value="Troy">
  <td><input value="5">
 <tr>
  <td><input value="Pierce">
  <td><input value="1000">
 <tr>
  <th><input value="Total">
  <td><output value="1060">
</table>
```

#### 4.9.10 The *`th`* element

Element/th

Support in all current engines.

Firefox1+Safari1+Chrome1+

---

Opera12.1+Edge79+

---

Edge (Legacy)12+Internet ExplorerYes

---

Firefox Android?Safari iOS?Chrome Android?WebView Android?Samsung Internet?Opera Android12.1+

**Categories:
: None.

**Contexts in which this element can be used:
: As a child of a `tr` element.

**Content model:
: Flow content, but with no `header`, `footer`, sectioning content, or heading content descendants.

**Tag omission in text/html:
: A `th` element's end tag can be omitted if the `th` element is immediately followed by a `td` or `th` element, or if there is no more content in the parent element.

**Content attributes:
: Global attributes
: `colspan` — Number of columns that the cell is to span
: `rowspan` — Number of rows that the cell is to span
: `headers` — The header cells for this cell
: `scope` — Specifies which cells the header cell applies to
: `abbr` — Alternative label to use for the header cell when referencing the cell in other contexts

**Accessibility considerations:
: For authors.
: For implementers.

**Sanitization:
: Default with attributes `abbr`, `colspan`, `headers`, `rowspan`, `scope`.

**DOM interface:
: Uses `HTMLTableCellElement`, as defined for `td` elements.****************

The `th` element represents a header cell in a table.

The `th` element may have a *`scope`* content attribute specified.

The `scope` attribute is an enumerated attribute with the following keywords and states:

| The header cell applies to all the remaining cells in the column group. |
|---|

The attribute's *missing value default* and *invalid value default* are both the *Auto* state. (In this state the header cell applies to a set of cells selected based on context.)

A `th` element's `scope` attribute must not be in the Row Group state if the element is not anchored in a row group, nor in the Column Group state if the element is not anchored in a column group.

The `th` element may have an *`abbr`* content attribute specified. Its value must be an alternative label for the header cell, to be used when referencing the cell in other contexts (e.g. when describing the header cells that apply to a data cell). It is typically an abbreviated form of the full header cell, but can also be an expansion, or merely a different phrasing.

The `th` element and its `colspan`, `rowspan`, `headers`, and `scope` attributes take part in the table model.

The following example shows how the `scope` attribute's `rowgroup` value affects which data cells a header cell applies to.

Here is a markup fragment showing a table:

```
<table>
 <thead>
  <tr> <th> ID <th> Measurement <th> Average <th> Maximum
 <tbody>
  <tr> <td> <th scope=rowgroup> Cats <td> <td>
  <tr> <td> 93 <th> Legs <td> 3.5 <td> 4
  <tr> <td> 10 <th> Tails <td> 1 <td> 1
 <tbody>
  <tr> <td> <th scope=rowgroup> English speakers <td> <td>
  <tr> <td> 32 <th> Legs <td> 2.67 <td> 4
  <tr> <td> 35 <th> Tails <td> 0.33 <td> 1
</table>
```

This would result in the following table:

| 1 |
|---|

The headers in the first row all apply directly down to the rows in their column.

The headers with a `scope` attribute in the Row Group state apply to all the cells in their row group other than the cells in the first column.

The remaining headers apply just to the cells to the right of them.

#### 4.9.11 Attributes common to `td` and `th` elements

The `td` and `th` elements may have a *`colspan`* content attribute specified, whose value must be a valid non-negative integer greater than zero and less than or equal to 1000.

The `td` and `th` elements may also have a *`rowspan`* content attribute specified, whose value must be a valid non-negative integer less than or equal to 65534. For this attribute, the value zero means that the cell is to span all the remaining rows in the row group.

These attributes give the number of columns and rows respectively that the cell is to span. These attributes must not be used to overlap cells, as described in the description of the table model.

---

The `td` and `th` element may have a *`headers`* content attribute specified. The `headers` attribute, if specified, must contain a string consisting of an unordered set of unique space-separated tokens, none of which are identical to another token and each of which must have the value of an ID of a `th` element taking part in the same table as the `td` or `th` element (as defined by the table model).

A `th` element with ID id is said to be *directly targeted* by all `td` and `th` elements in the same table that have `headers` attributes whose values include as one of their tokens the ID id. A `th` element A is said to be *targeted* by a `th` or `td` element B if either A is *directly targeted* by B or if there exists an element C that is itself *targeted* by the element B and A is *directly targeted* by C.

A `th` element must not be *targeted* by itself.

The `colspan`, `rowspan`, and `headers` attributes take part in the table model.

---

**`cell.cellIndex`
: Returns the position of the cell in the row's `cells` list. This does not necessarily correspond to the x-position of the cell in the table, since earlier cells might cover multiple rows or columns.

Returns −1 if the element isn't in a row.

**

The *`cellIndex`* IDL attribute must, if the element has a parent `tr` element, return the index of the cell's element in the parent element's `cells` collection. If there is no such parent element, then the attribute must return −1.

The *`scope`* IDL attribute must reflect the content attribute of the same name, limited to only known values.

#### 4.9.13 Examples

*This section is non-normative.*

The following shows how one might mark up the bottom part of table 45 of the Smithsonian physical tables, Volume 71:

```
<table>
 <caption>Specification values: <b>Steel</b>, <b>Castings</b>,
 Ann. A.S.T.M. A27-16, Class B;* P max. 0.06; S max. 0.05.</caption>
 <thead>
  <tr>
   <th rowspan=2>Grade.</th>
   <th rowspan=2>Yield Point.</th>
   <th colspan=2>Ultimate tensile strength</th>
   <th rowspan=2>Per cent elong. 50.8&nbsp;mm or 2&nbsp;in.</th>
   <th rowspan=2>Per cent reduct. area.</th>
  </tr>
  <tr>
   <th>kg/mm<sup>2</sup></th>
   <th>lb/in<sup>2</sup></th>
  </tr>
 </thead>
 <tbody>
  <tr>
   <td>Hard</td>
   <td>0.45 ultimate</td>
   <td>56.2</td>
   <td>80,000</td>
   <td>15</td>
   <td>20</td>
  </tr>
  <tr>
   <td>Medium</td>
   <td>0.45 ultimate</td>
   <td>49.2</td>
   <td>70,000</td>
   <td>18</td>
   <td>25</td>
  </tr>
  <tr>
   <td>Soft</td>
   <td>0.45 ultimate</td>
   <td>42.2</td>
   <td>60,000</td>
   <td>22</td>
   <td>30</td>
  </tr>
 </tbody>
</table>
```

This table could look like this:

*Table caption:* Specification values: **Steel**, **Castings**, Ann. A.S.T.M. A27-16, Class B;* P max. 0.06; S max. 0.05.

| 30 |
|---|

---

The following shows how one might mark up the gross margin table on page 46 of Apple, Inc's 10-K filing for fiscal year 2008:

```
<table>
 <thead>
  <tr>
   <th>
   <th>2008
   <th>2007
   <th>2006
 <tbody>
  <tr>
   <th>Net sales
   <td>$ 32,479
   <td>$ 24,006
   <td>$ 19,315
  <tr>
   <th>Cost of sales
   <td>  21,334
   <td>  15,852
   <td>  13,717
 <tbody>
  <tr>
   <th>Gross margin
   <td>$ 11,145
   <td>$  8,154
   <td>$  5,598
 <tfoot>
  <tr>
   <th>Gross margin percentage
   <td>34.3%
   <td>34.0%
   <td>29.0%
</table>
```

This table could look like this:

| 29.0% |
|---|

---

The following shows how one might mark up the operating expenses table from lower on the same page of that document:

```
<table>
 <colgroup> <col>
 <colgroup> <col> <col> <col>
 <thead>
  <tr> <th> <th>2008 <th>2007 <th>2006
 <tbody>
  <tr> <th scope=rowgroup> Research and development
       <td> $ 1,109 <td> $ 782 <td> $ 712
  <tr> <th scope=row> Percentage of net sales
       <td> 3.4% <td> 3.3% <td> 3.7%
 <tbody>
  <tr> <th scope=rowgroup> Selling, general, and administrative
       <td> $ 3,761 <td> $ 2,963 <td> $ 2,433
  <tr> <th scope=row> Percentage of net sales
       <td> 11.6% <td> 12.3% <td> 12.6%
</table>
```

This table could look like this:

| 12.6% |
|---|
