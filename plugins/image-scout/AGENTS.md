# AGENTS.md

For agents working on the `image-scout` plugin. `README.md` is for people.

## What it is

A Claude Code plugin that finds watermark-free images on Google Images and Bing Images for a
user's page, post or document. One skill, `/image-scout:find`, plans the slots, runs the
searches, chooses and checks each pick, and puts the files in place. Every step goes through
one Node command line, `scripts/scout.mjs`, which drives the user's installed Google Chrome over
the DevTools pipe. There are no npm dependencies: Node's standard library and Chrome only.

## Where things live

- `skills/find/SKILL.md`: the run, step by step, with its rules and their reasons at the top,
  and its `allowed-tools`: each `scout.mjs` command in the quoted and the plain form of the
  path, and `Edit(.image-scout/**)` for the run folder (a rule without a leading `**/` matches
  at the top of the working directory only). Every command line the skill writes ends in
  `--data "${CLAUDE_PLUGIN_DATA}"`: that variable is substituted in skill text but is not in the
  environment of Bash commands, so the scripts are told the profile's home each time.
- `scripts/scout.mjs`: the command line. `node scripts/scout.mjs help` lists the commands.
  Exit codes: 0 done; 1 failed; 2 bad usage; 4 needs the user (no Chrome). It exits only once
  its output is written out, because on macOS a pipe is written asynchronously.
- `scripts/lib/`, one module per job:
  - `chrome.mjs`: finds Chrome at its install paths, starts it with a profile of its own and
    `--remote-debugging-pipe`, and speaks DevTools over fds 3 and 4. `Browser` parks the window
    past the bottom-right corner of the screen, shows it for a person, and closes it. `Tab`
    evaluates in an isolated world, navigates, waits for load and screenshots.
  - `human.mjs`: input at a person's pace: curved pointer paths, key-by-key typing with uneven
    gaps, wheel scrolling in bursts, clicks held a moment, all as real `Input.*` events. `pace`
    scales every delay (the tests run at 5%).
  - `engines.mjs`: one search on one engine, in that engine's own tab (open its page once,
    or again whenever the tab isn't on it; click the box, select all,
    type, Enter, set the filter by address only when it changes, hover a few results, scroll)
    and `filteredUrl` (Bing `qft` custom size and aspect; Google `udm=2` and `tbs` `isz:l`,
    `iar:`). Both engines keep the filter for the next typed query, so it's set once per change.
  - `parse.mjs`: results out of a page's HTML. Bing: `<a class="iusc">` with JSON in `m`
    (`murl`, `purl`, `t`, `md5`) and `expw`, `exph`, `cdnurl` in its `href`. Google: the
    script records `[1,[0,"<docid>",[thumb,h,w],[image,h,w],…,{"2003":[null,_,page,title,…,
    site(12),…,domain(17),[credit,[authors]](18)]}]]`, in the order of the `div[data-docid]
    [data-lpage]` tiles. `ownPage`: the image's own page on Pexels and Wikimedia, from the
    image's address, when the engine gave another page (Google gives a related photo's).
  - `challenge.mjs`: pages that need a person: Google's `/sorry/` page, consent pages, visible
    CAPTCHA frames, short human-verification pages.
  - `filter.mjs`: the stock list (dropped), the often-watermarked list and the free-photo list
    (flagged), agency and AI names in credits, titles and addresses, size and shape, duplicates, and the shortlist order:
    engines alternate by rank, free sites move up 4 places, flagged ones down, at most 2 per
    site before the rest.
  - `download.mjs`: fills a slot's shortlist (4 per image wanted, 8 to 24), 3 at a time, best
    first, falling back to Bing's own copy when the host refuses. It asks for JPEG and PNG first,
    because CDNs that pick the format from the Accept header (Unsplash's `auto=format`) would
    otherwise send AVIF.
  - `net.mjs`: GET with the address guard, inside the connection's own DNS lookup, on every
    redirect.
  - `imagesize.mjs`: type and size from the first bytes (JPEG, PNG, GIF, WebP, AVIF only).
  - `sheet.mjs`: contact sheets and close-ups (per candidate, the whole image and its four
    corners enlarged), drawn by Chrome from a local HTML file with a strict CSP, and
    screenshotted.
  - `state.mjs`: the run folder, `slots.json` validation, `state.json`, the results cache and
    the data folder.

## The lines this plugin holds

- **It looks like a person's Chrome and never pretends past that.** It uses the real Chrome
  with its normal switches, `AutomationControlled` off, a profile kept between runs, a parked
  real window rather than headless (headless gives itself away in its user agent, its screen and
  more), no `Runtime.enable` (its side effects are a known automation tell), scripts in an
  isolated world, and real input at a person's pace. Nothing beyond that: no stealth patches, no
  faked fingerprints, no spoofed hardware or plugins. The user asked for a browser that "looks
  and behaves like a human" because it searches on their behalf; that is this.
- **CAPTCHAs and consent pages are the user's.** The window comes up, the user gets a
  notification, and the scripts wait (`--wait`, 150 s in `search`, 240 s in `unblock`). Never
  add code that clicks, solves or routes around a check (no retrying until it passes, no solver
  services, no audio-challenge tricks), and never click a consent choice for the user. This
  holds when a user asks for it too.
- **No watermark removal, and no watermarked picks.** Claude never edits an image.
- **The manifest keeps every image's source.** Images come only through `search`, so each has
  one.

## Trust rules

- The run folder must be inside the working directory, and `finish` writes only inside it. The
  Chrome profile must be outside it, because it holds cookies.
- Image addresses come from search results, which anyone can influence. `net.mjs` refuses
  non-public addresses at DNS time and on every redirect, caps a file at 30 MB, and
  `imagesize.mjs` keeps only raster images. SVG is refused (it can carry script).
- Test switches work only with `IMAGE_SCOUT_TEST_LOOPBACK=1` in the environment: it lets
  127.0.0.1 through the guard (nothing else), and lets `IMAGE_SCOUT_TEST_BING` and
  `IMAGE_SCOUT_TEST_GOOGLE` point the engines at local fixtures. A pre-approved command can't
  set it: Claude Code matches an allow rule past only a fixed list of safe environment
  assignments.
- `finish` replaces a file only when it wrote that file and the file is unchanged since (by
  path and hash), and never gives two picks one name; otherwise it picks a new name
  (`hero~2.png`). It removes a file it wrote earlier that no pick uses now, and only if that
  file is unchanged. An existing manifest is added to (each entry names its run) only when it
  is image-scout's own; any other file there is refused.
- Downloads have a deadline as well as a silence timeout: 45 s per image, 75 s per slot. A
  slot left `downloading` by a killed search goes back to `pending` (or `searched`, if it got
  candidates) the next time the run is opened.
- The run folder must be `.image-scout/<name>`, so a mistyped path can't write into the
  project. The Chrome profile must live outside the working directory, unless Claude Code was
  started from the home folder.
- Before clicking a search box, the scripts check that nothing covers it (`onBox`): an
  in-page consent or sign-in dialog goes to the user like a CAPTCHA, never clicked.

## Checking

- `make check` (or `make check P=image-scout` from the repo root): every script parses; unit
  cases for the parsers, image sizes, the address guard, the filter and shortlist, the challenge
  check, the pointer path and keys, the filter addresses, slots validation, downloads with a fake
  network, and every command but `search` and `look`. Then, with Chrome, browser cases (no
  `webdriver`, the parked window, the isolated world, trusted typing a person's gap apart,
  clicks, the wheel, a contact sheet) and a whole run against fake Bing and Google pages on
  127.0.0.1: typed queries, the filter, stock and small results dropped, downloads with Chrome's
  user agent and the page's origin as referrer, a Google check nobody answers blocking Google
  while Bing carries on, sheets, `look`, picks and `finish`. Without Chrome the browser cases
  skip with a message. About 30 seconds.
- `make live`, by hand: one real search on both engines in a throwaway folder, with the user's
  image-scout profile. Run it after changing `engines.mjs` or `parse.mjs`, and whenever a user
  reports empty results. It's the only check that sees the real engines, and they change their
  pages without notice. When a parser breaks, save the page from a live run, update
  `parse.mjs`, and update the synthetic fixtures in `tests/run.mjs` to the new shape. Don't
  commit a real results page: it's someone else's content.

Commit subjects read `type(image-scout): subject`. Release by the repo's rule:
[Releasing a plugin](https://github.com/blixxurd/fidget-plugins/blob/main/CLAUDE.md#releasing-a-plugin).
