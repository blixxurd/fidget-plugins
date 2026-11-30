# Building the clone

`dc guide` prints this. `dc <command>` is the full command line from SKILL.md,
`node "<plugin>/scripts/dc.mjs" <command>`, written out in full as its own Bash call each
time. `<out>` is the output folder. Never read or write outside `<out>`, never edit
`reference/`, and never write a script of your own: the commands below answer every
measuring question.

## What to read for a section

- **`dc info <out> --page <id> --section <name>`** prints, at both widths:
  - the section's box, background and padding, and the path of its screenshot;
  - each text style (size, line height, weight, family, color, kind, characters);
  - radii, shadows, and counts of images, buttons, headings, links and inputs;
  - what it holds, in order: headings with their level and size, paragraphs with their
    character counts, buttons, lists, inputs, images with their size, position and
    average color, and icons (an image or SVG up to 64 px) with their size, position and
    glyph color; the widest row of side-by-side items, with count, width and gap;
  - any `UNSEEN` row: images or SVGs the page has where the screenshot shows one flat color
    (a carousel, lazy loading, an animation that never ran). Build a row of placeholder
    boxes of the sizes it gives there, and list it in the review;
  - the hover and focus looks measured on its links and buttons. Build exactly these, and
    none where it says none were measured. A look applies only to the element it was
    measured on (`info` gives its kind and text length): one probe stands for elements that
    look alike at rest, but their hovers may differ, so a red hover measured on one utility
    link is that link's, not every link's beside it. A look marked `suspect, build no change`
    would leave its own text or icon nearly invisible on what is behind it (under 1.5:1),
    which the reading can't trust: build no hover there.
  `dc info <out> --page <id>` lists every section with its box, the stretches no section
  covers (usually margins: build them as spacing), blank stretches (and any unseen rows in
  them), and what was hidden.
- **Screenshots**: the section picture `info` names, at each width. Look at them with Read.
- **`reference/tokens.json`**: what each token merged, and the colors left out with what they
  were used for. `reference/fonts.json` holds the font plan.

When the numbers don't answer a question, measure instead of guessing:

- `dc measure <out> --page <id> --section <name> [--selector "h2, .x"] [--width 390]`: every
  visible element's box, font (size/line height, weight, family, letter spacing), color, line
  count, background, border, radius, padding, margin, gap and shadow, read from the live
  original. `--of clone` reads your clone the same way, to compare.
- `dc pixel <out> --page <id> --at 120,640` gives the color at a point of the screenshot;
  `--row 640` or `--col 120` gives the runs of color along a line, which shows edges, gaps and
  borders. `--of clone` reads the clone's last check screenshot.
- `dc shot <out> --page <id> --section <name>` (or `--selector`, or `--region x,y,w,h`) makes
  one picture, original | clone | diff, of just that part, in `reference/scratch/shots/`.
  `--of original` or `--of clone` makes a picture of one side.

A text color of `rgba(0, 0, 0, 0)` usually means gradient-filled text; the screenshot shows
the gradient. `reference/pages/<id>/source.html` and `css/` hold the source's own code. You may
look up a value there that isn't measured, such as a gradient's stops. Never copy any of their
text. The scanner compares the clone against them and flags copied stretches.

## Writing it

- Mark each section's root element `data-dc-section="<name>"`, using the original's name
  (`header`, `hero`, `section-2`, `footer` …). The self-check pairs sections by this name, and
  a section shared by several pages has the same name on each.
- Use your own class names, by role (`.site-header`, `.hero`, `.card-grid`, `.quote`). Never
  echo the source's class names, ids or custom property names, even in changed form.
- Use the tokens: `var(--color-text)`, `var(--space-4)`. When a value has no token, use the
  measured value as is.
- Desktop first at 1440, then media queries to match the 390 screenshots. A section hidden at
  one width in the original stays hidden at that width. Menus hidden off-canvas at 390 are left
  out (rule 7); build the visible menu button only.
- Shared parts, such as the header and footer, are identical on every page. In plain HTML,
  repeat the same markup on each page and share the CSS. In a framework, make one component.

## Placeholders

- **Images**: a box of the measured size or aspect ratio, filled flat with the average color
  `info` gives for it, so the layout reads the same. No real photos, icons or illustrations
  from the source.
- **Logo**: `assets/logo-mark.svg` at the original logo's box, its width and height, for
  every logo on the page: the header's, the footer's, a round badge. It fills any box: in a
  wide, wordmark-shaped box it is a square mark the box's height with one bar running to the
  right edge; in a square box it is the mark alone (for a round logo, add
  `border-radius: 50%`). It is a neutral mark: never shape it after the brand, never mirror
  the brand's letter count, word shape or silhouette (no five bars for a five-letter name),
  and never draw a logo or a blank shape of your own instead. Use it as
  `<img src="assets/logo-mark.svg" width="…" height="…" alt="">`, always with both sizes,
  which works from disk and shows it grey. Give it the original logo's color: paste the SVG
  inline and delete the `style` attribute on its root, so `currentColor` follows your CSS
  `color`. `dc check` flags a mark that barely shows or whose color is far from the logo's,
  and the section doesn't pass until it's fixed. Never load it with `fetch()`: that fails
  when the page is opened from disk. Where the original sets its name in text, use a neutral
  word such as "Logo".
- **Copy**: `dc filler 40 120 300` prints neutral text of about each length, one per line.
  Match each outline item's character count, so lines wrap the same way. Use short neutral
  labels for buttons, nav and tags ("Lorem", "Ipsum").
- **Social icons**: real icons, from the plugin's own standard set, never the site's. `dc info`
  lists each social link with its platform; the icon's own box and color (from its style, or
  off the screenshot when the style can't say); the link's box, background and radius around
  it; and its measured hover and focus, the icon's own color change among them, and names the file extraction copied into `assets/social/`
  (`facebook.svg`, `x.svg`, …; a platform the set lacks gets `link.svg`, email gets
  `email.svg`). Use that file at the measured size and color (inline it to color it with
  `currentColor`, as with the logo), inside `<a href="#">`. Never the site's own SVG or its
  account address.
- **Other icons**: every `icon` that `info` lists (an image or inline SVG up to 64 px) is a
  simple generic glyph (a circle, square or chevron, as inline SVG) at its measured size,
  drawn in its glyph color, on a transparent ground. Never a flat box of the average color:
  icons count in the layout score.

## The self-check loop

1. `dc check <out> --page <id> --section <name>` serves the clone and screenshots it at 1440
   and 390. For each width it prints:
   - PASS or "not yet", the layout score (8x8 blocks, with the original's photos and videos
     masked out of both sides, so their flat placeholders don't count against you; icons are
     not masked), the pixel score, the height difference and the number of measured
     differences. The layout score is the one the bar uses;
   - for a section taller than about one and a half screens, a score per 600 px slice, with
     the worst slices named and pictured;
   - the measured differences in sentences: background, padding, text styles with no match,
     radii and shadows, counts;
   - one picture to look at: original | clone | diff side by side (`<name>.compare.png`);
   - the round, and what to do next.

   It also runs the brand and code scan, and exits 1 if the scan finds anything.
2. **The bar.** A section passes when, at both widths, the layout score is at least 90%, its
   height is within 3% of the original's (or 16 px for a short one), and at most 2 measured
   differences are left. After 4 rounds the check tells you to move on whatever the score;
   the review lists what still differs. Don't spend more rounds than that on one section. A
   round is a change to what the clone draws for the section: checking again with nothing
   changed says "unchanged since the last check" and doesn't count. Checks of different
   sections may run at the same time.
3. Look at the compare picture each round; for a tall section, look at the worst slices. Red
   is a changed pixel, and orange is area only one side has. Don't crop screenshots yourself:
   `dc shot` makes any other view you need.
4. Placeholder copy and boxes never match pixel for pixel, so the pixel score stays lower.
   Go by the layout score, the height and the measured differences. Never chase the pixel
   score by putting the source's words or images back.

`dc check <out> --page <id>`, with no `--section`, checks the whole page. Use it once every
section is done. Its page score is the built sections' scores weighed by their size; sections
not built yet are listed as such and left out of it. `--width 390` limits a check to one width.

A scan finding you believe is wrong goes into the review for the user (SKILL.md rule 6), never
into an edit of `reference/` or a rename to dodge it.

## NOTES.md

`NOTES.md` is a short run log in neutral words, under `## Run log`, written as you go: a line
each time you decide something on your own, and why. For example: "Tokens kept as drafted; the heading font swapped for a free
one of the same class." Or: "Hero: moved on after 4 rounds at 86% layout at 390; the image
grid's gaps still differ." Or: "A blank stretch in section-4 built as a plain box." Never write
the brand, the domain, the URL, a name from the source's text, the original font's name or a
source class name in it. `dc skip`, `dc allow` and `dc finish` add their own lines. Stops,
errors and failed commands go in a run log of their own in `reference/`, which `dc next` and
`dc review` show: never look for them anywhere else.

## Stacks

- **Plain HTML + CSS (default).** Put `index.html` for the first page and `<id>.html` for the
  others at the output folder's root. Link `tokens.css` and then `styles.css`. `dc check` and
  the compare page serve the folder as it is.
- **React.** `dc dev <out>` writes the starting files (`index.html`, `src/main.jsx`,
  `src/App.jsx`, and a `package.json` and `vite.config.js` for running it later without the
  plugin) where the folder has none, and starts Vite on a free port from the plugin's own
  pinned packages and settings, pointing `check` and the compare page at it. `App.jsx` picks
  each page's component by the address: `/` is the first page, `/<id>` the others. Import
  `tokens.css` from `index.html` (the starter does). Only React and React DOM can be imported:
  don't add packages or a `node_modules` folder (`dc dev` refuses to start with one), write
  plain `.css` (Sass, Less, Stylus and SugarSS files are refused), and don't rely on a
  `vite.config.js` or PostCSS setup of your own, since the scripts' server never reads them.
  If a later turn finds it down, run `dc dev <out>` again; `dc finish` stops it.
- **Another framework** (Next.js, Astro, SvelteKit, Vue, Svelte, …). These run the clone's
  code in Node, so the scripts never start them, and their setup happens right after the one
  question, while the user is there to approve it:
  - Write a minimal project by hand in the output folder: `package.json` with pinned
    versions, the framework's config, one route per chosen page, `tokens.css` imported
    globally, and `node_modules/` and the build output in `.gitignore`.
  - Install its packages, then start its dev server in the background on the port
    `dc dev <out> --free-port` prints (never a fixed port such as 5173: another project may
    hold it). The user approves both commands.
  - `dc dev <out> --port <port>` records it for `check` and the compare page. The routes
    follow the page ids (`/` for the first, `/<id>` for the others).
  - The compare page: `dc serve <out> --detach`.

## The style guide

`style-guide.html` must hold all of the following. `dc styleguide` writes and refreshes the
token part; you fill the rest.

- **Palette**: every color token with its name and value. Generated.
- **Type scale, families, weights, line heights, spacing, radii and shadows.** Generated.
- **Buttons and links**, in `#buttons-and-links`: every look `dc info` lists, each shown live,
  plus a copy held in its measured hover state and one in its measured focus state. Do this
  with extra classes that repeat the `:hover` and `:focus-visible` rules, for example
  `.button.is-hover`. A look with no measured hover or focus gets no such copy.
- **Components**, in `#components`: every component the build uses, each with placeholder
  content and a short neutral heading. Examples are the header, footer, cards, tags, lists,
  quotes, forms and the hero.

It links the clone's own stylesheets, so it always shows the components as built.
