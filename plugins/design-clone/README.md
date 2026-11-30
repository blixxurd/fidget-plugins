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
2. **Discover.** It reads up to about 12 pages of the site, about 1 s apart, taking links in
   turn from the nav, the page body, the footer and sitemap.xml, and only two or three of each
   kind of address, so it reaches different templates. It groups them by template and works out
   which parts every page shares.
3. **Size.** You pick how much to build:
   - **small**: the page you gave;
   - **medium**: that page plus 2–3 key pages of other kinds;
   - **large**: one page per template, up to about 8.
4. **Tokens.** It measures colors, fonts, sizes, spacing, radii, shadows and borders. It
   merges near-duplicates and gives them neutral names (`--color-text`, `--space-3`). You
   approve the result.

   Values come from the pages you chose; the other pages read only show whether a value is
   used site-wide. Fonts that are open or on Google Fonts stay as they are. A paid font is
   swapped for a free one of the same kind (sans for sans, slab for slab), and every swap is
   named to you, both fonts, for your approval. Only the weights in use are loaded.
5. **Build.** It goes section by section, shared parts first. Before showing you a section, it
   checks its own work: screenshots of both, a pixel-diff score and a comparison of measured
   values. It fixes the gaps for 2–3 rounds, then shows you the score and what still differs.

   A **compare page on localhost** shows the original's screenshot beside the live clone. It
   has an overlay with an opacity slider, a section picker and a 1440/390 toggle, and it
   refreshes as files change. You approve each section, then each whole page.
6. **Style guide.** `style-guide.html` shows the palette with names, the type scale, spacing,
   radii and shadows. It also shows every button and link with its hover and focus looks, and
   every component, all with placeholder content.

Scope: the static look, plus the hover and focus looks measured on links and buttons; it
never invents others. Motion, carousels and menus that open or close are left out. Ads and the
reCAPTCHA badge are hidden before screenshots, and a large blank stretch (an embed that didn't
load) is shown to you to decide on. You can leave any section out; the reason goes in
`NOTES.md`.

## The rules it keeps

- **Placeholders only.**
  - Images become boxes of the same size.
  - The logo becomes a generic mark.
  - Copy becomes neutral text of similar length.
- **Nothing of the source in the deliverables.**
  - Never the brand name, the domain or a URL of the site.
  - None of the site's code: class names, ids, markup or CSS text.

  A scanner runs at every self-check and at the end, and the run can't finish while it finds
  anything. See [What the scanner can and can't promise](#what-the-scanner-can-and-cant-promise).
- **The source stays in `reference/`.** The URL, the screenshots and the measurements live only
  in the output's `reference/` folder, which the output's own `.gitignore` leaves out. At the
  end you're told it can be deleted. `NOTES.md`, the log of what you approved, stays brand-free.
- **It presents as an ordinary desktop Chrome user.**
  - Your installed Chrome, with a normal Chrome user agent, a real window size, and your
    locale, time zone and language.
  - No stealth plugins, no fingerprint spoofing, nothing that hides automation.
  - It never clicks a cookie or consent button. It hides those banners instead.

## What the scanner can and can't promise

It reads every file of the output outside `reference/` and looks for:

- **the brand**: the site's name from its domain, page titles and site name, and its
  distinctive word on its own ("Acme" of "Acme Games"), anywhere, file names included;
- **the domain**, and the hosts the site loaded its assets from;
- **names from the site's text**: capitalized words of its titles, headings, navigation and
  copy that it never writes in lower case and that aren't common English words (product,
  people and place names), in text a reader sees: copy, alt text, comments, Markdown;
- **copied copy**: any six words in a row from the visible text of the pages read;
- **its code**: its distinctive class names and ids where they are used as class names, ids or
  CSS selectors, its distinctive custom property names, and any 160-character stretch of its CSS
  or 240-character stretch of its markup.

It also checks that `reference/`, which holds what it compares against, is exactly as the
scripts wrote it.

What it can't promise:

- It matches text, not meaning. A paraphrase of the site's copy, a design that copies the
  brand's look in a recognizable way, or a logo drawn to resemble the real one passes it. The
  placeholder rules and your review cover those.
- A brand name made of ordinary words ("Open Field Studio") is caught as the whole name, but
  its ordinary words alone aren't, since that would flag every use of them. Likewise a name
  from the site's text that is also a common word ("Bridge") isn't tracked, nor are the names
  of fonts and web tools a clone may mention ("Georgia", "React").
- Short names (under four letters) and names written in lower case in the site's own text
  aren't tracked as names.
- Copy is compared with the pages it read, not the whole site: the full text of the pages you
  chose, and the first few thousand characters of the others it sampled.
- Names common across the web (`.site-header`, `.container`, `--primary`) are not treated as
  the site's own: a deliberate list of generic names keeps them out.

When it is wrong, the run shows you the finding and asks; you can waive it, one match at a
time, and the waiver is noted in `NOTES.md`. A brand name or the domain can't be waived.

## Challenge pages: a hard stop

If a page answers with a CAPTCHA, a "checking your browser" page or any other bot challenge
(Cloudflare, reCAPTCHA, hCaptcha, Turnstile, a 403/503 challenge), the plugin stops that page
and tells you. It never tries to get past one. You can choose another page of the site or skip
that one.

## License

MIT
