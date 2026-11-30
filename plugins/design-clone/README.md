# design-clone

A Claude Code plugin that **rebuilds a website's look and feel, visually only, side by side
with you**. Give it a URL. It reads the site and names the design tokens, then rebuilds the
pages you choose section by section. Each section is scored against the original's screenshot
at 1440 and 390 px before you approve it.

What you get is a fresh build in the stack you pick. It uses placeholder images, a generic
logo mark and placeholder copy, and comes with `tokens.css` and a `style-guide.html`. It never
carries the brand's name or the site's own code.

## Install

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install design-clone@fidget
```

You need Node 20 or later and Google Chrome. On first use the plugin installs one pinned npm
package, `playwright-core` (about 3 MB, 14 MB on disk). It goes into the plugin's data folder,
or `~/.cache/design-clone` when there is none. It drives your installed Chrome. If there is no
Chrome, it asks before downloading Playwright's Chromium (about 170 MB).

## Use

```
/design-clone:clone https://example.com
/design-clone:clone https://example.com/pricing build it in React, just this page
```

It also starts on its own when you ask Claude to make a page or site look like a given URL.

1. **Setup.** It asks which stack (plain HTML + CSS by default) and which output folder
   (`./clone-1/`, or the next free number).
2. **Discover.** It reads up to about 12 pages of the site from the nav, the footer and
   sitemap.xml, about 1 s apart. It groups them by template and works out which parts every
   page shares.
3. **Size.** You pick how much to build:
   - **small**: the page you gave;
   - **medium**: that page plus 2–3 key pages of other kinds;
   - **large**: one page per template, up to about 8.
4. **Tokens.** It measures colors, fonts, sizes, spacing, radii, shadows and borders. It
   merges near-duplicates and gives them neutral names (`--color-text`, `--space-3`). You
   approve the result.

   Fonts that are open or on Google Fonts stay as they are. A paid font is swapped for the
   nearest free one, and every swap is listed for your approval.
5. **Build.** It goes section by section, shared parts first. Before showing you a section, it
   checks its own work: screenshots of both, a pixel-diff score and a comparison of measured
   values. It fixes the gaps for 2–3 rounds, then shows you the score and what still differs.

   A **compare page on localhost** shows the original's screenshot beside the live clone. It
   has an overlay with an opacity slider, a section picker and a 1440/390 toggle, and it
   refreshes as files change. You approve each section, then each whole page.
6. **Style guide.** `style-guide.html` shows the palette with names, the type scale, spacing,
   radii and shadows. It also shows every button and link with its hover and focus looks, and
   every component, all with placeholder content.

Scope: the static look, plus hover and focus on links and buttons. Motion, carousels and
menus that open or close are left out.

## The rules it keeps

- **Placeholders only.**
  - Images become boxes of the same size.
  - The logo becomes a generic mark.
  - Copy becomes neutral text of similar length.
- **Nothing of the source in the deliverables.**
  - Never the brand name, the domain or a URL of the site.
  - None of the site's code: class names, ids, markup or CSS text.

  A scanner looks for the brand name (from the domain, the page titles and the site name), the
  domain, the site's distinctive class names and ids, and copied stretches of its CSS or
  markup. It runs at every self-check and at the end, and the run can't finish while it finds
  anything.
- **The source stays in `reference/`.** The URL, the screenshots and the measurements live only
  in the output's `reference/` folder, which the output's own `.gitignore` leaves out. At the
  end you're told it can be deleted. `NOTES.md`, the log of what you approved, stays brand-free.
- **It presents as an ordinary desktop Chrome user.**
  - Your installed Chrome, with a normal Chrome user agent, a real window size, and your
    locale, time zone and language.
  - No stealth plugins, no fingerprint spoofing, nothing that hides automation.
  - It never clicks a cookie or consent button. It hides those banners instead.

## Challenge pages: a hard stop

If a page answers with a CAPTCHA, a "checking your browser" page or any other bot challenge
(Cloudflare, reCAPTCHA, hCaptcha, Turnstile, a 403/503 challenge), the plugin stops that page
and tells you. It never tries to get past one. You can choose another page of the site or skip
that one.

## License

MIT
