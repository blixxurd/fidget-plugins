# AGENTS.md

For agents working on the `design-clone` plugin. `README.md` is for people.

## What it is

A Claude Code plugin that rebuilds a website's look and feel, visually only. One skill,
`/design-clone:clone <url> [size] [stack] [folder]`, asks one question and then runs on its
own to a single review at the end; a second, small skill, `revise`, carries the run's
pre-approvals into the user's feedback turns. Every step goes through one Node command line,
`scripts/dc.mjs`, which drives the user's installed Google Chrome through `playwright-core`.

## Where things live

- `skills/clone/SKILL.md`: the run, step by step, with the hard rules at the top, and its
  `allowed-tools`: the run's `dc.mjs` commands one by one (in the quoted and the plain form of
  the path) and `Edit(clone-*/**)`, which covers `clone-…` folders directly in the working
  directory, the names `suggest-out` gives (a rule without a leading `**/` matches at the top
  only). Every command line the skill writes ends in `--data "${CLAUDE_PLUGIN_DATA}"`: that
  variable is substituted in skill text but is not in the environment of Bash commands, so the
  scripts are told the packages' home each time. `skills/clone/building.md` covers the section loop, the
  pass bar, placeholders, stacks and the style guide; `dc guide` prints it, so reading it needs
  no permission. `skills/revise/SKILL.md` has the same `allowed-tools` (a test keeps them
  equal).
- `scripts/dc.mjs`: the command line. `node scripts/dc.mjs help` lists the commands. It exits
  only once its output is out: on macOS a pipe is written asynchronously, and exiting at once
  cut a long review off where the reader was (at 8 KB on Node 20).
  - Exit codes: 0 done; 1 failed, or the scan found something; 2 bad usage; 3 stopped at a
    challenge, CAPTCHA or error page; 4 needs the user's decision (no Chrome).
  - The skill runs nothing else: every measurement a builder needs is a command (`info`,
    `pixel`, `measure`, `shot`), and where a run stands is one too (`next`, `review`), so the
    pre-approved commands cover the whole run and no ad hoc script asks for permission. When a
    run shows the agent improvising a command, add the command it was missing rather than
    allowing more.
  - `setup`, `config` and `allow` are not pre-approved: they install on request or record the
    user's own decisions.
  - **The trust rule.** Edits in clone folders are pre-approved, and in acceptEdits mode every
    edit under the working directory is, so anything there may have been written by the agent,
    which reads untrusted page text. So:
    - no code is loaded from under the working directory or the output folder (except under a
      protected `.claude` folder, whose edits always ask), and the packages' home is worked
      out by every command from `--data`, `$DESIGN_CLONE_DEPS` or the cache, never read from
      `session.json` (`deps.mjs` `agentWritable`, `depsHome`);
    - Chrome is looked up afresh at its install paths;
    - a clone address is used only if it is on this machine (`session.mjs` `localUrl`), and a
      source address only if it is http(s) on the source's own site and every address its
      name resolves to is public (`net.mjs`); the source's address and the chosen pages are
      read only from the sealed `reference/source.json`, never from `session.json`;
    - a page id from `session.json` becomes a path only when it is one the sealed
      `source.json` lists (`net.mjs` `sealedPages`, called by info, measure, pixel, shot,
      check and extract) and has the form the scripts make (`session.mjs` `pageId`:
      lowercase letters, digits and dashes, which `paths()` checks for every page path);
    - a recorded pid is killed only after checking the process is ours (`serve.mjs`
      `commandOf`);
    - what the scripts wrote into `reference/` is sealed by the hash of what they wrote, not
      what is on disk when the command ends (`seal.mjs`), and files commands rely on are read
      back only through `sealedJson`.
- `scripts/lib/` holds one module per job:
  - `discover.mjs`: links taken in turn from the nav, the body, the footer and sitemap.xml
    (read in the browser, as a page), at most 2 pages per URL shape (3 for top-level pages),
    pagination skipped, about 12 pages, at least 1 s apart, never off the site. Like extract,
    each call stops starting pages after about 4 minutes and keeps its place in a sealed
    `reference/discover-progress.json`; `discovery.json` is written only when it is complete.
  - `net.mjs`: `checkAddress` (http(s) only, no credentials, no localhost names, and every
    resolved address public: no loopback, private, link-local such as 169.254.169.254, CGNAT,
    multicast, reserved, or IPv6 forms of those) and `sameSite`. The one exception is
    `DESIGN_CLONE_TEST_LOOPBACK=1` in the environment, for the test fixtures on 127.0.0.1: it
    lets loopback through, nothing else, and can't be set by a pre-approved command (Claude
    Code matches an allow rule past only a fixed list of safe env assignments).
  - `templates.mjs`: URL shapes (`/`, `/*`, `/<section>/*`, `/:yyyy/*`, a locale prefix
    kept), DOM-shingle similarity, template kinds (home, article, category, listing, detail,
    page) and the small/medium/large sizes.
  - `extract.mjs`: per page, both widths: screenshots, sections (renamed to match the same
    section on other pages), profiles, outlines with each image's average color and each
    icon's glyph color (`iconColor`, off the screenshot), blank stretches, unseen rows
    (`unseenRows`: images or SVGs where the screenshot is flat), the brightness under text on
    a picture (`backdropLight`), states, social links, the visible text, and the source CSS, including
    cross-origin sheets, taken from Chrome's own responses (a Node fetch only as a fallback,
    after the address check, with no redirects). Each call takes the pages not done yet, as many as fit in about 4
    minutes, so no command nears the 10-minute Bash limit. It keeps each page's scanner facts
    in `pages/<id>/facts.json`, rebuilds `brand.json` from all of them, and seals what it wrote
    page by page and in a `finally`. A page whose reading throws is left out with a
    `read-error` note naming its id and address, and the command exits 3; discovery does the
    same, and stops only when the start page fails.
  - `inpage.mjs`: the code that runs inside the page: section finding (a styled wrapper far
    taller than the window is opened up too), measuring, hiding overlays (consent banners;
    dialogs by role, `aria-modal` or `<dialog open>`; fixed layers over 30% of the window and
    translucent full-window layers under the body, the dimming behind a pop-up; bars along the
    window's top or bottom edge with a close control or an ad), ads and the reCAPTCHA badge,
    each recorded with its reason and never clicked, stilling motion (looping animations cancelled first), reading hover and
    focus (up to 40 looks, taken in turn from each section, with an icon's own color). Ids and
    classes come from the markup (`attrOf`), never `el.id` or `el.className`, which a form
    control named `id` shadows. Outlines call an image or SVG up to 64 px an `icon` and one
    in the header, nav or footer that links home or is named a logo the `logo`.
  - `tokens.mjs`, `color.mjs` and `tokens-run.mjs`: merging against a cluster's founder, so
    no chaining (colors within CIEDE2000 2.5; type sizes within max(1px, 5%); spacing
    max(1px, 6%); radii max(1px, 10%); border widths within half a pixel; line heights within
    0.05), the most-used values kept and the rest listed, role names by use (text on
    dark bands is `--color-text-inverse`, never muted; no `extra` names: colors past the caps
    are listed as left out), global or per-page scope from all sampled pages with values from
    the chosen ones, and the tokens.css draft.
  - `fonts.mjs`: system, Google or open fonts stay; paid or unknown ones get a free swap of
    the same class (sans, serif, slab, mono, display, script); icon fonts are left out.
  - `challenge.mjs`: challenge and CAPTCHA detection.
  - `scan.mjs` and `words.mjs`: the brand and code scanner, and the common-word list it uses
    to tell names from vocabulary. Brand terms come from the host (a one-word domain cut into
    common words, at most one unknown piece), `og:site_name` and the repeated part of the
    titles, each spaced and joined, plus every shorter run of two or more of a long name's
    words that isn't all business words ("Lantern Row" of "Lantern Row Ledger"). A word counts
    as written in lower case only from prose, never from an address, slug, e-mail or handle; a
    capitalized word that only ever follows other names (Square after several places) is kept
    as the phrases ("Kettle Square"), not alone. `seal.mjs`: the hashes of what the scripts wrote into
    `reference/`, which the scan verifies.
  - `check.mjs`, `diff.mjs`, `png.mjs` and `measure.mjs`: the self-check. It uses its own PNG
    codec and a YIQ pixel diff plus an 8x8 coarse score, so the unit tests need no npm
    packages. Tall sections get a score per 600 px slice; each section gets one
    original | clone | diff picture. Checks may run in parallel: the session (written whole,
    by rename) and a page's checks change under a lock file (`session.mjs` `withLock`,
    `updateSession`), and a section check keeps the other sections as their latest check
    left them. A section check at one width that changed the section marks its result at
    the other widths stale (`staleWidths`), so it isn't done until a check at every width.
    `logoLook` flags the clone's logo mark (`assets/logo-mark.svg`, as an image or inline)
    when its color, off the clone's screenshot, has under 1.5:1 contrast with what is behind
    it, or is 2.5:1 or more from the original's nearest logo's; the section doesn't pass.
  - `tools.mjs`: `info`, `pixel`, `measure` and `shot`. `progress.mjs`: `next` (where a run
    stands, from what is on disk, so an interrupted or compacted run resumes; a section still
    open after the last round counts as moved on) and `review`. A page that stopped or that
    the scripts couldn't read during extraction (its `extract.json` records the problem), or
    one left out with `dc skip --page ID --reason`, is passed by (`leftOut`, `keptPages`):
    next names it, review says why, and finish lists it and writes a neutral line under
    "Pages left out" in `NOTES.md`. Finish stops the servers only when it passes. Both show
    the run log: `dc.mjs` appends every command that exits non-zero, and every discover or
    extract that stopped at a page, with its message, to `reference/run.log` (`session.mjs`
    `runLog`; free of the seal), so the agent never looks for them in its transcript. `where.mjs`: `where`, the
    source context of a word a scan finding names.
  - `dev.mjs`: the react stack's dev server: the pinned Vite and React in the data folder
    (`design-clone-react/`), started with the plugin's own `scripts/stacks/react/vite.config.mjs`
    (`--config`, `--configLoader native`), so Vite never loads a config, PostCSS setup or
    package from the clone; the clone's files are only transformed for the browser. It refuses
    to start when the clone has a `node_modules` folder. The config closes every way Vite 8.3.8
    runs Node code found from its root:
    - a module guard refuses any module file inside the clone and the CSS preprocessor
      packages (sass, sass-embedded, less, stylus, sugarss) wherever they are; Vite looks those
      up in the root first, and postcss-import compiles an `@import`ed preprocessor file
      without any plugin hook. On Node 22.15 and later it is `module.registerHooks`, which sees
      `import()` and `require()`; on Node 20.6–22.14 it is `module.register`, which sees only
      `import()`. That is how Vite 8.3.8 loads a preprocessor (it resolves the package's path,
      then imports it; it never `require()`s one), so the guard holds there too, and the tests
      hold each Node to what its guard sees;
    - `css.preprocessorMaxWorkers: 0` keeps preprocessors on the guarded thread;
    - a `design-clone:guard` pre plugin refuses preprocessor files at resolveId, load and
      transform, and resolves bare imports from clone files only from the stack folder (only
      react and react-dom exist there);
    - `reference/` is never served, in any case or through a symlink to it: the guard plugin
      refuses it at resolveId (an import from the root or relative, `… ?raw` included), load
      and transform, whatever the query (`?import&raw`, `?raw&import`), and a middleware
      ahead of Vite's own answers 403 to any request whose path lands in it; `server.fs.deny`
      (Vite's defaults plus `reference/` in any case) stays as a second wall.
    Other frameworks run the clone's code in Node, so the scripts never start them: the agent
    does, with the user's approval right after the one question, and `dev --port N` records it.
  - `social.mjs` and `scripts/icons/`: social links by host (and share buttons that open an
    app: `whatsapp:`, `fb-messenger:`, Facebook's send dialog; WordPress's buttons that link
    back to the page with `?share=reddit` and the like), and the vendored icon set; the
    glyph's own box and color, off the screenshot (`backdropOf`, `inkBox`, `inkColor`) when
    its style can't say. `color.mjs` `suspectLook` marks a hover or focus color under 1.5:1
    against what is behind it, which `info` prints as "suspect, build no change".
  - `serve.mjs` and `compare.html`: the compare server and page.
  - `styleguide.mjs`: the generated token part of `style-guide.html`.
  - `browser.mjs`: launching Chrome and how it presents itself, and `open()`: http(s) only,
    the address checked before and after loading, each redirect step checked as it starts
    (Playwright's routing never sees redirects), and a route on every source context that
    aborts requests to literal private addresses and localhost names and checks documents
    (the page, iframes) by DNS (`net.mjs` `guardContext`). Only the main frame's own chain can
    stop a page: a frame's or a resource's request or redirect step to a private address or
    a host that doesn't resolve (an ad's sync redirect) is aborted, or its frame sent to
    `about:blank`, and the page is read. `open()` is the only thing that navigates a source
    page while it reads one: the guard hands it a stopped step of its own chain, and `open()`
    records the reason, sends the page to `about:blank` and waits for that before it returns.
    Every trip to `about:blank` (`blank()`) carries its own fragment and returns only once that
    trip has landed: Chrome can land one that Playwright reported as interrupted (by the error
    page it commits after a failed load) later, in the middle of the next `open()`. A request whose frame Playwright can't
    name yet counts as the page's only when its chain started at the address `open()` is
    loading. A step of the page's own while no `open()` runs (a script's, after load) sends
    the page to `about:blank`, and the next `open()` waits for that first. The clone's own
    context is not guarded. Every context blocks service workers, whose requests would go
    around the route.
  - `deps.mjs`: where the npm packages go (`design-clone-packages/`, `design-clone-react/`,
    names no project would have), the trust rule's folder checks, and the install guard: a
    folder is replaced only when it is empty or carries the plugin's marker or package name.
  - `session.mjs`: the output folder's layout, the local-address and relative-path guards,
    the run log, and `noteLine` (a line under a heading of `NOTES.md`).
- `scripts/deps/package.json` and `package-lock.json`: the one pinned dependency,
  `playwright-core`. They sit here, not at the plugin root. Claude Code auto-installs a root
  `package.json` into every cached version of a plugin, and this plugin installs into a folder
  of its own choosing instead.
- `scripts/stacks/react/`: the react stack's pinned `package.json` and lockfile (vite 8.3.8,
  react 19.3.1), its Vite settings, and the starter files `dev` copies into a clone.
- `scripts/icons/`: Simple Icons 16.38.0 (CC0), only the platforms listed in `SOURCE.json`,
  with its license; plus our own `email.svg` and `link.svg`. LinkedIn isn't in that release
  and gets `link.svg`.
- `scripts/templates/logo-mark.svg`: the generic logo placeholder copied into each output. Its
  root has no viewBox and no size, so it fills any box (a square mark the box's height, and a
  bar to the right edge in a wide box); a fixed size would make the browser stretch it.
- `tests/run.mjs`: the plugin's checks. `tests/break.mjs`: the break-tests.
- `tests/fixtures/site/`: a small fake site, "Quillfeather", with `qf-` class names. It has
  four templates, a cookie banner whose button records a click, a lazy image, a 60 s fade, a
  cross-origin stylesheet, a sitemap with a logout link and a PDF, a Cloudflare-style
  challenge served at `/pricing.html` with a 403, and a hidden form whose controls are named
  `id` and `className`. `notes.html` (in the sitemap) breaks `querySelectorAll` with its own
  script, and `narrow-breaks.html` breaks `getComputedStyle` below 500 px, so one page's
  failure is left out with a note. Opened directly by the tests, never discovered:
  `picture-bands.html` (white text on an image band and a photo, social links whose hover
  hides or recolors the icon), `icons.html` (an inline wordmark logo, two small icons, a
  photo and a tracking pixel).
- `tests/fixtures.mjs`: two sites made in code and served by the test server:
  - `/news/`, shaped like a city news site: a nav of categories, subcategories and
    pagination, dated articles linked only from the body, ad slots and an ad frame, a failed
    embed, an off-canvas menu, a quote with a `<footer>` attribution, a footer of links with
    no `<footer>` element, social links (an inline site SVG, an `<img>` icon, a platform
    without a standard icon, a `mailto:`, a red LinkedIn link with a white fill after an
    unpainted path, a VK icon drawn by a CSS mask), a donate band on a gradient, a logo
    marquee and a lazy partner row that never loads, and on every article a promo dialog
    over a dimming layer that isn't fixed and a bar fixed to the window's bottom with a close
    cross;
  - `/agency/`, shaped like an agency site on React: every page top-level and sharing one
    layout, and a home page whose content wrapper has a white background, holds 14 bands and
    is over 16,000 px tall at 390.
- `tests/fixtures/challenges/`: challenge pages and lookalikes, with expected verdicts in
  `cases.json`.

## Checking it

`make check` runs offline:

1. Every script parses.
2. `node tests/run.mjs` runs the cases.
   - **Unit cases**: PNG and diff; color parsing and token merging; template grouping and
     sizes; URL shapes and sampling; challenge detection on every fixture; the scanner
     catching a planted brand name and brand word, proper name, copied sentence, class name in
     a class or selector, custom property, domain, asset host, file name and copied CSS, and
     staying quiet on clean clones (an `about:blank` frame, `stroke-width`, a class name in
     prose, plugin vocabulary, utility class names), copied CSS under renamed selectors; the
     reference seal (by the bytes written, never an edit made while a command runs, sealed on
     SIGTERM, `sealedJson` refusing an edited file); the address rules (`net.mjs`); the deps
     home (never under the working directory or the output, never read from the session, a
     folder the plugin didn't make never replaced); fonts; measured-value comparison through
     font swaps; the style guide; the server's path rules; the user agent; `next` moving on
     from an unbuilt section; the review's revise line; the source's own platform icon;
     `where`; labelled scores, the layout mask (photos, not icons) and icon colors; the
     brightness under text on a picture; suspect hover colors and their `info` wording;
     unseen rows; brand short forms, a one-word domain cut into words, names in slugs and
     e-mails, place words kept as phrases; page ids (only the scripts' form becomes a path,
     and a page `session.json` lists that the sealed `source.json` doesn't is refused by
     info, shot, check and extract); a check passing at one width while another is stale;
     the logo mark left grey on a white logo's header, or not showing; WordPress `?share=`
     buttons; whose a stopped request is (`guardContext` with stand-ins for Playwright: a
     step whose frame isn't known yet, an ad frame's step and a resource never move the page;
     the page's own step goes to the `open()` reading it, or with none, to `about:blank`);
     a trip to `about:blank` Playwright calls interrupted waited for until it lands.
   - **The skill's own files**: description length, the paths it names, the commands it uses,
     the pinned deps.
   - **Browser cases** against the fixture site, in Chrome:
     - init, discover (templates; the challenge page stopped; never logout or the PDF;
       sitemap read, robots.txt not; the user agent and client hints; the pause between
       pages), choose, extract and tokens;
     - the news and agency fixtures: template diversity, ads hidden, the blank embed flagged,
       the off-canvas menu not measured, the footer named, the tall styled wrapper opened into
       sections, the tall page captured whole; social glyphs' own box and color (from the
       style, or off the screenshot), white text on the gradient band, the marquee shown and
       the lazy row flagged as unseen; the article's promo dialog, its dimming layer and a
       closeable bottom bar hidden at both widths and never sections;
     - a page that breaks the reading code left out with a note naming its address, in
       discover and extract, the run going on (exit 3); ids and classes read from the markup
       even with form controls named `id` and `className`;
     - text on pictures read off the screenshot, hover colors that hide their icon flagged
       suspect, an icon's own hover color;
     - icons (a small image and inline SVG) with their glyph color, the photo an image, the
       inline wordmark the logo;
     - a clean clone that passes the scan, and a copied one that fails it; the pass bar and
       rounds (a re-check with nothing changed is no round; two section checks at once both
       land; a change checked at one width leaves the other stale until checked), `next` and
       `review`; `info`, `pixel`, `measure`, `shot`, `skip` and `allow`;
     - a script challenge that reloads itself (stopped, cookies dropped); `open()` refusing
       file: and data: addresses, private and off-site redirects (one refused at once too)
       and the metadata address; pages stopped at Chrome's own error page leaving nothing to
       land in the next `open()`;
       no service worker registered; an ad frame redirected to a host that doesn't resolve,
       or to a private address, cut off while the page is read;
       extraction over two calls, sealed; social links recorded without their addresses or
       SVG; a packages home planted in the session never loaded;
     - the logo placeholder filling a wordmark box and a square one, in Chrome;
     - the react dev server from a stand-in data folder, never a vite or config planted in
       the clone, never with a `node_modules` in the clone, and never killing a process that
       isn't ours; the react stack's Vite settings (`tests/stack.mjs`, in child processes:
       the module guard, `import()` refused on every Node and `require()` too on Node 22.15
       and later, preprocessors refused, `reference/` refused at resolve, load,
       transform and request by `?import&raw`, `?raw&import`, any case, `/@fs` or a symlink,
       and denied);
     - the compare server over HTTP and SSE, and the compare page itself in Chrome;
     - finish: refusing while a page was never checked, with the compare page left up; two
       chosen pages stopping at a challenge as they are extracted and one skipped with
       `--page` alone, named by next and review with the run log, and finish passing with
       them on record and only then stopping the compare page; a long review read whole by a
       reader that takes its time.

   Without Chrome, the browser cases skip with a message and the rest still run. They install
   `playwright-core` into the deps folder (see below) on first run.
`make break` is run by hand, not by `make check`, when a check is added or changed:
`node tests/break.mjs` copies `scripts/` and breaks one thing per copy, then requires the
   matching case to fail. The broken things are: the challenge detector, the scanner's brand
   and class checks, the brand-word, proper-name, copied-text and custom-property checks, the
   empty-host guard, the reference seal, the CSS-copy check, color merging, chaining, the diff
   score, template grouping, URL shapes, the user agent, `reference/` serving, the discovery
   delay, a cookie banner being clicked, and from the independent review: brand words matched
   in CSS, links into `reference/`, waivers counted after the cap, reformatted and in-script
   CSS, a missing seal, the compare server's stale session, killing a foreign pid, the react
   server reading the clone's config, a self-reloading challenge, thin strips, the social
   icon exemption and the pass bar; and from the fourth review: a deps folder replaced or
   read from the session or the working directory, an unbuilt section never retired, the
   source's own platform icon, the seal hashing the disk or never checked or lost on a
   signal, renamed-selector CSS, utility names, font swaps, the address and redirect checks,
   the Vite guard, an unlabelled score, icons masked or averaged or taken for photos, the logo
   not found or stretched; and from the real runs: ids read as properties, one page's
   failure ending discovery or extraction, notes that don't name the page, text on a picture
   taken as on its computed background, the social glyph's box, color and hover taken from
   the link or averaged, a suspect hover passed or printed, and unseen rows missed or
   unreported or a looping animation left out of sight, a re-check with nothing changed
   counted as a round, a pop-up dialog, its dimming layer or a closeable bar left showing, a
   name read as lower case from a slug, a place word taken alone, and a brand's short forms
   missed; and from the final review: `reference/` reached through the dev server's module
   pipeline or a symlink, a service worker allowed, and a page id from `session.json` used
   as a path unchecked; and from the final real run: finish failing on a stopped page or
   stopping the compare page when it fails, `skip --page` needing a section, the run log
   never written, next not naming the pages left out, an ad frame's redirect stopping the
   page, a one-width check closing a section, share buttons missed, and the logo's color
   never compared; and from CI on Linux and Node 20: the guard navigating the page while
   `open()` reads it, a step whose frame isn't known yet taken for the page's, `open()`
   never told its own redirect was stopped, a trip to `about:blank` not waited for, and `dc`
   exiting before its output is out. Browser ones need Chrome.

`make check` takes a few minutes with Chrome. `make break` takes the best part of an hour: its
browser cases each run one fixture (`--part site|news|agency`, a minute or so each). `node tests/run.mjs --unit` alone takes seconds.
`node tests/run.mjs --browser --part news` runs one fixture's browser cases while you work on
it. To smoke-test a real site, run the commands by hand into a scratch folder:

```
node scripts/dc.mjs init /tmp/x/clone-1 --url https://example.com/
node scripts/dc.mjs discover /tmp/x/clone-1
node scripts/dc.mjs choose /tmp/x/clone-1 --size medium
node scripts/dc.mjs extract /tmp/x/clone-1
node scripts/dc.mjs tokens /tmp/x/clone-1
```

Then look at `reference/pages/*/{1440,390}/page.png` and the section crops, and delete the
folder when done.

## Dependencies

`init` (or `setup --install`) runs `npm ci --ignore-scripts` from `scripts/deps/` into a
`design-clone-packages/` folder (and, for the react stack, from `scripts/stacks/react/` into
`design-clone-react/`) inside the first folder that applies, worked out by every command
afresh:

1. the `--data` folder: the skill passes `${CLAUDE_PLUGIN_DATA}` on every command, which is
   `~/.claude/plugins/data/<id>/` (`<id>` is `name@marketplace` with other characters turned
   into `-`; under `--plugin-dir` the plugin's id is `design-clone@inline`) and survives plugin
   updates;
2. `$DESIGN_CLONE_DEPS`;
3. `$XDG_CACHE_HOME/design-clone`, else `~/.cache/design-clone`.

An unfilled `${…}` is ignored. Whichever applies must lie outside the working directory and the
output folder (a protected `.claude` path is fine), or the command refuses. The cache folder
is the deliberate fallback for the scripts run by hand and for `tests/run.mjs`, which pass no
`--data`; a skill run never uses it. Each install goes into a temporary folder that is then
renamed into place with a marker file, so two first runs at once don't collide, and a folder
the plugin didn't make is never replaced or deleted. The
download is about 3 MB (39 MB more for React, asked in the one question), so it installs
without asking. Chrome comes from its usual install paths (`/Applications` and
`~/Applications` on macOS), passed as `executablePath`. Without it, setup exits 4
and the skill asks before `--chromium` downloads Playwright's Chromium.

## Settled decisions

These were agreed with the owner. Don't redesign them; if one proves impossible, stop and ask.

- **Entry point.** `/design-clone:clone <url> [size] [stack] [folder]`, a skill named `clone`.
  It also triggers when someone asks to make a page or site look like a URL.
- **The run is autonomous: ask once, review at the end.** The owner's decision on 2026-11-30,
  replacing the per-section and token approvals.
  - One question up front, with defaults, for whatever the command didn't say: size (small),
    stack (plain HTML + CSS), output folder (`./clone-N/`). None if the command said all three.
    The size is asked before discovery, with what each size means, and `choose` uses it.
  - Then it runs to the end alone: tokens and font swaps decided and logged; every section
    built and self-checked to the pass bar; ads hidden, a dead embed kept as a same-size box;
    scanner false positives listed for the user, never waived by the agent; a page that stops
    at a challenge left out, on record, the run going on with the others and finish passing
    it by (the page given stopping ends the run).
  - One review at the end (`dc review` plus the compare page), then feedback rounds, then
    `finish`.
  - No permission prompts during the autonomous part in a normal interactive session, in
    default mode: what can't be pre-approved safely (another framework's install and dev
    server) is asked for right after the question. The AskUserQuestion answer arrives in the
    same turn, so the grants hold. Later messages start new turns: the review tells the user
    to send changes as `/design-clone:revise …`, which loads the grants without asking; a
    plain message makes the model invoke the skill, which asks once (Skill tool:
    "Can prompt for skills that set allowed-tools").
- **The pass bar** (`check.mjs` `PASS`): at both widths, layout score ≥ 90% (8x8 blocks, the
  original's photos and videos masked on both sides by `maskRects`; icons up to 64 px are not
  masked, since their glyph placeholders should line up), height within 3% or 16 px, at most 2 measured
  differences; at most 4 check rounds per section, then move on and report. A round is a
  change: the session keeps a hash of the section's rendered pixels per width (`looks`), and a
  check that draws exactly what the last one did says "unchanged" and doesn't count (a real
  run re-checked untouched sections to reach the cap). A section passes only when every width
  has been checked since its last change (a real run closed one on a check at 390 alone), and
  only with its logo mark in a color that shows and matches the logo's (a real run left the
  template's grey on a black header). Placeholder text
  of the right size in the right place scored about 94% at 8x8 on a text-heavy test section,
  so 90% is reachable for a good build and well above a misplaced one. Measured differences
  compare font families through the token run's swaps (`fonts.json`), so a clone set in the
  swap is not a difference; layout scores are the ones shown everywhere (check, review,
  finish, the compare page), always labelled "layout", with the pixel score beside them
  labelled "pixels" (a real run read an unlabelled pixel score as the layout one).
- **Setup.**
  - Playwright (playwright-core) with the installed Chrome, channel `chrome`, headless. Ask
    before downloading Chromium.
- **Browser.**
  - It presents as an ordinary desktop Chrome user:
    - a normal Chrome user agent built from the real version, without "Headless";
    - a real window size (1440x900, 390x844);
    - the user's locale and time zone, and Accept-Language as Chrome sends it.
  - No stealth plugins, fingerprint spoofing or hiding of automation flags.
  - The 390 width keeps the desktop user agent; it is a narrow desktop window, not a phone.
- **Hard limit.** On a CAPTCHA or challenge page, stop that page and tell the user. Never try
  to get past one. If it is the page given, the run ends; any other page is left out and
  named in the review.
  - A visible CAPTCHA widget stops its page.
  - An invisible badge (reCAPTCHA v3, an invisible widget) doesn't.
  - A 4xx/5xx error page stops its page too.
  - The first response is checked as soon as it arrives, a page that reloads itself while
    loading counts as a challenge whatever its status, and a stop leaves the tab on
    `about:blank` with the cookies cleared.
- **Discovery.**
  - Same-site links from the nav, the footer, sitemap.xml and the body, up to about 12
    pages, about 1 s apart. robots.txt is not read. (Body links were last; the first real
    runs showed a big nav starving out the article template, so the sources now take turns.)
  - Pages are grouped by template (URL pattern plus DOM structure).
  - Global and per-page styles and components are told apart.
- **Sizes.**
  - small: the page given;
  - medium: that page plus 2–3 key pages of other kinds;
  - large: one page per distinct template, up to about 8.
- **Tokens.**
  - Computed styles of visible elements, plus the source's CSS custom properties, fetching
    cross-origin sheets.
  - Near-duplicates merge and anything visibly different stays. Neutral role names.
  - Open or Google fonts stay; a paid or unknown font (also when it couldn't be checked) is
    swapped for a free one of its class, and the swap is named in chat only.
- **Build.**
  - Section by section. Each section is marked `data-dc-section`, at widths 1440 and 390.
  - Scope: the static look plus hover and focus on links and buttons. No motion, carousels or
    menus.
  - Self-check every section to the pass bar (screenshots, layout and pixel scores, height,
    measured values), then a whole-page pass. No approvals along the way.
  - Lazy images are scrolled in. Cookie banners and overlays are hidden, never clicked.
    Animations are disabled.
- **Compare page.** On localhost: the original screenshot beside the live clone, an overlay
  with opacity, a section picker, a 1440/390 toggle, and refresh on change. It frames the dev
  server for other stacks. It runs as a detached process, so it outlives a session turn.
  Unbuilt sections and pages say "not built yet" and stay out of the page score.
- **Style guide.** `style-guide.html` always: the palette with names, type scale, spacing,
  radii and shadows, buttons and links with hover and focus, and every component with
  placeholder content.
- **Social icons.** The owner's decision on 2026-11-30: social links show real platform icons,
  but from the plugin's own standard, pinned set (`scripts/icons/`), never copied from the
  site. Extraction finds them by the link's host and records platform, size, color and hover,
  never the site's SVG or the account address. The clone uses the standard icon with
  `href="#"`; a platform the set lacks gets the generic glyph. The scanner exempts the
  platforms' names and the vendored icons' path data, except a platform cloning its own site.
- **Rules.**
  - Placeholders for images, logos and copy; social icons come from the plugin's own
    standard set. Photos are flat boxes of their average color; icons (an image or inline
    SVG up to 64 px) a generic glyph in the color sampled off the screenshot (the commonest
    color away from the ground, `extract.mjs` `iconColor`, not the average); every logo the one
    `logo-mark.svg`, which fills any box.
  - Never the brand name, the domain or any source code in the deliverables. The scanner
    enforces this at every self-check and at `finish`.
  - The URL, screenshots and measurements stay in `reference/`, which is git-ignored, and the
    run ends by saying it can be deleted.
  - `NOTES.md` stays brand-free.
  - The agent never edits `reference/` or the plugin, never reads or debugs the plugin's
    code (a failing `dc` command goes in the review with the command and its error), keeps
    its scratch in `reference/scratch/`, and never waives a scanner finding: it lists
    suspected false positives in the review, and only the user runs `dc allow`.

## Testing the skill headless

AskUserQuestion is not available in `claude -p`, so the skill asks its one question in plain
text there and ends the turn, telling the user to answer with the full command. A plain
answer starts a turn without the skill's pre-approvals: the model then has to invoke the
skill through the Skill tool, which needs permission (`Skill(design-clone:clone)`), and in
`-p` without `--allowedTools` that is denied, and so is every `dc` command after it (seen in
a confirmation run). So answer with `/design-clone:clone <url> small html ./clone-1/`, or pass
the size, stack and folder in the first prompt and skip the question: the whole run is then
one turn. Feedback turns the same way: `/design-clone:revise <what to change>`. With the
recipe's `--allowedTools` below, plain answers work too, since that pre-approves Bash and
Edit for every turn, but then the run doesn't test the skill's own pre-approvals.

```
P=$PWD/plugins/design-clone    # from the repo root
# An array, not a string: zsh doesn't split an unquoted $FLAGS into words, so a string would
# reach claude as one argument.
FLAGS=(--plugin-dir "$P" --output-format json --permission-mode acceptEdits --allowedTools Bash,Read,Edit,Write)

# One turn for the whole run, to the review. Keep .session_id.
env -u CLAUDE_EFFORT claude -p "/design-clone:clone https://example.com/ small html ./clone-1" "${FLAGS[@]}" < /dev/null > run.json
jq -r .result run.json
S=$(jq -r .session_id run.json)

# Feedback rounds, then finish, one --resume turn each.
env -u CLAUDE_EFFORT claude -p --resume "$S" "/design-clone:revise ./clone-1 make the hero taller, then finish" "${FLAGS[@]}" < /dev/null > turn2.json
jq -r .result turn2.json
```

The array works in bash and zsh alike; in sh, put the lines in a script with the flags written
out.

- `< /dev/null` stops `claude -p` from waiting on stdin. `env -u CLAUDE_EFFORT` keeps a
  setting exported by an outer Claude Code session out of the child.
- `--allowedTools` covers what the skill's own `allowed-tools` doesn't (in `-p`, tools that
  need approval are denied without it). To test the pre-approvals themselves, leave it and
  `--permission-mode` out, and count `permission_denials` in the JSON.
- The run turn is long: give the outer command no timeout of its own, or a generous one.
- Run it in a scratch directory, since the output folder goes into the working directory.
  Under `--plugin-dir`, `${CLAUDE_PLUGIN_DATA}` points at a data folder for that inline plugin.
- The compare server survives between turns because it is detached, and stops itself after
  two idle hours. `dc finish` stops it, or run `node "$P/scripts/dc.mjs" serve <out> --stop`.
- `total_cost_usd` in each turn's JSON is the session's running total across `--resume`, not
  that turn's cost. The last turn's figure is the run's cost; subtract to get a turn's.
- A full run is a lot of tokens. Ask the owner before starting one.

## Gotchas

- The scanner's generic lists (`GENERIC` in `scan.mjs`, `COMMON` in `words.mjs`) are
  deliberate: names such as `.site-header`, `.site-footer` or `--primary` are stock in
  WordPress themes and frameworks, so a clone using them proves nothing. Add to them only
  for a word that shows up in many unrelated sites.

- `dc.mjs` decides whether it was run as a command by comparing real paths. macOS's `/var`
  and `/tmp` are symlinks, and a plain comparison silently did nothing there.
- `tests/run.mjs` runs the CLI with async `spawn`. A sync spawn blocks the fixture server in
  the same process, and pages then time out.
- Keep the deps manifest out of the plugin root (see Dependencies).
