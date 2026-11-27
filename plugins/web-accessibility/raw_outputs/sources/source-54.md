# html.spec.whatwg.org

- **URL:** https://html.spec.whatwg.org/multipage/interaction.html
- **Citation key:** [html-spec-whatwg3]
- **Quality:** primary
- **Angle/theme:** Keyboard, focus & pointer targets
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); excerpt, verbatim

---

_Note: this is a single, very long spec page (6 User interaction). Kept: 6.3 Inert subtrees (with 6.3.1 and 6.3.2), 6.6 Focus intro (6.6.1) and 6.6.3 The tabindex attribute. Cut: 6.1-6.2, 6.4-6.5, 6.6.2 and 6.6.4-6.6.7, 6.7-6.10, and the inline browser-support panels._

### 6.3 Inert subtrees

See also `inert` for an explanation of the attribute of the same name.

A node (in particular elements and text nodes) can be *inert*. When a node is inert:

- Hit-testing must act as if the 'pointer-events' CSS property were set to 'none'.

- Text selection functionality must act as if the 'user-select' CSS property were set to 'none'.

- If it is editable, the node behaves as if it were non-editable.

- The user agent should ignore the node for the purposes of find-in-page.

Inert nodes generally cannot be focused, and user agents do not expose the inert nodes to accessibility APIs or assistive technologies. Inert nodes that are commands will become inoperable to users, in the manner described above.

User agents may allow the user to override the restrictions on find-in-page and text selection, however.

By default, a node is not inert.

#### 6.3.1 Modal dialogs and inert subtrees

A `Document` document is *blocked by a modal dialog* subject if subject is the topmost `dialog` element in document's top layer. While document is so blocked, every node that is connected to document, with the exception of the subject element and its flat tree descendants, must become inert.

subject can additionally become inert via the `inert` attribute, but only if specified on subject itself (i.e., subject escapes inertness of ancestors); subject's flat tree descendants can become inert in a similar fashion.

The `dialog` element's `showModal()` method causes this mechanism to trigger, by adding the `dialog` element to its node document's top layer.

#### 6.3.2 The *`inert`* attribute


The `inert` attribute is a boolean attribute that indicates, by its presence, that the element and all its flat tree descendants which don't otherwise escape inertness (such as modal dialogs) are to be made inert by the user agent.

An inert subtree should not contain any content or controls which are critical to understanding or using aspects of the page which are not in the inert state. Content in an inert subtree will not be perceivable by all users, or interactive. Authors should not specify elements as inert unless the content they represent are also visually obscured in some way. In most cases, authors should not specify the `inert` attribute on individual form controls. In these instances, the `disabled` attribute is probably more appropriate.

The following example shows how to mark partially loaded content, visually obscured by a "loading" message, as inert.

```
<section aria-labelledby=s1>
  <h3 id=s1>Population by City</h3>
  <div class=container>
    <div class=loading><p>Loading...</p></div>
    <div inert>
      <form>
        <fieldset>
          <legend>Date range</legend>
          <div>
            <label for=start>Start</label>
            <input type=date id=start>
          </div>
          <div>
            <label for=end>End</label>
            <input type=date id=end>
          </div>
          <div>
            <button>Apply</button>
          </div>
        </fieldset>
      </form>
      <table>
        <caption>From 20-- to 20--</caption>
        <thead>
          <tr>
            <th>City</th>
            <th>State</th>
            <th>20-- Population</th>
            <th>20-- Population</th>
            <th>Percentage change</th>
          </tr>
        </thead>
        <tbody>
          <!-- ... -->
        </tbody>
      </table>
    </div>
  </div>
</section>
```

[Image: Screenshot of Population by City content with an overlaid loading message which visually obscures the form controls and data table which have not fully rendered, and thus are in the inert state.]

The "loading" overlay obscures the inert content, making it visually apparent that the inert content is not presently accessible. Notice that the heading and "loading" text are not descendants of the element with the `inert` attribute. This will ensure this text is accessible to all users, while the inert content cannot be interacted with by anyone.

By default, there is no persistent visual indication of an element or its subtree being inert. Appropriate visual styles for such content is often context-dependent. For instance, an inert off-screen navigation panel would not require a default style, as its off-screen position visually obscures the content. Similarly, a modal `dialog` element's backdrop will serve as the means to visually obscure the inert content of the web page, rather than styling the inert content specifically.

However, for many other situations authors are strongly encouraged to clearly mark what parts of their document are active and which are inert, to avoid user confusion. In particular, it is worth remembering that not all users can see all parts of a page at once; for example, users of screen readers, users on small devices or with magnifiers, and even users using particularly small windows might not be able to see the active part of a page and might get frustrated if inert sections are not obviously inert.

### 6.6 Focus

#### 6.6.1 Introduction

*This section is non-normative.*

An HTML user interface typically consists of multiple interactive widgets, such as form controls, scrollable regions, links, dialog boxes, browser tabs, and so forth. These widgets form a hierarchy, with some (e.g. browser tabs, dialog boxes) containing others (e.g. links, form controls).

When interacting with an interface using a keyboard, key input is channeled from the system, through the hierarchy of interactive widgets, to an active widget, which is said to be focused.

Consider an HTML application running in a browser tab running in a graphical environment. Suppose this application had a page with some text controls and links, and was currently showing a modal dialog, which itself had a text control and a button.

The hierarchy of focusable widgets, in this scenario, would include the browser window, which would have, amongst its children, the browser tab containing the HTML application. The tab itself would have as its children the various links and text controls, as well as the dialog. The dialog itself would have as its children the text control and the button.

If the widget with focus in this example was the text control in the dialog box, then key input would be channeled from the graphical system to ① the web browser, then to ② the tab, then to ③ the dialog, and finally to ④ the text control.

Keyboard *events* are always targeted at this focused element.

#### 6.6.3 The `tabindex` attribute


The *`tabindex`* content attribute allows authors to make an element and regions that have the element as its DOM anchor be focusable areas, allow or prevent them from being sequentially focusable, and determine their relative ordering for sequential focus navigation.

The name "tab index" comes from the common use of the Tab key to navigate through the focusable elements. The term "tabbing" refers to moving forward through sequentially focusable focusable areas.

The `tabindex` attribute, if specified, must have a value that is a valid integer. Positive numbers specify the relative position of the element's focusable areas in the sequential focus navigation order, and negative numbers indicate that the control is not sequentially focusable.

Developers should use caution when using values other than 0 or −1 for their `tabindex` attributes as this is complicated to do correctly.

The following provides a non-normative summary of the behaviors of the possible `tabindex` attribute values. The below processing model gives the more precise rules.

**omitted (or non-integer values)**

The user agent will decide whether the element is focusable, and if it is, whether it is sequentially focusable or click focusable (or both).

**−1 (or other negative integer values)**

Causes the element to be focusable, and indicates that the author would prefer the element to be click focusable but not sequentially focusable. The user agent might ignore this preference for click and sequential focusability, e.g., for specific element types according to platform conventions, or for keyboard-only users.

**0**

Causes the element to be focusable, and indicates that the author would prefer the element to be both click focusable and sequentially focusable. The user agent might ignore this preference for click and sequential focusability.

**positive integer values**

Behaves the same as 0, but in addition creates a relative ordering within a tabindex-ordered focus navigation scope, so that elements with higher `tabindex` attribute value come later.

Note that the `tabindex` attribute cannot be used to make an element non-focusable. The only way a page author can do that is by disabling the element, or making it inert.

---

The *tabindex value* of an element is the value of its `tabindex` attribute, parsed using the rules for parsing integers. If parsing fails or the attribute is not specified, then the tabindex value is null.

The tabindex value of a focusable area is the tabindex value of its DOM anchor.

The tabindex value of an element must be interpreted as follows:

**If the value is null**

The user agent should follow platform conventions to determine if the element should be considered as a focusable area and if so, whether the element and any focusable areas that have the element as their DOM anchor are sequentially focusable, and if so, what their relative position in their tabindex-ordered focus navigation scope is to be. If the element is a focus navigation scope owner, it must be included in its tabindex-ordered focus navigation scope even if it is not a focusable area.

The relative ordering within a tabindex-ordered focus navigation scope for elements and focusable areas that belong to the same focus navigation scope and whose tabindex value is null should be in shadow-including tree order.

Modulo platform conventions, it is suggested that the following elements should be considered as focusable areas and be sequentially focusable:

- `a` elements that have an `href` attribute
- `button` elements
- `input` elements whose `type` attribute are not in the Hidden state
- `select` elements
- `textarea` elements
- `summary` elements that are the first `summary` element child of a `details` element
- Elements with a `draggable` attribute set, if that would enable the user agent to allow the user to begin drag operations for those elements without the use of a pointing device
- Editing hosts
- Navigable containers

**If the value is a negative integer**

The user agent must consider the element as a focusable area, but should omit the element from any tabindex-ordered focus navigation scope.

One valid reason to ignore the requirement that sequential focus navigation not allow the author to lead to the element would be if the user's only mechanism for moving the focus is sequential focus navigation. For instance, a keyboard-only user would be unable to click on a text control with a negative `tabindex`, so that user's user agent would be well justified in allowing the user to tab to the control regardless.

**If the value is a zero**

The user agent must allow the element to be considered as a focusable area and should allow the element and any focusable areas that have the element as their DOM anchor to be sequentially focusable.

The relative ordering within a tabindex-ordered focus navigation scope for elements and focusable areas that belong to the same focus navigation scope and whose tabindex value is zero should be in shadow-including tree order.

**If the value is greater than zero**

The user agent must allow the element to be considered as a focusable area and should allow the element and any focusable areas that have the element as their DOM anchor to be sequentially focusable, and should place the element — referenced as candidate below — and the aforementioned focusable areas in the tabindex-ordered focus navigation scope where the element is a part of so that, relative to other elements and focusable areas that belong to the same focus navigation scope, they are:

- before any focusable area whose DOM anchor is an element whose `tabindex` attribute has been omitted or whose value, when parsed, returns an error,
- before any focusable area whose DOM anchor is an element whose `tabindex` attribute has a value less than or equal to zero,
- after any focusable area whose DOM anchor is an element whose `tabindex` attribute has a value greater than zero but less than the value of the `tabindex` attribute on candidate,
- after any focusable area whose DOM anchor is an element whose `tabindex` attribute has a value equal to the value of the `tabindex` attribute on candidate but that is located earlier than candidate in shadow-including tree order,
- before any focusable area whose DOM anchor is an element whose `tabindex` attribute has a value equal to the value of the `tabindex` attribute on candidate but that is located later than candidate in shadow-including tree order, and
- before any focusable area whose DOM anchor is an element whose `tabindex` attribute has a value greater than the value of the `tabindex` attribute on candidate.


The *`tabIndex`* getter steps are:

1. Let attribute be this's `tabindex` attribute.

2. If attribute is not null:

  1. Let parsedValue be the result of integer parsing attribute's value.

  2. If parsedValue is not an error and is within the `long` range, then return parsedValue.

3. Return 0 if this is an `a`, `area`, `button`, `frame`, `iframe`, `input`, `object`, `select`, `textarea`, or SVG `a` element, or MathML `a` element, or is a `summary` element that is a summary for its parent details; otherwise −1.

The varying default value based on element type is a historical artifact.
