# image-scout

A Claude Code plugin that **finds watermark-free images for websites, blogs and documents**.
Ask for one picture, or hand it a page with fifty empty placeholders. It searches Google Images
and Bing Images in a Chrome window of its own, at a person's pace, downloads a shortlist for
each image, has Claude pick the best and check each pick for watermarks, and hands back the
files with a manifest of where every image came from. Given a page, it fills the placeholders
too.

## Install

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install image-scout@fidget
```

You need Node 20 or later and Google Chrome. Nothing is installed: the plugin drives your
Chrome directly, with no npm packages.

## Use

```
/image-scout:find a wide hero photo of a misty pine forest at sunrise
/image-scout:find 6 photos of people working in a bakery
/image-scout:find fill the image placeholders in src/pages/about.astro
```

It also starts on its own when you ask Claude to find pictures for a page or post, or to replace
placeholder images.

1. **Slots.** Claude works out where images go and what each should show: one slot for a simple
   request, or one per placeholder on a page. Each slot gets a search, a minimum size (about 1.5
   times the size it displays at) and a shape.
2. **Search.** For each slot it searches both engines and merges the results. Then it drops
   stock-agency images, images too small or the wrong shape, and duplicates, and downloads a
   shortlist of 8 to 24. A contact sheet shows the shortlist numbered, with sizes, sites and
   flags. A search takes about 45 seconds per slot, in rounds of two or three slots, so 16 slots
   take about half an hour all told, choosing included.
3. **Pick.** Claude reads each sheet, then looks at its choice large and at its four corners
   enlarged, where signatures and site names sit, and picks it with alt text. When nothing
   fits, it rewords the search, up to twice, and otherwise leaves that slot unfilled and tells
   you why.
4. **Finish.** The picks are copied into your images folder, named after their slots
   (`hero.jpg`, `team-1.jpg`), with a manifest (`image-sources.json`) listing each image's
   source page, address, size, credit and alt text. For Pexels and Wikimedia images the source
   page is the image's own page, worked out from its address, since an engine sometimes gives
   the page of a related photo. Given a page, Claude points each placeholder at its image,
   with its alt text and size.

Swapping an image later is quick: everything downloaded stays in `.image-scout/<run>/` until
you delete it.

**What it costs.** Claude looks at every contact sheet and close-up, so tokens grow with the
number of images. In testing, one hero image took about 100,000 tokens and 6 minutes, a blog
post with 5 images about 150,000 and 10 minutes, and a landing page with 16 about 330,000 and
half an hour.

## Watermarks and copyright

- **No watermarked images, and no watermark removal.** It skips stock agencies outright (Getty,
  iStock, Shutterstock, Alamy, Adobe Stock, Dreamstime, 123RF and dozens more), flags
  sites that often watermark, and Claude checks a large view of every pick: corners, edges and
  faint patterns. It never crops, blurs or paints out a mark.
- **Watermark-free is not the same as free to use.** Most images on the web are under copyright,
  and the search applies no license filter. The manifest lists every image's source page so you
  can check its license before you publish. The contact sheets flag images from free-photo sites
  (Unsplash, Pexels, Pixabay, Wikimedia Commons…), images credited to a photo agency or news
  wire, and images labeled as AI-generated. Claude prefers the first and avoids the other two.
- **Automated searching may go against Google's and Bing's terms of service.** image-scout
  searches at a person's pace and stops for every check, but how you use it is up to you.

## The browser

- **Your own Chrome, with a profile of image-scout's own**, kept in the plugin's data folder
  (`~/.claude/plugins/data/…`, or `~/.cache/image-scout` when the scripts are run by hand). It
  never touches your everyday Chrome profile. Cookies, consent choices and any check you
  answer stay there for the next run.
- **It looks and behaves like a person's browser.** Chrome starts with its normal settings and
  without the automation switch, so pages see `navigator.webdriver` off and Chrome's ordinary
  user agent. Claude types each query into the search box one key at a time, moves the pointer
  over a few results, and scrolls in bursts with pauses. It never turns on the DevTools features
  that pages can detect, and runs its own scripts where the page can't see them.
- **The window is parked** at the bottom-right corner of the screen, all but a sliver off screen.
  It doesn't take focus from what you're doing.
- **CAPTCHAs and consent pages are yours.** When Google or Bing shows one, the window moves to
  the middle of the screen and you get a notification with a sound. Answer it there, and the run
  carries on. macOS won't let the window jump in front of the app you're using, so look for it
  when the notification comes. If nobody answers within 2½ minutes, the run carries on with the
  other engine, and Claude offers `unblock` to try again while you watch. image-scout never
  solves or clicks a check itself, and never tries to get around one.

## What it writes

- `.image-scout/<run>/` in your working directory: the slots, every candidate downloaded, the
  sheets. A `.gitignore` there keeps it out of git. Delete it once you're happy.
- Your images folder, and the manifest. Claude puts the manifest where the site won't serve it,
  such as `image-sources.json` at the project root. Runs for different pages add to the same
  manifest. A file image-scout didn't write, or one you've changed since, is never replaced:
  the new image gets a name like `hero~2.jpg`.
- Nothing else in your project, except the placeholders Claude edits when you gave it a page.

Downloads only reach public addresses: never this machine, your local network or a cloud
metadata address, even through a redirect. Only JPEG, PNG, GIF, WebP and AVIF files are kept;
SVG and anything else are refused.

### What it asks permission for

The skill pre-approves its own commands and writing `.image-scout/<run>/slots.json`, so a
run asks nothing until Claude copies the images into your project and edits your page. Those
ask the way they normally do. When Claude starts the skill on its own, it asks once to allow
`image-scout:find`. "Don't ask again" remembers that, or add it to your settings:

```json
{ "permissions": { "allow": ["Skill(image-scout:find)"] } }
```
