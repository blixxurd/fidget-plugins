# Building the clone

Read this before the first section. `dc` is `node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs`, and
`<out>` is the output folder.

## What to read for a section

Use these, all under `<out>/reference/pages/<id>/`:

- **Screenshots**: `1440/sections/<name>.png` and `390/sections/<name>.png` show the section
  at each width. `1440/page.png` and `390/page.png` show the whole page. Look at them with
  Read.
- **`extract.json` → `widths.<w>.profiles.<name>`**: what was measured.
  - `box`: position and size.
  - `bg` and `padding`.
  - `texts`: each text style, with size, weight, family, color, line height, kind and how many
    characters use it.
  - `radii`, `shadows`, and `counts` of images, buttons, headings, links and inputs.
- **`extract.json` → `widths.<w>.outlines.<name>`**: what the section holds, in order.
  - `items`: headings with their level and size, paragraphs with character counts, buttons,
    images, lists and inputs, each with its size.
  - `row`: repeated items side by side, with their count, item width, gap and number of rows.
  - The outline never includes the source's text.
- **`extract.json` → `states`**: each link and button look, as it is, on hover and on focus.
- **`extract.json` → `widths.<w>.uncovered`**: stretches of the page outside any section,
  usually margins. Build them as spacing.
- **`reference/tokens.json`**: what each token merged and where it came from.
  `reference/fonts.json` holds the font plan.

A text color of `rgba(0, 0, 0, 0)` usually means gradient-filled text; the screenshot shows
the gradient. `source.html` and `css/` hold the source's own code. You may look up a value
there that isn't measured, such as a gradient's stops. Never copy any of their text. The
scanner compares the clone against them and flags copied stretches.

## Writing it

- Mark each section's root element `data-dc-section="<name>"`, using the original's name
  (`header`, `hero`, `section-2`, `footer` …). The self-check pairs sections by this name.
- Use your own class names, by role (`.site-header`, `.hero`, `.card-grid`, `.quote`). Never
  echo the source's names, even in changed form.
- Use the tokens: `var(--color-text)`, `var(--space-4)`. When a value has no token, use the
  measured value as is.
- Desktop first at 1440, then media queries to match the 390 screenshots. A section hidden at
  one width in the original stays hidden at that width.
- Shared parts, such as the header and footer, are identical on every page. In plain HTML,
  repeat the same markup on each page and share the CSS. In a framework, make one component.

## Placeholders

- **Images**: a box of the measured size or aspect ratio. Give it a flat neutral fill near
  the image's average tone, so the layout reads the same. No real photos, icons or
  illustrations from the source.
- **Logo**: `assets/logo-mark.svg` at the measured size. Where the original sets its name in
  text, use a neutral word such as "Logo".
- **Copy**: `dc filler <chars>` gives neutral text of about that many characters. Match each
  outline item's character count, so lines wrap the same way. Use short neutral labels for
  buttons, nav and tags ("Lorem", "Ipsum").
- **Icons**: simple generic shapes (circle, square, chevron) at the same size and color.

## The self-check loop

1. `dc check <out> --page <id> --section <name>` serves the clone and screenshots it at 1440
   and 390. For each width it prints:
   - the pixel score and a coarse score (8x8 blocks, which forgive anti-aliasing and 1-px
     shifts);
   - the height difference;
   - the measured differences in sentences: background, padding, text styles with no match,
     radii and shadows, counts;
   - three image paths: original, clone and diff.

   It also runs the brand and code scan, and exits 1 if the scan finds anything.
2. Read the diff image whenever the score is under about 90. Red is a changed pixel, and
   orange is area only one side has.
3. Fix the clone and run the check again. Stop after 2–3 rounds, even if gaps remain.
4. Placeholder copy and boxes never match pixel for pixel, so text-heavy sections keep a lower
   pixel score. Go by the coarse score, the height and the measured differences. Never chase
   the pixel score by putting the source's words or images back.
5. Show the user the scores at both widths and what still differs, in plain words. Ask them to
   approve, or to say what to change.

`dc check <out> --page <id>`, with no `--section`, checks the whole page. Use it for the
final pass. `--width 390` limits a check to one width.

## NOTES.md

`NOTES.md` is a short log of what the user approved and decided, in neutral words. For
example: "Tokens approved, with the heading font swapped for a free one." Or: "Header approved
at 1440 and 390 (coarse 97%)." Or: "Hero: the user wants a larger gap below the title." Never
write the brand, the domain, the URL or a source class name in it.

## Stacks other than plain HTML

- **Plain HTML + CSS (default).** Put `index.html` for the first page and `<id>.html` for the
  others at the output folder's root. Link `tokens.css` and then `styles.css`. `dc check` and
  the compare page serve the folder as it is.
- **A framework.** Write a minimal project by hand in the output folder: `package.json` with
  pinned versions, the framework's config, and one route per chosen page. Import `tokens.css`
  globally. Add `node_modules/` and the build output to `.gitignore`. Ask before an `npm
  install` that will download a lot.
  - Start its dev server detached, so it outlives the turn:
    `nohup npm run dev -- --port 5173 > reference/dev.log 2>&1 &`.
  - Tell the scripts where the pages are:
    `dc config <out> --clone-url http://localhost:5173 --path home=/ --path detail=/detail`.
  - Start the compare page with `dc serve <out> --detach --dev-url http://localhost:5173`.
  - If a later turn finds the dev server down, start it again.

## The style guide

`style-guide.html` must hold all of the following. `dc styleguide` writes and refreshes the
token part; you fill the rest.

- **Palette**: every color token with its name and value. Generated.
- **Type scale, families, weights, line heights, spacing, radii and shadows.** Generated.
- **Buttons and links**, in `#buttons-and-links`: every look from `extract.json` → `states`,
  each shown live, plus a copy held in its hover state and one in its focus state. Do this
  with extra classes that repeat the `:hover` and `:focus-visible` rules, for example
  `.button.is-hover`.
- **Components**, in `#components`: every component the build uses, each with placeholder
  content and a short neutral heading. Examples are the header, footer, cards, tags, lists,
  quotes, forms and the hero.

It links the clone's own stylesheets, so it always shows the components as built.
