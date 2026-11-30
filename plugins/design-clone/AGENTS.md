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
  the path) and `Edit(*clone*/**)`. `skills/clone/building.md` covers the section loop, the
  pass bar, placeholders, stacks and the style guide; `dc guide` prints it, so reading it needs
  no permission. `skills/revise/SKILL.md` has the same `allowed-tools` (a test keeps them
  equal).
- `scripts/dc.mjs`: the command line. `node scripts/dc.mjs help` lists the commands.
  - Exit codes: 0 done; 1 failed, or the scan found something; 2 bad usage; 3 stopped at a
    challenge, CAPTCHA or error page; 4 needs the user's decision (no Chrome).
  - The skill runs nothing else: every measurement a builder needs is a command (`info`,
    `pixel`, `measure`, `shot`), and where a run stands is one too (`next`, `review`), so the
    pre-approved commands cover the whole run and no ad hoc script asks for permission. When a
    run shows the agent improvising a command, add the command it was missing rather than
    allowing more.
  - `setup`, `config` and `allow` are not pre-approved: they install on request or record the
    user's own decisions.
  - **The trust rule.** Because edits in the output folder are pre-approved, everything there
    may have been written by the agent, which reads untrusted page text. So no command loads
    code from an output folder or any top-level `*clone*` folder (`deps.mjs`
    `agentWritable`/`trustedHome`), Chrome is looked up afresh at its install paths, a clone
    address is used only if it is on this machine (`session.mjs` `localUrl`), and a recorded
    pid is killed only after checking the process is ours (`serve.mjs` `commandOf`).
- `scripts/lib/` holds one module per job:
  - `discover.mjs`: links taken in turn from the nav, the body, the footer and sitemap.xml
    (read in the browser, as a page), at most 2 pages per URL shape (3 for top-level pages),
    pagination skipped, about 12 pages, at least 1 s apart, never off the site.
  - `templates.mjs`: URL shapes (`/`, `/*`, `/<section>/*`, `/:yyyy/*`, a locale prefix
    kept), DOM-shingle similarity, template kinds (home, article, category, listing, detail,
    page) and the small/medium/large sizes.
  - `extract.mjs`: per page, both widths: screenshots, sections (renamed to match the same
    section on other pages), profiles, outlines with each image's average color, blank
    stretches, states, social links, the visible text, and the source CSS, including
    cross-origin sheets. Each call takes the pages not done yet, as many as fit in about 4
    minutes, so no command nears the 10-minute Bash limit. It keeps each page's scanner facts
    in `pages/<id>/facts.json`, rebuilds `brand.json` from all of them, and seals what it wrote
    page by page and in a `finally`.
  - `inpage.mjs`: the code that runs inside the page: section finding (a styled wrapper far
    taller than the window is opened up too), measuring, hiding overlays, ads and the
    reCAPTCHA badge, stilling motion, reading hover and focus (up to 40 looks, taken in turn
    from each section).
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
    to tell names from vocabulary. `seal.mjs`: the hashes of what the scripts wrote into
    `reference/`, which the scan verifies.
  - `check.mjs`, `diff.mjs`, `png.mjs` and `measure.mjs`: the self-check. It uses its own PNG
    codec and a YIQ pixel diff plus an 8x8 coarse score, so the unit tests need no npm
    packages. Tall sections get a score per 600 px slice; each section gets one
    original | clone | diff picture.
  - `tools.mjs`: `info`, `pixel`, `measure` and `shot`. `progress.mjs`: `next` (where a run
    stands, from what is on disk, so an interrupted or compacted run resumes) and `review`.
  - `dev.mjs`: the react stack's dev server: the pinned Vite and React in the data folder
    (`stacks/react/`), started with the plugin's own `scripts/stacks/react/vite.config.mjs`
    via `--config`, so Vite never loads a config, PostCSS setup or package from the clone; the
    clone's files are only transformed for the browser. Other frameworks run the clone's code
    in Node, so the scripts never start them: the agent does, with the user's approval right
    after the one question, and `dev --port N` records it.
  - `social.mjs` and `scripts/icons/`: social links by host, and the vendored icon set.
  - `serve.mjs` and `compare.html`: the compare server and page.
  - `styleguide.mjs`: the generated token part of `style-guide.html`.
  - `browser.mjs`: launching Chrome and how it presents itself.
  - `deps.mjs`: where the npm packages go, and the trust rule's folder checks.
  - `session.mjs`: the output folder's layout, and the local-address and relative-path guards.
- `scripts/deps/package.json` and `package-lock.json`: the one pinned dependency,
  `playwright-core`. They sit here, not at the plugin root. Claude Code auto-installs a root
  `package.json` into every cached version of a plugin, and this plugin installs into a folder
  of its own choosing instead.
- `scripts/stacks/react/`: the react stack's pinned `package.json` and lockfile (vite 8.3.8,
  react 19.3.1), its Vite settings, and the starter files `dev` copies into a clone.
- `scripts/icons/`: Simple Icons 16.38.0 (CC0), only the platforms listed in `SOURCE.json`,
  with its license; plus our own `email.svg` and `link.svg`. LinkedIn isn't in that release
  and gets `link.svg`.
- `scripts/templates/logo-mark.svg`: the generic logo placeholder copied into each output.
- `tests/run.mjs`: the plugin's checks. `tests/break.mjs`: the break-tests.
- `tests/fixtures/site/`: a small fake site, "Quillfeather", with `qf-` class names. It has
  four templates, a cookie banner whose button records a click, a lazy image, a 60 s fade, a
  cross-origin stylesheet, a sitemap with a logout link and a PDF, and a Cloudflare-style
  challenge served at `/pricing.html` with a 403.
- `tests/fixtures.mjs`: two sites made in code and served by the test server:
  - `/news/`, shaped like a city news site: a nav of categories, subcategories and
    pagination, dated articles linked only from the body, ad slots and an ad frame, a failed
    embed, an off-canvas menu, a quote with a `<footer>` attribution, a footer of links with
    no `<footer>` element, and social links (an inline site SVG, an `<img>` icon, a platform
    without a standard icon, a `mailto:`);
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
     prose, plugin vocabulary); the reference seal; fonts; measured-value comparison; the
     style guide; the server's path rules; the user agent.
   - **The skill's own files**: description length, the paths it names, the commands it uses,
     the pinned deps.
   - **Browser cases** against the fixture site, in Chrome:
     - init, discover (templates; the challenge page stopped; never logout or the PDF;
       sitemap read, robots.txt not; the user agent and client hints; the pause between
       pages), choose, extract and tokens;
     - the news and agency fixtures: template diversity, ads hidden, the blank embed flagged,
       the off-canvas menu not measured, the footer named, the tall styled wrapper opened into
       sections, the tall page captured whole;
     - a clean clone that passes the scan, and a copied one that fails it; the pass bar and
       rounds, `next` and `review`; `info`, `pixel`, `measure`, `shot`, `skip` and `allow`;
     - a script challenge that reloads itself (stopped, cookies dropped); extraction over two
       calls, sealed; social links recorded without their addresses or SVG;
     - the react dev server from a stand-in data folder, never a vite or config planted in
       the clone, and never killing a process that isn't ours;
     - the compare server over HTTP and SSE, and the compare page itself in Chrome;
     - finish.

   Without Chrome, the browser cases skip with a message and the rest still run. They install
   `playwright-core` into the deps folder (see below) on first run.
3. `node tests/break.mjs` copies `scripts/` and breaks one thing per copy, then requires the
   matching case to fail. The broken things are: the challenge detector, the scanner's brand
   and class checks, the brand-word, proper-name, copied-text and custom-property checks, the
   empty-host guard, the reference seal, the CSS-copy check, color merging, chaining, the diff
   score, template grouping, URL shapes, the user agent, `reference/` serving, the discovery
   delay, a cookie banner being clicked, and from the independent review: brand words matched
   in CSS, links into `reference/`, waivers counted after the cap, reformatted and in-script
   CSS, a missing seal, the compare server's stale session, killing a foreign pid, the react
   server reading the clone's config, a self-reloading challenge, thin strips, the social
   icon exemption and the pass bar. Browser ones need Chrome.

A full check takes about ten minutes with Chrome: under two for `tests/run.mjs`, the rest
for the break-tests, whose browser cases each run one fixture (`--part site|news|agency`).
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
`packages/` folder (and, for the react stack, from `scripts/stacks/react/` into
`stacks/react/`) inside the first folder that applies:

1. the `--data` folder: the skill passes `${CLAUDE_PLUGIN_DATA}`, which is
   `~/.claude/plugins/data/<id>/` and survives plugin updates;
2. `$DESIGN_CLONE_DEPS`;
3. `$XDG_CACHE_HOME/design-clone`, else `~/.cache/design-clone`.

An unfilled `${…}` is ignored, and a `--data` inside a clone folder is refused. Each install
goes into a temporary folder that is then renamed into place, so two first runs at once don't
collide, and a folder holding another project's `package.json` is never installed over. The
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
    at a challenge left out, the run going on with the others (the page given stopping ends
    the run).
  - One review at the end (`dc review` plus the compare page), then feedback rounds, then
    `finish`.
  - No permission prompts during the autonomous part in a normal interactive session, in
    default mode: what can't be pre-approved safely (another framework's install and dev
    server) is asked for right after the question.
- **The pass bar** (`check.mjs` `PASS`): at both widths, layout score ≥ 90% (8x8 blocks, the
  original's images masked on both sides), height within 3% or 16 px, at most 2 measured
  differences; at most 4 check rounds per section, then move on and report. Placeholder text
  of the right size in the right place scored about 94% at 8x8 on a text-heavy test section,
  so 90% is reachable for a good build and well above a misplaced one.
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
    standard set.
  - Never the brand name, the domain or any source code in the deliverables. The scanner
    enforces this at every self-check and at `finish`.
  - The URL, screenshots and measurements stay in `reference/`, which is git-ignored, and the
    run ends by saying it can be deleted.
  - `NOTES.md` stays brand-free.
  - The agent never edits `reference/` or the plugin, keeps its scratch in
    `reference/scratch/`, and never waives a scanner finding: it lists suspected false
    positives in the review, and only the user runs `dc allow`.

## Testing the skill headless

AskUserQuestion is not available in `claude -p`, so the skill asks its one question in plain
text there and ends the turn. Answer it in a second turn, which then runs the whole clone to
the review; later turns are feedback rounds. Pass the size, stack and folder in the first
prompt to skip the question, and the whole run is one turn:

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
env -u CLAUDE_EFFORT claude -p --resume "$S" "Make the hero taller, then finish." "${FLAGS[@]}" < /dev/null > turn2.json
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
