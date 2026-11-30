# Building the clone

Read this before the first section. `dc <command>` is the full command line from SKILL.md,
`node <plugin>/scripts/dc.mjs <command>`, written out in full as its own Bash call each time.
`<out>` is the output folder. Never read or write outside `<out>`, never edit `reference/`, and
never write a script of your own: the commands below answer every measuring question.

## What to read for a section

- **`dc info <out> --page <id> --section <name>`** prints, at both widths:
  - the section's box, background and padding, and the path of its screenshot;
  - each text style (size, line height, weight, family, color, kind, characters);
  - radii, shadows, and counts of images, buttons, headings, links and inputs;
  - what it holds, in order: headings with their level and size, paragraphs with their
    character counts, buttons, lists, inputs, and images with their size, position and
    average color; the widest row of side-by-side items, with count, width and gap;
  - the hover and focus looks measured on its links and buttons. Build exactly these, and
    none where it says none were measured.
  `dc info <out> --page <id>` lists every section with its box, the stretches no section
  covers (usually margins: build them as spacing), blank stretches, and what was hidden.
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
- **Logo**: `assets/logo-mark.svg`, scaled to the original logo's bounding box (its width and
  height). It is a neutral mark: never shape it after the brand, and never mirror the brand's
  letter count, word shape or silhouette (no five bars for a five-letter name). Use it as
  `<img src="assets/logo-mark.svg" width="…" height="…" alt="">`, which works from disk and
  shows it grey. To recolor it, paste the SVG inline and delete the `style` attribute on its
  root, so `currentColor` follows your CSS `color`. Never load it with `fetch()`: that fails
  when the page is opened from disk. Where the original sets its name in text, use a neutral
  word such as "Logo".
- **Copy**: `dc filler 40 120 300` prints neutral text of about each length, one per line.
  Match each outline item's character count, so lines wrap the same way. Use short neutral
  labels for buttons, nav and tags ("Lorem", "Ipsum").
- **Icons**: simple generic shapes (circle, square, chevron) at the same size and color.

## The self-check loop

1. `dc check <out> --page <id> --section <name>` serves the clone and screenshots it at 1440
   and 390. For each width it prints:
   - the pixel score and a coarse score (8x8 blocks, which forgive anti-aliasing and 1-px
     shifts), and the height difference;
   - for a section taller than about one and a half screens, a score per 600 px slice, with
     the worst slices named and pictured;
   - the measured differences in sentences: background, padding, text styles with no match,
     radii and shadows, counts;
   - one picture to look at: original | clone | diff side by side (`<name>.compare.png`).

   It also runs the brand and code scan, and exits 1 if the scan finds anything.
2. Look at the compare picture whenever the score is under about 90; for a tall section, look
   at the worst slices. Red is a changed pixel, and orange is area only one side has. Don't
   crop screenshots yourself: `dc shot` makes any other view you need.
3. Fix the clone and run the check again. Stop after 2–3 rounds, even if gaps remain.
4. Placeholder copy and boxes never match pixel for pixel, so text-heavy sections keep a lower
   pixel score. Go by the coarse score, the height and the measured differences. Never chase
   the pixel score by putting the source's words or images back.
5. Show the user the scores at both widths and what still differs, in plain words. Ask them to
   approve, or to say what to change.

`dc check <out> --page <id>`, with no `--section`, checks the whole page. Use it for the
final pass. Its page score is the built sections' scores weighed by their size; sections not
built yet are listed as such and left out of it. `--width 390` limits a check to one width.

A scan finding you believe is wrong goes to the user (SKILL.md rule 6), never into an edit of
`reference/`.

## NOTES.md

`NOTES.md` is a short log of what the user approved and decided, in neutral words. For
example: "Tokens approved, with the heading font swapped for a free one." Or: "Header approved
at 1440 and 390 (coarse 97%)." Or: "Hero: the user wants a larger gap below the title." Never
write the brand, the domain, the URL, a name from the source's text, the original font's name
or a source class name in it. `dc skip` and `dc allow` add their own lines.

## Stacks other than plain HTML

- **Plain HTML + CSS (default).** Put `index.html` for the first page and `<id>.html` for the
  others at the output folder's root. Link `tokens.css` and then `styles.css`. `dc check` and
  the compare page serve the folder as it is.
- **A framework.** Write a minimal project by hand in the output folder: `package.json` with
  pinned versions, the framework's config, and one route per chosen page. Import `tokens.css`
  globally. Add `node_modules/` and the build output to `.gitignore`. Ask before an `npm
  install` that will download a lot; it runs in the output folder.
  - Start its dev server with `dc dev <out>` (Vite, Astro, Next or SvelteKit). It picks a free
    port (never a fixed one such as 5173: another project may hold it), runs the dev server in
    the background with its log in `reference/dev.log`, and points `check` and the compare page
    at it. For another stack, `dc dev <out> --free-port` prints a free port; start the dev
    server on it yourself (the user approves that command), then run
    `dc config <out> --clone-url http://127.0.0.1:<port>/`.
  - Tell the scripts the routes: `dc config <out> --path home=/ --path article=/article`.
  - Then start the compare page with `dc serve <out> --detach`.
  - If a later turn finds the dev server down, run `dc dev <out>` again. `dc finish` stops it.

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
