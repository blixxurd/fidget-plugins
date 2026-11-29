# html.spec.whatwg.org

- **URL:** https://html.spec.whatwg.org/multipage/interactive-elements.html
- **Citation key:** [html-spec-whatwg4]
- **Quality:** primary
- **Angle/theme:** Keyboard, focus & pointer targets
- **Retrieval:** Fetched 2026-11-27 with curl (Safari desktop User-Agent); main content, verbatim, converted from HTML to Markdown; trimmed to the cited section, see the cut note below

---

_Cut note: the page holds all of section 4.11 Interactive elements (about 7,300 words). Kept 4.11.4 The dialog element and 4.11.5 Dialog light dismiss, which hold the quote the claims rely on; cut 4.11 intro, 4.11.1 details, 4.11.2 summary and 4.11.3 Commands. Browser-support annotation boxes dropped._

#### 4.11.4 The *`dialog`* element

**Categories:**

Flow content.

**Contexts in which this element can be used:**

Where flow content is expected.

**Content model:**

Flow content.

**Tag omission in text/html:**

Neither tag is omissible.

**Content attributes:**

Global attributes

`closedby` — Which user actions will close the dialog

`open` — Whether the dialog box is showing

**Accessibility considerations:**

For authors.

For implementers.

**Sanitization:**

Uncategorized.

**DOM interface:**

```
[Exposed=Window]
interface HTMLDialogElement : HTMLElement {
  [HTMLConstructor] constructor();

  [CEReactions, Reflect] attribute boolean open;
  attribute DOMString returnValue;
  [CEReactions, ReflectSetter] attribute DOMString closedBy;
  [CEReactions] undefined show();
  [CEReactions] undefined showModal();
  [CEReactions] undefined close(optional DOMString returnValue);
  [CEReactions] undefined requestClose(optional DOMString returnValue);
};
```

The `dialog` element represents a transitory part of an application, in the form of a small window ("dialog box"), which the user interacts with to perform a task or gather information. Once the user is done, the dialog can be automatically closed by the application, or manually closed by the user.

Especially for modal dialogs, which are a familiar pattern across all types of applications, authors should work to ensure that dialogs in their web applications behave in a way that is familiar to users of non-web applications.

As with all HTML elements, it is not conforming to use the `dialog` element when attempting to represent another type of control. For example, context menus, tooltips, and popup listboxes are not dialog boxes, so abusing the `dialog` element to implement these patterns is incorrect.

An important part of user-facing dialog behavior is the placement of initial focus. The dialog focusing steps attempt to pick a good candidate for initial focus when a dialog is shown, but might not be a substitute for authors carefully thinking through the correct choice to match user expectations for a specific dialog. As such, authors should use the `autofocus` attribute on the descendant element of the dialog that the user is expected to immediately interact with after the dialog opens. If there is no such element, then authors should use the `autofocus` attribute on the `dialog` element itself.

In the following example, a dialog is used for editing the details of a product in an inventory management web application.

```
<dialog>
  <label>Product Number <input type="text" readonly></label>
  <label>Product Name <input type="text" autofocus></label>
</dialog>
```

If the `autofocus` attribute was not present, the Product Number field would have been focused by the dialog focusing steps. Although that is reasonable behavior, the author determined that the more relevant field to focus was the Product Name field, as the Product Number field is readonly and expects no user input. So, the author used autofocus to override the default.

Even if the author wants to focus the Product Number field by default, they are best off explicitly specifying that by using autofocus on that `input` element. This makes the intent obvious to future readers of the code, and ensures the code stays robust in the face of future updates. (For example, if another developer added a close button, and positioned it in the node tree before the Product Number field).

Another important aspect of user behavior is whether dialogs are scrollable or not. In some cases, overflow (and thus scrollability) cannot be avoided, e.g., when it is caused by the user's high text zoom settings. But in general, scrollable dialogs are not expected by users. Adding large text nodes directly to dialog elements is particularly bad as this is likely to cause the dialog element itself to overflow. Authors are best off avoiding them.

The following terms of service dialog respects the above suggestions.

```
<dialog style="height: 80vh;">
  <div style="overflow: auto; height: 60vh;" autofocus>
    <p>By placing an order via this Web site on the first day of the fourth month of the year
    2010 Anno Domini, you agree to grant Us a non-transferable option to claim, for now and for
    ever more, your immortal soul.</p>
    <p>Should We wish to exercise this option, you agree to surrender your immortal soul,
    and any claim you may have on it, within 5 (five) working days of receiving written
    notification from  this site or one of its duly authorized minions.</p>
    <!-- ... etc., with many more <p> elements ... -->
  </div>
  <form method="dialog">
    <button type="submit" value="agree">Agree</button>
    <button type="submit" value="disagree">Disagree</button>
  </form>
</dialog>
```

Note how the dialog focusing steps would have picked the scrollable `div` element by default, but similarly to the previous example, we have placed `autofocus` on the `div` so as to be more explicit and robust against future changes.

In contrast, if the `p` elements expressing the terms of service did not have such a wrapper `div` element, then the `dialog` itself would become scrollable, violating the above advice. Furthermore, in the absence of any `autofocus` attribute, such a markup pattern would have violated the above advice and tripped up the dialog focusing steps's default behavior, and caused focus to jump to the Agree `button`, which is a bad user experience.

This dialog box has some small print. The `strong` element is used to draw the user's attention to the more important part.

```
<dialog>
 <h1>Add to Wallet</h1>
 <p><strong><label for=amt>How many gold coins do you want to add to your wallet?</label></strong></p>
 <p><input id=amt name=amt type=number min=0 step=0.01 value=100></p>
 <p><small>You add coins at your own risk.</small></p>
 <p><label><input name=round type=checkbox> Only add perfectly round coins</label></p>
 <p><input type=button onclick="submit()" value="Add Coins"></p>
</dialog>
```

---

The *`open`* attribute is a boolean attribute. When specified, it indicates that the `dialog` element is active and that the user can interact with it.

The *`closedby`* content attribute is an enumerated attribute with the following keywords and states:

| Keyword | State | Brief description |
|---|---|---|
| *`any`* | *Any* | Close requests or clicks outside close the dialog. |
| *`closerequest`* | *Close Request* | Close requests close the dialog. |
| *`none`* | *None* | No user actions automatically close the dialog. |

The `closedby` attribute's *invalid value default* and *missing value default* are both the *Auto* state.

The Auto state behaves as Close Request state when the `dialog` was shown using its `showModal()` method; otherwise the None state.

A `dialog` element without an `open` attribute specified should not be shown to the user. This requirement may be implemented indirectly through the style layer. For example, user agents that support the suggested default rendering implement this requirement using the CSS rules described in the Rendering section.

Removing the `open` attribute will usually hide the dialog. However, doing so has a number of strange additional consequences:

- The `close` event will not be fired.

- The `close()` method, and any close requests, will no longer be able to close the dialog.

- If the dialog was shown using its `showModal()` method, the `Document` will still be blocked.

For these reasons, it is generally better to never remove the `open` attribute manually. Instead, use the `requestClose()` or `close()` methods to close the dialog, or the `hidden` attribute to hide it.

The `tabindex` attribute must not be specified on `dialog` elements.

---

**`*dialog*.show()`**

Displays the `dialog` element.

**`*dialog*.showModal()`**

Displays the `dialog` element and makes it the top-most modal dialog.

This method honors the `autofocus` attribute.

**`*dialog*.close([ *result* ])`**

Closes the `dialog` element.

The argument, if provided, provides a return value.

**`*dialog*.requestClose([ *result* ])`**

Acts as if a close request was sent targeting *dialog*, by first firing a `cancel` event, and if that event is not canceled with `preventDefault()`, proceeding to close the *dialog* in the same way as the `close()` method (including firing a `close` event).

This is a helper utility that can be used to consolidate cancelation and closing logic into the `cancel` and `close` event handlers, by having all non-close request closing affordances call this method.

Note that this method ignores the `closedby` attribute: that is, even if `closedby` is set to "`none`", the same behavior will apply.

The argument, if provided, provides a return value.

**`*dialog*.returnValue [ = *result* ]`**

Returns the `dialog`'s return value.

Can be set, to update the return value.

The *`show()`* method steps are:

1. If this has an `open` attribute and is modal of this is false, then return.

2. If this has an `open` attribute, then throw an "`InvalidStateError`" `DOMException`.

3. If the result of firing an event named `beforetoggle`, using `ToggleEvent`, with the `cancelable` attribute initialized to true, the `oldState` attribute initialized to "`closed`", and the `newState` attribute initialized to "`open`" at this is false, then return.

4. If this has an `open` attribute, then return.

5. Queue a dialog toggle event task given this, "`closed`", "`open`", and null.

6. Add an `open` attribute to this, whose value is the empty string.

7. Set this's previously focused element to the focused element.

8. Let *document* be this's node document.

9. Let *hideUntil* be the result of running topmost popover ancestor given this, null, and false.

10. Run hide popovers until given *document*, *hideUntil*, false, and true.

11. Run the dialog focusing steps given this.

The *`showModal()`* method steps are to show a modal dialog given this and null.

The *`close(*returnValue*)`* method steps are:

1. If *returnValue* is not given, then set it to null.

2. Close the dialog this with *returnValue* and null.

The *`requestClose(*returnValue*)`* method steps are:

1. If *returnValue* is not given, then set it to null.

2. Request to close the dialog this with *returnValue* and null.

We use show/close as the verbs for `dialog` elements, as opposed to verb pairs that are more commonly thought of as antonyms such as show/hide or open/close, due to the following constraints:

- Hiding a dialog is different from closing one. Closing a dialog gives it a return value, fires an event, unblocks the page for other dialogs, and so on. Whereas hiding a dialog is a purely visual property, and is something you can already do with the `hidden` attribute or by removing the `open` attribute. (See also the note above about removing the `open` attribute, and how hiding the dialog in that way is generally not desired.)

- Showing a dialog is different from opening one. Opening a dialog consists of creating and showing that dialog (similar to how `window.open()` both creates and shows a new window). Whereas showing the dialog is the process of taking a `dialog` element that is already in the DOM, and making it interactive and visible to the user.

- If we were to have a `dialog.open()` method despite the above, it would conflict with the `dialog.open` property.

Furthermore, a survey of many other UI frameworks contemporary to the original design of the `dialog` element made it clear that the show/close verb pair was reasonably common.

In summary, it turns out that the implications of certain verbs, and how they are used in technology contexts, mean that paired actions such as showing and closing a dialog are not always expressible as antonyms.

The *`returnValue`* IDL attribute, on getting, must return the last value to which it was set. On setting, it must be set to the new value. When the element is created, it must be set to the empty string.

The *`closedBy`* getter steps are to return the keyword corresponding to the computed closed-by state given this.

---

Each `Document` has a *dialog pointerdown target*, which is an HTML dialog element or null, initially null.

Each HTML element has a *previously focused element* which is null or an element, and it is initially null. When `showModal()` and `show()` are called, this element is set to the currently focused element before running the dialog focusing steps. Elements with the `popover` attribute set this element to the currently focused element during the show popover algorithm.

Each `dialog` element has a *dialog toggle task tracker*, which is a toggle task tracker or null, initially null.

Each `dialog` element has a *close watcher*, which is a close watcher or null, initially null.

Each `dialog` element has a *request close return value*, which is a string or null, initially null.

Each `dialog` element has a *request close source element*, which is an `Element` or null, initially null.

Each `dialog` element has an *enable close watcher for request close* boolean, initially false.

`dialog`'s enable close watcher for request close is used to force enable the dialog's close watcher while requesting to close it. A dialog whose computed closed-by state is the None state would otherwise have a disabled close watcher.

Each `dialog` element has an *is modal* boolean, initially false.

---

The `dialog` HTML element insertion steps, given *insertedNode*, are:

1. If *insertedNode*'s node document is not fully active, then return.

2. If *insertedNode* has an `open` attribute and is connected, then run the dialog setup steps given *insertedNode*.

The `dialog` HTML element removing steps, given *removedNode*, *isSubtreeRoot*, and *oldAncestor* are:

1. If *removedNode* has an `open` attribute, then run the dialog cleanup steps given *removedNode*.

2. If *removedNode*'s node document's top layer contains *removedNode*, then remove an element from the top layer immediately given *removedNode*.

3. Set is modal of *removedNode* to false.

The `dialog` HTML element attribute change steps, given *element*, *localName*, *oldValue*, and *value*, are:

1. If *localName* is not `open`, then return.

2. If *value* is null and *oldValue* is not null, then run the dialog cleanup steps given *element*.

3. If *value* is not null, *oldValue* is null, *element* is connected, and *element*'s node document is fully active, then run the dialog setup steps given *element*.

The dialog setup steps establish a close watcher, so they only run for connected elements whose node document is fully active. The dialog cleanup steps need no such guards.

To *show a modal dialog* given a `dialog` element *subject* and an `Element` or null *source*:

1. If *subject* has an `open` attribute and is modal of *subject* is true, then return.

2. If *subject* has an `open` attribute, then throw an "`InvalidStateError`" `DOMException`.

3. If *subject*'s node document is not fully active, then throw an "`InvalidStateError`" `DOMException`.

4. If *subject* is not connected, then throw an "`InvalidStateError`" `DOMException`.

5. If *subject* is in the popover showing state, then throw an "`InvalidStateError`" `DOMException`.

6. If the result of firing an event named `beforetoggle`, using `ToggleEvent`, with the `cancelable` attribute initialized to true, the `oldState` attribute initialized to "`closed`", the `newState` attribute initialized to "`open`", and the `source` attribute initialized to *source* at *subject* is false, then return.

7. If *subject* has an `open` attribute, then return.

8. If *subject* is not connected, then return.

9. If *subject* is in the popover showing state, then return.

10. Queue a dialog toggle event task given *subject*, "`closed`", "`open`", and *source*.

11. Add an `open` attribute to *subject*, whose value is the empty string.

12. Assert: *subject*'s close watcher is not null.

13. Set is modal of *subject* to true.

14. Set *subject*'s node document to be blocked by the modal dialog *subject*.

    This will cause the focused area of the document to become inert (unless that currently focused area is a shadow-including descendant of *subject*). In such cases, the focused area of the document will soon be reset to the viewport. In a couple steps we will attempt to find a better candidate to focus.

15. If *subject*'s node document's top layer does not already contain *subject*, then add an element to the top layer given *subject*.

16. Set *subject*'s previously focused element to the focused element.

17. Let *document* be *subject*'s node document.

18. Let *hideUntil* be the result of running topmost popover ancestor given *subject*, null, and false.

19. Run hide popovers until given *document*, *hideUntil*, false, and true.

20. Run the dialog focusing steps given *subject*.

To *set the dialog close watcher*, given a `dialog` element *dialog*:

1. Assert: *dialog*'s close watcher is null.

2. Assert: *dialog* has an `open` attribute and *dialog*'s node document is fully active.

3. Set *dialog*'s close watcher to the result of establishing a close watcher given *dialog*'s relevant global object, with:

   - *cancelAction* given *canPreventClose* being to return the result of firing an event named `cancel` at *dialog*, with the `cancelable` attribute initialized to *canPreventClose*.

   - *closeAction* being to close the dialog given *dialog*, *dialog*'s request close return value, and *dialog*'s request close source element.

   - *getEnabledState* being to return true if *dialog*'s enable close watcher for request close is true or *dialog*'s computed closed-by state is not None; otherwise false.

The is valid command steps for `dialog` elements, given a `command` attribute *command*, are:

1. If *command* is in the Close state, the Request Close state, or the Show Modal state, then return true.

2. Return false.

The command steps for `dialog` elements, given an element *element*, an element *source*, and a `command` attribute *command*, are:

1. If *element* is in the popover showing state, then return.

2. If *command* is in the Close state and *element* has an `open` attribute, then close the dialog *element* with *source*'s optional value and *source*.

3. If *command* is in the Request Close state and *element* has an `open` attribute, then request to close the dialog *element* with *source*'s optional value and *source*.

4. If *command* is the Show Modal state and *element* does not have an `open` attribute, then show a modal dialog given *element* and *source*.

The following buttons use `commandfor` to open and close a "confirm" `dialog` as modal when activated:

```
<button type=button
        commandfor="the-dialog"
        command="show-modal">
 Delete
</button>
<dialog id="the-dialog">
 <form action="/delete" method="POST">
  <button type="submit">
   Delete
  </button>
  <button commandfor="the-dialog"
          command="close">
   Cancel
  </button>
 </form>
</dialog>
    
```

When a `dialog` element *subject* is to be *closed*, with null or a string *result* and an `Element` or null *source*, run these steps:

1. If *subject* does not have an `open` attribute, then return.

2. Fire an event named `beforetoggle`, using `ToggleEvent`, with the `oldState` attribute initialized to "`open`", the `newState` attribute initialized to "`closed`", and the `source` attribute initialized to *source* at *subject*.

3. If *subject* does not have an `open` attribute, then return.

4. Queue a dialog toggle event task given *subject*, "`open`", "`closed`", and *source*.

5. Remove *subject*'s `open` attribute.

6. If is modal of *subject* is true, then request an element to be removed from the top layer given *subject*.

7. Let *wasModal* be the value of *subject*'s is modal flag.

8. Set is modal of *subject* to false.

9. If *result* is not null, then set *subject*'s `returnValue` attribute to *result*.

10. Set *subject*'s request close return value to null.

11. Set *subject*'s request close source element to null.

12. If *subject*'s previously focused element is not null:

    1. Let *element* be *subject*'s previously focused element.

    2. Set *subject*'s previously focused element to null.

    3. If *subject*'s node document's focused area of the document's DOM anchor is a shadow-including inclusive descendant of *subject*, or *wasModal* is true, then run the focusing steps for *element*; the viewport should not be scrolled by doing this step.

13. Queue an element task on the user interaction task source given the *subject* element to fire an event named `close` at *subject*.

To *request to close* `dialog` element *subject*, given null or a string *returnValue* and null or an `Element` *source*:

1. If *subject* does not have an `open` attribute, then return.

2. If *subject* is not connected or *subject*'s node document is not fully active, then return.

3. Assert: *subject*'s close watcher is not null.

4. Set *subject*'s enable close watcher for request close to true.

5. Set *subject*'s request close return value to *returnValue*.

6. Set *subject*'s request close source element to *source*.

7. Request to close *subject*'s close watcher with false.

8. Set *subject*'s enable close watcher for request close to false.

To *queue a dialog toggle event task* given a `dialog` element *element*, a string *oldState*, a string *newState*, and an `Element` or null *source*:

1. If *element*'s dialog toggle task tracker is not null:

   1. Set *oldState* to *element*'s dialog toggle task tracker's old state.

   2. Remove *element*'s dialog toggle task tracker's task from its task queue.

   3. Set *element*'s dialog toggle task tracker to null.

2. Queue an element task given the DOM manipulation task source and *element* to run the following steps:

   1. Fire an event named `toggle` at *element*, using `ToggleEvent`, with the `oldState` attribute initialized to *oldState*, the `newState` attribute initialized to *newState*, and the `source` attribute initialized to *source*.

   2. Set *element*'s dialog toggle task tracker to null.

3. Set *element*'s dialog toggle task tracker to a struct with task set to the just-queued task and old state set to *oldState*.

To retrieve a dialog's *computed closed-by state*, given a `dialog` *dialog*:

1. If the state of *dialog*'s `closedby` attribute is Auto:

   1. If *dialog*'s is modal is true, then return Close Request.

   2. Return None.

2. Return the state of *dialog*'s `closedby` attribute.

The *dialog focusing steps*, given a `dialog` element *subject*, are as follows:

1. If the allow focus steps given *subject*'s node document return false, then return.

2. Let *control* be null.

3. If *subject* has the `autofocus` attribute, then set *control* to *subject*.

4. If *control* is null, then set *control* to the focus delegate of *subject*.

5. If *control* is null, then set *control* to *subject*.

6. Run the focusing steps for *control*.

   If *control* is not focusable, this will do nothing. This would only happen if subject had no focus delegate, and the user agent decided that `dialog` elements were not generally focusable. In that case, any earlier modifications to the focused area of the document will apply.

7. Let *topDocument* be *control*'s node navigable's top-level traversable's active document.

8. If *control*'s node document's origin is not the same as the origin of *topDocument*, then return.

9. Empty *topDocument*'s autofocus candidates.

10. Set *topDocument*'s autofocus processed flag to true.

The *dialog setup steps*, given a `dialog` element *subject*, are as follows:

1. Assert: *subject* has an `open` attribute.

2. Assert: *subject* is connected.

3. Assert: *subject*'s node document's open dialogs list does not contain *subject*.

4. Add *subject* to *subject*'s node document's open dialogs list.

5. Set the dialog close watcher with *subject*.

The *dialog cleanup steps*, given a `dialog` element *subject*, are as follows:

1. Remove *subject* from *subject*'s node document's open dialogs list.

2. If *subject*'s close watcher is not null:

   1. Destroy *subject*'s close watcher.

   2. Set *subject*'s close watcher to null.

#### 4.11.5 *Dialog light dismiss*

"Light dismiss" means that clicking outside of a `dialog` element whose `closedby` attribute is in the Any state will close the `dialog` element. This is in addition to how such `dialog`s respond to close requests.

To *light dismiss open dialogs*, given a `PointerEvent` *event*:

1. Assert: *event*'s `isTrusted` attribute is true.

2. Let *document* be *event*'s target's node document.

3. If *document*'s open dialogs list is empty, then return.

4. Let *ancestor* be the result of running nearest clicked dialog given *event*.

5. If *event*'s `type` is "`pointerdown`", then set *document*'s dialog pointerdown target to *ancestor*.

6. If *event*'s `type` is "`pointerup`":

   1. Let *sameTarget* be true if *ancestor* is *document*'s dialog pointerdown target.

   2. Set *document*'s dialog pointerdown target to null.

   3. If *sameTarget* is false, then return.

   4. Let *topmostDialog* be the last element of *document*'s open dialogs list.

   5. If *ancestor* is *topmostDialog*, then return.

   6. If *topmostDialog*'s computed closed-by state is not Any, then return.

   7. Assert: *topmostDialog*'s close watcher is not null.

   8. Request to close *topmostDialog*'s close watcher with false.

To *run light dismiss activities*, given a `PointerEvent` *event*:

1. Run light dismiss open popovers with *event*.

2. Run light dismiss open dialogs with *event*.

Run light dismiss activities will be called by the Pointer Events spec when the user clicks or touches anywhere on the page.

To find the *nearest clicked dialog*, given a `PointerEvent` *event*:

1. Let *target* be *event*'s target.

2. If *target* is a `dialog` element, *target* has an `open` attribute, *target*'s is modal is true, and *event*'s `clientX` and `clientY` are outside the bounds of *target*, then return null.

   The check for `clientX` and `clientY` is because a pointer event that hits the `::backdrop` pseudo element of a dialog will result in *event* having a target of the dialog element itself.

3. Let *currentNode* be *target*.

4. While *currentNode* is not null:

   1. If *currentNode* is a `dialog` element and *currentNode* has an `open` attribute, then return *currentNode*.

   2. Set *currentNode* to *currentNode*'s parent in the flat tree.

5. Return null.
