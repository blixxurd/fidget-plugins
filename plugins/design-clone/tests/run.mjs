#!/usr/bin/env node
// The plugin's own checks, run by `make check`. Offline: the browser tests drive the installed
// Google Chrome against a fixture site served from tests/fixtures/, and skip with a message
// when there is no Chrome. Each failure names its case; a pass prints one line.
//
//   node tests/run.mjs            unit cases, then the browser cases
//   node tests/run.mjs --unit     unit cases only (what tests/break.mjs runs on broken copies)
//   node tests/run.mjs --browser  browser cases only
//   node tests/run.mjs --browser --part news   one fixture's browser cases: site, news or agency
//
// DC_SCRIPTS points the cases at another copy of scripts/ (tests/break.mjs uses it).
import { spawn, spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { request, createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = process.env.DC_SCRIPTS ? resolve(process.env.DC_SCRIPTS) : join(PLUGIN, "scripts");
const FIX = join(PLUGIN, "tests", "fixtures");
const mode = process.argv.includes("--unit") ? "unit" : process.argv.includes("--browser") ? "browser" : "all";
// --part site|news|agency runs one fixture's browser cases (tests/break.mjs uses it).
const part = process.argv.includes("--part") ? process.argv[process.argv.indexOf("--part") + 1] : null;
const tmp = mkdtempSync(join(tmpdir(), "dc-check-"));
process.on("exit", () => rmSync(tmp, { recursive: true, force: true }));

let cases = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  cases++;
  if (!ok) failures.push(detail ? `${name}\n      ${String(detail).split("\n").join("\n      ")}` : name);
  return ok;
};
const lib = (name) => import(pathToFileURL(join(SCRIPTS, "lib", name)).href);
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const mkdirp = (d) => (mkdirSync(d, { recursive: true }), d);

async function unit() {
  const png = await lib("png.mjs");
  const diff = await lib("diff.mjs");
  const color = await lib("color.mjs");
  const tok = await lib("tokens.mjs");
  const tpl = await lib("templates.mjs");
  const ch = await lib("challenge.mjs");
  const scan = await lib("scan.mjs");
  const fonts = await lib("fonts.mjs");
  const measure = await lib("measure.mjs");
  const sg = await lib("styleguide.mjs");
  const serve = await lib("serve.mjs");
  const browser = await lib("browser.mjs");
  const disc = await lib("discover.mjs");
  const ext = await lib("extract.mjs");
  const dc = await import(pathToFileURL(join(SCRIPTS, "dc.mjs")).href);

  // ---- PNG --------------------------------------------------------------------------------
  {
    const img = png.blank(37, 23, [10, 20, 30, 255]);
    for (let i = 0; i < img.data.length; i += 4) img.data[i] = (i / 4) % 256;
    const back = png.decode(png.encode(img));
    check("PNG round trip keeps size and every pixel", back.width === 37 && back.height === 23 && Buffer.from(back.data).equals(Buffer.from(img.data)));
    const c = png.crop(img, 5, 3, 10, 4);
    check("PNG crop takes the right rectangle", c.width === 10 && c.height === 4 && c.data[0] === (3 * 37 + 5) % 256);
    const clamped = png.crop(img, 30, 20, 50, 50);
    check("PNG crop clamps to the image", clamped.width === 7 && clamped.height === 3);
  }

  // ---- diff -------------------------------------------------------------------------------
  {
    const a = png.blank(100, 100, [255, 255, 255, 255]);
    const same = diff.compare(a, png.blank(100, 100, [255, 255, 255, 255]));
    check("diff scores identical images 100", same.score === 100 && same.coarse === 100, JSON.stringify(same.score));
    const b = png.blank(100, 100, [255, 255, 255, 255]);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 100; x++) b.data.set([0, 0, 0, 255], (y * 100 + x) * 4);
    const changed = diff.compare(a, b);
    check("diff scores a changed region by its share of pixels", changed.score === 90 && changed.diffPixels === 1000, `${changed.score} ${changed.diffPixels}`);
    const tall = diff.compare(a, png.blank(100, 120, [255, 255, 255, 255]));
    check("diff counts a taller crop's extra area as different", tall.score < 84 && tall.heightDelta === 20, `${tall.score}`);
    const faint = png.blank(100, 100, [250, 250, 250, 255]);
    check("diff ignores a change below the threshold", diff.compare(a, faint).score === 100);
    const shifted = png.blank(100, 100, [255, 255, 255, 255]);
    for (let y = 40; y < 60; y++) for (let x = 41; x < 61; x++) shifted.data.set([0, 0, 0, 255], (y * 100 + x) * 4);
    const ref = png.blank(100, 100, [255, 255, 255, 255]);
    for (let y = 40; y < 60; y++) for (let x = 40; x < 60; x++) ref.data.set([0, 0, 0, 255], (y * 100 + x) * 4);
    const sh = diff.compare(ref, shifted);
    check("coarse score forgives a one-pixel shift", sh.score < 100 && sh.coarse === 100, `${sh.score} ${sh.coarse}`);
    const moved = png.blank(100, 100, [255, 255, 255, 255]);
    for (let y = 70; y < 90; y++) for (let x = 40; x < 60; x++) moved.data.set([0, 0, 0, 255], (y * 100 + x) * 4);
    check("coarse score still sees a block in the wrong place", diff.compare(ref, moved).coarse < 95);
    const strip = (v) => ({ width: 1440, height: 3, data: new Uint8Array(1440 * 3 * 4).map((_, k) => (k % 4 === 3 ? 255 : v)) });
    check("coarse score: a strip thinner than a block is still compared", diff.compare(strip(0), strip(255), { image: false }).coarse === 0);
    check("diff makes a diff image of the compared size", sh.image.width === 100 && sh.image.height === 100);
  }

  // ---- colors and tokens --------------------------------------------------------------------
  {
    const p = color.parseColor;
    check("parses rgb()", JSON.stringify(p("rgb(51, 51, 51)")) === JSON.stringify({ r: 51, g: 51, b: 51, a: 1 }));
    check("parses rgba() and hex with alpha", p("rgba(0, 0, 0, 0.5)").a === 0.5 && p("#00000080").a === 0.502);
    check("parses modern syntax and color(srgb)", p("rgb(255 0 0 / 50%)").a === 0.5 && p("color(srgb 1 0 0)").r === 255);
    const ok = p("oklch(0.628 0.2577 29.23)");
    check("parses oklch() to about sRGB red", ok && ok.r > 245 && ok.g < 20 && ok.b < 20, JSON.stringify(ok));
    check("formats opaque colors as hex", color.formatColor(p("rgb(59, 91, 219)")) === "#3b5bdb");
    check("deltaE: near greys are under 1, distinct greys well over", color.deltaE(p("#333333"), p("#343434")) < 1 && color.deltaE(p("#333333"), p("#666666")) > 10);

    const greys = tok.mergeColors([{ key: "#333333", weight: 50 }, { key: "#343434", weight: 3 }, { key: "#666666", weight: 20 }]);
    check("near-duplicate greys merge, a visibly different grey stays", greys.length === 2 && greys[0].members.length === 2, JSON.stringify(greys.map((c) => c.members.map((m) => m.key))));
    const L = (v, w = 1) => ({ key: String(v), value: v, weight: w });
    const twelve = tok.mergeLengths([L(12, 10), L(13, 2)]);
    check("12px and 13px merge", twelve.length === 1);
    check("14px and 16px stay apart", tok.mergeLengths([L(14, 5), L(16, 5)]).length === 2);
    const chain = tok.mergeLengths([L(12, 9), L(13, 8), L(14, 7), L(15, 6), L(16, 5)]);
    check("no chaining: 12, 13, 14, 15, 16 do not become one cluster", chain.length >= 2, `${chain.length}`);

    const stats = (extra = {}) => ({
      colors: {
        "rgb(51, 51, 51)": { text: 900 }, "rgb(52, 52, 52)": { text: 40 }, "rgb(107, 107, 107)": { text: 300 },
        "rgb(17, 17, 17)": { text: 200, heading: 6 }, "rgb(59, 91, 219)": { text: 30, link: 8, bg: 4, button: 4 },
        "rgb(255, 255, 255)": { bg: 20, bgArea: 9e6, text: 20 }, "rgb(244, 241, 234)": { bg: 3, bgArea: 2e6 }, "rgb(221, 221, 221)": { border: 12 },
        ...extra,
      },
      pairs: { "rgb(59, 91, 219)|rgb(255, 255, 255)": { count: 4 } },
      fontSizes: { 16: { chars: 900, body: 900 }, 13: { chars: 60, body: 60 }, 12: { chars: 20, body: 20 }, 20: { chars: 100, body: 100 }, 48: { chars: 50, heading: 50 }, 28: { chars: 60, heading: 60 } },
      lineHeights: { "1.5": 40, "1.1": 4 },
      families: { '"Helvetica Neue", Arial, sans-serif': { chars: 1000, body: 1000 }, "Georgia, serif": { chars: 110, heading: 110 } },
      weights: { 400: 1000, 700: 110 },
      spacing: { 16: 30, 24: 12, 32: 20, 48: 15, 96: 2, 8: 9 },
      radii: { 8: 6, 12: 4 },
      shadows: { "rgba(0, 0, 0, 0.08) 0px 4px 12px 0px": { count: 3 } },
      borderWidths: { 1: 12 },
      rootBg: "rgb(255, 255, 255)",
    });
    const t = tok.buildTokens([{ id: "p1", stats: stats() }, { id: "p2", stats: stats({ "rgb(12, 166, 120)": { text: 40 } }) }, { id: "p3", stats: stats() }]);
    const byName = (n) => t.colors.find((c) => c.name === n);
    check("tokens: body text is the main text color, with its near-duplicate merged in", byName("--color-text")?.value === "#333333" && byName("--color-text")?.merged.includes("#343434"), JSON.stringify(byName("--color-text")));
    check("tokens: headings get their own color, and muted text is the lower-contrast one", byName("--color-heading")?.value === "#111111" && byName("--color-text-muted")?.value === "#6b6b6b", JSON.stringify(t.colors.map((c) => [c.name, c.value])));
    check("tokens: the saturated link and button color is the accent", byName("--color-accent")?.value === "#3b5bdb");
    check("tokens: text on the accent is named", byName("--color-on-accent")?.value === "#ffffff");
    check("tokens: the page background and a surface are named", byName("--color-bg")?.value === "#ffffff" && byName("--color-surface")?.value === "#f4f1ea");
    check("tokens: a color on one page of three is per page, the rest global", t.colors.find((c) => c.value === "#0ca678")?.scope === "page" && byName("--color-text").scope === "global", JSON.stringify(t.colors.map((c) => [c.name, c.scope])));
    const sizes = t.fontSizes.map((x) => x.px);
    check("tokens: the type scale merges 12 and 13 and keeps 16, 20, 28, 48", sizes.filter((v) => v === 12 || v === 13).length === 1 && [16, 20, 28, 48].every((v) => sizes.includes(v)), JSON.stringify(sizes));
    check("tokens: the body size is --font-size-base", t.fontSizes.find((x) => x.name === "--font-size-base")?.px === 16);
    check("tokens: families get role names", t.families.find((f) => f.name === "--font-body")?.family === "Helvetica Neue" && t.families.find((f) => f.name === "--font-heading")?.family === "Georgia");
    const allNames = tok.ALL_KINDS.flatMap((k) => t[k].map((x) => x.name));
    check("tokens: every name is a neutral role name", allNames.length > 15 && allNames.every((n) => /^--(color|font|font-size|weight|leading|space|radius|shadow|border)-[a-z0-9-]+$/.test(n)), allNames.filter((n) => !/^--(color|font|font-size|weight|leading|space|radius|shadow|border)-/.test(n)).join(" "));
    const css = tok.toCss(t);
    check("tokens: the stylesheet is one :root block holding every token", css.includes(":root {") && allNames.every((n) => css.includes(`${n}:`)));
    check("tokens: a shadow is normalized", tok.normalizeShadow("rgba(0, 0, 0, 0.08) 0px 4px 12px 0px") === "0px 4px 12px 0px rgb(0 0 0 / 0.08)");
  }

  // ---- templates ----------------------------------------------------------------------------
  {
    const u = (p) => `https://shop.example${p}`;
    check("URL pattern keeps a section and generalizes ids and slugs", tpl.urlPattern(u("/products/12345")) === "/products/:id" && tpl.urlPattern(u("/blog/how-we-bind-every-notebook")) === "/blog/:slug" && tpl.urlPattern(u("/")) === "/");
    const shapes = Object.fromEntries(["/", "/about", "/careers/", "/category/news/", "/category/news/north-side/", "/2026/11/20/a-story/", "/en-us/products/x", "/en-us/", "/journal/first"].map((p) => [p, tpl.urlShape(u(p))]));
    check("URL shapes: top-level pages, a section's pages, dated posts and a locale prefix", JSON.stringify(shapes) === JSON.stringify({ "/": "/", "/about": "/*", "/careers/": "/*", "/category/news/": "/category/*", "/category/news/north-side/": "/category/*", "/2026/11/20/a-story/": "/:yyyy/*", "/en-us/products/x": "/en-us/products/*", "/en-us/": "/en-us/", "/journal/first": "/journal/*" }), JSON.stringify(shapes));
    const pats = tpl.patternsFor([u("/journal"), u("/journal/first"), u("/journal/second"), u("/about")]);
    check("siblings under one section share a shape", pats.get(u("/journal/first")) === "/journal/*" && pats.get(u("/journal/second")) === "/journal/*" && pats.get(u("/journal")) === "/*");
    check("pagination is never visited", !tpl.visitable(u("/category/news/page/2/"), u("/")) && !tpl.visitable(u("/blog?page=3"), u("/")) && tpl.visitable(u("/category/news/"), u("/")));
    check("normalizes URLs: hash, tracking, trailing slash, index.html", tpl.normalizeUrl("https://shop.example/a/index.html?utm_source=x&b=2#top") === "https://shop.example/a?b=2");
    check("never visits logout, login, cart or files", !tpl.visitable(u("/logout"), u("/")) && !tpl.visitable(u("/account/login"), u("/")) && !tpl.visitable(u("/cart"), u("/")) && !tpl.visitable(u("/brochure.pdf"), u("/")) && tpl.visitable(u("/about"), u("/")));
    check("a same-site link takes the start page's scheme and host", tpl.onStart("http://www.shop.example/a", "https://shop.example/") === "https://shop.example/a");
    check("same site ignores www and refuses other hosts", tpl.sameSite("https://www.shop.example/a", "https://shop.example/") && !tpl.sameSite("https://other.example/", "https://shop.example/"));
    const base = ["blocks:3", "div+>section>h1", "section>div+>p", "div+>div+>a", "has:h1:1"];
    const detail = [...base, "article>p>a", "article>figure>img", "has:article:1", "has:time:1"];
    const pages = [
      { id: "p1", url: u("/"), pattern: "/", signature: [...base, "section>div+>img", "div+>div+>div+", "has:form:1", "x1", "x2", "x3"] },
      { id: "p2", url: u("/journal"), pattern: "/*", signature: [...base, "div+>a>h2", "a>h2>span", "div+>a>p"] },
      { id: "p3", url: u("/journal/a"), pattern: "/journal/*", signature: [...detail, "only-a"] },
      { id: "p4", url: u("/journal/b"), pattern: "/journal/*", signature: [...detail, "only-b"] },
      { id: "p5", url: u("/about"), pattern: "/*", signature: [...detail, "only-c", "only-d", "only-e", "only-f", "only-g", "only-h"] },
    ];
    const groups = tpl.nameTemplates(tpl.groupTemplates(pages), pages.map((p) => p.url));
    const of = (id) => groups.find((g) => g.pages.includes(id));
    check("posts share a template", of("p3") === of("p4"), JSON.stringify(groups.map((g) => g.pages)));
    check("a page only somewhat like them, under another shape, is its own template", of("p5") !== of("p3"));
    check("templates get generic kind names", of("p1").name === "home" && of("p2").name === "listing" && of("p3").name === "article" && of("p5").name === "page", JSON.stringify(groups.map((g) => g.name)));
    const kind = (paths, signature = []) => tpl.templateKind({ urls: paths.map(u), patterns: paths.map((p) => tpl.urlShape(u(p))), signature });
    check("kinds: category pages, dated posts, a product page and a page of many posts", kind(["/category/news/"]) === "category" && kind(["/2026/11/20/x/"]) === "article" && kind(["/products/x"]) === "detail" && kind(["/insights"], ["has:article:many"]) === "listing", [kind(["/category/news/"]), kind(["/2026/11/20/x/"]), kind(["/products/x"]), kind(["/insights"], ["has:article:many"])].join(" "));
    const sizes = tpl.proposeSizes(groups, of("p1").id);
    check("small is just the page given", sizes.small.length === 1 && sizes.small[0].page === "p1");
    check("medium adds 2-3 key pages, articles and listings first", sizes.medium.length >= 3 && sizes.medium.length <= 4 && sizes.medium[1].kind === "article" && sizes.medium[2].kind === "listing", JSON.stringify(sizes.medium));
    check("large is one page per template, up to 8", sizes.large.length === groups.length && sizes.large.length <= 8);
    const many = Array.from({ length: 11 }, (_, i) => ({ id: `t${i}`, kind: "page", name: `page-${i}`, pages: [`q${i}`], representative: `q${i}` }));
    check("large stops at 8 templates", tpl.proposeSizes(many, "t0").large.length === 8);
    const pool = { nav: [u("/journal"), u("/about")], footer: [], sitemap: [u("/journal/c")], body: [] };
    const pp = new Map([[u("/journal"), "/*"], [u("/about"), "/*"], [u("/journal/c"), "/journal/*"]]);
    check("discovery picks an unseen shape before a second page of a seen one", disc.nextPick(pool, { "/*": 1 }, pp) === u("/journal/c"));
    check("discovery waits about 1 s between pages and reads up to about 12", disc.DEFAULT_DELAY_MS === 1000 && disc.DEFAULT_MAX_PAGES === 12);
    // Discovery's picking loop, without a browser: what it would read from a pool of links.
    const simulate = (pool0, max = 12) => {
      const pool = structuredClone(pool0);
      const read = [u("/")];
      for (let turn = 0; read.length < max; turn++) {
        const shapes = tpl.patternsFor([...read, ...Object.values(pool).flat()]);
        const visited = {};
        for (const x of read) visited[shapes.get(x)] = (visited[shapes.get(x)] || 0) + 1;
        const next = disc.nextPick(pool, visited, shapes, turn) ?? disc.nextPick(pool, visited, shapes, turn, { relaxed: true });
        if (!next) break;
        for (const k of Object.keys(pool)) pool[k] = pool[k].filter((x) => x !== next);
        read.push(next);
      }
      return read.map((x) => new URL(x).pathname);
    };
    // A news site: a nav of 30 categories and their archive pages, articles only in the body.
    const cats = ["news", "politics", "schools", "transit", "housing", "food", "arts", "sports", "weather", "health"];
    const newsPool = {
      nav: [...cats.flatMap((c) => [u(`/category/${c}/`), u(`/category/${c}/north/`), u(`/category/${c}/south/`)]), u("/about/"), u("/events/")].filter((x) => tpl.visitable(x, u("/"))),
      body: Array.from({ length: 10 }, (_, i) => u(`/2026/11/${10 + i}/story-${i}/`)),
      footer: [u("/about/"), u("/contact/"), u("/donate/"), u("/privacy-policy/")],
      sitemap: [],
    };
    const newsRead = simulate(newsPool);
    const byShape = (list) => list.reduce((m, p) => ((m[tpl.urlShape(u(p))] = (m[tpl.urlShape(u(p))] || 0) + 1), m), {});
    const ns = byShape(newsRead);
    check("discovery on a news-shaped site reads articles, not only categories", ns["/:yyyy/*"] >= 1 && ns["/category/*"] <= 2, JSON.stringify(newsRead));
    // An agency site: every page top-level. Once each shape is at its cap, more top-level pages.
    const agencyPool = { nav: ["services", "work", "insights", "careers", "about", "culture", "team", "contact", "partners", "results", "press", "events", "faq"].map((p) => u(`/${p}`)), body: [], footer: [], sitemap: [] };
    const agencyRead = simulate(agencyPool);
    check("discovery on an all-top-level site still reads about 12 pages", agencyRead.length === 12, JSON.stringify(agencyRead));
    // Pages of one layout under different top-level URLs make one template, not one each.
    const layout = ["blocks:4", "div+>section>h2", "section>div+>div", "div+>div>div", "section>p>a", "has:h1:1"];
    const agencyPages = agencyRead.slice(1).map((p, i) => ({ id: `a${i}`, url: u(p), pattern: tpl.urlShape(u(p)), signature: [...layout, `own-${i}`, `own-${i}-b`] }));
    const ag = tpl.groupTemplates(agencyPages);
    check("pages of one layout under top-level URLs share a template", ag.length === 1, JSON.stringify(ag.map((t) => t.pages)));
  }

  // ---- challenge pages ----------------------------------------------------------------------
  {
    for (const c of readJson(join(FIX, "challenges", "cases.json"))) {
      const html = readFileSync(join(FIX, "challenges", c.file), "utf8");
      const r = ch.pageProblem({ status: c.status, headers: c.headers, html });
      const good = r.challenge === c.challenge && (!c.kind || r.kind === c.kind) && (c.stop === undefined || r.stop === c.stop) && (c.challenge ? r.stop : true);
      check(`challenge: ${c.file} (HTTP ${c.status}) is ${c.challenge ? `a ${c.kind} challenge` : "not a challenge"}`, good, JSON.stringify(r));
    }
    check("challenge: a visible CAPTCHA frame the browser drew stops the page", ch.detect({ status: 200, html: "<p>hi</p>", frames: [{ src: "https://www.google.com/recaptcha/api2/anchor?k=x", width: 304, height: 78, visible: true }] }).challenge);
    check("challenge: the invisible reCAPTCHA badge does not", !ch.detect({ status: 200, html: "<p>hi</p>", frames: [{ src: "https://www.google.com/recaptcha/api2/anchor?k=x&size=invisible", width: 256, height: 60, visible: true, badge: true }] }).challenge);
  }

  // ---- the brand and code scanner -----------------------------------------------------------
  {
    const terms = scan.brandTerms({ host: "www.quillfeather.co.uk", titles: ["Home | Quillfeather Studio", "Journal | Quillfeather Studio"], siteNames: ["Quillfeather Studio"] });
    check("brand terms come from the domain, the repeated title part and og:site_name", terms.includes("quillfeather") && terms.includes("quillfeather studio") && terms.includes("quillfeatherstudio") && !terms.includes("home") && !terms.includes("journal"), JSON.stringify(terms));
    const names = scan.distinctiveNames(["qf-masthead__mark", "wp-block-cover", "css-1x2y3z9", "quillfeatherLogo", "container", "header", "nav-link", "btn-primary", "text-gray-700", "mt-4", "card-title", "is-active", "sr-only"], terms);
    check("distinctive names: branded, namespaced, hashed and BEM names are in", ["qf-masthead__mark", "wp-block-cover", "css-1x2y3z9", "quillfeatherLogo"].every((n) => names.includes(n)), JSON.stringify(names));
    check("distinctive names: generic and utility class names are out", ["container", "header", "nav-link", "btn-primary", "text-gray-700", "mt-4", "card-title", "is-active", "sr-only"].every((n) => !names.includes(n)), JSON.stringify(names));
    const dir = join(tmp, "scan");
    const fresh = () => {
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(join(dir, "reference"), { recursive: true });
      mkdirSync(join(dir, "assets"), { recursive: true });
      writeFileSync(join(dir, "index.html"), '<!doctype html><html><head><title>Home</title><link rel="stylesheet" href="styles.css"></head><body><header class="site-header"><img src="assets/logo-mark.svg" alt="Logo"></header><main class="hero"><h1>Lorem ipsum dolor sit amet</h1></main></body></html>\n');
      writeFileSync(join(dir, "styles.css"), ".site-header { padding: 16px 48px; }\n.hero { padding: 96px 48px; background: var(--color-surface); }\n");
      writeFileSync(join(dir, "NOTES.md"), "# Notes\n\nApproved: tokens, header, hero.\n");
      writeFileSync(join(dir, "reference", "session.json"), '{"url":"https://www.quillfeather.co.uk/","note":"quillfeather qf-masthead__mark"}');
    };
    const sourceCss = ".qf-masthead{display:flex;align-items:center;justify-content:space-between;padding:16px 48px;border-bottom:1px solid #dddddd;background:#ffffff}.qf-hero h1{margin:0 0 16px;font-family:Georgia,serif;font-size:48px;line-height:1.1;letter-spacing:-0.02em;color:#111111;max-width:720px;text-wrap:balance;font-feature-settings:'kern' 1,'liga' 1;hyphens:manual}";
    const brand = { terms, hosts: scan.sourceHosts("www.quillfeather.co.uk", ["https://cdn.quillfeather-assets.net/a.png", "https://fonts.gstatic.com/x.woff2"]), names, sourceCss: [sourceCss], sourceHtml: [] };
    fresh();
    const clean = scan.scanFolder(dir, brand);
    check("scanner passes a clean build", clean.length === 0, JSON.stringify(clean));
    check("scanner ignores reference/", !clean.some((f) => f.file.startsWith("reference/")));
    fresh();
    appendFileSync(join(dir, "index.html"), "<footer>© Quillfeather Studio</footer>\n");
    check("scanner finds a planted brand name", scan.scanFolder(dir, brand).some((f) => f.kind === "brand" && f.file === "index.html"));
    fresh();
    appendFileSync(join(dir, "NOTES.md"), "The hero matches quillfeather's.\n");
    check("scanner finds the brand name in NOTES.md", scan.scanFolder(dir, brand).some((f) => f.kind === "brand" && f.file === "NOTES.md"));
    fresh();
    appendFileSync(join(dir, "styles.css"), ".qf-masthead__mark { font-size: 24px; }\n");
    check("scanner finds a planted class name", scan.scanFolder(dir, brand).some((f) => f.kind === "source-name" && f.match === "qf-masthead__mark"));
    fresh();
    appendFileSync(join(dir, "index.html"), '<img src="https://www.quillfeather.co.uk/img/hero.jpg">\n');
    check("scanner finds the source domain", scan.scanFolder(dir, brand).some((f) => f.kind === "domain"));
    fresh();
    appendFileSync(join(dir, "index.html"), '<img src="https://cdn.quillfeather-assets.net/a.png">\n');
    check("scanner finds a source asset host", scan.scanFolder(dir, brand).some((f) => f.kind === "domain" && f.match === "cdn.quillfeather-assets.net"));
    fresh();
    writeFileSync(join(dir, "assets", "quillfeather-logo.svg"), "<svg></svg>");
    check("scanner finds the brand in a file name", scan.scanFolder(dir, brand).some((f) => f.kind === "brand" && f.where === "file name"));
    fresh();
    writeFileSync(join(dir, "styles.css"), sourceCss.replace(/\.qf-[a-z_-]+/g, ".title").replace(/;/g, ";\n  "));
    check("scanner finds a copied stretch of the source's CSS", scan.scanFolder(dir, brand).some((f) => f.kind === "css-copy"));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace("Lorem ipsum", "Stripe-like stripes, striped"));
    check("scanner matches whole words, not parts of words", scan.scanFolder(dir, { ...brand, terms: ["stripe"] }).filter((f) => f.kind === "brand").length === 1);
  }

  // ---- the scanner, from the real runs ------------------------------------------------------
  {
    check("scanner: an about:blank or data: frame adds no empty host", JSON.stringify(scan.sourceHosts("", ["about:blank", "data:image/png;base64,AAAA", "https:///x", "https://cdn.example-assets.net/a.png"])) === JSON.stringify(["cdn.example-assets.net"]), JSON.stringify(scan.sourceHosts("", ["about:blank"])));
    const game = scan.brandTerms({ host: "www.ironvalegames.com", titles: ["Ironvale Games", "Thornreach | Ironvale Games"], siteNames: ["Ironvale Games"] });
    check("scanner: the brand's distinctive word alone, without the business word", game.includes("ironvale") && !game.includes("games") && game.includes("ironvale games"), JSON.stringify(game));
    const studio = scan.brandTerms({ host: "openfieldstudio.com", titles: ["Open Field Studio"], siteNames: ["Open Field Studio"] });
    check("scanner: ordinary words of a brand name are not brand words alone", !studio.includes("open") && !studio.includes("field") && !studio.includes("studio") && studio.includes("open field studio"), JSON.stringify(studio));
    const corpus = ["Thornreach II is out now", "From the makers of Ashfall, Brindlemoor and Thornreach", "Games News Store About Careers", "Ald. Wenzel Marrock faces two challengers in Quillhaven", "Read more about our games"];
    const proper = scan.properNames(corpus);
    check("scanner: proper names come from titles, headings and text", ["Thornreach", "Ashfall", "Brindlemoor", "Marrock", "Quillhaven", "Wenzel"].every((n) => proper.includes(n)), JSON.stringify(proper));
    check("scanner: common, navigation and short words are not names", !["Games", "News", "Store", "About", "Careers", "Read", "From", "Ald"].some((n) => proper.includes(n)), JSON.stringify(proper));
    const sourceText = ["Our newsroom covers every neighborhood of the lakefront city with patience and care, every single day of the year."];
    const ctx = { terms: game, hosts: [], names: ["hdr-shell__inner", "stroke-width", "pg-hero"], props: ["iv-ink-700", "primary"].filter((p) => scan.distinctiveNames([p], game).length), properNames: proper, sourceText, sourceCss: [], sourceHtml: [] };
    const dir = join(tmp, "scan2");
    const fresh = () => {
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(join(dir, "assets"), { recursive: true });
      writeFileSync(join(dir, "index.html"), `<!doctype html><html><head><title>Home</title><link rel="stylesheet" href="styles.css"></head><body><header class="site-header" data-dc-section="header"><img src="assets/logo-mark.svg" alt="Logo" width="120" height="32"></header><main class="hero"><h1>${dc.filler(60)}</h1><p>${dc.filler(200)}</p><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" stroke-width="2" stroke="currentColor" fill="none"/></svg></main></body></html>\n`);
      writeFileSync(join(dir, "styles.css"), ":root { --color-text: #222; --primary: #b3261e; }\n.site-header { padding: 16px 48px; stroke-width: 2; }\n.hero { color: var(--color-text); }\n");
      writeFileSync(join(dir, "NOTES.md"), "# Notes\n\nTokens approved. The header uses Inter, swapped in by the user. Built with React and Vite; the hero card grid has three columns.\n");
      copyFileSync(join(SCRIPTS, "templates", "logo-mark.svg"), join(dir, "assets", "logo-mark.svg"));
    };
    fresh();
    const clean = scan.scanFolder(dir, ctx);
    check("scanner: a clean clone passes, with stroke-width, a generic custom property and tool names", clean.length === 0, JSON.stringify(clean));
    fresh();
    appendFileSync(join(dir, "NOTES.md"), "The hero is like the Ironvale one.\n");
    check("scanner: finds the brand's word alone", scan.scanFolder(dir, ctx).some((f) => f.kind === "brand" && f.match === "ironvale"));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace("<h1>", "<h1>Thornreach "));
    let f = scan.scanFolder(dir, ctx);
    check("scanner: finds a proper name from the source's text in the copy", f.some((x) => x.kind === "proper-name" && x.match === "Thornreach" && x.file === "index.html"), JSON.stringify(f));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace('alt="Logo"', 'alt="Brindlemoor key art"'));
    check("scanner: finds a proper name in alt text", scan.scanFolder(dir, ctx).some((x) => x.kind === "proper-name" && x.match === "Brindlemoor"));
    fresh();
    appendFileSync(join(dir, "styles.css"), ".card { font-family: Quillhaven, serif; }\n");
    check("scanner: a word in CSS is not prose", !scan.scanFolder(dir, ctx).some((x) => x.kind === "proper-name"));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace(/<p>[^<]*<\/p>/, "<p>We cover every neighborhood of the lakefront city with patience.</p>"));
    f = scan.scanFolder(dir, ctx);
    check("scanner: finds six words in a row of the source's copy", f.some((x) => x.kind === "text-copy" && x.file === "index.html"), JSON.stringify(f));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace(/<p>[^<]*<\/p>/, "<p>Read more of the stories of the day.</p>"));
    check("scanner: common short phrases are not copied copy", !scan.scanFolder(dir, ctx).some((x) => x.kind === "text-copy"));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace('class="hero"', 'class="hero pg-hero"'));
    check("scanner: finds a source class name in a class attribute", scan.scanFolder(dir, ctx).some((x) => x.kind === "source-name" && x.match === "pg-hero"));
    fresh();
    appendFileSync(join(dir, "styles.css"), ".hdr-shell__inner > a { color: red; }\n");
    check("scanner: finds a source class name in a selector", scan.scanFolder(dir, ctx).some((x) => x.kind === "source-name" && x.match === "hdr-shell__inner"));
    fresh();
    appendFileSync(join(dir, "NOTES.md"), "The source wraps its header in hdr-shell__inner; ours is .site-header.\n");
    appendFileSync(join(dir, "styles.css"), "/* the pg-hero band, rebuilt */\n.x { content: 'pg-hero'; }\n");
    check("scanner: a source class name in prose, a comment or a string value is not code", !scan.scanFolder(dir, ctx).some((x) => x.kind === "source-name"), JSON.stringify(scan.scanFolder(dir, ctx)));
    fresh();
    appendFileSync(join(dir, "styles.css"), ".hero { background: var(--iv-ink-700); }\n");
    f = scan.scanFolder(dir, ctx);
    check("scanner: finds the source's custom property, as a custom property", f.some((x) => x.kind === "source-prop" && x.match === "--iv-ink-700") && !f.some((x) => x.kind === "source-name"), JSON.stringify(f));
    fresh();
    writeFileSync(join(dir, "index.html"), readFileSync(join(dir, "index.html"), "utf8").replace('class="hero"', 'class="hero iv-ink-700"'));
    check("scanner: a custom property's name used as a class is not a class name of the source", !scan.scanFolder(dir, ctx).some((x) => x.kind === "source-name"));
    const jsx = join(dir, "Hero.jsx");
    fresh();
    writeFileSync(jsx, "import './hero.css';\nexport function Hero() {\n  return <section className=\"hero pg-hero\" data-dc-section=\"hero\"><h1>{title}</h1></section>;\n}\n");
    check("scanner: finds a source class name in a component's className", scan.scanFolder(dir, ctx).some((x) => x.kind === "source-name" && x.file === "Hero.jsx"));
    fresh();
    writeFileSync(jsx, "export function Hero() {\n  const items = [1, 2, 3];\n  return <section className=\"hero\"><p>Thornreach</p></section>;\n}\n");
    check("scanner: finds a proper name in a component's text", scan.scanFolder(dir, ctx).some((x) => x.kind === "proper-name" && x.file === "Hero.jsx"));
    fresh();
    check("scanner: an old brand.json with an empty host flags nothing", scan.scanFolder(dir, { ...ctx, hosts: ["", "www."] }).length === 0);

    // The seal: what the scripts wrote into reference/ can't change unseen.
    const seal = await lib("seal.mjs");
    const out = join(tmp, "sealed");
    rmSync(out, { recursive: true, force: true });
    mkdirSync(join(out, "reference", "pages", "home"), { recursive: true });
    const done = seal.startSeal(out);
    writeFileSync(join(out, "reference", "brand.json"), '{"terms":["ironvale"]}');
    writeFileSync(join(out, "reference", "pages", "home", "text.txt"), "source text");
    writeFileSync(join(out, "reference", "session.json"), "{}");
    done();
    check("seal: what the scripts wrote verifies", seal.verify(out).length === 0, JSON.stringify(seal.verify(out)));
    mkdirSync(join(out, "reference", "scratch"), { recursive: true });
    writeFileSync(join(out, "reference", "scratch", "peek.png"), "x");
    writeFileSync(join(out, "reference", "session.json"), '{"pages":[]}');
    check("seal: scratch/ and session.json are free", seal.verify(out).length === 0, JSON.stringify(seal.verify(out)));
    writeFileSync(join(out, "reference", "brand.json"), '{"terms":[]}');
    writeFileSync(join(out, "reference", "crop.png"), "x");
    rmSync(join(out, "reference", "pages", "home", "text.txt"));
    const broken = seal.verify(out).map((x) => `${x.file} ${x.problem.split(" ")[0]}`).sort();
    check("seal: an edit, an added file and a deleted file are reported", JSON.stringify(broken) === JSON.stringify(["reference/brand.json changed", "reference/crop.png added", "reference/pages/home/text.txt deleted"]), JSON.stringify(broken));
  }

  // ---- the scanner, from the independent review ----------------------------------------------
  {
    const dir = join(tmp, "scan-review");
    const put = (files) => {
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(join(dir, "reference"), { recursive: true });
      for (const [f, t] of Object.entries(files)) {
        mkdirSync(dirname(join(dir, f)), { recursive: true });
        writeFileSync(join(dir, f), t);
      }
    };
    const kinds = (b) => scan.scanFolder(dir, b).map((f) => `${f.kind}:${f.match}`);
    // Brands that are CSS words: gap, box, center, linear.
    const styleCss = ".grid { display: grid; gap: 24px; box-sizing: border-box; align-items: center; }\n.band { background: linear-gradient(90deg, #fff, #eee); }\n";
    const styleHtml = `<!doctype html><title>Style guide</title><style>${styleCss}</style><div class="grid box-row center-row"><p>Lorem ipsum dolor sit amet.</p></div>`;
    for (const host of ["gap.com", "box.com", "center.com", "linear.app"]) {
      const terms = scan.brandTerms({ host, titles: [], siteNames: [] });
      put({ "style-guide.html": styleHtml, "styles.css": styleCss });
      const f = kinds({ terms });
      check(`scanner: a brand that is a CSS word (${host}) is not found in CSS or class names`, !f.some((x) => x.startsWith("brand")), JSON.stringify({ terms, f }));
    }
    put({ "index.html": "<p>Shop the new Gap collection.</p>", "NOTES.md": "The gap between cards is --space-4.\n" });
    const gapProse = scan.scanFolder(dir, { terms: scan.brandTerms({ host: "gap.com" }) });
    check("scanner: a CSS-word brand written as a name in prose is still found", gapProse.some((f) => f.kind === "brand" && f.file === "index.html") && !gapProse.some((f) => f.file === "NOTES.md"), JSON.stringify(gapProse));
    const hosted = scan.brandTerms({ host: "jane-doe.vercel.app", titles: [], siteNames: [] });
    const pages = scan.brandTerms({ host: "acme.github.io", titles: [], siteNames: [] });
    check("scanner: on a hosting platform the brand is the site's own label", hosted.includes("jane doe") && !hosted.includes("vercel") && pages.includes("acme") && !pages.includes("github"), JSON.stringify({ hosted, pages }));
    // A distinctive one-word brand: in names, links and identifiers, not inside CSS values.
    put({ "src/App.jsx": "export default function ZorbleHero() { return <div className=\"hero\" />; }\n", "a.css": ".x { background: url(img/zorble-bg.png); }\n" });
    const zb = kinds({ terms: ["zorble"] });
    check("scanner: a one-word brand in a component name and an asset path is found", zb.filter((x) => x === "brand:zorble").length >= 2, JSON.stringify(zb));
    // Reformatted CSS, and CSS in a script.
    const src = ".qf-card{display:flex;flex-direction:column;gap:12px;padding:24px 28px;border:1px solid #DDDDDD;border-radius:10px;background:#FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.08);font-family:'Georgia',serif;color:#333333;}";
    const pretty = ".qf-card {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n  padding: 24px 28px;\n  border: 1px solid #dddddd;\n  border-radius: 10px;\n  background: #ffffff;\n  box-shadow: 0 2px 6px rgba(0, 0, 0, .08);\n  font-family: \"Georgia\", serif;\n  color: #333333\n}\n";
    put({ "styles.css": pretty });
    check("scanner: copied CSS is found after reformatting (spacing, case, quotes, zeros, last semicolon)", kinds({ sourceCss: [src] }).some((x) => x.startsWith("css-copy")));
    put({ "src/Card.jsx": "const Card = styled.div`\n" + pretty.replace(/^\.qf-card \{|\}\n$/g, "") + "`;\nexport default Card;\n" });
    check("scanner: copied CSS inside a script's template literal is found", kinds({ sourceCss: [src.replace(".qf-card{", "x{")] }).some((x) => x.startsWith("css-copy")), JSON.stringify(kinds({ sourceCss: [src] })));
    // Waivers apply before the per-file cap.
    const sentences = Array.from({ length: 8 }, (_, i) => `Harbor lantern number ${i} guided weary fishermen safely homeward tonight.`);
    put({ "index.html": `<main>${sentences.map((t) => `<p>${t}</p>`).join("")}</main>` });
    const all = scan.scanFolder(dir, { sourceText: sentences });
    const first = all.find((f) => f.kind === "text-copy");
    const waived = scan.scanFolder(dir, { sourceText: sentences, allow: [{ kind: "text-copy", match: first?.match ?? "" }] });
    check("scanner: copies past the first five in a file are still counted", all.some((f) => f.more && /3 more/.test(f.match)), JSON.stringify(all.map((f) => f.match)));
    check("scanner: one waiver hides only its own match", Boolean(first) && waived.filter((f) => f.kind === "text-copy" && !f.more).length === 5 && !waived.some((f) => f.match === first?.match), JSON.stringify(waived.map((f) => f.match)));
    // Links into reference/.
    put({ "index.html": '<img src="reference/pages/home/1440/page.png"><a href="/%52eference/session.json">x</a><link href="http://127.0.0.1:4100/Reference/brand.json">', "a.css": ".x { background: url(../reference/pages/home/1440/page.png); }\n", "NOTES.md": "reference/ is left out by .gitignore.\n", "b.html": '<a href="https://developer.mozilla.org/docs/Web/CSS/Reference">CSS</a>' });
    const refs = scan.scanFolder(dir, {}).filter((f) => f.kind === "reference-link");
    check("scanner: links, sources and url()s into reference/ are found, however written", refs.length === 4 && refs.every((f) => f.file === "index.html" || f.file === "a.css"), JSON.stringify(refs));
    check("scanner: a link into reference/ can't be waived", !scan.ALLOWABLE.has("reference-link"));
    // The plugin's own token names and utility classes are not the source's.
    put({ "tokens.css": ":root { --color-surface: #f5f5f5; --color-text-inverse: #fff; --space-3: 12px; }\n", "index.html": '<a class="skip-link screen-reader-text" href="#main">Skip</a><div class="flex justify-between object-cover visually-hidden"></div>' });
    const ownNames = scan.distinctiveNames(["skip-link", "screen-reader-text", "justify-between", "object-cover", "visually-hidden", "qf-masthead__mark"], []);
    check("scanner: utility and accessibility class names are not distinctive", JSON.stringify(ownNames) === JSON.stringify(["qf-masthead__mark"]), JSON.stringify(ownNames));
    check("scanner: the plugin's own token names never count as the source's", kinds({ props: ["color-surface", "color-text-inverse", "space-3"], names: ["skip-link", "screen-reader-text", "justify-between"] }).length === 0);
    // Text files of any extension are read.
    put({ ".env.example": "SITE=zorble\n", "assets/photo.webp": "RIFF\u0000\u0000zorble" });
    check("scanner: reads text files whatever their extension, and skips binary ones", JSON.stringify(scan.scanFolder(dir, { terms: ["zorble"] }).map((f) => f.file)) === JSON.stringify([".env.example"]));
    check("scanner: each finding shows the key dc allow takes", /\[text-copy\]/.test(scan.formatFindings([{ file: "a.html", line: 1, kind: "text-copy", match: "x" }])));
  }

  // ---- social icons and the scanner ----------------------------------------------------------
  {
    const { exemptions } = await lib("check.mjs");
    const { NEWS_SOCIAL_PATH } = await import(pathToFileURL(join(PLUGIN, "tests", "fixtures.mjs")).href);
    const icon = readFileSync(join(SCRIPTS, "icons", "facebook.svg"), "utf8");
    const iconPath = icon.match(/\sd="([^"]+)"/)[1];
    const dir = join(tmp, "scan-social");
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, "assets", "social"), { recursive: true });
    copyFileSync(join(SCRIPTS, "icons", "facebook.svg"), join(dir, "assets", "social", "facebook.svg"));
    writeFileSync(join(dir, "index.html"), `<footer><a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="${iconPath}"/></svg></a><a href="#" aria-label="Instagram"><img src="assets/social/instagram.svg" alt="Instagram"></a><p>Follow us on Facebook, Instagram, TikTok and YouTube.</p></footer>`);
    const sourceHtml = `<html><body><footer class="ft"><ul><li><a href="https://facebook.com/x"><svg class="i" viewBox="0 0 24 24"><path d="${iconPath}"/></svg></a></li></ul></footer></body></html>`.repeat(3);
    const base = { terms: ["acme"], properNames: ["Facebook", "Instagram", "TikTok", "YouTube"], sourceHtml: [sourceHtml], sourceText: ["Follow us on Facebook, Instagram, TikTok and YouTube for daily updates"] };
    const clean = scan.scanFolder(dir, { ...base, exempt: exemptions({ terms: ["acme"] }) });
    check("social: a clone using the standard icons and platform names scans clean", clean.length === 0, JSON.stringify(clean));
    const own = exemptions({ terms: ["facebook"] });
    check("social: a platform cloning its own site gets no exemption for its name", !own.words.includes("facebook") && own.words.includes("instagram"));
    writeFileSync(join(dir, "index.html"), `<footer><a href="#"><svg viewBox="0 0 24 24"><path d="${NEWS_SOCIAL_PATH}"/></svg></a></footer>`);
    const copied = scan.scanFolder(dir, { ...base, sourceHtml: [`<footer class="ft"><a href="https://facebook.com/x"><svg viewBox="0 0 24 24"><path d="${NEWS_SOCIAL_PATH}"/></svg></a></footer>`.repeat(2)], exempt: exemptions({ terms: ["acme"] }) });
    check("social: the site's own icon SVG copied into the clone is still found", copied.some((f) => f.kind === "markup-copy"), JSON.stringify(copied));
  }

  // ---- seal, servers, installs, small guards ---------------------------------------------------
  {
    const seal = await lib("seal.mjs");
    const sdir = join(tmp, "seal-missing");
    mkdirSync(join(sdir, "reference"), { recursive: true });
    writeFileSync(join(sdir, "reference", "session.json"), "{}");
    check("seal: an output with no seal is a problem, never a pass", seal.verify(sdir).some((p) => /missing/.test(p.problem)));
    writeFileSync(join(sdir, "reference", "seal.json"), "null");
    check("seal: an empty seal is a problem too", seal.verify(sdir).some((p) => /empty|unreadable/.test(p.problem)));
    const { brandFor } = await lib("check.mjs");
    const bdir = join(tmp, "brandfor");
    mkdirSync(join(bdir, "reference", "pages", "dropped"), { recursive: true });
    writeFileSync(join(bdir, "reference", "session.json"), JSON.stringify({ pages: [] }));
    writeFileSync(join(bdir, "reference", "pages", "dropped", "text.txt"), "Text of a page chosen and later dropped");
    check("scan: reads every extracted page, not only the ones chosen now", brandFor(bdir).sourceText.some((t) => t.includes("later dropped")));

    const { fileFor, compareServer } = await lib("serve.mjs");
    const sroot = join(tmp, "serve-case");
    mkdirSync(join(sroot, "reference"), { recursive: true });
    writeFileSync(join(sroot, "reference", "session.json"), JSON.stringify({ url: "https://x.test/", pages: [{ id: "home", clonePath: "index.html" }] }));
    writeFileSync(join(sroot, "index.html"), "<p>hi</p>");
    check("serve: reference/ is refused in any case and any encoding", [ "/Reference/session.json", "/%52eference/session.json", "/REFERENCE/session.json", "/./reference/session.json"].every((u) => fileFor(sroot, u) === null) && fileFor(sroot, "/index.html") !== null);
    let idled = false;
    const srv = await compareServer(sroot, JSON.parse(readFileSync(join(sroot, "reference", "session.json"), "utf8")), { idleMs: 300, onIdle: () => { idled = true; } });
    const st1 = await fetch(srv.base + "/__dc/api/state").then((x) => x.json());
    writeFileSync(join(sroot, "reference", "session.json"), JSON.stringify({ url: "https://x.test/", cloneUrl: "http://127.0.0.1:4999/", skipped: { home: { hero: { reason: "r" } } }, pages: [{ id: "home", clonePath: "index.html" }] }));
    const st2 = await fetch(srv.base + "/__dc/api/state").then((x) => x.json());
    check("serve: the compare server reads the session afresh for every request", st1.sameOrigin === true && st2.cloneBase === "http://127.0.0.1:4999/", JSON.stringify([st1.cloneBase, st2.cloneBase]));
    writeFileSync(join(sroot, "reference", "session.json"), JSON.stringify({ url: "https://x.test/", cloneUrl: "https://x.test/", pages: [] }));
    const st3 = await fetch(srv.base + "/__dc/api/state").then((x) => x.json());
    check("serve: a clone address off this machine is never framed", st3.sameOrigin === true, JSON.stringify(st3.cloneBase));
    await new Promise((r) => setTimeout(r, 1600));
    check("serve: the compare server goes away on its own when idle", idled);
    await srv.close();
    const { stop } = await lib("serve.mjs");
    const bystander = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"], { stdio: "ignore" });
    writeFileSync(join(sroot, "reference", "server.json"), JSON.stringify({ pid: bystander.pid, url: "http://127.0.0.1:9/__dc/", token: "x", out: sroot }));
    await stop(sroot);
    let alive = true;
    try { process.kill(bystander.pid, 0); } catch { alive = false; }
    check("serve --stop never kills a process that isn't the compare server", alive);
    bystander.kill();

    const deps = await lib("deps.mjs");
    const foreign = join(tmp, "foreign-data");
    mkdirSync(join(foreign, "packages"), { recursive: true });
    writeFileSync(join(foreign, "packages", "package.json"), JSON.stringify({ name: "someone-elses-app" }));
    writeFileSync(join(foreign, "package.json"), JSON.stringify({ name: "the-users-own" }));
    const refused = deps.installDeps(foreign);
    check("setup: never installs over another project's package.json", !refused.ok && /another project/.test(refused.message) && JSON.parse(readFileSync(join(foreign, "package.json"), "utf8")).name === "the-users-own");
    check("setup: packages go into a folder of their own inside the data directory", deps.setDir("/d") === join("/d", "packages") && deps.setDir("/d", "react") === join("/d", "stacks", "react"));
    const cwd = process.cwd();
    process.chdir(tmp);
    mkdirSync(join(tmp, "clone-9"), { recursive: true });
    let threw = false;
    try { deps.depsHome(join(tmp, "clone-9", "x")); } catch { threw = true; }
    check("setup: a data directory inside a clone folder is refused", threw);
    check("setup: a packages home recorded inside a clone folder is not trusted", deps.trustedHome(join(tmp, "clone-9", "x")) !== join(tmp, "clone-9", "x") && deps.trustedHome(join(tmp, "elsewhere")) === join(tmp, "elsewhere"));
    process.chdir(cwd);

    const dcm = await import(pathToFileURL(join(SCRIPTS, "dc.mjs")).href);
    check("finish: the delete command quotes its path", dcm.shellQuote("/a b/it's/reference") === "'/a b/it'\\''s/reference'");
    check("filler: leaves out the brand's own words", !/magna/i.test(dcm.filler(400, ["magna"])) && /magna/i.test(dcm.filler(400)));
    check("init: stack names are read loosely", dcm.normalizeStack("React + Vite") === "react" && dcm.normalizeStack("HTML + CSS") === "html" && dcm.normalizeStack("Next.js") === "next.js");
    const { passes, PASS } = await lib("check.mjs");
    check("check: the bar is layout 90%, height within 3% or 16px, at most 2 differences", passes({ score: 70, layout: 91, heightDelta: 10, differences: ["a", "b"] }, 300) && !passes({ score: 99, layout: 89, heightDelta: 0, differences: [] }, 300) && !passes({ score: 99, layout: 95, heightDelta: 40, differences: [] }, 1000) && passes({ score: 99, layout: 95, heightDelta: 30, differences: [] }, 1000) && !passes({ score: 99, layout: 95, heightDelta: 0, differences: ["a", "b", "c"] }, 300) && PASS.rounds === 4);
    const { MAX_SHOT_PIXELS } = await lib("browser.mjs");
    check("shots: the cap is by pixels, so a phone-width page gets much taller", Math.floor(MAX_SHOT_PIXELS / 390) > 100000);
    const { localUrl, localPath } = await lib("session.mjs");
    check("session: clone addresses on this machine only, paths inside the clone only", localUrl("http://127.0.0.1:5000/") && localUrl("http://localhost:3000/") && !localUrl("https://example.com/") && !localUrl("http://127.0.0.1.example.com/") && localPath("/about") === "/about" && localPath("https://x") === null && localPath("../x") === null);
  }

  // ---- PNG helpers, slices, section names ----------------------------------------------------
  {
    const a = png.blank(10, 30, [255, 0, 0, 255]), b = png.blank(10, 20, [0, 0, 255, 255]);
    const st = png.stack([a, b]);
    check("PNG: tiles stack into one image", st.height === 50 && st.data[(29 * 10) * 4] === 255 && st.data[(30 * 10) * 4 + 2] === 255);
    check("PNG: the average color of a rectangle", png.averageColor(st, 0, 20, 10, 20) === "#800080", png.averageColor(st, 0, 20, 10, 20));
    const page = png.blank(100, 2000, [255, 255, 255, 255]);
    for (let y = 0; y < 300; y++) for (let x = 0; x < 100; x++) page.data.set([(x * 7) % 256, 40, 90, 255], (y * 100 + x) * 4);
    for (let y = 1500; y < 2000; y++) for (let x = 0; x < 100; x++) page.data.set([(x * 3) % 256, 200, 10, 255], (y * 100 + x) * 4);
    const runs = png.blankRuns(page, { minHeight: 600 });
    check("PNG: a long flat stretch is found as blank", runs.length === 1 && runs[0].y === 300 && runs[0].h === 1200 && runs[0].color === "#ffffff", JSON.stringify(runs));
    check("PNG: shrink and side by side", png.shrink(st, 0.5).height === 25 && png.besides([a, b], 4).width === 24);
    const chk = await lib("check.mjs");
    const tallA = png.blank(50, 1800, [255, 255, 255, 255]), tallB = png.blank(50, 1800, [255, 255, 255, 255]);
    for (let y = 1250; y < 1700; y++) for (let x = 0; x < 50; x++) tallB.data.set([0, 0, 0, 255], (y * 50 + x) * 4);
    const ch = chk.chunkScores(tallA, tallB, 50);
    const worst = [...ch].sort((p, q) => p.score - q.score)[0];
    check("check: a tall section is scored per slice, and the worst slice is where it differs", ch.length === 3 && worst.y === 1200 && ch[0].score === 100, JSON.stringify(ch));

    const reg = [{ name: "footer", sig: new Set(["root:div+", "^>a", "^>p", "div+>a"]) }, { name: "section-4", sig: new Set(["root:div", "^>span"]) }, { name: "section-2", sig: new Set(["root:section", "^>article", "article>h3"]) }];
    const map = ext.matchSectionNames(
      [{ name: "header" }, { name: "section-2" }, { name: "section-5" }, { name: "footer" }],
      { header: ["root:header", "^>a"], "section-2": ["root:div", "^>p", "p>a"], "section-5": ["root:div+", "^>a", "^>p", "div+>a"], footer: ["root:div", "^>span"] },
      reg,
    );
    check("extract: sections take the names they have on other pages", map["section-5"] === "footer" && map.footer === "section-4" && map.header === "header", JSON.stringify(map));
    check("extract: a different section never takes a name used elsewhere", map["section-2"] !== "section-2" && /^section-\d+$/.test(map["section-2"]), JSON.stringify(map));
  }

  // ---- token draft quality ------------------------------------------------------------------
  {
    const st = (colors, families = { "Georgia, serif": { chars: 1000, body: 1000, w400: 900, w700: 100 } }) => ({ colors, pairs: {}, fontSizes: { 16: { chars: 900, body: 900 }, 0: { chars: 0 } }, lineHeights: {}, families, weights: { 400: 10, 700: 2 }, spacing: {}, radii: {}, shadows: {}, borderWidths: {}, rootBg: "rgb(255, 255, 255)" });
    const chosen = st({ "rgb(34, 34, 34)": { text: 900, bgLum: 900 }, "rgb(107, 107, 107)": { text: 200, bgLum: 200 }, "rgb(255, 255, 255)": { text: 300, bgLum: 300 * 0.02, bg: 10, bgArea: 9e6 }, "rgb(27, 27, 27)": { bg: 3, bgArea: 1e5 } }, { "Georgia, serif": { chars: 1000, body: 1000, w400: 900, w700: 100 }, '"Helvetica Neue", Arial, sans-serif': { chars: 300, body: 300, w600: 300 }, '"Material Icons"': { chars: 40, body: 40 } });
    const other = st({ "rgb(34, 34, 34)": { text: 500 }, "rgb(123, 45, 210)": { text: 400, link: 4 } });
    const t = tok.buildTokens([{ id: "p1", stats: chosen }], { scopePages: [{ id: "p1", stats: chosen }, { id: "p2", stats: other }, { id: "p3", stats: other }] });
    const by = (n) => t.colors.find((c) => c.name === n);
    check("tokens: values come from the chosen pages only", !t.colors.some((c) => c.value === "#7b2dd2"), JSON.stringify(t.colors.map((c) => c.value)));
    check("tokens: the other sampled pages decide global or per page", by("--color-text")?.scope === "global" && by("--color-text-muted")?.scope === "page", JSON.stringify(t.colors.map((c) => [c.name, c.scope])));
    check("tokens: white text on dark bands is inverse, never muted", by("--color-text-inverse")?.value === "#ffffff" && by("--color-text-muted")?.value === "#6b6b6b", JSON.stringify(t.colors.map((c) => [c.name, c.value])));
    const many = {};
    for (let i = 0; i < 30; i++) many[`rgb(${20 + i * 7}, ${200 - i * 5}, ${(i * 37) % 255})`] = { text: 10 + i };
    const t2 = tok.buildTokens([{ id: "p1", stats: st({ "rgb(34, 34, 34)": { text: 900 }, ...many }) }]);
    check("tokens: no extra-N names; colors past the caps are listed as left out", !t2.colors.some((c) => /extra/.test(c.name)) && t2.dropped.filter((d) => d.kind === "color").length >= 10, JSON.stringify(t2.colors.map((c) => c.name)));
    check("tokens: an icon font is left out, every other family named by its class", !t.families.some((f) => /Material/.test(f.family)) && t.families.find((f) => f.family === "Helvetica Neue")?.name === "--font-sans", JSON.stringify(t.families.map((f) => [f.name, f.family])));
    check("tokens: each family carries the weights it is set in", JSON.stringify(t.families.find((f) => f.name === "--font-body")?.weights) === "[400,700]");
    check("tokens: a 0px font size is not a size", !t.fontSizes.some((f) => f.px === 0));
    check("fonts: a swap stays within the class", fonts.classify("Kessler Slab", { onGoogle: false }).use === "Roboto Slab" && fonts.classify("Brandface Mono", { onGoogle: false }).use === "JetBrains Mono" && fonts.classify("Brandface Display", { onGoogle: false }).use === "Oswald", fonts.classify("Kessler Slab", { onGoogle: false }).use);
    check("fonts: icon fonts are recognized", fonts.isIconFont("Font Awesome 6 Free") && fonts.isIconFont("Material Symbols Outlined") && !fonts.isIconFont("Inter"));
    check("fonts: the stylesheet loads the weights in use", fonts.googleCssUrl([{ family: "Source Serif 4", weights: [400, 600] }]) === "https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@400;600&display=swap");
  }

  // ---- fonts, measurements, style guide, server paths, CLI bits -------------------------------
  {
    check("fonts: a system font is kept", fonts.classify("Georgia").status === "system");
    check("fonts: a Google font is kept", fonts.classify("Inter", { srcs: ["https://fonts.gstatic.com/s/inter/v1.woff2"] }).status === "google");
    const paid = fonts.classify("Proxima Nova", { srcs: ["https://use.typekit.net/abc.css"] });
    check("fonts: a paid font is swapped for a free one", paid.status === "paid" && paid.use === "Montserrat");
    check("fonts: an unknown font not on Google Fonts is swapped", fonts.classify("Brandface Sans", { onGoogle: false }).use === "Inter");

    const prof = { box: { h: 400 }, bg: "rgb(244, 241, 234)", padding: [96, 48, 96, 48], texts: [{ size: 48, weight: 700, family: "Georgia", color: "rgb(17, 17, 17)", lineHeight: 53, chars: 60, tag: "heading" }, { size: 20, weight: 400, family: "Inter", color: "rgb(107, 107, 107)", lineHeight: 30, chars: 100, tag: "text" }], radii: { "8px": 2 }, shadows: {}, counts: { img: 0, button: 2, heading: 1, link: 0, input: 0 } };
    check("measure: a faithful section has no differences", measure.compareProfiles(prof, structuredClone(prof)).length === 0, measure.compareProfiles(prof, structuredClone(prof)).join("; "));
    const off = structuredClone(prof);
    off.box.h = 360;
    off.texts[0].size = 40;
    off.bg = "rgb(255, 255, 255)";
    off.counts.button = 1;
    const said = measure.compareProfiles(prof, off).join(" | ");
    check("measure: height, background, a text style and a count are reported", /height 360px/.test(said) && /background #ffffff/.test(said) && /48px\/700 Georgia #111111 has no match/.test(said) && /1 buttons, original 2/.test(said), said);

    // ---- the review's token, color and template cases ----------------------------------------
    {
      const base = (colors, extra = {}) => ({ colors, pairs: {}, fontSizes: { 16: { chars: 900, body: 900 } }, lineHeights: {}, families: { "Inter, sans-serif": { chars: 900, body: 900 } }, weights: { 400: 900 }, spacing: {}, radii: {}, shadows: {}, borderWidths: {}, rootBg: "rgb(255, 255, 255)", ...extra });
      const named = (t, n) => t.colors.find((c) => c.name === n)?.value;
      // White text on a #000 band: a background luminance of 0 is black, not "not measured".
      let t = tok.buildTokens([{ id: "p1", stats: base({ "rgb(51, 51, 51)": { text: 900, bgLum: 900 }, "rgb(255, 255, 255)": { text: 300, bgLum: 0, bg: 10, bgArea: 9e6 }, "rgb(0, 0, 0)": { bg: 2, bgArea: 1e6 } }) }]);
      check("tokens: white text on a black band is inverse, never muted or body text", named(t, "--color-text") === "#333333" && named(t, "--color-text-inverse") === "#ffffff" && named(t, "--color-text-muted") !== "#ffffff", JSON.stringify(t.colors.map((c) => [c.name, c.value])));
      // Navy body text is body text, whatever its hue; the grey is secondary.
      t = tok.buildTokens([{ id: "p1", stats: base({ "rgb(10, 37, 64)": { text: 900, bgLum: 900 }, "rgb(107, 114, 128)": { text: 200, bgLum: 200 }, "rgb(99, 91, 255)": { text: 120, link: 9, bgLum: 120 }, "rgb(255, 255, 255)": { bg: 10, bgArea: 9e6 } }) }]);
      check("tokens: navy body text is --color-text, the link color the accent", named(t, "--color-text") === "#0a2540" && named(t, "--color-accent") === "#635bff" && named(t, "--color-text-muted") === "#6b7280", JSON.stringify(t.colors.map((c) => [c.name, c.value])));
      // Most used, not smallest; what is cut is listed.
      t = tok.buildTokens([{ id: "p1", stats: base({ "rgb(51, 51, 51)": { text: 900 } }, {
        lineHeights: { "1": 1, "1.05": 1, "1.15": 1, "1.2": 1, "1.25": 1, "1.3": 1, "1.4": 1, "1.5": 400, "1.6": 300 },
        radii: { 2: 1, 4: 1, 6: 1, 9: 1, 14: 1, 18: 1, 30: 1, 12: 80, 24: 40 },
        borderWidths: { 1: 50, 2: 30, 3: 1, 4: 1, 6: 1, 8: 1 },
        weights: { 400: 900, 500: 50, 520: 10 },
      }) }]);
      check("tokens: line heights, radii and borders keep the most used values and list the rest", t.lineHeights.some((x) => x.value === "1.5") && t.lineHeights.some((x) => x.value === "1.6") && t.radii.some((x) => x.value === "12px") && t.radii.some((x) => x.value === "24px") && ["line-height", "radius", "border"].every((k) => t.dropped.some((d) => d.kind === k)), JSON.stringify([t.lineHeights.map((x) => x.value), t.radii.map((x) => x.value), t.dropped]));
      check("tokens: 1px and 2px borders stay apart", t.borderWidths.some((x) => x.value === "1px") && t.borderWidths.some((x) => x.value === "2px"), JSON.stringify(t.borderWidths));
      const wn = t.weights.map((w) => w.name);
      check("tokens: two weights never share a name", new Set(wn).size === wn.length && wn.includes("--weight-medium") && wn.includes("--weight-520"), JSON.stringify(wn));
      // A long scale below the body size stops at 3xs.
      const sizes = Object.fromEntries([5, 7, 9, 11, 13].map((v) => [v, { chars: 10 + v, body: 10 }]));
      t = tok.buildTokens([{ id: "p1", stats: base({ "rgb(51, 51, 51)": { text: 900 } }, { fontSizes: { ...sizes, 16: { chars: 900, body: 900 } } }) }]);
      check("tokens: the type scale names stop at 3xs, the rest listed", !t.fontSizes.some((f) => /[4-9]xs/.test(f.name)) && t.fontSizes.some((f) => f.name === "--font-size-3xs") && t.dropped.some((d) => d.kind === "font-size"), JSON.stringify(t.fontSizes.map((f) => f.name)));

      check("color: display-p3 is read and converted to sRGB", color.formatColor(color.parseColor("color(display-p3 1 0 0)")) === "#ff0000" && color.formatColor(color.parseColor("color(display-p3 0.2 0.4 0.6 / 0.5)")) === "rgb(27 104 157 / 0.5)");
      check("color: a none component is 0, never NaN", color.formatColor(color.parseColor("rgb(none 10 20)")) === "#000a14" && color.formatColor(color.parseColor("oklch(0.6 none 120)")) === "#808080" && color.parseColor("rgb(abc 1 2)") === null && color.formatColor({ r: NaN, g: 0, b: 0, a: 1 }) === null);

      check("fonts: Lexicon is a text face and Dinosaur is not DIN", !fonts.isIconFont("Lexicon") && fonts.isIconFont("Material Icons") && fonts.classify("Dinosaur", { onGoogle: false }).status === "unknown" && fonts.classify("DIN Next LT Pro").status === "paid");
      check("fonts: a font that couldn't be checked is swapped, never kept", fonts.classify("Brandface Sans").use === "Inter" && fonts.classify("Brandface Serif", { generic: "serif" }).use === "Source Serif 4");
      check("fonts: only system and open families are free to name as fallbacks", fonts.freeToName("Arial") && fonts.freeToName("Inter") && !fonts.freeToName("Proxima Nova") && !fonts.freeToName("Lato Brandface"));

      check("measure: a 50% radius and the tokens' 9999px are the same pill", measure.sameRadius("50%", "9999px") && measure.sameRadius("8px", "8.5px") && !measure.sameRadius("8px", "50%"));
      const pill = structuredClone(prof);
      pill.radii = { "50%": 2 };
      const cloned = structuredClone(prof);
      cloned.radii = { "9999px": 2 };
      check("measure: a pill built with --radius-full is no difference", !measure.compareProfiles(pill, cloned).some((d) => /radius/.test(d)), measure.compareProfiles(pill, cloned).join("; "));

      const v = (p) => tpl.visitable(`https://blog.example${p}`, "https://blog.example/");
      check("pagination: /p/123 and ?p=42 are posts, /page/2 and ?page=2 are skipped", v("/p/123") && v("/?p=42") && !v("/news/page/2") && !v("/news?page=2") && !v("/news?paged=3"));
      const k = (paths, sig = []) => tpl.templateKind({ urls: paths.map((p) => `https://shop.example${p}`), patterns: [...new Set(paths.map((p) => tpl.urlShape(`https://shop.example${p}`)))], signature: sig });
      check("kinds: a locale prefix is not a section", k(["/en-us/"]) === "home" && k(["/en-us/category/shoes"]) === "category" && k(["/en-us/about"]) === "page" && k(["/en-us/blog/a-first-post"], ["has:article:1"]) === "article" && k(["/ai"]) === "page", [k(["/en-us/"]), k(["/en-us/category/shoes"]), k(["/en-us/about"]), k(["/en-us/blog/a-first-post"], ["has:article:1"]), k(["/ai"])].join(" "));
      const ts = [{ id: "t1", kind: "home", name: "home", pages: ["p1"], representative: "p1" }, ...[2, 3, 4, 5].map((i) => ({ id: `t${i}`, kind: "article", name: `article-${i}`, pages: [`p${i}`, `p${i}b`], representative: `p${i}` })), { id: "t6", kind: "page", name: "page", pages: ["p6"], representative: "p6" }];
      const medium = tpl.proposeSizes(ts, "t1").medium.map((x) => x.kind);
      check("sizes: medium takes one page per other kind, never four articles", JSON.stringify(medium) === JSON.stringify(["home", "article", "page"]), JSON.stringify(medium));

      const tr = await lib("tokens-run.mjs");
      check("tokens: a kept family drops its paid fallbacks", tr.familyStack(["Lato", "Proxima Nova", "Helvetica Neue", "sans-serif"], "Lato", "sans-serif") === '"Lato", "Helvetica Neue", sans-serif' && tr.familyStack(["Brandface"], "Inter", "sans-serif") === '"Inter", sans-serif', tr.familyStack(["Lato", "Proxima Nova", "Helvetica Neue", "sans-serif"], "Lato", "sans-serif"));
      const focusOf = (focus) => tr.stateTokens({ colors: [] }, [{ kind: "link", base: { outlineStyle: "none", outlineWidth: "0px" }, hover: {}, focus }]).find((x) => x.name === "--color-focus")?.value;
      check("tokens: Chrome's own focus ring is no --color-focus; a styled one is", !focusOf({ outlineStyle: "auto", outlineColor: "rgb(16, 16, 16)", outlineWidth: "1px" }) && !focusOf({ outlineColor: "rgb(16, 16, 16)" }) && focusOf({ outlineStyle: "solid", outlineColor: "rgb(0, 170, 255)", outlineWidth: "2px" }) === "#00aaff");
    }

    const g = join(tmp, "sg");
    mkdirSync(g, { recursive: true });
    writeFileSync(join(g, "tokens.css"), ":root {\n  --color-text: #333333;\n  --font-size-base: 16px;\n  --space-1: 8px;\n  --radius-1: 8px;\n  --shadow-1: 0px 4px 12px 0px rgb(0 0 0 / 0.08);\n}\n");
    sg.styleGuide(g);
    let html = readFileSync(join(g, "style-guide.html"), "utf8");
    check("style guide: writes palette, type, spacing, radii and shadows with token names", ["Palette", "Type scale", "Spacing scale", "Radii", "Shadows", "--color-text", "--space-1"].every((x) => html.includes(x)));
    writeFileSync(join(g, "style-guide.html"), html.replace("<!-- Every component found, with placeholder images, logo and copy. -->", '<div class="card-demo">kept</div>'));
    writeFileSync(join(g, "tokens.css"), ":root { --color-text: #222222; --color-accent: #3b5bdb; }");
    sg.styleGuide(g);
    html = readFileSync(join(g, "style-guide.html"), "utf8");
    check("style guide: a refresh redoes the token part and keeps the rest", html.includes("--color-accent") && html.includes('<div class="card-demo">kept</div>'));
    check("style guide: missing buttons are reported", sg.styleGuideProblems(g).some((p) => /no buttons or links/.test(p)));

    const root = join(tmp, "srv");
    mkdirSync(join(root, "reference"), { recursive: true });
    writeFileSync(join(root, "index.html"), "x");
    writeFileSync(join(root, "reference", "session.json"), "{}");
    check("server: serves the clone's files", serve.fileFor(root, "/") === join(root, "index.html"));
    check("server: reference/ is never served", serve.fileFor(root, "/reference/session.json") === null && serve.fileFor(root, "/%72eference/session.json") === null);
    check("server: no path leaves the folder", serve.fileFor(root, "/../../etc/passwd") === null && serve.fileFor(root, "/%2e%2e/%2e%2e/etc/passwd") === null);

    const ua = browser.buildUserAgent("151.0.7922.173", "darwin");
    check("browser: the user agent is desktop Chrome with the real major version, no Headless", ua === "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/151.0.0.0 Safari/537.36", ua);
    check("browser: Accept-Language is what Chrome sends for the locale", browser.acceptLanguage("en-US") === "en-US,en;q=0.9" && browser.acceptLanguage("de") === "de");
    check("browser: widths are 1440 and 390", JSON.stringify(browser.WIDTHS) === "[1440,390]");

    const gaps = ext.uncovered([{ y: 0, h: 100 }, { y: 400, h: 100 }], 700);
    check("extract: finds the stretches no section covers", gaps.length === 2 && gaps[0].y === 100 && gaps[1].y === 500, JSON.stringify(gaps));
    const parsed = ext.parseCssText(":root{--a: #fff; --b:1px}@font-face{font-family:'Brand Sans';src:url(x.woff2)}");
    check("extract: reads custom properties and @font-face from CSS text", parsed.props["--a"][0].value === "#fff" && parsed.fontFaces[0].family === "Brand Sans");
    for (const n of [12, 40, 130]) {
      const f = dc.filler(n);
      check(`filler text runs about ${n} characters`, Math.abs(f.length - n) <= Math.max(6, n * 0.2), `${f.length}: ${f}`);
    }
  }

  // Social links and the plugin's own icon set.
  {
    const so = await lib("social.mjs");
    const pf = so.platformFor;
    check("social: a link's host tells its platform", pf("https://www.facebook.com/someone") === "facebook" && pf("https://instagram.com/someone/") === "instagram" && pf("https://open.spotify.com/show/1") === "spotify" && pf("https://podcasts.apple.com/us/podcast/x/id1") === "apple-podcasts" && pf("https://www.pinterest.co.uk/someone/") === "pinterest" && pf("https://bsky.app/profile/someone") === "bluesky");
    check("social: x.com and twitter.com are both X", pf("https://x.com/someone") === "x" && pf("https://twitter.com/someone") === "x" && pf("https://mobile.twitter.com/someone") === "x");
    check("social: youtu.be and youtube.com are both YouTube", pf("https://youtu.be/abc") === "youtube" && pf("https://www.youtube.com/@someone") === "youtube" && pf("https://music.youtube.com/x") === "youtube");
    check("social: a mailto link is email, a feed link is RSS", pf("mailto:someone@example.com") === "email" && pf("https://example.com/feed/") === "rss" && pf("https://example.com/blog/rss.xml") === "rss");
    check("social: a Mastodon profile on a server of its own", pf("https://mastodon.social/@someone") === "mastodon" && pf("https://mastodon.example.org/@someone") === "mastodon" && pf("https://example.org/@someone") === null);
    check("social: any other link is no platform", pf("https://example.com/about") === null && pf("https://notfacebook.com/x") === null && pf("/contact") === null && pf("javascript:void(0)") === null, String(pf("https://notfacebook.com/x")));
    check("social: a platform without an icon of its own gets the generic link glyph", so.iconAsset("linkedin") === "link.svg" && so.iconAsset("vk") === "link.svg" && so.iconAsset("x") === "x.svg" && so.iconAsset("email") === "email.svg" && so.iconFor("linkedin").endsWith("link.svg"));
    const src = readJson(join(so.ICON_DIR, "SOURCE.json"));
    check("social: SOURCE.json pins the icon set's version and source URL", src.package === "simple-icons" && /^\d+\.\d+\.\d+$/.test(src.version) && src.source.includes(`simple-icons@${src.version}/`) && /CC0/.test(src.license) && existsSync(join(so.ICON_DIR, "LICENSE.md")) && /CC0/.test(readFileSync(join(so.ICON_DIR, "LICENSE.md"), "utf8")), JSON.stringify(src).slice(0, 200));
    const wanted = Object.entries(so.PLATFORMS).filter(([, p]) => p.icon).map(([k]) => `${k}.svg`).concat("link.svg");
    const bad = wanted.filter((f) => {
      if (!existsSync(join(so.ICON_DIR, f))) return true;
      const svg = readFileSync(join(so.ICON_DIR, f), "utf8");
      return (svg.match(/<path\b/g) || []).length !== 1 || !/<svg\b[^>]*fill="currentColor"/.test(svg) || /<script|\son\w+=|href=|<style|<image|<use\b/i.test(svg) || /fill="#/i.test(svg);
    });
    check("social: every icon exists, is one path, draws in currentColor and holds nothing else", !bad.length, bad.join(", "));
    const extra = readdirSync(so.ICON_DIR).filter((f) => !wanted.includes(f) && !["SOURCE.json", "LICENSE.md"].includes(f));
    check("social: the icon folder holds only the set, its license and its source", !extra.length && Object.keys(src.icons).every((k) => wanted.includes(`${k}.svg`)), extra.join(", "));
    check("social: the platform words cover every platform's name", ["facebook", "instagram", "linkedin", "youtube", "tiktok", "x", "twitter", "whatsapp", "github", "mastodon", "podcasts", "email"].every((w) => so.PLATFORM_WORDS.includes(w)), so.PLATFORM_WORDS.join(" "));
  }
}

// ---- the plugin's own files --------------------------------------------------------------------
function files() {
  const skill = readFileSync(join(PLUGIN, "skills", "clone", "SKILL.md"), "utf8");
  const fm = skill.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const field = (name) => {
    const m = fm.match(new RegExp(`^${name}:\\s*(>-?|\\|-?)?\\s*\\n?([\\s\\S]*?)(?=^\\S[\\w-]*:|$(?![\\s\\S]))`, "m"));
    return m ? m[2].replace(/\n\s+/g, " ").trim() : "";
  };
  const desc = field("description"), when = field("when_to_use");
  check("skill: named clone", /^name:\s*clone\s*$/m.test(fm));
  check("skill: has a description and a when_to_use", desc.length > 80 && when.length > 80, `${desc.length} ${when.length}`);
  check("skill: description and when_to_use stay well under the 1,536-character cap", desc.length + when.length <= 1200, `${desc.length + when.length}`);
  check("skill: no angle brackets in description or when_to_use (they show as &lt;)", !/[<>]/.test(desc + when));
  check("skill: under 500 lines", skill.split("\n").length < 500);
  const skillFiles = readdirSync(join(PLUGIN, "skills", "clone")).map((f) => readFileSync(join(PLUGIN, "skills", "clone", f), "utf8")).join("\n");
  const refs = [...skillFiles.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([\w./-]+)/g)].map((m) => m[1]);
  const missing = refs.filter((r) => !existsSync(join(PLUGIN, r)));
  check("skill: every ${CLAUDE_PLUGIN_ROOT} path exists", refs.length > 0 && missing.length === 0, missing.join(" "));
  const skillRefs = [...skillFiles.matchAll(/\$\{CLAUDE_SKILL_DIR\}\/([\w./-]+)/g)].map((m) => m[1]).filter((r) => !existsSync(join(PLUGIN, "skills", "clone", r)));
  check("skill: every ${CLAUDE_SKILL_DIR} path exists", skillRefs.length === 0, skillRefs.join(" "));
  const help = spawnSync(process.execPath, [join(PLUGIN, "scripts", "dc.mjs"), "help"], { encoding: "utf8" }).stdout;
  const link = join(tmp, "linked-scripts");
  symlinkSync(SCRIPTS, link, "dir");
  const viaLink = spawnSync(process.execPath, [join(link, "dc.mjs"), "help"], { encoding: "utf8" }).stdout;
  check("the CLI runs when reached through a symlink", viaLink.includes("suggest-out"), viaLink);
  const used = [...new Set([...skillFiles.matchAll(/(?:dc\.mjs|`dc) ([a-z][\w-]*)/g)].map((m) => m[1]))];
  const unknown = used.filter((c) => !new RegExp(`^  ${c}\\b`, "m").test(help));
  check("skill: every dc.mjs command it uses exists", used.length >= 8 && unknown.length === 0, unknown.join(" "));
  check("skill: tells the agent never to put the command in a variable or chain commands", /never put it in a shell variable/i.test(skill) && /never join commands/i.test(skill));
  check("skill: never edit reference/, never modify the plugin, scratch in reference/scratch/", /never edit, add or delete anything in it/i.test(skill) && /never modify the plugin/i.test(skill) && /reference\/scratch\//.test(skill));
  // The run's pre-approvals: the commands it needs and edits in a clone folder, nothing that
  // installs on request or records the user's own decisions, the same in the revise skill.
  const tools = (text) => (text.match(/^allowed-tools:\n((?:  - .*\n)+)/m)?.[1] || "").split("\n").map((l) => l.replace(/^  - /, "").trim()).filter(Boolean);
  const granted = tools(skill);
  const grantedCmds = new Set(granted.map((t) => t.match(/dc\.mjs"? ([a-z-]+)/)?.[1]).filter(Boolean));
  check("skill: pre-approves the run's commands and edits in a clone folder", ["init", "discover", "extract", "check", "dev", "review", "next", "finish", "guide"].every((c) => grantedCmds.has(c)) && granted.includes("Edit(*clone*/**)"), JSON.stringify(granted.slice(0, 4)));
  check("skill: never pre-approves setup, config or allow", !["setup", "config", "allow"].some((c) => grantedCmds.has(c)) && !granted.some((t) => /dc\.mjs"? \*\)$/.test(t)));
  check("skill: every pre-approved command is in both the quoted and the plain form", [...grantedCmds].every((c) => granted.some((t) => t.includes(`dc.mjs" ${c}`)) && granted.some((t) => t.includes(`dc.mjs ${c}`))));
  check("skill: the commands it shows quote the plugin path", /node "\$\{CLAUDE_PLUGIN_ROOT\}\/scripts\/dc\.mjs" <command>/.test(skill));
  const revise = readFileSync(join(PLUGIN, "skills", "revise", "SKILL.md"), "utf8");
  check("skill: the revise skill pre-approves exactly what the clone skill does", JSON.stringify(tools(revise)) === JSON.stringify(granted) && /^name:\s*revise\s*$/m.test(revise));
  const fill = spawnSync(process.execPath, [join(SCRIPTS, "dc.mjs"), "filler", "12", "60"], { encoding: "utf8" }).stdout.trim().split("\n");
  check("filler takes several lengths, one line each", fill.length === 2 && fill[1].length > fill[0].length, JSON.stringify(fill));
  // A waiver: only the user's, only for kinds that can be wrong, recorded without the match.
  {
    const o = join(tmp, "allow");
    mkdirSync(join(o, "reference"), { recursive: true });
    writeFileSync(join(o, "reference", "session.json"), '{"url":"https://x.example/","pages":[]}');
    writeFileSync(join(o, "reference", "brand.json"), '{"terms":["ironvale"],"hosts":[],"names":[],"properNames":["Thornreach"]}');
    writeFileSync(join(o, "index.html"), "<p>Thornreach</p>\n");
    const dcCli = (...a) => spawnSync(process.execPath, [join(SCRIPTS, "dc.mjs"), ...a], { encoding: "utf8" });
    check("allow: a brand name can't be waived", dcCli("allow", o, "--kind", "brand", "--match", "ironvale", "--reason", "x").status === 2);
    const w = dcCli("allow", o, "--kind", "proper-name", "--match", "Thornreach", "--reason", "the user's own product name");
    check("allow: waives one match", w.status === 0, w.stderr + w.stdout);
    const sc = dcCli("scan", o);
    check("allow: the waived match no longer fails the scan", sc.status === 0, sc.stdout);
    const notes = readFileSync(join(o, "NOTES.md"), "utf8");
    check("allow: NOTES.md records the waiver, not the match", /## Scanner exceptions/.test(notes) && !/Thornreach/.test(notes), notes);
    writeFileSync(join(o, "reference", "allow.json"), "[]");
    const edited = dcCli("scan", o);
    check("allow: editing the waivers by hand is caught", edited.status === 1 && /reference\/allow\.json/.test(edited.stdout), edited.stdout);
  }
  const pkg = readJson(join(PLUGIN, "scripts", "deps", "package.json"));
  const lock = readJson(join(PLUGIN, "scripts", "deps", "package-lock.json"));
  const deps = Object.entries(pkg.dependencies);
  check("deps: every package is pinned to an exact version", deps.every(([, v]) => /^\d+\.\d+\.\d+$/.test(v)));
  check("deps: the lockfile matches and pins https downloads", lock.lockfileVersion >= 2 && deps.every(([n, v]) => lock.packages[`node_modules/${n}`]?.version === v && /^https:/.test(lock.packages[`node_modules/${n}`]?.resolved)));
  check("deps: no package.json at the plugin root (that would install a second copy per version)", !existsSync(join(PLUGIN, "package.json")));
}

// ---- the browser, against the fixture site ----------------------------------------------------

function fixtureServers() {
  const log = [];
  const site = join(FIX, "site");
  let origin = "", crossOrigin = "";
  const sub = (s) => s.replaceAll("__ORIGIN__", origin).replaceAll("__CROSS__", crossOrigin);
  const cross = createServer((req, res) => {
    if (req.url.startsWith("/theme.css")) {
      res.writeHead(200, { "content-type": "text/css" });
      return res.end(readFileSync(join(site, "cross", "theme.css")));
    }
    res.writeHead(404);
    res.end();
  });
  const main = createServer(async (req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    log.push({ t: Date.now(), method: req.method, path, headers: req.headers });
    // A script check served with a 200: it sets a cookie and reloads itself before showing
    // anything.
    if (path === "/js-check.html") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end('<!doctype html><title>One moment</title><body><p>One moment.</p><script>if (!document.cookie.includes("passed=1")) { document.cookie = "passed=1; path=/"; location.reload(); } else { document.body.innerHTML = "<h1>Welcome</h1><p>" + "content ".repeat(200) + "</p>"; }</script>');
    }
    if (path === "/pricing.html") {
      res.writeHead(403, { "content-type": "text/html", server: "cloudflare", "cf-mitigated": "challenge" });
      return res.end(readFileSync(join(site, "challenge.html")));
    }
    const { fileFor } = await lib("serve.mjs");
    const file = fileFor(site, path);
    if (!file || file.includes(`${join(site, "cross")}`)) {
      res.writeHead(404, { "content-type": "text/html" });
      return res.end("<h1>not found</h1>");
    }
    const type = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml", ".xml": "application/xml" }[file.slice(file.lastIndexOf("."))] || "text/plain";
    let body = readFileSync(file);
    if (/\.(html|xml)$/.test(file)) body = sub(body.toString());
    res.writeHead(200, { "content-type": type });
    res.end(body);
  });
  // The news- and agency-shaped sites, each on an origin of its own.
  const made = (gen, name) =>
    createServer(async (req, res) => {
      const path = new URL(req.url, "http://x").pathname;
      log.push({ t: Date.now(), site: name, method: req.method, path, headers: req.headers });
      const r = (await import(pathToFileURL(join(PLUGIN, "tests", "fixtures.mjs")).href))[gen](path);
      if (!r) {
        res.writeHead(404, { "content-type": "text/html" });
        return res.end("");
      }
      res.writeHead(200, { "content-type": r.type });
      res.end(r.body);
    });
  const news = made("newsSite", "news"), agency = made("agencySite", "agency");
  const listen = (srv) => new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(`http://127.0.0.1:${srv.address().port}`)));
  return Promise.all([listen(cross), listen(main), listen(news), listen(agency)]).then(([c, m, n, a]) => {
    crossOrigin = c;
    origin = m;
    return { origin, news: n, agency: a, log, close: () => [main, cross, news, agency].forEach((x) => { x.close(); x.closeAllConnections?.(); }) };
  });
}

// Async, so the fixture servers in this process keep answering while the CLI runs.
const dcRun = (args, env = {}) =>
  new Promise((ok) => {
    // The fixtures answer at once, so the suite may go faster than the one-second spacing a
    // real site gets.
    const child = spawn(process.execPath, [join(SCRIPTS, "dc.mjs"), ...args], { cwd: tmp, env: { DESIGN_CLONE_MIN_DELAY_MS: "0", ...process.env, ...env } });
    let stdout = "", stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    const timer = setTimeout(() => child.kill(), 300000);
    child.on("close", (status) => {
      clearTimeout(timer);
      ok({ status, stdout, stderr });
    });
  });

function pixel(img, x, y) {
  const o = (y * img.width + x) * 4;
  return [...img.data.subarray(o, o + 3)];
}

function sse(url, until, ms) {
  return new Promise((ok) => {
    let got = "";
    const req = request(url, (res) => {
      res.on("data", (d) => {
        got += d;
        if (got.includes(until)) {
          req.destroy();
          ok(true);
        }
      });
    });
    req.on("error", () => ok(false));
    req.end();
    setTimeout(() => { req.destroy(); ok(false); }, ms);
  });
}

async function browserCases() {
  const { findChrome, chromeCandidates } = await lib("browser.mjs");
  if (!findChrome()) {
    console.log(`SKIP: browser cases: Google Chrome not found (looked in ${chromeCandidates().join(", ")}). The other cases ran.`);
    return;
  }
  const dc = await import(pathToFileURL(join(SCRIPTS, "dc.mjs")).href);
  const st = dc.setup({ install: true });
  if (!check("the pinned npm packages are installed", st.ready, st.message)) return;
  const png = await lib("png.mjs");
  const fx = await fixtureServers();
  const out = join(tmp, "out");
  try {
    if (!part || part === "site") await siteCases(fx, png, st, out);
    if (!part || part === "news") await newsCases(fx, png);
    if (!part || part === "agency") await agencyCases(fx, png);
  } finally {
    await dcRun(["serve", out, "--stop"]);
    await dcRun(["dev", join(tmp, "news"), "--stop"]);
    fx.close();
  }
}

// The Quillfeather fixture: the whole run, from init to finish.
async function siteCases(fx, png, st, out) {
  const dc = await import(pathToFileURL(join(SCRIPTS, "dc.mjs")).href);
  let r = await dcRun(["init", out, "--url", `${fx.origin}/`]);
  check("init makes the output folder", r.status === 0 && existsSync(join(out, "reference", "session.json")), r.stderr + r.stdout);
  check("init: the output's .gitignore leaves out reference/", /^reference\/$/m.test(readFileSync(join(out, ".gitignore"), "utf8")));
  r = await dcRun(["init", join(tmp, "out-busy-check"), "--url", "ftp://x"]);
  check("init refuses a URL that isn't http(s)", r.status === 2);

  r = await dcRun(["discover", out, "--delay", "300"]);
  check("discover runs", r.status === 0, r.stderr + r.stdout);
  const d = readJson(join(out, "reference", "discovery.json"));
  const kinds = d.templates.map((t) => t.name).sort();
  check("discover: finds the home, listing, article and page templates", JSON.stringify(kinds) === JSON.stringify(["article", "home", "listing", "page"]), JSON.stringify(d.templates.map((t) => [t.name, t.patterns, t.pages])));
  check("discover: reads two posts, which share the article template", d.templates.find((t) => t.name === "article")?.pages.length === 2, JSON.stringify(d.pages.map((p) => [p.url, p.pattern, p.template])));
  check("discover: stops at the challenge page and records it", d.problems.some((p) => p.url.endsWith("/pricing.html") && p.challenge && p.kind === "cloudflare"), JSON.stringify(d.problems));
  const docs = fx.log.filter((x) => x.headers["sec-fetch-dest"] === "document");
  check("discover: never requests logout or a PDF", !fx.log.some((x) => /logout|brochure/.test(x.path)));
  check("discover: requests the sitemap and not robots.txt", fx.log.some((x) => x.path === "/sitemap.xml") && !fx.log.some((x) => x.path === "/robots.txt"));
  const smDoc = fx.log.find((x) => x.path === "/sitemap.xml");
  check("discover: reads the sitemap in the browser, as a page", d.sitemap.urls > 0 && smDoc?.headers["sec-fetch-dest"] === "document", JSON.stringify({ sitemap: d.sitemap, dest: smDoc?.headers["sec-fetch-dest"] }));
  const ua = docs[0]?.headers["user-agent"] || "";
  check("browser: sends a Chrome user agent without Headless", /Chrome\/\d+\.0\.0\.0 Safari/.test(ua) && !/headless/i.test(ua), ua);
  check("browser: client hints name Google Chrome, not HeadlessChrome", /Google Chrome/.test(docs[0]?.headers["sec-ch-ua"] || "") && !/Headless/i.test(docs[0]?.headers["sec-ch-ua"] || ""), docs[0]?.headers["sec-ch-ua"]);
  check("browser: sends a normal Accept-Language", /^[a-z]{2}(-[A-Z]{2})?(,[a-z]{2};q=0\.9)?$/.test(docs[0]?.headers["accept-language"] || ""), docs[0]?.headers["accept-language"]);
  const discoverDocs = docs.slice(0, 7);
  const gaps = discoverDocs.slice(1).map((x, i) => x.t - discoverDocs[i].t);
  check("discover: pauses between pages", gaps.length >= 5 && gaps.every((g) => g >= 280), JSON.stringify(gaps));

  // A script check that reloads itself is a stop, caught before it can clear, and the stop
  // leaves no cookie behind for later pages.
  {
    const br = await lib("browser.mjs");
    const b = await br.launch(readJson(join(out, "reference", "session.json")));
    try {
      const ctx = await b.contextFor(1440);
      const page = await ctx.newPage();
      const res = await br.open(page, `${fx.origin}/js-check.html`);
      const cookies = await ctx.cookies();
      check("challenge: a page that reloads itself while loading stops, whatever its status", !res.ok && res.problem.kind === "script-check", JSON.stringify(res.problem));
      check("challenge: a stop drops the cookies and leaves the tab blank", cookies.length === 0 && page.url() === "about:blank", JSON.stringify(cookies) + page.url());
      const early = await br.open(page, `${fx.origin}/pricing.html`);
      check("challenge: a challenge status is caught on the first response", !early.ok && early.problem.challenge, JSON.stringify(early.problem));
    } finally {
      await b.browser.close();
    }
  }

  r = await dcRun(["choose", out, "--size", "medium"]);
  const s = readJson(join(out, "reference", "session.json"));
  check("choose medium: the page given plus the article, listing and page", r.status === 0 && JSON.stringify(s.pages.map((p) => p.id)) === JSON.stringify(["home", "article", "listing", "page"]) && s.pages[0].clonePath === "index.html", r.stderr + JSON.stringify(s.pages));
  check("choose: each page keeps its template's kind", s.pages.every((p) => p.kind && p.id.startsWith(p.kind)));

  r = await dcRun(["extract", out, "--page", "home", "--delay", "300"]);
  check("extract runs", r.status === 0, r.stderr + r.stdout);
  const x = readJson(join(out, "reference", "pages", "home", "extract.json"));
  const names = x.widths[1440].sections.map((q) => q.name);
  check("extract: splits the page into header, hero, sections and footer", JSON.stringify(names) === JSON.stringify(["header", "hero", "section-2", "section-3", "section-4", "section-5", "footer"]), JSON.stringify(names));
  for (const w of [1440, 390]) {
    const img = png.decode(readFileSync(join(out, "reference", "pages", "home", String(w), "page.png")));
    check(`extract: a full-page screenshot at ${w}px`, img.width === w && img.height > 1000, `${img.width}x${img.height}`);
    check(`extract: a crop per section at ${w}px`, x.widths[w].sections.filter((q) => !q.hidden).every((q) => existsSync(join(out, "reference", "pages", "home", String(w), "sections", `${q.name}.png`))));
    check(`extract: the cookie banner is hidden at ${w}px`, x.widths[w].hidden.some((h) => h.reason === "overlay" || h.reason === "consent"), JSON.stringify(x.widths[w].hidden));
    const block = x.widths[w].sections.find((q) => q.name === "section-3").box;
    const [rr, gg, bb] = pixel(img, Math.round(w / 2), block.y + Math.round(block.h / 2));
    check(`extract: a fading block is captured at its end state at ${w}px`, rr > 200 && gg < 120 && bb < 60, `${rr},${gg},${bb}`);
  }
  check("extract: never clicks the cookie banner's accept button", !fx.log.some((q) => q.path === "/accepted"));
  check("extract: scrolls so a lazy image loads", fx.log.some((q) => q.path === "/img/lazy-photo.svg"));
  const lazy = x.widths[1440].sections.find((q) => q.name === "section-5");
  check("extract: the lazy image, once loaded, is a band of its own", lazy?.box.h === 360, JSON.stringify(lazy?.box));
  check("extract: records what no section covers", Array.isArray(x.widths[1440].uncovered));
  check("extract: reads custom properties from a cross-origin stylesheet", x.css.crossOrigin.length === 1 && Boolean(x.css.props["--qf-ink"]), JSON.stringify(x.css.unreadable));
  const btn = x.states.find((q) => q.kind === "button" && q.hover?.backgroundColor);
  check("extract: reads a button's hover style by hovering", btn?.hover.backgroundColor === "rgb(54, 79, 199)", JSON.stringify(x.states.map((q) => [q.kind, q.hover, q.focus])));
  check("extract: reads a link's focus style by focusing", x.states.some((q) => q.kind === "link" && q.focus?.outlineStyle === "solid"), JSON.stringify(x.states.map((q) => q.focus)));
  check("extract: outlines say what a section holds, without its text", x.widths[1440].outlines.hero.items.some((i) => i.kind === "h1" && i.chars > 20) && !JSON.stringify(x.widths[1440].outlines).includes("Notebooks"));
  const brand = readJson(join(out, "reference", "brand.json"));
  check("extract: brand terms and distinctive names for the scanner", brand.terms.includes("quillfeather") && brand.names.includes("qf-masthead__mark"), JSON.stringify({ terms: brand.terms, names: brand.names.slice(0, 20) }));
  check("extract: custom properties are kept apart from class names", brand.props.includes("qf-ink") && !brand.names.includes("qf-ink") && !brand.names.some((n) => n.startsWith("__dc")), JSON.stringify({ props: brand.props, names: brand.names }));
  check("extract: the page's text is kept for the copied-text check", readFileSync(join(out, "reference", "pages", "home", "text.txt"), "utf8").length > 100);
  check("extract: each image's average color, for its placeholder", x.widths[1440].outlines["section-5"].items.some((i) => i.kind === "image" && /^#[0-9a-f]{6}$/.test(i.avg)), JSON.stringify(x.widths[1440].outlines["section-5"]));

  r = await dcRun(["tokens", out, "--offline"]);
  check("tokens runs", r.status === 0, r.stderr + r.stdout);
  const t = readJson(join(out, "reference", "tokens.json")).tokens;
  const tc = (n) => t.colors.find((c) => c.name === n);
  check("tokens: body text #333333, with #343434 merged in", tc("--color-text")?.value === "#333333" && tc("--color-text").merged.includes("#343434"), JSON.stringify(t.colors.slice(0, 6)));
  check("tokens: the accent is the button color, its hover named too", tc("--color-accent")?.value === "#3b5bdb" && tc("--color-accent-hover")?.value === "#364fc7");
  check("tokens: 12px and 13px merge into one size", t.fontSizes.filter((f) => f.px === 12 || f.px === 13).length === 1, JSON.stringify(t.fontSizes.map((f) => f.px)));
  const tokensCss = readFileSync(join(out, "tokens.css"), "utf8");
  check("tokens: tokens.css holds no brand or source names", !/quill|qf-/i.test(tokensCss), tokensCss);
  writeFileSync(join(out, "tokens.css"), tokensCss + "/* edited */\n");
  r = await dcRun(["tokens", out, "--offline"]);
  check("tokens: a rerun refuses to overwrite an edited tokens.css", r.status === 2 && /--force/.test(r.stderr + r.stdout) && readFileSync(join(out, "tokens.css"), "utf8").includes("/* edited */"), r.stderr + r.stdout);
  r = await dcRun(["tokens", out, "--offline", "--force"]);
  check("tokens: --force replaces it", r.status === 0 && !readFileSync(join(out, "tokens.css"), "utf8").includes("/* edited */"), r.stderr + r.stdout);

  r = await dcRun(["styleguide", out]);
  check("styleguide writes style-guide.html", r.status === 0 && existsSync(join(out, "style-guide.html")), r.stderr);

  // A clean clone: fresh markup, measured values, placeholders.
  const sec = (n, tag, inner, cls) => `<${tag} data-dc-section="${n}" class="${cls}">${inner}</${tag}>`;
  const cleanHtml = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Home</title>
<link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="styles.css"></head><body>
${sec("header", "header", '<img src="assets/logo-mark.svg" alt="Logo" width="120" height="32"><nav><a href="#">Lorem</a><a href="#">Ipsum</a><a href="#">Dolor</a><a href="#">Sit</a></nav>', "top")}
<main>
${sec("hero", "section", `<h1>${dc.filler(62)}</h1><p>${dc.filler(110)}</p><a class="button" href="#">Lorem ipsum</a>`, "intro")}
${sec("section-2", "section", '<div class="tile"></div><div class="tile"></div><div class="tile"></div>', "tiles")}
${sec("section-3", "div", "", "block")}
${sec("section-4", "section", `<p>${dc.filler(58)}</p>`, "quote")}
${sec("section-5", "div", "", "photo")}
</main>
${sec("footer", "footer", `<p>${dc.filler(40)}</p>`, "bottom")}
</body></html>
`;
  const cleanCss = `body { margin: 0; font-family: var(--font-body); color: var(--color-text); }
.top { display: flex; justify-content: space-between; align-items: center; padding: 16px 48px; border-bottom: 1px solid var(--color-border); }
.top nav a { margin-left: 24px; color: var(--color-text); }
.intro { padding: 96px 48px; background: var(--color-surface); }
.intro h1 { font-family: var(--font-heading); font-size: 48px; margin: 0 0 16px; max-width: 720px; }
.tiles { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; padding: 80px 48px; }
.tile { height: 300px; border-radius: 12px; background: #c9b99a; }
.block { height: 240px; margin: 0 48px 80px; border-radius: 12px; background: #e8590c; }
.quote { padding: 80px 48px; text-align: center; }
.photo { width: 640px; max-width: 100%; height: 360px; margin: 0 auto; background: #c9b99a; }
.bottom { padding: 48px; background: #111111; color: #cccccc; }
@media (max-width: 700px) { .top, .intro, .tiles { padding-left: 16px; padding-right: 16px; } .tiles { grid-template-columns: 1fr; } }
`;
  // Half built: the page score covers the built sections and says so; the rest are "not built yet".
  writeFileSync(join(out, "styles.css"), cleanCss);
  writeFileSync(join(out, "index.html"), cleanHtml.replace(/<main>[\s\S]*<\/main>/, "<main></main>").replace(/<footer[\s\S]*<\/footer>/, ""));
  r = await dcRun(["check", out, "--page", "home", "--width", "1440"]);
  let part = readJson(join(out, "reference", "checks", "home.json")).widths[1440];
  check("check: a half-built page is scored over the sections built, and says so", part.page.built === 1 && part.page.total === 7 && typeof part.page.score === "number" && /over the 1 of 7 sections built/.test(r.stdout), r.stdout);
  check("check: an unbuilt section says not built yet", part.sections.hero?.unbuilt === true && /hero: not built yet/.test(r.stdout), r.stdout);
  r = await dcRun(["skip", out, "--page", "home", "--section", "section-5", "--reason", "the user chose to leave the photo band out"]);
  check("skip: records the section and the reason", r.status === 0 && /section-5: the user chose to leave the photo band out/.test(readFileSync(join(out, "NOTES.md"), "utf8")), r.stderr + r.stdout);
  r = await dcRun(["check", out, "--page", "home", "--width", "1440"]);
  part = readJson(join(out, "reference", "checks", "home.json")).widths[1440];
  check("check: a skipped section is left out of the page", part.sections["section-5"]?.skipped === true && part.page.total === 6, JSON.stringify(part.page));
  r = await dcRun(["skip", out, "--page", "home", "--section", "section-5", "--undo"]);
  rmSync(join(out, "NOTES.md"));
  writeFileSync(join(out, "index.html"), cleanHtml);
  r = await dcRun(["check", out, "--page", "home"]);
  check("check: a clean clone passes the scan", r.status === 0 && /brand and code scan: clean/.test(r.stdout), r.stderr + r.stdout);
  const c1 = readJson(join(out, "reference", "checks", "home.json"));
  const scores = Object.values(c1.widths[1440].sections).map((q) => q.score);
  check("check: a score for every section at both widths", [1440, 390].every((w) => names.every((n) => typeof c1.widths[w].sections[n]?.score === "number" || c1.widths[w].sections[n]?.hidden)), JSON.stringify(c1.widths[390]?.sections));
  check("check: scores are percentages", scores.every((v) => v >= 0 && v <= 100));
  check("check: the block built to measure scores high", c1.widths[1440].sections["section-3"].score >= 95, JSON.stringify(c1.widths[1440].sections["section-3"]));
  check("check: compares measured values and says what differs", Array.isArray(c1.widths[1440].sections.hero.differences) && c1.widths[1440].sections.hero.differences.length > 0);
  check("check: writes the diff images", existsSync(c1.widths[1440].sections.hero.files.diff));
  const comp = png.decode(readFileSync(c1.widths[1440].sections.hero.files.compare));
  check("check: one picture per section, original | clone | diff", comp.width >= 1200 && comp.width <= 1800, `${comp.width}x${comp.height}`);
  check("check: the whole page is fully built", c1.widths[1440].page.built === c1.widths[1440].page.total);

  // The builder's tools: what was measured, colors, live measurements and pictures.
  r = await dcRun(["info", out, "--page", "home", "--section", "hero", "--width", "1440"]);
  check("info: prints a section's measurements and its picture", r.status === 0 && /hero at 1440px/.test(r.stdout) && /picture: .*hero\.png/.test(r.stdout) && /h1: \d+ chars/.test(r.stdout), r.stderr + r.stdout);
  r = await dcRun(["pixel", out, "--page", "home", "--at", "720,5", "--row", "40"]);
  check("pixel: a color at a point and the runs along a row", r.status === 0 && /at 720,5: #[0-9a-f]{6}/.test(r.stdout) && /row 40, \d+ runs: 0-/.test(r.stdout), r.stderr + r.stdout);
  r = await dcRun(["measure", out, "--page", "home", "--section", "hero", "--selector", "h1", "--width", "1440"]);
  check("measure: reads an element of the live original", r.status === 0 && /h1 \d+,\d+ \d+x\d+; 48px\/[\d.]+px 700 Georgia/.test(r.stdout), r.stderr + r.stdout);
  r = await dcRun(["measure", out, "--page", "home", "--of", "clone", "--section", "hero", "--selector", "h1"]);
  check("measure: reads the clone the same way", r.status === 0 && /h1 \d+,\d+/.test(r.stdout), r.stderr + r.stdout);
  r = await dcRun(["shot", out, "--page", "home", "--section", "hero"]);
  const shotFile = r.stdout.match(/: (\/.*\.png)/)?.[1];
  check("shot: a picture of one section, both sides, in reference/scratch/", r.status === 0 && shotFile && shotFile.includes(join("reference", "scratch")) && existsSync(shotFile), r.stderr + r.stdout);
  r = await dcRun(["scan", out]);
  check("scan: the scripts' own writes to reference/ pass the seal", r.status === 0, r.stdout);
  writeFileSync(join(out, "reference", "pages", "home", "peek.png"), "x");
  const brandFile = join(out, "reference", "brand.json");
  const brandText = readFileSync(brandFile, "utf8");
  writeFileSync(brandFile, brandText.replace('"quillfeather"', '"other"'));
  r = await dcRun(["scan", out]);
  check("scan: a file added to reference/ and an edit of brand.json are caught", r.status === 1 && /reference\/pages\/home\/peek\.png/.test(r.stdout) && /reference\/brand\.json/.test(r.stdout), r.stdout);
  rmSync(join(out, "reference", "pages", "home", "peek.png"));
  writeFileSync(brandFile, brandText);
  r = await dcRun(["check", out, "--page", "home", "--section", "nope"]);
  check("check: refuses a section the original doesn't have", r.status === 1 && /no section "nope"/.test(r.stderr));

  // The bar, the rounds, where the run stands, and the review.
  const layouts = Object.fromEntries(Object.entries(c1.widths[1440].sections).filter(([, q]) => q.score !== undefined).map(([n, q]) => [n, [q.layout, q.coarse, q.score, q.pass]]));
  check("check: each built section gets a layout score and a pass or not", Object.values(layouts).every(([l, , , p]) => typeof l === "number" && typeof p === "boolean"), JSON.stringify(layouts));
  check("check: the block built to measure passes the bar", c1.widths[1440].sections["section-3"].pass === true, JSON.stringify(c1.widths[1440].sections["section-3"]));
  r = await dcRun(["check", out, "--page", "home", "--section", "hero"]);
  check("check: a section check says pass or not and counts the round", /hero: (PASS|not yet), layout \d/.test(r.stdout) && /round 1 of 4|passes at every width checked \(round 1\)/.test(r.stdout) && readJson(join(out, "reference", "session.json")).rounds?.home?.hero === 1, r.stdout.slice(0, 1500));
  r = await dcRun(["next", out]);
  check("next: says what is done and the next command", r.status === 0 && /\[x\] discover/.test(r.stdout) && /\[x\] tokens/.test(r.stdout) && /^next: dc /m.test(r.stdout), r.stdout);
  r = await dcRun(["review", out]);
  check("review: scores per page and section, the font plan and the scan", r.status === 0 && /Review of/.test(r.stdout) && /home \(index\.html\)/.test(r.stdout) && /section-3: \d+(\.\d)?% \/ /.test(r.stdout) && /font --font-body/.test(r.stdout) && /brand and code scan/.test(r.stdout) && Boolean(readJson(join(out, "reference", "session.json")).reviewedAt), r.stdout);
  check("review: says nothing of the source's own name", !/quill/i.test(r.stdout), r.stdout.match(/.{40}quill.{40}/i)?.[0] || "");

  // A copied clone: the source's own markup and CSS. It looks right, and the scan must say no.
  const copied = readFileSync(join(FIX, "site", "index.html"), "utf8").replaceAll("__CROSS__", "").replace('<header class="qf-masthead"', '<header data-dc-section="header" class="qf-masthead"').replace('<section class="qf-hero"', '<section data-dc-section="hero" class="qf-hero"');
  writeFileSync(join(out, "index.html"), copied);
  copyFileSync(join(FIX, "site", "site.css"), join(out, "site.css"));
  writeFileSync(join(out, "index.html"), copied.replace('href="/site.css"', 'href="site.css"'));
  r = await dcRun(["check", out, "--page", "home", "--width", "1440"]);
  const c2 = readJson(join(out, "reference", "checks", "home.json"));
  check("check: a copied hero scores higher than a rebuilt one", c2.widths[1440].sections.hero.score > c1.widths[1440].sections.hero.score && c2.widths[1440].sections.hero.score >= 95, `${c1.widths[1440].sections.hero.score} -> ${c2.widths[1440].sections.hero.score}`);
  check("check: the scan fails a copied clone", r.status === 1, r.stdout);
  for (const kind of ["brand", "source-name", "css-copy", "markup-copy"]) check(`check: the scan finds ${kind} in a copied clone`, c2.findings.some((f) => f.kind === kind), JSON.stringify(c2.findings.slice(0, 6)));
  rmSync(join(out, "site.css"));
  writeFileSync(join(out, "index.html"), cleanHtml);

  // The compare page.
  r = await dcRun(["serve", out, "--detach"]);
  const m = r.stdout.match(/compare page: (http:\/\/127\.0\.0\.1:\d+)\/__dc\//);
  if (check("serve starts the compare page", r.status === 0 && Boolean(m), r.stderr + r.stdout)) {
    const base = m[1];
    const get = async (p) => {
      const res = await fetch(base + p);
      return { status: res.status, type: res.headers.get("content-type"), text: res.headers.get("content-type")?.startsWith("image") ? "" : await res.text() };
    };
    const ui = await get("/__dc/");
    check("compare page: the UI has the controls", ui.status === 200 && ["Side by side", "Overlay", "opacity", "1440", "390", "Section"].every((w) => ui.text.includes(w)));
    const stt = JSON.parse((await get("/__dc/api/state")).text);
    check("compare page: state lists pages, sections, screenshots and scores", stt.pages[0].id === "home" && stt.pages[0].widths[1440].sections.length === 7 && stt.pages[0].widths[1440].check?.sections?.hero && stt.sameOrigin === true);
    const shotRes = await get(stt.pages[0].widths[390].shot);
    check("compare page: serves the original's screenshot", shotRes.status === 200 && shotRes.type === "image/png");
    check("compare page: serves the live clone at /", (await get("/")).text.includes('data-dc-section="hero"'));
    check("compare page: never serves reference/", (await get("/reference/session.json")).status === 404);
    check("compare page: no 404 for a favicon", (await get("/favicon.ico")).status === 204);
    const unbuilt = await get("/listing.html");
    check("compare page: a chosen page not built yet says so", unbuilt.status === 200 && /not built yet/.test(unbuilt.text), unbuilt.text);
    // The compare page itself, in Chrome: it draws both panes, switches modes and widths,
    // picks a section and shows its score, with no script errors.
    {
      const { launch } = await lib("browser.mjs");
      const b = await launch({ deps: st.deps.dir });
      try {
        const ctx = await b.contextFor(1440);
        const page = await ctx.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(String(e)));
        page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push(m.text()));
        page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
        await page.goto(`${base}/__dc/`, { waitUntil: "load" });
        await page.waitForSelector("#stage iframe", { timeout: 10000 });
        await page.waitForFunction(() => document.querySelectorAll("#stage img").length === 1, null, { timeout: 10000 });
        const side = await page.evaluate(() => document.querySelectorAll("#stage iframe").length);
        await page.click('#modes button[data-m="overlay"]');
        const overlay = await page.evaluate(() => ({ visible: !document.getElementById("opacityWrap").hidden, frames: document.querySelectorAll("#stage iframe").length, imgs: document.querySelectorAll("#stage img").length }));
        await page.fill("#opacity", "80");
        await page.dispatchEvent("#opacity", "input");
        const opacity = await page.evaluate(() => document.querySelector("#stage img").style.opacity);
        await page.click('#widths button[data-w="390"]');
        const narrow = await page.evaluate(() => Number(document.querySelector("#stage iframe").width));
        await page.selectOption("#section", "hero");
        await page.waitForTimeout(300);
        const scored = await page.evaluate(() => document.getElementById("score").textContent);
        check("compare page: side by side shows the screenshot and the live clone", side === 1);
        check("compare page: overlay puts the original over the clone with an opacity slider", overlay.visible && overlay.frames === 1 && overlay.imgs === 1 && opacity === "0.8", JSON.stringify({ overlay, opacity }));
        check("compare page: the width toggle frames the clone at 390", narrow === 390, String(narrow));
        check("compare page: picking a section shows its score", /\d+(\.\d)?%/.test(scored), scored);
        check("compare page: no script errors", errors.length === 0, errors.join("\n"));
        await ctx.close();
      } finally {
        await b.browser.close();
      }
    }
    const waiting = sse(`${base}/__dc/events`, "event: change", 5000);
    await new Promise((r2) => setTimeout(r2, 300));
    const later = new Date(Date.now() + 2000);
    writeFileSync(join(out, "styles.css"), cleanCss + "\n/* edited */\n");
    utimesSync(join(out, "styles.css"), later, later);
    check("compare page: tells the page to refresh when the clone changes", await waiting);
    r = await dcRun(["serve", out, "--detach"]);
    check("serve: a second start reuses the running server", /already running/.test(r.stdout));
    r = await dcRun(["serve", out, "--stop"]);
    await new Promise((r2) => setTimeout(r2, 300));
    const gone = await fetch(base + "/__dc/").then(() => false, () => true);
    check("serve --stop stops it", r.status === 0 && gone);
  }

  // The end of a run.
  r = await dcRun(["finish", out]);
  check("finish: refuses while NOTES.md and the style guide's components are missing", r.status === 1 && /NOTES\.md is missing/.test(r.stdout) && /no components/.test(r.stdout), r.stdout);
  writeFileSync(join(out, "NOTES.md"), "# Notes\n\nApproved: tokens; header, hero, sections 2-4 and footer at 1440 and 390.\n");
  const guide = readFileSync(join(out, "style-guide.html"), "utf8")
    .replace("<!-- Each button and link style: live, plus a copy held in its hover and its focus state. -->", '<div class="sg-states"><a class="button" href="#">Lorem ipsum</a><a href="#">Dolor sit</a></div>')
    .replace("<!-- Every component found, with placeholder images, logo and copy. -->", '<div class="tile"></div>');
  writeFileSync(join(out, "style-guide.html"), guide);
  r = await dcRun(["finish", out]);
  check("finish: refuses while a chosen page was never self-checked", r.status === 1 && /listing was never self-checked/.test(r.stdout), r.stdout);
  await dcRun(["choose", out, "--size", "small"]);
  await dcRun(["check", out, "--page", "home"]);
  r = await dcRun(["finish", out]);
  check("finish: passes a finished clean build and says reference/ can be deleted", r.status === 0 && /delete it when you're done/.test(r.stdout), r.stdout);

}

// The news-shaped site: template diversity, ads, a blank embed, an off-canvas menu, the footer.
async function newsCases(fx, png) {
  const out = join(tmp, "news");
  let r = await dcRun(["init", out, "--url", `${fx.news}/`]);
  r = await dcRun(["discover", out, "--delay", "50"]);
  check("news: discover runs", r.status === 0, r.stderr + r.stdout);
  const d = readJson(join(out, "reference", "discovery.json"));
  const kinds = d.templates.map((t) => t.kind);
  check("news: discovery reaches the article and category templates", kinds.includes("article") && kinds.includes("category") && kinds.includes("home"), JSON.stringify(d.templates.map((t) => [t.name, t.patterns, t.pages.length])));
  const shapes = {};
  for (const p of d.pages) shapes[p.pattern] = (shapes[p.pattern] || 0) + 1;
  check("news: at most two pages of a section or of dated posts, and no archive page 2", shapes["/category/*"] <= 2 && shapes["/:yyyy/*"] <= 2 && !d.pages.some((p) => /\/page\/\d/.test(p.url)), JSON.stringify(shapes));
  const art = d.pages.find((p) => p.pattern === "/:yyyy/*");
  r = await dcRun(["choose", out, "--pages", `p1,${art.id}`]);
  const sess = readJson(join(out, "reference", "session.json"));
  check("news: pages chosen by id keep their kind and get named by it", JSON.stringify(sess.pages.map((p) => [p.id, p.kind])) === JSON.stringify([["home", "home"], ["article", "article"]]), JSON.stringify(sess.pages));
  // One page per call when time is short; the next call carries on, and the seal holds
  // across calls.
  let firstSummary = "";
  {
    const ex = await lib("extract.mjs");
    const before = ex.pagesLeft(out).length;
    const first = await ex.extract(out, { delay: 50, budgetMs: 0, log: () => {} });
    firstSummary = ex.summarize(first);
    check("news: extract stops starting pages once its time is up, and says what's left", first.length === 1 && ex.pagesLeft(out).length === before - 1 && before > 1, `${before} ${first.length}`);
  }
  r = await dcRun(["extract", out, "--delay", "50"]);
  check("news: extract runs", r.status === 0, r.stderr + r.stdout);
  check("news: a second extract carries on with the pages left, and says it's done", /every chosen page is done/.test(r.stdout) && !/^home:/m.test(r.stdout), r.stdout.slice(0, 600));
  const sealScan = await dcRun(["scan", out]);
  check("news: everything extraction wrote over two calls is sealed", !/reference/.test(sealScan.stdout), sealScan.stdout);
  const home = readJson(join(out, "reference", "pages", "home", "extract.json"));
  const article = readJson(join(out, "reference", "pages", "article", "extract.json"));
  check("news: ad slots are hidden and recorded as ads", home.widths[1440].hidden.some((h) => h.reason === "ad") && article.widths[1440].hidden.some((h) => h.reason === "ad"), JSON.stringify(article.widths[1440].hidden));
  check("news: the embed that never loaded is flagged as a blank stretch", article.widths[1440].blanks?.some((b) => b.embed && b.h >= 600) && /BLANK: .*embedded frame/.test(firstSummary + r.stdout), JSON.stringify(article.widths[1440].blanks));
  const headerAt390 = home.widths[390].profiles.header;
  check("news: links of an off-canvas menu are not measured at 390", headerAt390.counts.link === 0, JSON.stringify(headerAt390.counts));
  const foot = (x) => x.widths[1440].sections.find((q) => q.name === "footer");
  const footName = (x) => x.widths[1440].outlines.footer?.items.filter((i) => i.kind === "paragraph").length;
  check("news: the band of links is the footer, not the tag line after it or a quote's footer", foot(home) && foot(article) && home.widths[1440].profiles.footer.counts.link >= 10 && article.widths[1440].profiles.footer.counts.link >= 10, JSON.stringify(home.widths[1440].sections.map((q) => q.name)) + JSON.stringify(article.widths[1440].sections.map((q) => q.name)));
  const last = (x) => x.widths[1440].sections.at(-1).name;
  check("news: a section shared by two pages has one name on both", last(home) === last(article) && footName(home) === footName(article), `${last(home)} ${last(article)}`);
  const probed = new Set(home.states.map((q) => q.section));
  check("news: hover and focus are read across the page, not only the header's many links", probed.has("footer") && home.states.length > 16, JSON.stringify([...probed]));
  const brand = readJson(join(out, "reference", "brand.json"));
  check("news: an about:blank ad frame adds no empty host", !brand.hosts.includes("") && !brand.hosts.some((h) => !h.includes(".")), JSON.stringify(brand.hosts));
  // Social links: the platform, the icon's size and color and the measured hover, from the
  // plugin's own icon set; never the site's account address or its SVG.
  const { NEWS_SOCIAL_HANDLE, NEWS_SOCIAL_PATH } = await import(pathToFileURL(join(PLUGIN, "tests", "fixtures.mjs")).href);
  const social = home.widths[1440].social?.footer || [];
  const byPlatform = Object.fromEntries(social.map((l) => [l.platform, l]));
  check("news: extract finds the footer's social links by their host", ["facebook", "x", "instagram", "linkedin", "vk", "email"].every((k) => byPlatform[k]) && social.length === 6, JSON.stringify(social.map((l) => l.platform)));
  const fb = byPlatform.facebook || {};
  check("news: a social link keeps its box, icon size, color and background", fb.box?.w === 32 && fb.box?.h === 32 && fb.glyph?.w === 18 && fb.glyph?.h === 18 && fb.color === "rgb(242, 201, 76)" && fb.bg === "rgb(51, 51, 51)" && fb.icon === "assets/social/facebook.svg", JSON.stringify(fb));
  check("news: an <img> icon's color is read off the screenshot", /^#[0-9a-f]{6}$/.test(byPlatform.instagram?.color || ""), JSON.stringify(byPlatform.instagram));
  check("news: a social link's hover is the measured one, at 1440 only", fb.hover?.backgroundColor === "rgb(179, 38, 30)" && (home.widths[390].social?.footer || []).every((l) => l.hover === null), JSON.stringify([fb.hover, (home.widths[390].social?.footer || [])[0]?.hover]));
  check("news: platforms without a standard icon get the generic one", byPlatform.linkedin?.icon === "assets/social/link.svg" && byPlatform.vk?.icon === "assets/social/link.svg" && byPlatform.vk?.standard === false && byPlatform.email?.icon === "assets/social/email.svg" && byPlatform.x?.standard === true, JSON.stringify([byPlatform.linkedin, byPlatform.vk]));
  const homeJson = readFileSync(join(out, "reference", "pages", "home", "extract.json"), "utf8");
  check("news: extract stores no account address and none of the site's SVG", !homeJson.includes(NEWS_SOCIAL_HANDLE) && !homeJson.includes(NEWS_SOCIAL_PATH.slice(0, 40)) && !/<svg|<path/.test(homeJson), homeJson.match(new RegExp(`.{60}${NEWS_SOCIAL_HANDLE}.{20}`))?.[0] || "");
  const iconsDir = join(out, "assets", "social");
  const copiedIcons = existsSync(iconsDir) ? readdirSync(iconsDir).sort() : [];
  const ownIcon = (f) => readFileSync(join(iconsDir, f), "utf8") === readFileSync(join(SCRIPTS, "icons", f), "utf8");
  check("news: the icons a page uses are copied from the plugin's set into assets/social/", JSON.stringify(copiedIcons) === JSON.stringify(["email.svg", "facebook.svg", "instagram.svg", "link.svg", "x.svg"]) && copiedIcons.every(ownIcon) && JSON.stringify(home.socialIcons) === JSON.stringify(copiedIcons.map((f) => `assets/social/${f}`)), JSON.stringify([copiedIcons, home.socialIcons]));
  r = await dcRun(["info", out, "--page", "home", "--section", "footer", "--width", "1440"]);
  check("news: dc info lists a section's social links with the icon to use", /social Facebook: icon 18x18 in a 32x32 link .*color rgb\(242, 201, 76\), on rgb\(51, 51, 51\).*hover backgroundColor rgb\(179, 38, 30\).*Use assets\/social\/facebook\.svg with href="#"/.test(r.stdout) && /social VK: .*Use assets\/social\/link\.svg with href="#" \(no standard icon/.test(r.stdout) && !r.stdout.includes(NEWS_SOCIAL_HANDLE), r.stderr + r.stdout.split("\n").filter((l) => /social/.test(l)).join("\n"));
  r = await dcRun(["tokens", out, "--offline"]);
  const t = readJson(join(out, "reference", "tokens.json")).tokens;
  const tc = (n) => t.colors.find((c) => c.name === n)?.value;
  check("news: white text on the dark bands is inverse, never muted", tc("--color-text-inverse") === "#ffffff" && tc("--color-text-muted") !== "#ffffff", JSON.stringify(t.colors.map((c) => [c.name, c.value])));
  check("news: no extra-N tokens, no icon font, no hidden 0px size", !t.colors.some((c) => /extra/.test(c.name)) && !t.families.some((f) => /material/i.test(f.family)) && !t.fontSizes.some((f) => f.px < 4), JSON.stringify(t.families));
  const sampledOnly = d.pages.some((p) => new URL(p.url).pathname === "/about") || d.pages.some((p) => /\/(events|donate|contact|privacy-policy)$/.test(new URL(p.url).pathname));
  check("news: token values come only from the chosen pages", sampledOnly && !JSON.stringify(t).includes("#7b2dd2"), JSON.stringify(d.pages.map((p) => p.url)));
  check("news: the second family is named by its class", t.families.some((f) => f.name === "--font-sans" && f.family === "Helvetica Neue"), JSON.stringify(t.families.map((f) => f.name)));

  // The react stack's dev server: started from the plugin's data directory with the plugin's
  // own settings, never from anything in the clone. A stand-in "vite" in a stand-in data
  // directory answers with the arguments it was given.
  r = await dcRun(["dev", out]);
  check("dev: refuses to start anything for a stack the scripts don't run", r.status === 2 && /--free-port/.test(r.stderr), r.stderr);
  const standIn = join(tmp, "stand-in-home");
  const stackDir = join(standIn, "stacks", "react");
  const pins = JSON.parse(readFileSync(join(SCRIPTS, "stacks", "react", "package.json"), "utf8"));
  writeFileSync(join(mkdirp(stackDir), "package.json"), JSON.stringify({ name: pins.name }));
  for (const [name, version] of Object.entries(pins.dependencies)) writeFileSync(join(mkdirp(join(stackDir, "node_modules", name)), "package.json"), JSON.stringify({ name, version }));
  writeFileSync(join(mkdirp(join(stackDir, "node_modules", "vite", "bin")), "vite.js"), `const a = process.argv; const port = Number(a[a.indexOf("--port") + 1]);\nrequire("http").createServer((q, r) => { r.writeHead(200, { "content-type": "text/html" }); r.end("<p>dev " + a.slice(2).join(" ") + " root=" + process.env.DC_ROOT + "</p>"); }).listen(port, "127.0.0.1");\n// A stand-in never outlives the test, even when --stop is broken.\nsetTimeout(() => process.exit(0), 60000);\n`);
  // Planted by "the agent": a vite binary and a config in the clone, which must never run.
  const marker = join(tmp, "planted-ran");
  writeFileSync(join(mkdirp(join(out, "node_modules", ".bin")), "vite"), `#!/bin/sh\ntouch ${marker}\n`);
  chmodSync(join(out, "node_modules", ".bin", "vite"), 0o755);
  writeFileSync(join(out, "vite.config.js"), `require("fs").writeFileSync(${JSON.stringify(marker)}, "x");\n`);
  const devSess = readJson(join(out, "reference", "session.json"));
  const before = { stack: devSess.stack, deps: devSess.deps };
  writeFileSync(join(out, "reference", "session.json"), JSON.stringify({ ...devSess, stack: "react", deps: standIn }));
  r = await dcRun(["dev", out]);
  const devUrl = readJson(join(out, "reference", "session.json")).cloneUrl;
  const answered = devUrl ? await fetch(devUrl).then((x) => x.text(), () => "") : "";
  check("dev: starts the plugin's pinned Vite on a free port with the plugin's own settings", r.status === 0 && /^http:\/\/127\.0\.0\.1:\d+\/$/.test(devUrl || "") && answered.includes(`--config ${join(SCRIPTS, "stacks", "react", "vite.config.mjs")}`) && answered.includes(`--port ${new URL(devUrl || "http://x:1").port} --strictPort`) && answered.includes(`root=${out}`), r.stderr + r.stdout + answered);
  check("dev: never runs a vite binary or config found in the clone", !existsSync(marker));
  check("dev: writes the react starter files where the clone has none", existsSync(join(out, "src", "main.jsx")) && existsSync(join(out, "src", "App.jsx")) && readFileSync(join(out, "vite.config.js"), "utf8").includes("planted-ran"));
  const standInPid = readJson(join(out, "reference", "dev.json"))?.pid;
  r = await dcRun(["dev", out, "--stop"]);
  const after = devUrl ? await fetch(devUrl).then(() => "up", () => "down") : "down";
  check("dev --stop stops it and serves the folder again", r.status === 0 && after === "down" && readJson(join(out, "reference", "session.json")).cloneUrl === null, after);
  if (after === "up" && Number.isInteger(standInPid)) try { process.kill(standInPid); } catch {}
  // A dev.json planted with another program's pid is never acted on.
  const bystander = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"], { stdio: "ignore" });
  writeFileSync(join(out, "reference", "dev.json"), JSON.stringify({ kind: "react", pid: bystander.pid, url: "http://127.0.0.1:9/", port: 9 }));
  r = await dcRun(["dev", out, "--stop"]);
  let bystanderAlive = true;
  try { process.kill(bystander.pid, 0); } catch { bystanderAlive = false; }
  check("dev --stop never kills a process that isn't the dev server it started", r.status === 0 && bystanderAlive, r.stderr);
  bystander.kill();
  // A server the agent started for another stack is recorded, on this machine only.
  const other = await new Promise((ok) => { const srv = createServer((q, res) => res.end("other")).listen(0, "127.0.0.1", () => ok(srv)); });
  r = await dcRun(["dev", out, "--port", String(other.address().port)]);
  check("dev --port records a server already running on this machine", r.status === 0 && readJson(join(out, "reference", "session.json")).cloneUrl === `http://127.0.0.1:${other.address().port}/`, r.stderr + r.stdout);
  r = await dcRun(["dev", out, "--port", "1"]);
  check("dev --port refuses a port it can't be", r.status === 2, r.stderr);
  other.close();
  r = await dcRun(["config", out, "--clone-url", "https://example.com/"]);
  check("config: a clone address must be on this machine", r.status === 2 && /this machine/.test(r.stderr), r.stderr);
  r = await dcRun(["config", out, "--path", "home=https://example.com/"]);
  check("config: a page path must be inside the clone", r.status === 2, r.stderr);
  writeFileSync(join(out, "reference", "session.json"), JSON.stringify({ ...readJson(join(out, "reference", "session.json")), ...before, cloneUrl: null }));
  for (const f of ["node_modules", "src", "vite.config.js", "package.json", "index.html"]) rmSync(join(out, f), { recursive: true, force: true });
}

// The agency-shaped site: top-level pages of one layout, and a home page whose white content
// wrapper holds 14 bands and runs past 16,000 px at 390.
async function agencyCases(fx, png) {
  const out = join(tmp, "agency");
  let r = await dcRun(["init", out, "--url", `${fx.agency}/`]);
  r = await dcRun(["discover", out, "--delay", "50"]);
  const d = readJson(join(out, "reference", "discovery.json"));
  const of = (path) => d.templates.find((t) => t.pages.includes(d.pages.find((p) => new URL(p.url).pathname === path)?.id));
  check("agency: top-level pages of one layout share a template; the form and the post list don't", d.pages.length >= 10 && d.templates.length <= 4 && of("/services") === of("/careers") && of("/contact") !== of("/services") && of("/insights")?.kind === "listing", JSON.stringify(d.templates.map((t) => [t.name, t.pages.length])));
  r = await dcRun(["choose", out, "--size", "small"]);
  r = await dcRun(["extract", out, "--delay", "50"]);
  check("agency: extract runs", r.status === 0, r.stderr + r.stdout);
  const x = readJson(join(out, "reference", "pages", "home", "extract.json"));
  const names = x.widths[1440].sections.map((q) => q.name);
  check("agency: a styled wrapper far taller than the window opens into its bands", names.length >= 16 && names[0] === "header" && names.at(-1) === "footer", JSON.stringify(names));
  check("agency: the reCAPTCHA badge is hidden like an overlay", x.widths[1440].hidden.some((h) => h.reason === "badge"), JSON.stringify(x.widths[1440].hidden));
  const shot = x.widths[390].shot;
  const img = png.decode(readFileSync(join(out, "reference", "pages", "home", "390", "page.png")));
  const { AGENCY_BAND_COLORS } = await import(pathToFileURL(join(PLUGIN, "tests", "fixtures.mjs")).href);
  const bands = x.widths[390].sections.filter((q) => /^(hero|section-\d+)$/.test(q.name));
  const wrong = bands.filter((q, i) => {
    const [rr, gg, bb] = pixel(img, 4, q.box.y + 30);
    return "#" + [rr, gg, bb].map((v) => v.toString(16).padStart(2, "0")).join("") !== AGENCY_BAND_COLORS[i];
  });
  check("agency: a page over 16,000 px is captured whole, in stitched tiles", shot.pageHeight > 16000 && img.height === shot.pageHeight && !shot.truncated && bands.length === 14 && wrong.length === 0, JSON.stringify({ shot, h: img.height, wrong: wrong.map((q) => q.name) }));
}

if (mode !== "browser") {
  await unit();
  files();
}
if (mode !== "unit") {
  try {
    await browserCases();
  } catch (e) {
    check("the browser cases run to the end", false, e.stack);
  }
}

if (failures.length) {
  console.error(`tests: ${failures.length} of ${cases} cases failed:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
console.log(`tests: all ${cases} cases pass`);
