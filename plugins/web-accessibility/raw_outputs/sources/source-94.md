# w3.org

- **URL:** https://www.w3.org/TR/mediaqueries-5/
- **Citation key:** [w369]
- **Quality:** primary
- **Angle/theme:** Color, contrast, text resizing, reflow & motion
- **Retrieval:** Fetched 2026-11-27 from the Internet Archive Wayback Machine raw snapshot of this URL captured 2026-11-17 (web.archive.org/web/20261117122658id_/), with curl; direct curl to w3.org returned 403 (Cloudflare challenge) and WebFetch declined to return verbatim text; excerpt, see the note at the top of the text

---

_Excerpt. The full Working Draft runs to about 19,000 words. Kept: the title and date, the Abstract, the Status of this document section (minus the feedback paragraph, which names a mailing-list address), all of section 12 (User Preference Media Features, which defines prefers-reduced-motion), and section 13.1.5 (the reducedMotion attribute). Cut: the editor and version metadata block, sections 1–11, the rest of section 13, Appendix A, Changes, Acknowledgments, Privacy and Security Considerations, and the index._

# Media Queries Level 5

W3C Working Draft, 19 February 2026  More details about this document

## Abstract

Media Queries allow authors to test and query values or features of the user agent or display device, independent of the document being rendered. They are used in the CSS @media rule to conditionally apply styles to a document, and in various other contexts and languages, such as HTML and JavaScript.

Media Queries Level 5 describes the mechanism and syntax of media queries, media types, and media features. It extends and supersedes the features defined in Media Queries Level 4. CSS is a language for describing the rendering of structured documents (such as HTML and XML) on screen, on paper, etc.

## Status of this document

_This section describes the status of this document at the time of its publication. A list of current W3C publications and the latest revision of this technical report can be found in the W3C standards and drafts index._

This document was published by the CSS Working Group as a **Working Draft** using the Recommendation track. Publication as a Working Draft does not imply endorsement by W3C and its Members.

This is a draft document and may be updated, replaced or obsoleted by other documents at any time. It is inappropriate to cite this document as other than a work in progress.

This document is governed by the 18 August 2025 W3C Process Document.

This document was produced by a group operating under the W3C Patent Policy. W3C maintains a public list of any patent disclosures made in connection with the deliverables of the group; that page also includes instructions for disclosing a patent. An individual who has actual knowledge of a patent that the individual believes contains Essential Claim(s) must disclose the information in accordance with section 6 of the W3C Patent Policy.

The following features are at-risk, and may be dropped during the CR period:
- The update media feature

“At-risk” is a W3C Process term-of-art, and does not necessarily imply that the feature is in danger of being dropped or delayed. It means that the WG believes the feature may have difficulty being interoperably implemented in a timely manner, and marking it as such allows the WG to drop the feature if necessary when transitioning to the Proposed Rec stage, without having to publish a new Candidate Rec without the feature first.

[…]

## 12.  User Preference Media Features

### 12.1.  Detecting the desire for less motion on the page: the prefers-reduced-motion feature

|  Name: prefers-reduced-motion
|  For: @media
|  Value: no-preference | reduce
|  Type: discrete

The prefers-reduced-motion media feature is used to detect if the user has requested the system minimize the amount of non-essential motion it uses.

**no-preference**

:  Indicates that the user has made no preference known to the system. This keyword value evaluates as false in the boolean context.

**reduce**

:  Indicates that user has notified the system that they prefer an interface that removes or replaces the types of motion-based animation that either trigger discomfort for those with vestibular motion sensitivity, or distraction for those with attention deficits.   Tests
- prefers-reduced-motion.html (live test) (source)

### 12.2.  Detecting the desire for reduced transparency on the page: the prefers-reduced-transparency feature

|  Name: prefers-reduced-transparency
|  For: @media
|  Value: no-preference | reduce
|  Type: discrete

The prefers-reduced-transparency media feature is used to detect if the user has requested the system minimize the amount of transparent or translucent layer effects it uses.

**no-preference**

:  Indicates that the user has made no preference known to the system. This keyword value evaluates as false in the boolean context.

**reduce**

:  Indicates that user has notified the system that they prefer an interface that minimizes the amount of transparent or translucent layer effects.

How does this interact with preferences around e.g. pattern fills and backgrounds? They’re not about transparency, but they also interfere with shape recognition.  Tests
- prefers-reduced-transparency.html (live test) (source)

### 12.3.  Detecting the desire for increased or decreased color contrast from elements on the page: the prefers-contrast feature

|  Name: prefers-contrast
|  For: @media
|  Value: no-preference | less | more | custom
|  Type: discrete

The prefers-contrast media feature is used to detect if the user has requested more or less contrast in the page. This could be responded to, for example, by adjusting the contrast ratio between adjacent colors, or by changing how much elements stand out visually, such as by adjusting their borders.

**no-preference**

:  Indicates that the user has made no preference known to the system. This keyword value evaluates as false in the boolean context.

**less**

:  Indicates that user has notified the system that they prefer an interface that has a lower level of contrast.

**more**

:  Indicates that user has notified the system that they prefer an interface that has a higher level of contrast.

**custom**

:  Indicates that the user has indicated wanting a specific set of colors to be used, but the contrast implied by these particular colors is such that neither more nor less match.

Note: This value will match for users of forced colors mode who have picked a palette that is neither particularly high nor low contrast. See § 12.4 Detecting Forced Colors Mode: the forced-colors feature.  A user calling for cyan text over a rust background is not—​at least in terms of luminosity—​expressing a need for particularly high or low contrast, but this is not a lack of a preference either.    Note: Authors can respond to specific user preferences for more or less contrast using prefers-contrast: more or prefers-contrast: less, as appropriate.

Using an unqualified `@media (prefers-contrast) { … }` to apply high contrast styles is incorrect and user-hostile, as it would also impose high contrast styles to people who have requested the exact opposite.

However, it is also common to reduce visual clutter and color complexity in response to both high and low contrast preferences. In that case, it is appropriate to use `@media (prefers-contrast) { … }` without specifying more or less, to do things like replacing background images with plain colors, turning off decorative gradients, or replacing border images or box shadows with simple solid borders. As prefers-contrast: custom—​like prefers-contrast: more or prefers-contrast: less—​evaluates to true in a boolean context, such simplifications would also benefit users of forced colors mode, even when their colors of choice do not result in a particularly high or low contrast. This is desirable, as the reduced palette enforced by forced colors mode calls for some visual simplification of the page.    Preference for more or less contrast may arise from a variety of different situations. Here are some examples:
-  Many users have difficulty reading text that has a small difference in contrast to the text background and would prefer a larger contrast.
-  People suffering from migraine may find strongly contrasting pages to be visually painful and would prefer a low contrast.
-  Some people with dyslexia find high contrast text hard to read, as they feel that the letters shine / sparkle as if backlit by too bright a light, and find low contrast to be more comfortable.
-  Environmental factors may also lead a user to prefer more or less contrast. See also § 12.7 Automatic handling of User Preferences.

This list should be refined and expanded.   Tests
- prefers-contrast.html (live test) (source)

### 12.4.  Detecting Forced Colors Mode: the forced-colors feature

|  Name: forced-colors
|  For: @media
|  Value: none | active
|  Type: discrete

**active**

:  Indicates that forced colors mode is active: the user agent enforces a user-chosen limited color palette on the page, The UA will provide the color palette to authors through the CSS system color keywords. See CSS Color Adjustment 1 § 3 Forced Color Palettes for details.  This does _not_ necessarily indicate a preference for more contrast. The colors have been forcibly adjusted to match the preference of the user, but that preference can be for less or more contrast, or some other arrangement that is neither particularly low or high contrast.

In addition to forced-colors: active, the user agent must also match one of prefers-contrast: more or prefers-contrast: less if it can determine that the forced color palette chosen by the user has a particularly high or low contrast, and must make prefers-contrast: custom match otherwise.

Similarly, if the forced color palette chosen by the user fits within one of the color schemes described by prefers-color-scheme, the corresponding value must also match.

**none**

:  Forced colors mode is not active.   When forced colors mode is active, the only colors that are available to the author are system colors. The user agent will enforce this limited palette automatically, but the author may choose a different way of using these colors, using the forced-colors media feature to detect when it is appropriate to do so.   Tests
- forced-colors.html (live test) (source)

### 12.5.  Detecting the desire for light or dark color schemes: the prefers-color-scheme feature

|  Name: prefers-color-scheme
|  For: @media
|  Value: light | dark
|  Type: discrete

The prefers-color-scheme media feature reflects the user’s desire that the page use a light or dark color theme.

**light**

:  Indicates that user has expressed the preference for a page that has a light theme (dark text on light background), or has not expressed an active preference (and thus should receive the "web default" of a light theme).

**dark**

:  Indicates that user has expressed the preference for a page that has a dark theme (light text on dark background).

Note: The values for this feature might be expanded in the future (to express a more active preference for light color schemes, or preferences for other types of color schemes like "sepia"). As such, the most future-friendly way to use this media feature is by negation such as (prefers-color-scheme: dark) and (not (prefers-color-scheme: dark)), which ensures that new values fall into at least one of the styling blocks.

The method by which the user expresses their preference can vary. It might be a system-wide setting exposed by the Operating System, or a setting controlled by the user agent.

Note: User preferences can also vary by medium. For example, a user may prefer dark themes on a glowing screen, but light themes when printing (to save ink and/or because inked text on blank paper prints better than blank letterforms knocked out of an inked background). UAs are expected to take such variances into consideration so that prefers-color-scheme reflects preferences appropriate to the medium rather than preferences taken out of context.

If evaluated in an embedded SVG document using the "Secure Animated" embedding mode, the preferred color scheme must reflect the value of the used color scheme on the embedding node in the embedding document.  Why do this?

While the outermost document needs to get the user’s preference directly, it’s more useful for an embedded document to use the color scheme of its surrounding embedding context, so it matches the surrounding content.

However, this enables communication from the embedding document to the embedded document, so it’s currently restricted to SVG’s using the "Secure Animated" mode, which can’t load external resources or run script, and thus can’t respond to the color scheme in any way observable to the outside world.

Whether or not to do similar for iframes, and under what conditions, is being discussed in Issue 7213.   This feature, like the other prefers-* features, previously had a no-preference value to indicate an author not expressing an active preference. However, user agents converged on expressing the "default" behavior as a light preference, and never matching no-preference.

If a future user agent wishes to expose a difference between "no preference" and "really wants a light display", please contact the CSSWG to discuss this.   Tests
- prefers-color-scheme-svg-as-image.html (live test) (source)
- prefers-color-scheme-svg-image-normal-with-meta-dark.html (live test) (source)
- prefers-color-scheme-svg-image-normal-with-meta-light.html (live test) (source)
- prefers-color-scheme-svg-image-normal.html (live test) (source)
- prefers-color-scheme-svg-image.html (live test) (source)
- prefers-color-scheme.html (live test) (source)

### 12.6.  Detecting the desire for reduced data usage when loading a page: the prefers-reduced-data feature

This feature may be an undesired source of fingerprinting, with a bias towards low income with limited data. [Issue #10076]

|  Name: prefers-reduced-data
|  For: @media
|  Value: no-preference | reduce
|  Type: discrete

The prefers-reduced-data media feature is used to detect if the user has a preference for being served alternate content that uses less data for the page to be rendered.

**no-preference**

:  Indicates that the user has made no preference known to the system. This keyword value evaluates as false in the boolean context.

**reduce**

:  Indicates that user has expressed the preference for lightweight alternate content.

The method by which the user expresses their preference can vary. It might be a system-wide setting exposed by the Operating System, or a setting controlled by the user agent. User agents may consider setting this based on the same user or system preference as they use to set the Save-Data HTTP request header.

Note: User agents are encouraged to use their own user centered discretion when handling a toggle of this value, whether it’s toggled post page load or during page load. A primary goal could be to not download unnecessary data. Consider, if a page is already loaded with high quality assets and the user changes their preference to reduced, the page could perhaps not update the document right away, instead wait for an explicit page reload invocation from the user. Consider also, if a page is taking a long time to download and a user changes their preference to reduced, this could be a nice point to save the user’s bandwidth and immediately switch to downloading smaller assets. User agents are free to implement logic as they see appropriate for situations like these, and also ought to be aware the situations exist.   For example, a site could honour the preference of a user who has turned on data-saving mode by serving a smaller image.

```
.image {
  background-image: url("images/heavy.jpg");
}

@media (prefers-reduced-data: reduce) {
  /* Save-Data: On */
  .image {
    background-image: url("images/light.jpg");
  }
}

```
   Tests
- prefers-reduced-data.html (live test) (source)

### 12.7.  Automatic handling of User Preferences

User agents may have explicit settings allowing users to indicate their preferences or may make the determination based on settings in the underlying operating system. User agents may also automatically infer the preferences of the user based on knowledge about the device, the environment, etc. In such case, it is recommended that they also offer a way for users to opt out of or override the automatically determined preferences.  In addition to allowing users to explicitly choose between a preference for a light or dark color scheme, a user agent could have a mode where the determination is automatically made based on the current time, expressing a preference for dark between sunset and dawn.    Depending on the type of display used, changes in the ambient light level may make the reading experience difficult or uncomfortable.

For instance, liquid crystal displays can be washed out and very hard to read in brightly lit environments. A device with such a screen and with an ambient light sensor could automatically switch prefers-contrast to more when it detects conditions that would make the screen difficult to read. A user agent on a device with an e-ink display would not make the same adjustment, as such displays remain readable in bright daylight.

In the opposite situation, user agents running of device with a light-emitting screen (LCD, OLED, etc.) and an ambient light sensor could automatically switch prefers-contrast to less and prefers-color-scheme to dark when used in a dim environment where excessive contrast and brightness would be distracting or uncomfortable to the reader.   A user agent could automatically switch between prefers-reduced-data: no-preference and reduce depending on whether the network connection in use allows for unlimited data or is on a metered plan.

[…]

#### 13.1.5.  `reducedMotion` attribute

The `reducedMotion` attribute is a `PreferenceObject` used to override the user’s preference for reduced motion on the site. This is modeled after the § 12.1 Detecting the desire for less motion on the page: the prefers-reduced-motion feature.  The get valid values for reducedMotion algorithm, when invoked, must run these steps:
1. Let validValues be a new empty sequence.
2. Add reduce to validValues.
3. Add no-preference to validValues.
4. Return validValues.

If an override is set for this preference:
- The user agent MUST use this override for the § 12.1 Detecting the desire for less motion on the page: the prefers-reduced-motion feature in all stylesheets applied to an origin including the UA style sheet.
- The user agent MUST also use this override when queried via `matchMedia()` from CSSOM View § 4 Extensions to the Window Interface.
- The user agent MUST also use this override when sending User Preference Media Features Client Hints Headers § 2.1 Sec-CH-Prefers-Reduced-Motion.
- The user agent MUST also use this override for any UA features that are normally affected by § 12.1 Detecting the desire for less motion on the page: the prefers-reduced-motion feature.

Note: An example of a UA feature that is affected by this preference could be disabling smooth scrolling, or pausing marquee elements.
