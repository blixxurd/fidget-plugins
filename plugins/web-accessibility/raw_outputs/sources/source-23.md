# w3.org

- **URL:** https://www.w3.org/WAI/tutorials/page-structure/labels/
- **Citation key:** [w310]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl from the Internet Archive snapshot (web.archive.org, captured 2026-11-18) because w3.org served a Cloudflare challenge to curl; main content, verbatim (the "Help improve this page" feedback block, which carries an email address, dropped; example figures appear as their alt text)

---

# Labeling Regions

in [Page Structure Tutorial](https://www.w3.org/WAI/tutorials/page-structure/)

## Overview

Provide labels to distinguish two page regions of the same type, such as “main navigation” and “sub-navigation” menus using a `<nav>` element on the same page. Labels are also used to change the default identification of page regions, for example, to identify a `<aside>` region as “advertisement”. Regions that are unique, such as `<main>`, do not need additional labels.

## Using `aria-labelledby`

Use `aria-labelledby` to point to an existing element by its (unique) `id`. The label of the region is the content of the referenced element. Every element can be a label this way. Labels should be short and descriptive. If a heading is present in the region, consider using it as the label:

Code Snippet

```
<nav aria-labelledby="regionheading">
  <h2 id="regionheading">On this Page</h2>
    …
</nav>
```

Explore other WAI-ARIA resources:

- [WAI-ARIA Overview](https://www.w3.org/WAI/standards-guidelines/aria/)
- [ARIA in HTML](https://www.w3.org/TR/html-aria/) web standard

Note: This approach using headings is also backward compatible for older web browsers and assistive technologies do not process HTML5 and WAI-ARIA.

View a [complete code example](https://www.w3.org/WAI/tutorials/page-structure/example/) with regions and labels.

## Using `aria-label`

Use the WAI-ARIA `aria-label` attribute to label the region. Consider this approach if the label should not appear visually on the page.

Code Snippet

```
<nav aria-label="Main">
  …
</nav>
```

## Related WCAG resources

These tutorials provide best-practice guidance on implementing accessibility in different situations. This page combined the following WCAG success criteria and techniques from different conformance levels:

**Success Criteria:**

- [**2.4.1** Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks) (Level A)
- [**2.4.6** Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels) (Level AA)

**Techniques:**

- [ARIA11: Using ARIA landmarks to identify regions of a page](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA11)
- [H69: Providing heading elements at the beginning of each section of content](https://www.w3.org/WAI/WCAG22/Techniques/html/H69)
