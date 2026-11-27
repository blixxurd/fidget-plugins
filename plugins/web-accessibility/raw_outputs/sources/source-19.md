# w3.org

- **URL:** https://www.w3.org/WAI/tutorials/page-structure/headings/
- **Citation key:** [w38]
- **Quality:** primary
- **Angle/theme:** Semantic HTML, landmarks & page structure
- **Retrieval:** Fetched 2026-11-27 with curl from the Internet Archive snapshot (web.archive.org, captured 2026-11-18) because w3.org served a Cloudflare challenge to curl; main content, verbatim (the "Help improve this page" feedback block, which carries an email address, dropped; example figures appear as their alt text)

---

# Headings

in [Page Structure Tutorial](https://www.w3.org/WAI/tutorials/page-structure/)

## Overview

Headings communicate the organization of the content on the page. Web browsers, plug-ins, and assistive technologies can use them to provide in-page navigation.

## Heading ranks

Nest headings by their rank (or level). The most important heading has the rank 1 (`<h1>`), the least important heading rank 6 (`<h6>`). Headings with an equal or higher rank start a new section, headings with a lower rank start new subsections that are part of the higher ranked section.

Skipping heading ranks can be confusing and should be avoided where possible: Make sure that a `<h2>` is **not** followed directly by an `<h4>`, for example. It is ok to skip ranks when closing subsections, for instance, a `<h2>` beginning a new section, can follow an `<h4>` as it closes the previous section.

### Exception for fixed page sections

In fixed sections of the page, for example in sidebars, the heading ranks _should not_ change depending on the ranks in the content area. In those cases, consistency across pages is more important.

## Organize passages of text

In the following example, headings are used to only organize passages of text on a page, for example the main content:

Example

image: One example (h1) heading (Space Teddy) with three h2 headings inside the content (Cotton Fur, Sapphire Eyes, Synthetic Felt Paws).

## Headings that reflect the page organization

Headings are useful for labeling page regions. Use `aria-labelledby` to associate headings with their page region, as described in the [label page regions](https://www.w3.org/WAI/tutorials/page-structure/labels/#using-aria-labelledby) section of this tutorial. If the headings are visible, the regions are easy to identify for all users.

### Main heading before navigation

In this first example, the heading with the rank 1 is the first heading in the document. All other headings for structuring the page (Navigation Menu, Sidebar, Footer) are one rank lower, and so is the heading for the main content.

Example

image: One h1 heading with several h2s and h3 creating subsections. One subsection’s heading is ”(h3) Sapphire Eyes” which has a subsection “(h4) How they are made”. The next heading is an h2, indicating that the (h4) and (h3) subsections are both closed now.

View a [complete code example](https://www.w3.org/WAI/tutorials/page-structure/example/) to see headings used like this.

### Main heading after navigation

In this second example, the main heading is not the site name but the content heading, which is rank 1. The subheadings in the content are rank 2 as are all the other structural headings.

Example

image: The page starts with an (h2) Navigation Menu, followed by an (h2) Sidebar and an (h1) Space Teddy. The following headings are all (h2) subsections, including the footer which –

## Related WCAG resources

These tutorials provide best-practice guidance on implementing accessibility in different situations. This page combined the following WCAG success criteria and techniques from different conformance levels:

**Success Criteria:**

- [**1.3.1** Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships) (Level A)
- [**2.4.1** Bypass Blocks](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks) (Level A)
- [**2.4.6** Headings and Labels](https://www.w3.org/WAI/WCAG22/Understanding/headings-and-labels) (Level AA)
- [**2.4.10** Section Headings](https://www.w3.org/WAI/WCAG22/Understanding/section-headings) (Level AAA)

**Techniques:**

- [ARIA12: Using role=heading to identify headings](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA12)
- [G130: Providing descriptive headings](https://www.w3.org/WAI/WCAG22/Techniques/general/G130)
- [G141: Organizing a page using headings](https://www.w3.org/WAI/WCAG22/Techniques/general/G141)
- [H42: Using h1-h6 to identify headings](https://www.w3.org/WAI/WCAG22/Techniques/html/H42)
- [H69: Providing heading elements at the beginning of each section of content](https://www.w3.org/WAI/WCAG22/Techniques/html/H69)
- [H80: Identifying the purpose of a link using link text combined with the preceding heading element](https://www.w3.org/WAI/WCAG22/Techniques/html/H80)
- [PDF9: Providing headings by marking content with heading tags in PDF documents](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF9)
