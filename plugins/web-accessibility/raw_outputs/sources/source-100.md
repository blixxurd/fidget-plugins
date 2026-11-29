# w3.org

- **URL:** https://www.w3.org/WAI/tutorials/images/decision-tree/
- **Citation key:** [w372]
- **Quality:** primary
- **Angle/theme:** Images, media & text alternatives
- **Retrieval:** Fetched 2026-11-27 with curl (default curl User-Agent; the desktop User-Agent got a Cloudflare challenge, HTTP 403); main content, verbatim; "Help improve this page" footer dropped

---

# An `alt` Decision Tree

in [Images Tutorial](https://www.w3.org/WAI/tutorials/images/)

## Overview

This decision tree describes how to use the `alt` attribute of the `<img>` element in various situations. For some types of images, there are alternative approaches, such as using CSS background images for decorative images or web fonts instead of images of text.

- **Does the image contain text?**

  - **Yes:**

    - **… and the text is also present as *real* text nearby.** *Use an empty `alt` attribute. See [Decorative Images](https://www.w3.org/WAI/tutorials/images/decorative/).*
    - **… and the text is only shown for visual effects.** *Use an empty `alt` attribute. See [Decorative Images](https://www.w3.org/WAI/tutorials/images/decorative/).*
    - **… and the text has a specific function, for example is an icon.** *Use the `alt` attribute to communicate the function of the image. See [Functional Images](https://www.w3.org/WAI/tutorials/images/functional/).*
    - **… and the text in the image is not present otherwise.** *Use the `alt` attribute to include the text of the image. See [Images of Text](https://www.w3.org/WAI/tutorials/images/textual/#styled-text-decorative-effect).*

  - **No:**

    - Continue.

- **Is the image used in a link or a button, and would it be hard or impossible to understand what the link or the button does, if the image wasn’t there?**

  - **Yes:**

    - *Use the `alt` attribute to communicate the destination of the link or action taken. See [Functional Images](https://www.w3.org/WAI/tutorials/images/functional/).*

  - **No:**

    - Continue.

- **Does the image contribute meaning to the current page or context?**

  - **Yes:**

    - **… and it’s a simple graphic or photograph.** *Use a brief description of the image in a way that conveys that meaning in the `alt` attribute. See [Informative Images](https://www.w3.org/WAI/tutorials/images/informative/).*
    - **… and it’s a graph or complex piece of information.** *Include the information contained in the image elsewhere on the page. See [Complex Images](https://www.w3.org/WAI/tutorials/images/complex/).*
    - **… and it shows content that is redundant to *real* text nearby.** *Use an empty `alt` attribute. See (redundant) [Functional Images](https://www.w3.org/WAI/tutorials/images/functional/#logo-image-within-link-text).*

  - **No:**

    - Continue.

- **Is the image purely decorative or not intended for users?**

  - **Yes:**

    - *Use an empty `alt` attribute. See [Decorative Images](https://www.w3.org/WAI/tutorials/images/decorative/).*

  - **No:**

    - Continue.

- **Is the image’s use not listed above or it’s unclear what `alt` text to provide?**

  - This decision tree **does not** cover all cases. For detailed information on the provision of text alternatives refer to the [Images Tutorial](https://www.w3.org/WAI/tutorials/images/).
