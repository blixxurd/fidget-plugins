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
Every step runs through one command line. Below, `dc` stands for
`node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs`; write the full command each time. Run
`discover`, `extract` and `check` with a Bash timeout of 600000 ms.

## Hard rules

1. **Challenges stop the page.** On a CAPTCHA, a "checking your browser" page, or any bot
   challenge (Cloudflare, reCAPTCHA, hCaptcha, Turnstile, a 403/503 challenge), the scripts
   stop that page and exit 3. Tell the user which page stopped and why. Offer another page of
   the site, or skipping it. Never try to get past one: don't retry with other settings, wait
   it out, use another browser or tool, fetch the page some other way, or solve anything. Never
   add stealth plugins, fingerprint spoofing or anything that hides automation.
2. **Visually only.** Images become boxes of the same size, the logo becomes
   `assets/logo-mark.svg`, and copy becomes placeholder text of similar length
   (`dc filler <chars>`). Don't reuse the site's own images, logo, icons or words.
3. **Nothing of the source in the deliverables.** No brand name, no domain or URL, and none of
   the source's code: no class names, ids, markup or CSS text. That covers the clone's files,
   file names, comments, `NOTES.md` and the style guide. Name things by role (`.site-header`,
   `.card-grid`) and write every rule yourself, using the tokens. `dc check` and `dc scan` look
   for all of this; fix every finding before you show anything.
4. **`reference/` holds the source.** The URL, screenshots and measurements live only in
   `<out>/reference/`, which the output's `.gitignore` leaves out. Nothing outside it may point
   into it.
5. **Scope.** Build the static look, plus hover and focus on links and buttons. Leave out
   motion, carousels, and menus that open or close. Never click a site's cookie or consent
   button; the scripts hide those banners.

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
     `<out>/NOTES.md` and `reference/session.json` to see where things stand.

## 2. Discover

`dc discover <out>` reads up to about 12 same-site pages from the nav, the footer and
sitemap.xml, about 1 s apart. It groups them by template and works out which parts (header,
footer) every page shares.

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
hides cookie banners and overlays, and stills animations. Then it takes full-page and
per-section screenshots and measures each section, plus the hover and focus looks of links and
buttons. A page that stops (exit 3) gets rule 1: tell the user, and offer another sampled page
of its template or skipping it.

## 4. Tokens

`dc tokens <out>` merges near-duplicate values, gives them neutral role names (`--color-text`,
`--space-3`), and writes a draft `<out>/tokens.css`. It prints the table, the font plan and
anything left out.

- Show the user the table. Name every font swap: a paid or unknown font becomes the nearest
  free one, and an open or Google font stays as it is.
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
to bottom. **Read `${CLAUDE_SKILL_DIR}/building.md` before the first section.** It covers
what to read for each section, placeholders, the self-check loop, stacks other than plain
HTML, and what the style guide must hold.

For each section:
1. Build it at both widths, marked `data-dc-section="<name>"` with the original's section name.
2. Self-check with `dc check <out> --page <id> --section <name>`. Fix what it shows for 2–3
   rounds.
3. Show the user the score at each width and what still differs, and point them at the
   compare page.
4. Ask them to approve it or say what to change. Record each approval in `NOTES.md`.

When a page's sections are all approved, run `dc check <out> --page <id>` on the whole page.
Fix any seams between sections, show the page scores, and ask for a final approval of the page.

## 6. Style guide

Run `dc styleguide <out>` again to refresh the token part. Then fill the two sections it
leaves to you: every button and link look, each with copies held in their hover and focus
states, and every component built, with placeholder content. `building.md` has the details.

## 7. Finish

Run `dc finish <out>`. It runs the brand and code scan over everything. It also checks that
every chosen page was self-checked with no section missing, that `NOTES.md`, `tokens.css` and
a filled style guide exist, and that `.gitignore` leaves out `reference/`. Then it stops the
compare server. Fix what it reports and run it again until it passes.

Tell the user what was built: the pages, their scores at both widths, `style-guide.html` and
`tokens.css`. Then tell them `reference/` holds the source's address, screenshots and
measurements, is not part of the clone, and can be deleted (`finish` prints the command).
