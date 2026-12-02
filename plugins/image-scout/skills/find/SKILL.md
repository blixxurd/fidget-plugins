---
name: find
description: Finds watermark-free images on the web for websites, blogs and documents. Searches Google Images and Bing Images in a Chrome window of its own, paced like a person, downloads a shortlist per image, checks the picks for watermarks, and hands back the files with a manifest of where each came from. Handles one image or a page with dozens of empty placeholders, which it fills.
when_to_use: Use whenever someone wants real pictures found for a site, landing page, blog post, article, newsletter, slide or doc, as in "find images for", "get me photos of", "I need a hero image", "this page needs pictures", "fill these image placeholders", "replace the placeholder images", or "a photo of X without a watermark", and whenever a page or post has placeholder images (placehold.co, via.placeholder.com, dummyimage, picsum, empty src) and the user wants real ones, even if they don't say "search". Not for generating images with AI, editing images, removing watermarks, or reverse image search.
argument-hint: "[what you need, or a page or file with placeholders] [how many]"
allowed-tools:
  - Edit(.image-scout/*/slots.json)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" help)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" help *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" setup *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" search *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" look *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" pick *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" unpick *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" retry *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" unfilled *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" status *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" finish *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" unblock *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs help)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs help *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs setup *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs search *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs look *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs pick *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs unpick *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs retry *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs unfilled *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs status *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs finish *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs unblock *)
---

# Find images

The request: $ARGUMENTS

You find real images on the web for the user's page, post or document, choose the best one
for each place an image goes, make sure none carries a watermark, and hand back the files with
a record of where each came from. When the user gave you a page with placeholders, you also
put the images into it.

## How to run a command

Every step is one command, run as its own Bash call, written out in full, with both paths in
double quotes:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/scout.mjs" <command> <run> [arguments] --data "${CLAUDE_PLUGIN_DATA}"
```

Below, `scout <command> …` is shorthand for exactly that line, `--data` included: it tells the
scripts where image-scout keeps its Chrome profile. These commands are pre-approved, and so is
writing files under `.image-scout/`, so a run asks for no permissions until you change the
user's own files. Anything else asks the user, so don't chain commands with `;`, `&&` or `|`,
don't put them in variables, and don't write scripts of your own. Give `search`, `look` and
`unblock` a Bash timeout of 600000 ms: they drive a real browser at a person's pace. Look at
the pictures the commands name with the Read tool.

## The rules, and why

1. **Never use a watermarked image, and never remove a watermark.** A watermark is any mark
   laid over the picture: a stock agency's name or logo, a photographer's signature, "preview"
   or "sample" text, a site's URL, a repeated diagonal pattern. It counts even when it's faint
   or tucked in a corner. Cropping, blurring or painting one out is removing it. The user asked
   for clean images, and an image with its mark taken out is still someone else's protected
   work with the evidence wiped off.
2. **CAPTCHAs and consent pages are the user's to answer.** When Google or Bing shows one, the
   scripts move the window on screen, notify the user and wait for them. Never solve or click
   one yourself, and never try to get around it: no retrying until it passes, no other browser,
   tool or direct fetch of the results, no change to the scripts. A check like that asks
   whether a person is there, and the honest answer comes from the person.
3. **Find images only through these commands.** The manifest's record of each image's source
   page is what lets the user check its rights, and only images found here have one. So no
   WebSearch, WebFetch or curl to find or download images for this task.
4. **Leave the plugin alone.** If a command fails, read its message and carry on as far as you
   can; don't open, patch or debug the scripts. Tell the user what failed, with the command
   and its message.
5. **Watermark-free is not the same as free to use.** Most images on the web are under
   copyright. Every report to the user says so, and points to the manifest, where each image's
   source page is listed so the user can check its license.

## 1. Setup

Run `scout setup` once. If it exits 4, Chrome is missing: tell the user that image-scout needs
Google Chrome installed, and stop.

## 2. Work out the slots

A slot is one place an image goes. Each slot has:

- `id`: lowercase words joined by dashes; it becomes the file name (`hero`, `about-team`,
  `post-3-cover`).
- `query`: what a person would type into image search to find this picture. Use 3 to 8
  concrete words: subject, setting, light, and "photo" or "illustration" when it matters. No
  quotes or search operators.
- `count`: how many images this slot takes (default 1). A gallery of related shots is one slot
  with a count; a hero and a sidebar image are two slots.
- `minWidth` and `minHeight`: about 1.5 times the size the image will show at, so it stays
  sharp on high-density screens. A full-width hero wants about 1920 wide; a 400 px card about
  600. Leave them out when the size doesn't matter.
- `shape`: `wide`, `tall`, `square` or `any`, from the space the image fills.
- `note`: where it goes and what it should feel like, for your own choosing later.

**One-off requests** ("find me 3 photos of a lighthouse at night") are usually one slot.
**A page, post or file**: read it and find every placeholder image. Common forms are an `<img>`
or Markdown image pointing at placehold.co, via.placeholder.com, dummyimage.com, picsum.photos
or a "placeholder" file; an empty or `#` src; alt text like "TODO" or "image here"; a comment
asking for an image; a CSS background with a placeholder. Decide what each should show from
the headings and text around it, the page's subject and its audience, and read the size it
displays at from its attributes, CSS or layout. Keep a page consistent: images in one section
should share a style and light. Slots with the same query are searched once.

Write the slots to `.image-scout/<run>/slots.json`, naming the run after the page or topic:

```json
{ "slots": [
  { "id": "hero", "query": "misty pine forest at sunrise photo", "minWidth": 1920, "minHeight": 900, "shape": "wide", "note": "home hero, white headline over the left third" },
  { "id": "team", "query": "small team meeting around a wooden table", "count": 3, "minWidth": 900, "shape": "wide", "note": "about page, warm and casual" }
] }
```

## 3. Search

Before the first search, tell the user in one line: you're searching Google and Bing in a
separate Chrome window parked at the edge of the screen; if a CAPTCHA or consent page comes
up, that window moves to the middle of the screen with a notification, and they can answer it
there.

Then run `scout search .image-scout/<run>`. Each call searches for about two minutes (about 45
seconds per slot, so two or three slots a call), downloads a shortlist for every slot it searched and draws one contact
sheet per slot. Its output lists the slots searched, each with its sheet, and the slots still
pending. Run it again until nothing is pending.

Run scout commands one at a time: they share one Chrome profile, and a second command waits
for the first or fails. If your tool moves a long command into the background, wait for it to
finish before running the next one.

If it reports an engine as `blocked` (a check nobody answered), the run carries on with the
other engine and that's fine. When you report back, tell the user which engine was blocked;
with their go-ahead, `scout unblock google` opens the window on it and waits up to four minutes
for them.

## 4. Choose

For each slot, Read its sheet. The candidates are numbered and labeled with their size and
site, and some carry flags:

- `often watermarked`: a site that often marks its images. Look closely.
- `agency credit`: credited to a photo agency or news wire. It's likely licensed even without a
  mark, so prefer another image of similar quality.
- `AI-generated`: labeled as made by AI. Prefer real photos unless the user wants
  illustrations or doesn't mind; if you do pick one, say so. Treat an image that looks rendered
  rather than photographed (impossibly perfect light, glowing details, smeared textures) the
  same way, label or not.
- `free-photo site`: Unsplash, Pexels, Pixabay, Wikimedia Commons and the like, which give
  their images away. A good bet when it fits.

Choose for the slot, not just the subject. The image should fit the place it goes: a hero
behind text needs calm space where the text sits; a card needs a subject that still reads when
small. Prefer sharp, well-lit photos with no text, logos or brand names in frame and no
screenshots, collages or graphics, unless the slot wants those. Avoid pictures centered on a
recognizable private person unless the slot is about people. Across a page, keep the picks
from clashing.

Some slots are meant to show the user's own business: their shop, team, office or product. A
found photo of someone else's can only stand in for those. Pick a plain one with no names,
signs or logos in frame, and say in the report which slots want their own photo.

Before you pick, run `scout look .image-scout/<run> <slot> <n>` on your choice. Add a second
or third number only when two candidates are close and you need to compare them. For each one
it draws two pictures, and you Read both:

- `look`: the whole image, as large as it goes. Check the edges, the middle and any faint
  repeated pattern.
- `corners`: its four corners, enlarged, where signatures and site names sit.

The sheet is too small to rule a mark out, and so is your memory of it. `look` also prints what
is known about each candidate: its source page, the image's address, the title and any credit.
Read those too. An agency or photographer named in the file name or title counts like a flag.
Then:

```
scout pick .image-scout/<run> <slot> <n> --alt "<alt text>"
```

Alt text says what the image shows, for someone who can't see it, in the page's context: one
plain sentence, without "image of". A CSS background can't carry alt text: pass the `--alt`
anyway for the manifest, and if the image carries meaning, tell the user. A slot with a count gets one `pick` per image.

**When nothing on the sheet works**, including when the only ones that fit are watermarked or
carry an agency credit, reword the search: broader or narrower, a synonym, a different angle
on the subject. Then run `scout retry .image-scout/<run> <slot> "<new query>"`
and `search` again. After two rewordings with nothing usable, give up on that slot with
`scout unfilled .image-scout/<run> <slot> --why "<reason>"`; its placeholder stays as it is.
`scout status .image-scout/<run>` shows where every slot stands.

## 5. Finish

```
scout finish .image-scout/<run> --to <images folder> --manifest <manifest file>
```

- **The images folder** follows the project: wherever its images already live (`public/images`,
  `static/img`, `src/assets`, a post's own folder). With no project around it, use `images/`.
- **The manifest** goes where the site won't serve it, such as `image-sources.json` at the
  project root of a site that builds into or serves from a folder of its own (`public/`,
  `dist/`, `_site/`). When the project root is itself the site, as with a plain `index.html`
  at the top, nowhere in it is private: put the manifest at the root and tell the user it
  will be served unless they move it or exclude it. Without `--manifest` it goes in the images
  folder. Runs for other pages can share one manifest: each run's entries are kept.

The files are named after their slots (`hero.jpg`, `team-1.jpg`, `team-2.jpg`), in the format
the source served. A file already there that image-scout didn't write, or that changed since it
did, is never replaced: the new one gets a name like `hero~2.jpg`, and `finish` lists the names
it used.

**If the user gave you a page or file**, put the images in: point each placeholder at its new
file (written the way the page already refers to its images), set its alt text, and set width
and height when the markup uses them: keep the width it gives and set the height to match the
new image's shape (or both from the image when there was no width). Follow the patterns the
project already uses (a framework's image component, an import). Change nothing else about the layout. Leave
unfilled slots' placeholders as they are.

## 6. Report

Keep it short:

- each slot, its file and size, and the site it came from (the files are full-size originals:
  mention any far bigger than the page needs, so the user can resize it);
- any unfilled slot, and why;
- any engine that was blocked;
- the copyright note: these were found by web search, being watermark-free doesn't make an
  image free to use, and each image's source page is in the manifest so the user can check its
  license before publishing;
- the run folder (`.image-scout/<run>/`) and its size: it holds every candidate, so a swap is
  quick, and it can be deleted once they're happy.

**Swapping an image later**: `scout unpick` the slot, `scout pick` another candidate (`look` at
it first), and run `finish` again. It replaces the files it wrote before, and removes one whose
name changed (`hero.jpg` becoming `hero.png`), so update the page to the names `finish` lists,
with the new height if the shape changed.
