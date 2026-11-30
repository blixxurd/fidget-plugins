---
name: clone
description: Rebuilds a website's look and feel, visually only, side by side with the user. Reads the site's pages, groups them by template, extracts and names its design tokens, then rebuilds the chosen pages section by section with placeholder images, logo and copy. Each section is scored against the original at 1440 and 390 px on a localhost compare page before the user approves it, and the run ends with a style guide.
when_to_use: Use when someone gives a URL and wants a page, site, landing page, theme or component to look like it, as in "clone the design of", "copy the look of", "make our site look like", "recreate this layout", "match the style of" or "build a page in the style of" that site, or wants a site's design tokens or style guide extracted. Not for copying a site's content or code, scraping, or getting past logins, paywalls or bot checks.
argument-hint: "[url] [notes]"
allowed-tools: Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs *)
---

# Clone a site's look

The request: $ARGUMENTS

You rebuild how a site *looks*, in fresh code of your own, with the user approving each step.

## How to run a command

Every step is one command line, run as its own Bash call, written out in full every time:

```
node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs <command> <out> [options]
```

Below, `dc <command>` is shorthand for exactly that line. Never put it in a shell variable
(`D="node …"; $D extract` fails in zsh with exit 127), never join commands with `;`, `&&`,
`|` or `cd`, and never write a script or a `node -e` of your own: anything else asks the user
for permission. Run `discover`, `extract`, `check`, `measure` and `shot` with a Bash timeout of
600000 ms. Everything else you do is reading and writing files with your file tools.

## Hard rules

1. **Challenges stop the page.** On a CAPTCHA, a "checking your browser" page, or any bot
   challenge (Cloudflare, reCAPTCHA, hCaptcha, Turnstile, a 403/503 challenge), the scripts
   stop that page and exit 3. Tell the user which page stopped and why. Offer another page of
   the site, or skipping it. Never try to get past one: don't retry with other settings, wait
   it out, use another browser or tool, fetch the page some other way, or solve anything. Never
   add stealth plugins, fingerprint spoofing or anything that hides automation.
2. **Visually only.** Images become boxes of the same size, the logo becomes
   `assets/logo-mark.svg`, and copy becomes placeholder text of similar length
   (`dc filler <chars> [<chars> …]`). Don't reuse the site's own images, logo, icons or words.
3. **Nothing of the source in the deliverables.** No brand name, no domain or URL, no names
   from its text (products, people, places), no sentence of its copy, and none of its code:
   no class names, ids, custom property names, markup or CSS text. That covers the clone's
   files, file names, comments, `NOTES.md` and the style guide. Name things by role
   (`.site-header`, `.card-grid`) and write every rule yourself, using the tokens. `dc check`
   and `dc scan` look for all of this; fix every finding before you show anything.
4. **`reference/` is the scripts' alone.** The URL, screenshots and measurements live only in
   `<out>/reference/`, which the output's `.gitignore` leaves out. Nothing outside it may point
   into it. Never edit, add or delete anything in it: the scripts seal what they write, and
   the scan reports any other change. The one exception is `reference/scratch/`, where all
   your scratch work goes (the `shot` command puts its pictures there). Never write to `/tmp`
   or anywhere else outside `<out>`.
5. **Never modify the plugin.** Its scripts, this skill and its templates are not yours to
   change, patch or work around. If a script fails or seems wrong, tell the user what happened.
6. **Scanner findings.** Fix every real one. If you are sure a finding is wrong (a common word
   the scanner took for a name), don't rename things to dodge it and never touch `reference/`:
   tell the user the file, the match and why you think it's wrong, and ask. If they agree, run
   `dc allow <out> --kind <kind> --match "<match>" --reason "<their reason>"`. A brand name or
   the source's domain can't be waived.
7. **Scope.** Build the static look, plus the hover and focus looks that were measured on
   links and buttons (`dc info` lists them per section). Never invent a hover, focus,
   transition or animation that wasn't measured. Leave out motion, carousels, and menus that
   open or close. Never click a site's cookie or consent button; the scripts hide those
   banners, ads and the reCAPTCHA badge.

## Asking the user

Wherever this skill says *ask*, use AskUserQuestion if it is among your tools. If it isn't
(it never is in `claude -p`), ask in plain text instead. Write the question, then numbered
options with the default first and marked "(default)", then end your turn. The answer comes as
the next message. Don't guess an answer the user hasn't given, and don't go past a step that
waits for one.

## 1. Setup

1. Find the URL in the request. If there is none, ask for one.
2. Ask, in one go, for anything the user hasn't already said:
   - **Stack**: plain HTML + CSS (default), React + Vite, Next.js, Astro, Vue, Svelte, or
     another one they name.
   - **Output folder**: propose what `dc suggest-out` prints (`./clone-1/`, or the next free
     number).
3. `dc init <out> --url <url> --stack <stack> --data "${CLAUDE_PLUGIN_DATA}"`. This installs
   the pinned npm packages (about 3 MB) on first use and finds the installed Google Chrome.
   - Exit 4 means there is no Chrome. Ask before downloading Chromium (about 170 MB). If the
     user agrees, run `dc setup --data "${CLAUDE_PLUGIN_DATA}" --chromium`, then `init` again.
   - If the folder already holds this clone, `init` says so and you carry on. Read
     `<out>/NOTES.md`, then `dc info <out>`, to see where things stand.

## 2. Discover

`dc discover <out>` reads up to about 12 same-site pages, about 1 s apart, taking links in
turn from the nav, the page body, the footer and sitemap.xml, and at most two or three of each
kind of address, so different templates (articles, categories, listings) get read. It groups
the pages by template and works out which parts (header, footer) every page shares.

- Exit 3 means the page given stopped at a challenge or error (rule 1). Tell the user, and ask
  for another page of the site or whether to stop.
- Other pages that stopped are listed under `problems`. Mention them.

Show the templates it found, then ask which size to build:
- **small**: just the page given;
- **medium**: that page plus 2–3 key pages of other kinds;
- **large**: one page per template, up to about 8.

List the pages each size includes, then run `dc choose <out> --size <size>`. To swap in a
different sampled page, use `dc choose <out> --pages p1,p4`.

## 3. Extract

`dc extract <out>` opens each chosen page at 1440 and 390. It scrolls so lazy images load,
hides cookie banners, overlays and ads, and stills animations. Then it takes full-page and
per-section screenshots and measures each section, plus the hover and focus looks of links and
buttons. A section shared by several pages (the footer) gets the same name on each.

- A page that stops (exit 3) gets rule 1: tell the user, and offer another sampled page of its
  template or skipping it.
- It lists what it hid for the screenshots. Mention the ads.
- A **BLANK** line is a large flat stretch, often an embed (a video, a map, a feed) that didn't
  load. Show the user where it is and ask: build a plain box of that size (default), or skip
  that section.

## 4. Tokens

`dc tokens <out>` takes the values from the chosen pages, merges near-duplicates, gives them
neutral role names (`--color-text`, `--space-3`), and writes a draft `<out>/tokens.css`. It
prints the table, the font plan and anything left out.

- Show the user the table. For each font swap, name both fonts in the chat ("Proxima Nova →
  Montserrat"), and say why: a paid or unknown font becomes a free one of the same kind
  (sans, serif, slab, mono, display); an open or Google font stays. The original font's name
  never goes into a deliverable.
- Ask them to approve it or say what to change. Make the changes in `tokens.css` by hand.
  Don't rerun `dc tokens` after that, because it would overwrite their edits.
- When they approve, start `<out>/NOTES.md` with the approval, in neutral words.
- Then run `dc styleguide <out>`. It writes the token part of `style-guide.html`.

## 5. Build, section by section

Start the compare page with `dc serve <out> --detach` and give the user its link. It shows
the original's screenshot beside the live clone, with an overlay and opacity slider, a section
picker and a 1440/390 toggle. It refreshes whenever a file changes. Running `serve --detach`
again reuses a server that is still up. Run it again at the start of any later turn, in case
the session restarted.

Build the shared parts first (the header and footer every page has), then each page from top
to bottom. **Read `${CLAUDE_SKILL_DIR}/building.md` before the first section.** It covers the
measuring commands, placeholders, the self-check loop, stacks other than plain HTML, and what
the style guide must hold.

For each section:
1. `dc info <out> --page <id> --section <name>` prints what was measured and what the section
   holds. Look at the picture it names. Build the section at both widths, marked
   `data-dc-section="<name>"` with the original's section name.
2. Self-check with `dc check <out> --page <id> --section <name>`. Look at the one picture it
   names per width (original | clone | diff). Fix what it shows for 2–3 rounds.
3. Show the user the score at each width and what still differs, and point them at the
   compare page.
4. Ask them to approve it or say what to change. Record each approval in `NOTES.md`.

If a section can't or shouldn't be built (a blank embed, an ad band, a third-party widget),
ask the user. If they agree to leave it out, run
`dc skip <out> --page <id> --section <name> --reason "<why>"`. It records the reason in
`NOTES.md`, and `check` and `finish` leave the section out.

When a page's sections are all approved, run `dc check <out> --page <id>` on the whole page.
Fix any seams between sections, show the page scores, and ask for a final approval of the page.
Until every section is built, the page score covers only the sections built so far, and says
so.

## 6. Style guide

Run `dc styleguide <out>` again to refresh the token part. Then fill the two sections it
leaves to you: every measured button and link look, each with copies held in its measured
hover and focus states, and every component built, with placeholder content. `building.md` has
the details.

## 7. Finish

Run `dc finish <out>`. It runs the brand and code scan over everything and checks that
`reference/` is as the scripts left it. It also checks that every chosen page was
self-checked with every section built or skipped, that `NOTES.md`, `tokens.css` and a filled
style guide exist, and that `.gitignore` leaves out `reference/`. Then it stops the compare
and dev servers. Fix what it reports and run it again until it passes.

Tell the user what was built: the pages, their scores at both widths, `style-guide.html` and
`tokens.css`, and any section left out and why. Then tell them `reference/` holds the source's
address, screenshots and measurements, is not part of the clone, and can be deleted (`finish`
prints the command).
