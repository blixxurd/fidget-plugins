# w3.org

- **URL:** https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- **Citation key:** [w358]
- **Quality:** primary
- **Angle/theme:** Color, contrast, text resizing, reflow & motion
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); main content, verbatim, trimmed (see note below)

---

> **Trimmed:** the page runs past 8,000 words. Cut from this copy: the "Examples" section (passing and failing user interface component examples, pie chart and infographic examples) and the "Key Terms" glossary. Everything else, including the Intent section that holds the quotes the claims rely on, is verbatim.

# Understanding [SC 1.4.11](https://w3.org/TR/WCAG22#non-text-contrast) Non-text Contrast (Level AA)

## In Brief

**Goal**
: Important visual information meets the same minimum contrast required for larger text.

**What to do**
: Ensure meaningful visual cues achieve 3:1 against the background.

**Why it's important**
: Some people cannot see elements with low contrast.

## Success Criterion (SC)

The visual presentation of the following have a contrast ratio of at least 3:1 against adjacent color(s):

**User Interface Components**
: Visual information required to identify user interface components and states, except for inactive components or where the appearance of the component is determined by the user agent and not modified by the author;

**Graphical Objects**
: Parts of graphics required to understand the content, except when a particular presentation of graphics is essential to the information being conveyed.

## Intent

The intent of this success criterion is to ensure that user interface components (i.e., controls) and meaningful graphics are distinguishable by people with moderately low vision. The requirements and rationale are similar to those for large text in [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum). Note that this requirement does not apply to _inactive_ user interface components.

Low contrast controls are more difficult to perceive, and may be completely missed by people with a visual impairment. Similarly, if a graphic is needed to understand the content or functionality of the web page then it should be perceivable by people with low vision or other impairments without the need for contrast-enhancing assistive technology.

Note

The 3:1 contrast ratios referenced in this success criterion is intended to be treated as threshold values. When comparing the computed contrast ratio to the success criterion ratio, the computed values should not be rounded (e.g. 2.999:1 would not meet the 3:1 threshold).

Note

Because authors do not have control over user settings for font smoothing and anti-aliasing, when evaluating this Success Criterion, refer to the colors obtained from the user agent, or the underlying markup and stylesheets, rather than the non-text elements as presented on screen.

Due to anti-aliasing, particularly thin lines and shapes of non-text elements may be rendered by user agents with a much fainter color than the actual color defined in the underlying CSS. This can lead to situations where non-text elements have a contrast ratio that nominally passes the Success Criterion, but have a much lower contrast in practice. Although not normatively required, in these cases authors are encouraged to avoid particularly thin lines and shapes, or to use a combination of colors that exceeds the normative requirements of this success criterion.

### User Interface Components

Unless the control is _inactive_, any visual information provided that is necessary for a user to identify that a control is present and how to operate it must have a minimum 3:1 contrast ratio with the adjacent colors. Also, any visual information necessary to indicate state, such as whether a component is selected or focused must also ensure that the information used to identify the control in that state has a minimum 3:1 contrast ratio.

This success criterion does not require that changes in color that differentiate between states of an individual component meet the 3:1 contrast ratio when they do not appear next to each other. For example, there is not a new requirement that visited links contrast with the default color, or that mouse hover indicators contrast with the default state. However, the component must not lose contrast with the adjacent colors, and non-text indicators such as the check in a checkbox, or an arrow graphic indicating a menu is selected or open must have sufficient contrast to the adjacent colors.

#### Boundaries

This success criterion does not require that controls have a visual boundary indicating the hit area. If a control has visible content (such as text or a sufficiently contrasting icon), which helps users identify the presence of the control, then a border or other indication of the overall boundary of the hit area is not required, as is therefore not subject to non-text contrast requirements. Having a visual boundary indicating the hit area is only required when there is no other visual way to identify the presence of the control – and in those cases, the boundary must have sufficient non-text contrast in order to pass this success criterion.

Note

Even when a control does not need to have a visual boundary indicating its hit area, it will still need to have a sufficiently contrasting focus indication.

Note

While not normatively required, authors are still encouraged to delineate the boundary of all controls, even those that have visible content, to aid people with cognitive disabilities in the recognition of controls and the completion of activities.

Figure 1. **Pass:** A button without a visual boundary – the button's text is sufficient to indicate the presence of the control. The same button, when focused, still has a sufficiently contrasting focus indicator (grey `#949494` against white, with a contrast ratio of 3:1).

#### Adjacent colors

For user interface components 'adjacent colors' means the colors adjacent to the component. For example, if an input has a white internal background, dark border, and white external background the 'adjacent color' to the component would be the white external background.

Figure 2. **Pass:** A standard text input with a grey border (`#767676`) and white adjacent color outside the component

If components use several colors, any color which does not interfere with identifying the component can be ignored for the purpose of measuring contrast ratio. For example, a 3D drop-shadow on an input, or a dark border line between contrasting backgrounds is considered to be subsumed into the color closest in brightness (perceived luminance).

The following example shows an input that has a light background on the inside and a dark background around it. The input also has a dark grey border which is considered to be subsumed into the dark background. The border does not interfere with identifying the component, so the contrast ratio is taken between the white background and dark blue background.

Figure 3. **Pass:** The contrast of the input background (white) and color adjacent to the control (dark blue `#003366`) is sufficient. There is also a border (silver) on the component that is not required to contrast with either.

For visual information required to identify a state, such as the check in a checkbox or the thumb of a slider, that part might be within the component so the adjacent color might be another part of the component.

Figure 4. **Pass:** A customized checkbox with light grey check (`#E5E5E5`), which has a contrast ratio of 5.6:1 with the purple box (`#6221EA`).

It is possible to use a flat design where the status indicator fills the component and does not contrast with the component, but does contrast with the colors adjacent to the component.

Figure 5. **Pass:** The first radio button shows the default state with a grey (`#949494`) circle. The second and third show the radio button selected and filled with a color that contrasts with the color adjacent to the component. The last example shows the state indicator contrasting with the component colors.

#### Relationship with Use of Color

The [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) success criterion addresses changing **only the color** (hue) of an object or text without otherwise altering the object's form. The principle is that contrast ratio (the difference in brightness) can be used to distinguish text or graphics. For example, [G183: Using a contrast ratio of at least 3:1 to distinguish inline text links from surrounding text](https://www.w3.org/WAI/WCAG22/Techniques/general/G183) is a technique to use a contrast ratio of 3:1 with surrounding text to distinguish links and controls. In that case the Working Group regards a link color that meets the 3:1 contrast ratio relative to the non-linked text color as satisfying the Success Criterion [1.4.1 Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color) since it is relying on contrast ratio as well as color (hue) to convey that the text is a link.

Non-text information within controls that uses a change of hue alone to convey the value or state of an input, such as a 1-5 star indicator with a black outline for each star filled with either yellow (full) or white (empty) is likely to fail the Use of color criterion rather than this one.

Figure 6. **Pass:** Two examples which pass this success criterion, using either a solid fill to indicate a checked-state that has contrast, or a thicker border as well as yellow fill.

Figure 7. **Fail:** The first example fails the Use of color criterion due to relying on yellow and white hues. The second example fails the Non-text contrast criterion due to the yellow (`#FFF000`) to white contrast ratio of 1.2:1.

Using a change of contrast for focus and other states is a technique to differentiate the states. This is the basis for [G195: Using an author-supplied, visible focus indicator](https://www.w3.org/WAI/WCAG22/Techniques/general/G195), and more techniques are being added.

#### Relationship with Focus Visible

In combination with [2.4.7 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible), the visual focus indicator for a component _must_ have sufficient contrast against the adjacent background when the component is focused, except where the appearance of the component is determined by the user agent and not modified by the author.

Most focus indicators appear outside the component - in that case it needs to contrast with the background that the component is on. Other cases include focus indicators which are:

- only inside the component and need to contrast with the adjacent color(s) within the component.
- the border of the component (inside the component and adjacent to the outside) and need to contrast with both adjacent colors.
- partly inside and partly outside, where either part of the focus indicator can contrast with the adjacent colors.

Figure 8. **Pass:** The internal yellow indicator (`#FFFF00`) contrasts with the blue button background (`#4189B9`).

Figure 9. **Fail:** The external yellow indicator (`#FFFF00`) does not contrast with the white background (`#FFF`) which the component is on.

Figure 10. **Pass:** The external green indicator (`#008000`) does contrast with the white background (`#FFF`) which the component is on. It does not need to contrast with both the component background and the component, as visually the effect is that the button is noticeably larger, and it's not necessary for a user to be able to discern this extra border in isolation. Although this passes non-text contrast, it is not a good indicator unless it is very thick. New in WCAG 2.2: There is a AAA criterion in WCAG 2.2 that addresses this aspect, [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html).

If an indicator is partly inside and partly outside the component, either part of the indicator could provide contrast.

Figure 11. **Pass:** The focus indicator is partially inside, partially outside the button. The internal part of the yellow indicator (`#FFFF00`) contrasts with the blue button background (`#4189B9`).

If the focus indicator changes the border of the component within the visible boundary it must contrast with the component. Typically an outline goes around (outside) the visible boundary of the component, in this case changing the border is just inside the visible edge of the component.

Figure 12. **Fail:** The border of the control changes from blue (`#4189B9`) to green (`#4B933A`). This is within the component and does not contrast with the inside background of the component.

Figure 13. **Fail:** An inner border of dark green (`#008000`) does contrast with the black border, but does not contrast with the blue component background.

Figure 14. **Pass:** An inner border of white contrasts with the black border and the blue component background.

Note that this success criterion does not directly compare the focused and unfocused states of a control - if the focus state relies on a change of color (e.g., changing _only_ the background color of a button), this success criterion does not define any requirement for the difference in contrast between the two states.

Figure 15. **Not in scope:** The change of background within the component is not in scope of non-text contrast. However, this would not pass [Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

#### Hover states

The language of Non-text Contrast specifically calls out "visual information required to identify...states." When users talk about a hover state, they are normally referring to a visual effect that takes place when the pointer is positioned over a control. However, there are a number of HTML components (such as buttons, checkboxes, radio buttons, and selects) which do not by default display any additional visual effects when the user moves a pointer control over them. The pointer itself, via its location, is the indicator of whether the user is hovering on a component. Therefore, additional author-supplied visual treatments for hover are not "required to identify" the hover state. Those treatments can be considered supplemental and do not themselves need to contrast 3:1 against the background.

This is not to say that other hover effects are discouraged. For instance, some native components alter the shape of the pointer when it is hovering over a control; the pointer becomes an I-beam when it hovers over text inputs and text areas. There will be cases where some users may benefit from additional visual hover effects, such as bolding text or use of drop shadows. However, other users may find strong hover effects distracting. The key consideration for any hover effect is that it does not cause a component itself to lose sufficient contrast against adjacent colors, or cause the visual indicators for other states, such as focus or selection, to lose sufficient contrast.

#### Inactive User Interface Components

User Interface Components that are not available for user interaction (e.g., a disabled control in HTML) are not required to meet contrast requirements. An inactive user interface component is visible but not currently operable. An example would be a submit button at the bottom of a form that is visible but cannot be activated until all the required fields in the form are completed.

Figure 16. An inactive button using default browser styles

Inactive components, such as disabled controls in HTML, are not available for user interaction. The decision to exempt inactive controls from the contrast requirements was based on a number of considerations. Although it would be beneficial to some people to discern inactive controls, a one-size-fits-all solution has been very difficult to establish. A method of varying the presentation of disabled controls, such as adding an icon for disabled controls, based on user preferences is anticipated as an advancement in the future.

### Graphical Objects

The term "graphical object" applies to stand-alone icons such as a print icon (with no text), and the important parts of a more complex diagram such as each line in a graph. For simple graphics such as single-color icons the entire image is a graphical object. Images made up of multiple lines, colors and shapes will be made of multiple graphical objects, some of which are required for understanding.

Not every graphical object needs to contrast with its surroundings - only those that are required for a user to understand what the graphic is conveying. [Gestalt principles](https://en.wikipedia.org/wiki/Gestalt_psychology#Pr.C3.A4gnanz) such as the "law of continuity" can be used to ignore minor overlaps with other graphical objects or colors.

[Image: An orange circle with a white telephone icon in the middle.]

Figure 17. The phone icon is a simple shape within the orange (`#E3660E`) circle. The meaning can be understood from that icon alone, the background behind the circle is irrelevant. The orange background and the white icon have a contrast ratio greater than 3:1, which passes.

The graphical object is the white phone icon.

[Image: A red magnet with grey tips and a black outline.]

Figure 18. A magnet can be understood by the "U" shape with lighter colored tips. Therefore to understand this graphic you should be able to discern the overall shape (against the background) and the lighter colored tips (against the rest of the U shape and the background).

The graphical objects are the "U" shape (by outline or by the solid red color `#D0021B`), and each tip of the magnet.

[Image: A yellow arrow pointing down with a pound sign (currency) in the middle.]

Figure 19. The symbol to show a currency (the £) going down can be understood with recognition of the shape (down arrow) and the currency symbol (pound icon with the shape which is part of the graphic). To understand this graphic you need to discern the arrow shape against the white background, and the pound icon against the yellow background (`#F5A623`).

The graphical objects are the shape and the currency symbol.

Taking the magnet image above as an example, the process for establishing the graphical object(s) is to:

- Assess what part of each image is needed to understand what it represents.
The magnet's "U" shape can be conveyed by the outline or by the red background (either is acceptable). The white tips are also important (otherwise it would be a horseshoe), which needs to contrast with the red background.
- Assume that the user could only see those aspects. Do they contrast with the adjacent colors?
The outline of the magnet contrasts with the surrounding text (black/white), and the red and white between the tips also has sufficient contrast.

Due to the strong contrast of the red and white, it would also be possible to only put the outline around the white tips of the magnet and it would still conform.

[[Image: A line chart of votes across a region, with 4 lines of different colors tracking over time.]](https://www.w3.org/WAI/WCAG22/Understanding/img/simple-line-graph.png)

Figure 20. In order to understand the graph you need to discern the lines and shapes for each condition. To perceive the values of each line along the chart you need to discern the grey lines marking the graduated 100 value increments.

The graphical objects are the lines in the graph, including the background lines for the values, and the colored lines with shapes.

The lines should have 3:1 contrast against their background, but as there is little overlap with other lines they do not need to contrast with each other or the graduated lines. (See the testing principles below.)

[[Image: A pie chart with small gaps between each slice showing the white background, and a dark outline around light colored slices.]](https://www.w3.org/WAI/WCAG22/Understanding/img/graphics-contrast_pie-chart_pass.png)

Figure 21. To understand the pie chart you have to discern each slice of the pie chart from the others.

The graphical objects are the slices of the pie (chart).

Note: If the values of the pie chart slices were also presented in a conforming manner (see the Pie Charts example for details), the slices would not be required for understanding.

#### Required for understanding

The term "required for understanding" is used in the success criterion as many graphics do not need to meet the contrast requirements. If a person needs to perceive a graphic, or part of a graphic (a graphical object) in order to understand the content it should have sufficient contrast. However, that is not a requirement when:

-

A graphic with text embedded or overlaid conveys the same information, such as labels _and_ values on a chart.

Note

Text within a graphic must meet [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum).

- The graphic is for aesthetic purposes that does not require the user to see or understand it to understand the content or use the functionality.
- The information is available in another form, such as in a table that follows the graph, which becomes visible when a "Long Description" button is pressed.
- The graphic's presentation falls under the essential exception.

#### Logos

Logos are exempted from contrast requirements, under the assumption that they must comply with stricter color choices mandated by corporate identity or brand guidelines. However, this can be problematic when logos act as user interface components (such as a link or other interactive control). In these cases, as a best practice, authors should consider choosing a variant of the logo that has sufficient contrast, if allowed by the corporate identity or brand guidelines. Alternatively, authors should consider providing an equivalent user interface component which serves the same purpose and meets contrast requirements.

If logos normally have sufficient contrast but are presented with an insufficient contrast as an author choice, rather than because of corporate identity or brand guidelines, then that particular low contrast presentation is _not_ "essential", and the logo is _not_ exempt from the contrast requirements.

[Image: A heading: 'ACME tool is trusted by the world's most innovative companies.'; below the heading, a series of nine company logos, all presented as very dark grey logos on the page's black background, with very low contrast; one logo is hovered with the mouse, and is displayed in white, with high contrast against the page background.]

Figure 22. An author chooses to present company logos with low contrast by default, until they are hovered; the fact that these are logos doesn't exempt this scenario from failing the requirements of this success criterion, as the initial low contrast presentation is not "essential"

#### Gradients

Gradients can reduce the apparent contrast between areas, and make it more difficult to test. The general principles is to identify the graphical object(s) required for understanding, and take the central color of that area. If you remove the adjacent color which does not have sufficient contrast, can you still identify and understand the graphical object?

[Image: Two versions of a blue circle with an 'i' indicating information. The first example has a blue gradient background, the second is missing the upper half of the background which obscures the i.]

Figure 23. Removing the background which does not have sufficient contrast highlights that the graphical object (the "i") is not then understandable.

#### Interactive changes in contrast

Some graphics may have interactions that either vary the contrast, or display the information as text when you mouseover/tap/focus each graphical object. In order for someone to discern the graphics exist at all, the unfocused default version must already have sufficiently contrasting colors or text. For the area that receives focus, information can then be made available dynamically as pop-up text, or be foregrounded dynamically by increasing the contrast.

[Image: A pie chart with one slice highlighted and a box hovering next to it that shows the data and indicates the source in the key.]

Figure 24. A dynamic chart where the current 'slice' is hovered or focused, which activates the associated text display of the values and highlights the series

#### Infographics

Infographics can mean any graphic conveying data, such as a chart or diagram. On the web it is often used to indicate a large graphic with lots of statements, pictures, charts or other ways of conveying data. In the context of graphics contrast, each item within such an infographic should be treated as a set of graphical objects, regardless of whether it is in one file or separate files.

Infographics often fail to meet several WCAG level AA criteria including:

- [1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content)
- [1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color)
- [1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)
- [1.4.5 Images of Text](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text)

An infographic can use text which meets the other criteria to minimize the number of graphical objects required for understanding. For example, using text with sufficient contrast to provide the values in a chart. A long description would also be sufficient because then the infographic is not relied upon for understanding.

#### Symbolic or graphical text characters

There are cases where text is heavily stylized – for instance, using a very ornate or distorted typeface – to the point where it acts more as a graphic, rather than text. Similarly, there are situations where text characters are used as symbols – used for their visual appearance, rather than expressing something in human language. These cases fall under the definition of non-text content.

Figure 25. Text using a geometric typeface – arguably acting as an image/non-text content.

Figure 26. Even though the two buttons use text characters — an uppercase X, often used for "Close" buttons, and a > character, to act as a right-pointing arrow — they count as non-text characters/symbols. Their contrast ratio of just above 3:1 passes this success criterion.

#### Essential exception

Graphical objects do not have to meet the contrast requirements when "a particular presentation of graphics is essential to the information being conveyed". The essential exception is intended to apply when there is no way of presenting the graphic with sufficient contrast without undermining the meaning. For example:

- **Logos and logotypes**: The brand logo of an organization or product is the representation of that organization, and is generally presented in the brand's specific colors; it is therefore exempt.
- **Flags**: Flags may not be identifiable if the colors are changed to have sufficient contrast.
- **Sensory**: There is no requirement to change pictures of real life scenes such as photos of people or scenery.
- **Representing other things**: If you cannot represent the graphic in any other way, it is essential. Examples include:

  - Screenshots to demonstrate how a website appeared.
  - Diagrams of medical information that use the colors found in biology ([example medical schematic from Wikipedia](https://commons.wikimedia.org/wiki/File:Schematic_diagram_of_the_human_eye_it.svg)).
  - color gradients that represent a measurement, such as heat maps ([example heatmap from Wikipedia](https://commons.wikimedia.org/wiki/File:Eyetracking_heat_map_Wikipedia.jpg)).

However, this exemption can be problematic when these graphical objects also act as user interface components (or are the only visible content of a user interface component). While normatively the exemption "carries over" to the user interface component, authors are encouraged (but not required) to make sure that there is an aspect of the user interface components that allows users to identify the components.

In the case of logos, authors are encouraged to choose a variant of the logo that has sufficient contrast, if variants are allowed by the relevant corporate identity or brand guidelines. Otherwise, authors should consider providing an additional visual element with sufficient contrast that helps identify the user interface component, such as additional text.

Alternatively, authors may provide an equivalent user interface component which serves the same purpose and meets contrast requirements.

Note that even when graphical objects acting as user interface components are exempted, the user interface components are _not_ exempted from other aspects of this success criterion, such as the requirement to have sufficient contrast for the control's focus indicator.

##### Essential exception and author choice

If exempted graphical objects (such as logos) are presented with an insufficient contrast, but their low contrast presentation was an author choice, then that particular low contrast presentation is _not_ "essential", and the graphical object is _not_ exempt from the contrast requirements.

[Image: A heading: 'ACME tool is trusted by the world's most innovative companies.'; below the heading, a series of nine company logos, all presented as very dark grey logos on the page's black background, with very low contrast; one logo is hovered with the mouse, and is displayed in white, with high contrast against the page background.]

Figure 27. An author chooses to present company logos with low contrast by default, until they are hovered; the fact that these are logos doesn't exempt this scenario from failing the requirements of this success criterion, as the initial low contrast presentation is not "essential" (since it's not mandated by corporate identity or brand guidelines).

### Testing principles

A summary of the high-level process for finding and assessing non-text content on a web page:

- Identify each user-interface component (link, button, form control) on the page and:

  - Identify the visual (non-text) indicators of the component that are required to identify that a control exists, and indicate the current state. In the default (on page load) state, test the contrast ratio against the adjacent colors.
  - Test those contrast indicators in each state.

- Identify each graphic on the page that includes information required for understanding the content (i.e., excluding graphics which have visible text for the same information, or are decorative) and:

  - Check the contrast of the graphical object against its adjacent colors;
  - If there are multiple colors and/or a gradient, choose the least contrasting area to test;
  - If it passes, move to the next graphical object;
  - If the least-contrasting area is less than 3:1, assume that area is invisible, is the graphical object still understandable?
  - If there is enough of the graphical object to understand, it passes, else fail.

The techniques below each have testing criteria, and the related criteria for [Focus visible (2.4.7)](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible), [Use of color (1.4.1)](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color), and [Contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) also have techniques.

## Benefits

People with low vision often have difficulty perceiving graphics that have insufficient contrast. This can be exacerbated if the person has a color vision deficiency that lowers the contrast even further. Providing a [relative luminance](https://www.w3.org/TR/2008/REC-WCAG20-20081211/#relativeluminancedef) (lightness difference) of 3:1 or greater can make these items more distinguishable when the person does not see a full range of colors.

## Related Resources

Resources are for information purposes only, no endorsement implied.

- [Accessibility Requirements for People with Low Vision](http://w3c.github.io/low-vision-a11y-tf/requirements.html).
- [Smith Kettlewell Eye Research Institute](https://lists.w3.org/Archives/Public/public-low-vision-a11y-tf/2017May/0007.html) - "If the text is better understood with the graphics, they should be equally visible as the text".
- [Gordon Legge](https://lists.w3.org/Archives/Public/public-low-vision-a11y-tf/2017Jun/0054.html) - "Contrast requirements for form controls should be equivalent to contrast requirements for text".

## Techniques

Each item in this section represents a technique or combination of techniques that the Accessibility Guidelines Working Group deems sufficient for meeting this success criterion. A technique may go beyond the minimum requirement of the criterion. There may be other ways of meeting the criterion not covered by these techniques. For information on using other techniques, see [Understanding Techniques for WCAG Success Criteria](https://www.w3.org/WAI/WCAG22/Understanding/understanding-techniques), particularly the "Other Techniques" section.

### Sufficient Techniques

Select the situation below that matches your content. Each situation includes techniques or combinations of techniques that are known and documented to be sufficient for that situation.

#### Situation A: Color is used to identify user interface components

-

Identifying user interface components using the following techniques:

  - [G174: Providing a control with a sufficient contrast ratio that allows users to switch to a presentation that uses sufficient contrast](https://www.w3.org/WAI/WCAG22/Techniques/general/G174)

#### Situation B: Color is used to identify a user interface component's focus state

-

Identifying a user interface component's focus state using the following techniques:

  - [G195: Using an author-supplied, visible focus indicator](https://www.w3.org/WAI/WCAG22/Techniques/general/G195)
  - [C40: Creating a two-color focus indicator to ensure sufficient contrast with all components](https://www.w3.org/WAI/WCAG22/Techniques/css/C40)

#### Situation C: Color is required to understand graphical content

-

Making graphical content understandable using the following techniques:

  - [G207: Ensuring that a contrast ratio of 3:1 is provided for icons](https://www.w3.org/WAI/WCAG22/Techniques/general/G207)
  - [G209: Provide sufficient contrast at the boundaries between adjoining colors](https://www.w3.org/WAI/WCAG22/Techniques/general/G209)

### Failures

The following are common mistakes that are considered failures of this success criterion by the Accessibility Guidelines Working Group.

- [F78: Failure of Success Criterion 1.4.11, 2.4.7 and 2.4.13 due to styling element outlines and borders in a way that removes or renders non-visible the visual focus indicator](https://www.w3.org/WAI/WCAG22/Techniques/failures/F78)

