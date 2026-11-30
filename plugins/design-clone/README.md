# design-clone

A Claude Code plugin that **rebuilds a website's look and feel, visually only**. Give it a URL
and answer one question. It reads the site, names the design tokens, then rebuilds the pages
you chose section by section on its own, holding each section to a set bar against the
original's screenshot at 1440 and 390 px. At the end you review everything once.

What you get is a fresh build in the stack you pick. It uses placeholder images, a generic
logo mark and placeholder copy, and comes with `tokens.css` and a `style-guide.html`. It never
carries the brand's name or the site's own code.

## Install

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install design-clone@fidget
```

You need Node 20 or later and Google Chrome. On first use the plugin installs one pinned npm
package, `playwright-core` (about 3 MB, 14 MB on disk), into a folder of its own in the
plugin's data folder (or `~/.cache/design-clone` when there is none). It drives your installed
Chrome, in `/Applications` or `~/Applications`. If there is no Chrome, it asks before
downloading Playwright's Chromium (about 170 MB). The React stack adds pinned Vite and React
(about 39 MB) to the same place, once.

## Use

```
/design-clone:clone https://example.com
/design-clone:clone https://example.com/pricing medium react ./pricing-clone
```

It also starts on its own when you ask Claude to make a page or site look like a given URL.

1. **One question.** Whatever the command didn't say, in one go: the **size** (small, the
   page you gave, by default; medium, that page plus 2–3 pages of other kinds; large, one page
   per template, up to about 8), the **stack** (plain HTML + CSS by default, React, or another
   framework) and the **output folder** (`./clone-1/`, or the next free number). If the
   command said all three, it asks nothing.
2. **Then it runs on its own**, with no permission prompts in a normal session:
   - **Discover.** It reads up to about 12 pages of the site, at least 1 s apart, taking links
     in turn from the nav, the page body, the footer and sitemap.xml, and only two or three of
     each kind of address, so it reaches different templates. It groups them by template and
     picks the pages for the size you chose.
   - **Extract.** Screenshots and measurements of each page at 1440 and 390, a few pages per
     command so no step runs long. A page that stops at a bot check is left out.
   - **Tokens.** It measures colors, fonts, sizes, spacing, radii, shadows and borders, merges
     near-duplicates and gives them neutral names (`--color-text`, `--space-3`). Values come
     from the pages you chose; the other pages read only show whether a value is used
     site-wide. Fonts that are open or on Google Fonts stay as they are; a paid or unknown font
     is swapped for a free one of the same kind (sans for sans, slab for slab), and the swap is
     named to you in the chat, never in a file. Only the weights in use are loaded.
   - **Build.** Section by section, shared parts first. After each section it checks its own
     work against the original: screenshots of both, a layout score (8x8 blocks, with images
     masked, since their placeholders are flat boxes), the height and the measured values.
     A section is done when, at both widths, the layout score is at least 90%, the height is
     within 3% (or 16 px), and at most 2 measured differences are left. After 4 rounds it
     moves on anyway and notes what still differs.
   - Ads, overlays and the reCAPTCHA badge are hidden; a blank stretch (an embed that didn't
     load) becomes a plain box of the same size. Everything it decides goes in `NOTES.md`.
3. **One review.** A **compare page on localhost** shows the original's screenshot beside the
   live clone, with an overlay and opacity slider, a section picker and a 1440/390 toggle. The
   summary gives every page's and section's scores and what still differs, the token and font
   decisions, what was hidden, skipped or left as a placeholder, and any scanner finding it
   thinks is wrong, for you to waive or not.
4. **Your changes, then finish.** Tell it what to change; it fixes and rechecks. When you're
   happy it runs the final checks.

You get the clone, `tokens.css`, and `style-guide.html`: the palette with names, the type
scale, spacing, radii and shadows, every button and link with its hover and focus looks, and
every component, all with placeholder content.

Scope: the static look, plus the hover and focus looks measured on links and buttons; it
never invents others. Motion, carousels and menus that open or close are left out.

### What it asks permission for

The skill pre-approves its own commands and file edits inside an output folder whose name
contains "clone", for the turn it runs in. A normal interactive session still asks you:

- the one question at the start (and nothing else until the review);
- before every file edit, if you name an output folder without "clone" in it;
- with Next.js, Astro, SvelteKit, Vue, Svelte or another framework: installing its packages
  and starting its dev server, right after the question, since those run the clone's code in
  Node (plain HTML and React need neither: React runs on the plugin's own pinned Vite);
- before downloading Chromium, if there is no Chrome;
- to waive a scanner finding (`dc allow`), which is always yours to run.

Your later messages start new turns; the run re-invokes its small `revise` skill to carry the
same pre-approvals into them.

## The rules it keeps

- **Placeholders for images, logos and copy; social icons come from the plugin's own standard
  set.**
  - Images become boxes of the same size and average color.
  - The logo becomes a generic mark.
  - Copy becomes neutral text of similar length.
  - Social links get real platform icons, from a pinned copy of Simple Icons (CC0) shipped in
    the plugin, at the measured size and color, linking to `#`. Never the site's own icons or
    its account addresses. A platform the set lacks gets a generic link icon.
- **Nothing of the source in the deliverables.**
  - Never the brand name, the domain or a URL of the site.
  - None of the site's code: class names, ids, markup or CSS text.

  A scanner runs at every self-check and at the end, and the run can't finish while it finds
  anything. See [What the scanner can and can't promise](#what-the-scanner-can-and-cant-promise).
- **The source stays in `reference/`.** The URL, the screenshots and the measurements live only
  in the output's `reference/` folder, which the output's own `.gitignore` leaves out. At the
  end you're told it can be deleted. `NOTES.md`, the log of what was decided, stays brand-free.
- **It presents as an ordinary desktop Chrome user.**
  - Your installed Chrome, with a normal Chrome user agent, a real window size, and your
    locale, time zone and language.
  - No stealth plugins, no fingerprint spoofing, nothing that hides automation.
  - It never clicks a cookie or consent button. It hides those banners instead.

## What the scanner can and can't promise

It reads every text file of the output, whatever its extension, outside `reference/`,
`node_modules/`, `.git/`, build caches and lockfiles, and looks for:

- **the brand**: the site's name from its domain (on a hosting platform such as
  `name.vercel.app`, the site's own label), page titles and site name, and its distinctive
  word on its own ("Acme" of "Acme Games"). A name of several words counts anywhere; one word
  counts in copy, class names, ids, links, script names and file names, but not inside CSS
  declarations; and a one-word brand that is also an ordinary or CSS word ("Gap", "Linear")
  counts only in copy, written as a name;
- **the domain**, and the hosts the site loaded its assets from;
- **names from the site's text**: capitalized words of its titles, headings, navigation and
  copy that it never writes in lower case and that aren't common English words (product,
  people and place names), in text a reader sees: copy, alt text, comments, Markdown;
- **copied copy**: any six words in a row from the visible text of the pages read;
- **its code**: its distinctive class names and ids where they are used as class names, ids or
  CSS selectors, its distinctive custom property names, and any 160-character stretch of its CSS
  (compared after both are reformatted alike, CSS inside scripts included) or 240-character
  stretch of its markup;
- **links into `reference/`**: a link, `src`, `url()` or import that points there.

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
- Names common across the web (`.site-header`, `.container`, `--primary`), utility and
  accessibility classes (`justify-between`, `skip-link`) and the plugin's own token names
  (`--color-surface`) are not treated as the site's own: deliberate lists keep them out. So
  are the social platforms' names and the plugin's standard icons.

When it is wrong, the run never waives anything itself: the review lists the finding with the
command that would waive it, one match at a time, and the waiver is noted in `NOTES.md`. A
brand name, the domain or a link into `reference/` can't be waived.

## Challenge pages: a hard stop

If a page answers with a CAPTCHA, a "checking your browser" page or any other bot challenge
(Cloudflare, reCAPTCHA, hCaptcha, Turnstile, a 403/503 challenge), the plugin stops that page
and tells you. It checks the first response, before the page has had time to clear itself,
treats a page that reloads itself while loading as a challenge, and drops the cookies when it
stops. It never tries to get past one. If the page you gave stops, the run ends there; another
page that stops is left out and named in the review.

## License

MIT
