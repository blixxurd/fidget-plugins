#!/usr/bin/env node
// Validate code_samples/ so the samples are *checked*, not merely illustrative.
// Zero-dependency (Node standard library only); run from anywhere.
//
//   node scripts/validate-samples.mjs        # exit 0 if every sample passes
//
// Every sample:
//   - its header carries "Guide section", "Sources (verified November 2026)",
//     "Verification:" and "FRESHNESS:";
//   - every [key] it cites is a source key in index.json;
//   - the #sN sections its header names equal its sections in index.json.
// Per format (structural / spec-shape checks, plus offline unit checks of the
// scripts' pure functions — no network, no live crawler, no analytics property):
//   - robots.txt               : known directives only; every User-agent token is
//                                documented in the guide and preceded by a comment;
//                                a "*" group exists; every named group either
//                                disallows "/" or repeats the "*" group's Disallow
//                                lines (RFC 9309: a named group replaces "*"); a
//                                crawler whose vendor documents no robots.txt token
//                                (Meta-WebIndexer) gets no group, only a comment.
//   - ai-snippet-controls.html : robots meta (live and commented) and X-Robots-Tag
//                                lines use known rules; one live robots meta;
//                                data-nosnippet present; tdm-reservation is 0 or 1.
//   - llms.txt                 : H1 first and only once; blockquote before the
//                                first H2; no other headings; every H2 section is a
//                                list of "[name](url)" links (": notes" optional);
//                                ADOPTION STATUS stated.
//   - verify-ai-crawlers.mjs   : IPv4/IPv6 parsing and CIDR matching, range-file
//                                parsing (JSON, TOML-style text, and scoping a
//                                shared file to one agent in either format, failing
//                                closed when the scope isn't found), log parsing,
//                                token matching (including Meta-WebIndexer's
//                                documented log strings, matched by prefix), offline
//                                verdicts, purposes from the documented set (CCBot
//                                not filed as training), Meta agents carrying no
//                                verification method, and every AGENTS token is
//                                named in the guide.
//   - ai-referrals.mjs         : classifyVisit() on each documented case.
//   - raw-html-check.mjs       : analyzeHtml() on phrase location (text, <noscript>,
//                                script data, absent), robots meta (quoted or not)
//                                and X-Robots-Tag effects (with a user-agent prefix
//                                or without), commented-out markup, JSON-LD, link
//                                relations, 2MB.
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const S = (p) => resolve(ROOT, "code_samples", p);
const read = (p) => readFileSync(S(p), "utf8");
let errors = 0;
let checks = 0;
const err = (f, m) => { errors++; console.error(`✗ ${f}: ${m}`); };
const ok = (f, cond, m) => { checks++; if (!cond) err(f, m); };

const index = JSON.parse(readFileSync(resolve(ROOT, "index.json"), "utf8"));
const guide = readFileSync(resolve(ROOT, index.guide), "utf8");
const sourceKeys = new Set((index.sources ?? []).map((s) => s.key));

// ── Shared header checks ────────────────────────────────────────────────────
// The comment text of a sample: where its citations live.
function commentText(file, text) {
  if (file.endsWith(".mjs"))
    return [...text.matchAll(/(?:^|[^:\\])\/\/([^\n]*)/g)].map((m) => m[1]).join("\n") +
      [...text.matchAll(/\/\*[\s\S]*?\*\//g)].map((m) => m[0]).join("\n");
  if (file.endsWith(".html") || file === "llms.txt")
    return [...text.matchAll(/<!--([\s\S]*?)-->/g)].map((m) => m[1]).join("\n");
  return text.split(/\r?\n/).filter((l) => l.trim().startsWith("#")).join("\n");
}

function checkHeader(file) {
  const text = read(file);
  // The header runs to the rule line (───) that closes it, after FRESHNESS.
  const end = text.indexOf("FRESHNESS:");
  const close = end < 0 ? -1 : text.indexOf("───", end);
  const head = end < 0 ? text.slice(0, 6000) : text.slice(0, close > 0 ? close : end + 400);
  for (const field of ["Guide section", "Sources (verified November 2026)", "Verification:", "FRESHNESS:"])
    ok(file, head.includes(field), `header is missing "${field}"`);
  const cited = new Set([...commentText(file, text).matchAll(/\[([a-z][a-z0-9-]*)\](?!\()/g)].map((m) => m[1]));
  ok(file, cited.size > 0, "cites no source keys");
  for (const k of cited) ok(file, sourceKeys.has(k), `cites [${k}], which is not a source key in index.json`);
  const named = new Set([...head.matchAll(/#(s\d+)\b/g)].map((m) => m[1]));
  const entry = (index.samples ?? []).find((s) => s.file === `code_samples/${file}`);
  ok(file, !!entry, "not listed in index.json samples[]");
  if (entry) {
    const want = new Set(entry.sections);
    ok(file, [...want].every((s) => named.has(s)) && [...named].every((s) => want.has(s)),
      `header names sections ${[...named].join(",") || "(none)"} but index.json says ${entry.sections.join(",")}`);
  }
}

// ── robots.txt ──────────────────────────────────────────────────────────────
const DOCUMENTED_TOKENS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "OAI-AdsBot", "ClaudeBot", "Claude-SearchBot", "Claude-User", "Claude-Agent",
  "Googlebot", "Google-Extended", "Google-Agent", "Applebot", "Applebot-Extended", "PerplexityBot", "Perplexity-User",
  "Meta-ExternalAgent", "Meta-ExternalFetcher", "CCBot", "Amazonbot", "Amzn-SearchBot", "Amzn-User", "bingbot",
  "__usage_ai-training",
];
// Crawlers the guide documents but whose vendor gives no robots.txt token: the
// sample must not invent a group for them, and must say so in a comment.
const NO_ROBOTS_TOKEN = ["Meta-WebIndexer"];
function checkRobots() {
  const f = "robots.txt";
  const known = new Set(["user-agent", "allow", "disallow", "crawl-delay", "sitemap", "content-signal"]);
  const lines = read(f).split(/\r?\n/);
  const groups = []; // { agents:[], rules:[], line }
  let cur = null;
  let prevNonBlank = "";
  lines.forEach((line, i) => {
    const t = line.trim();
    if (!t) return;
    if (t.startsWith("#")) { prevNonBlank = t; return; }
    const m = t.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) { err(f, `line ${i + 1}: not a directive → "${t}"`); prevNonBlank = t; return; }
    const key = m[1].toLowerCase(), val = m[2].trim();
    ok(f, known.has(key), `line ${i + 1}: unknown directive "${m[1]}"`);
    if (key === "user-agent") {
      if (!cur || cur.rules.length) { cur = { agents: [], rules: [], line: i + 1 }; groups.push(cur); }
      cur.agents.push(val);
      ok(f, val === "*" || DOCUMENTED_TOKENS.some((tk) => tk.toLowerCase() === val.toLowerCase()), `line ${i + 1}: User-agent "${val}" is not a token the guide documents`);
      ok(f, prevNonBlank.startsWith("#") || cur.agents.length > 1, `line ${i + 1}: User-agent "${val}" has no comment saying what it controls`);
    } else if (key === "sitemap") {
      ok(f, /^https?:\/\//i.test(val), `line ${i + 1}: Sitemap must be an absolute URL`);
    } else {
      ok(f, !!cur, `line ${i + 1}: "${m[1]}" before any User-agent line`);
      if (cur) cur.rules.push({ key, val });
    }
    prevNonBlank = t;
  });
  for (const g of groups) ok(f, g.rules.some((r) => r.key === "allow" || r.key === "disallow"), `group at line ${g.line} (${g.agents.join(", ")}) has no Allow/Disallow rule`);
  const star = groups.find((g) => g.agents.includes("*"));
  ok(f, !!star, 'no "User-agent: *" group');
  if (star) {
    const shared = star.rules.filter((r) => r.key === "disallow" && r.val).map((r) => r.val);
    for (const g of groups) {
      if (g === star) continue;
      const dis = g.rules.filter((r) => r.key === "disallow").map((r) => r.val);
      if (dis.includes("/")) continue;
      for (const p of shared) ok(f, dis.includes(p), `group ${g.agents.join(", ")} (line ${g.line}) drops the shared "Disallow: ${p}" — a named group replaces "*"`);
    }
  }
  for (const name of NO_ROBOTS_TOKEN) {
    ok(f, !groups.some((g) => g.agents.some((a) => a.toLowerCase() === name.toLowerCase())), `${name} has no documented robots.txt token, so no group may name it`);
    ok(f, commentText(f, read(f)).includes(name), `${name} should be explained in a comment (why it has no group)`);
  }
  const signal = groups.find((g) => g.agents.includes("__usage_ai-training"));
  if (signal) ok(f, signal.agents.length === 1 && !signal.agents.includes("*"), "the __usage_ai-training token needs a group of its own");
}

// ── ai-snippet-controls.html ────────────────────────────────────────────────
const ROBOTS_RULES = /^(noindex|nosnippet|max-snippet:-?\d+|noarchive|nocache|index|follow|nofollow|all|none|max-image-preview:(none|standard|large)|max-video-preview:-?\d+|notranslate|noimageindex)$/i;
function checkSnippetControls() {
  const f = "ai-snippet-controls.html";
  const h = read(f);
  const live = h.replace(/<!--[\s\S]*?-->/g, " ");
  const metaContent = (s) => [...s.matchAll(/<meta\s+name=["'](?:robots|googlebot|bingbot)["']\s+content=["']([^"']*)["']/gi)].map((m) => m[1]);
  const liveRobots = metaContent(live);
  ok(f, liveRobots.length === 1, `expected exactly one live robots meta (the rules are alternatives), found ${liveRobots.length}`);
  for (const c of metaContent(h)) for (const r of c.split(",").map((x) => x.trim()))
    ok(f, ROBOTS_RULES.test(r), `robots meta uses unknown rule "${r}"`);
  const xrt = [...h.matchAll(/X-Robots-Tag:\s*([^\n]+)/g)].map((m) => m[1].trim());
  ok(f, xrt.length > 0, "no X-Robots-Tag header example");
  for (const v of xrt) for (const r of v.split(",").map((x) => x.trim())) ok(f, ROBOTS_RULES.test(r), `X-Robots-Tag uses unknown rule "${r}"`);
  ok(f, /<(div|span|section)\b[^>]*\sdata-nosnippet[\s>=]/i.test(live), "no live data-nosnippet element");
  const tdm = live.match(/<meta\s+name=["']tdm-reservation["']\s+content=["']([^"']*)["']/i);
  ok(f, !!tdm && /^[01]$/.test(tdm[1]), "tdm-reservation meta must be present with content 0 or 1");
}

// ── llms.txt ────────────────────────────────────────────────────────────────
function checkLlmsTxt() {
  const f = "llms.txt";
  const text = read(f).replace(/^﻿/, "");
  const noComments = text.replace(/<!--[\s\S]*?-->/g, "");
  ok(f, text.includes("ADOPTION STATUS"), "no ADOPTION STATUS statement");
  ok(f, (text.match(/<!--/g) ?? []).length === (text.match(/-->/g) ?? []).length, "unbalanced HTML comment");
  const lines = noComments.split(/\r?\n/);
  ok(f, /^# \S/.test(lines[0] ?? ""), "first line must be the H1 (# Name)");
  ok(f, lines.filter((l) => /^# /.test(l)).length === 1, "exactly one H1 allowed");
  const firstH2 = lines.findIndex((l) => /^## /.test(l));
  ok(f, firstH2 > 0, "no H2 file-list section");
  const quote = lines.findIndex((l) => /^> /.test(l));
  ok(f, quote > 0 && (firstH2 < 0 || quote < firstH2), "blockquote summary must come before the first H2");
  lines.forEach((l, i) => {
    if (/^#{3,6} /.test(l) || (i > 0 && i < firstH2 && /^#{1,2} /.test(l))) err(f, `line ${i + 1}: heading not allowed here → "${l}"`);
    if (firstH2 >= 0 && i > firstH2 && l.trim() && !/^## /.test(l))
      ok(f, /^- \[[^\]]+\]\(https?:\/\/[^)\s]+\)(: .+)?$/.test(l), `line ${i + 1}: H2 sections must be "- [name](url): notes" items → "${l}"`);
  });
}

// ── Script samples: offline unit checks of their pure functions ─────────────
const imp = (p) => import(pathToFileURL(S(p)).href);
const eq = (f, got, want, what) => ok(f, JSON.stringify(got) === JSON.stringify(want), `${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

async function checkVerifyAiCrawlers() {
  const f = "verify-ai-crawlers.mjs";
  const m = await imp(f);
  eq(f, m.parseIp("132.196.86.5")?.v, 4, "parseIp v4");
  eq(f, m.parseIp("2600:1f28:365:8000::10")?.v, 6, "parseIp v6");
  eq(f, m.parseIp("::ffff:3.41.188.33")?.v, 4, "parseIp IPv4-mapped");
  eq(f, m.parseIp("not-an-ip"), null, "parseIp junk");
  eq(f, m.parseIp("1:2:3:4:5:6:7:8:9"), null, "parseIp too many groups");
  eq(f, m.ipInCidr("132.196.86.5", "132.196.86.0/24"), true, "v4 inside /24");
  eq(f, m.ipInCidr("132.196.87.5", "132.196.86.0/24"), false, "v4 outside /24");
  eq(f, m.ipInCidr("3.41.188.33", "3.41.188.32/29"), true, "v4 inside /29");
  eq(f, m.ipInCidr("3.41.188.40", "3.41.188.32/29"), false, "v4 outside /29");
  eq(f, m.ipInCidr("2600:1f28:365:8000::10", "2600:1f28:365:8000::/56"), true, "v6 inside /56");
  eq(f, m.ipInCidr("2600:1f28:365:9000::1", "2600:1f28:365:8000::/56"), false, "v6 outside /56");
  eq(f, m.ipInCidr("132.196.86.5", "2600:1f28:365:8000::/56"), false, "v4 vs v6 never match");
  eq(f, m.ipInCidr("34.31.25.14", "34.31.25.14"), true, "bare IP matches itself");
  eq(f, m.ipInCidr("::ffff:132.196.86.5", "132.196.86.0/24"), true, "mapped v6 matches v4 range");
  eq(f, m.collectCidrs('{"prefixes":[{"ipv4Prefix":"3.41.188.32/29"},{"ipv6Prefix":"2600:1f28:365:8000::/56"}],"creationTime":"2026-09-22T02:00:07"}'),
    ["3.41.188.32/29", "2600:1f28:365:8000::/56"], "collectCidrs JSON");
  eq(f, m.collectCidrs('{"Other":["10.0.0.0/8"],"Claude-Agent":{"ips":["34.31.25.14"]}}', "Claude-Agent"), ["34.31.25.14"], "collectCidrs scoped JSON");
  eq(f, m.collectCidrs('modified = 2026-11-14T02:20:00Z\nipv4_prefixes = [\n  "136.71.21.147",\n  "34.31.25.14",\n]\nexpires_after = 3600'),
    ["136.71.21.147", "34.31.25.14"], "collectCidrs TOML-style text");
  // Scoped range files: only entries under the scope count, whatever the format,
  // and a file that can't be scoped yields nothing (the caller fails closed).
  eq(f, m.collectCidrs('{"Other":["10.0.0.0/8"]}', "Claude-Agent"), [], "scoped JSON without the scope fails closed");
  eq(f, m.collectCidrs('{"Other":["10.0.0.0/8"],"claude-agent":["34.31.25.14"]}', "Claude-Agent"), ["34.31.25.14"], "scoped JSON key is case-insensitive");
  const sail = [
    'schema = "sail-00"', "modified = 2026-11-14T02:20:00Z", "expires_after = 3600  # seconds", "",
    "[[prefix_sets]]", 'name = "agentic-browser-use"', "# a comment [with brackets]", "ipv4_prefixes = [", '  "136.71.21.147",', '  "34.31.25.14", # trailing', "]", "ipv6_prefixes = []", "",
    "[[prefix_sets]]", 'name = "other-set"', 'ipv4_prefixes = ["198.51.100.0/24"]', "",
    "[[services]]", 'name = "Claude-Agent"', "exhaustive = true", 'prefix_sets = ["agentic-browser-use"]', "",
    "[[services]]", 'name = "Other"', 'prefix_sets = ["other-set"]',
  ].join("\n");
  eq(f, m.collectCidrs(sail, "Claude-Agent"), ["136.71.21.147", "34.31.25.14"], "scoped SAIL-style TOML: service → its prefix_sets only");
  eq(f, m.collectCidrs(sail, "Not-Listed"), [], "scoped SAIL-style TOML without the scope fails closed");
  eq(f, m.collectCidrs('[agents.claude-agent]\nips = ["34.31.25.14"]\n\n[agents.other]\nips = ["10.0.0.0/8"]', "Claude-Agent"), ["34.31.25.14"], "scoped TOML table only");
  eq(f, m.collectCidrs('"Claude-Agent" = ["34.31.25.14"]\nother = ["10.0.0.0/8"]', "Claude-Agent"), ["34.31.25.14"], "scoped TOML key only");
  eq(f, m.collectCidrs('ipv4_prefixes = ["136.71.21.147", "34.31.25.14"]', "Claude-Agent"), [], "scoped TOML with no matching section fails closed");
  eq(f, m.collectCidrs("34.31.25.14\n10.0.0.0/8", "Claude-Agent"), [], "scoped plain list can't be scoped: fails closed");
  const line = '132.196.86.5 - - [27/Nov/2026:10:00:00 +0000] "GET /a HTTP/1.1" 200 512 "-" "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot"';
  eq(f, m.parseLogLine(line)?.ip, "132.196.86.5", "parseLogLine ip");
  eq(f, m.matchAgent(m.parseLogLine(line).ua)?.token, "GPTBot", "matchAgent GPTBot");
  eq(f, m.parseLogLine("garbage line"), null, "parseLogLine rejects non-IP first field");
  eq(f, m.matchAgent("Mozilla/5.0 (compatible; Claude-SearchBot/1.0)")?.token, "Claude-SearchBot", "Claude-SearchBot is not ClaudeBot");
  eq(f, m.matchAgent("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0)")?.token, "ClaudeBot", "matchAgent ClaudeBot");
  eq(f, m.matchAgent("Mozilla/5.0 (Macintosh) Chrome/131 Safari/537.36 Claude-Agent/1.0")?.token, "Claude-Agent", "matchAgent Claude-Agent in a browser UA");
  eq(f, m.matchAgent("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")?.token, "Googlebot", "matchAgent Googlebot");
  eq(f, m.matchAgent("Mozilla/5.0 (compatible; OAI-SearchBot/1.4)")?.token, "OAI-SearchBot", "OAI-SearchBot is not Amzn-SearchBot");
  eq(f, m.matchAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15"), null, "browser UA matches nothing");
  // Meta-WebIndexer: both documented log strings, and the prefix with any other suffix.
  eq(f, m.matchAgent("meta-webindexer/1.1 (+/documentation/sharing/webmasters/web-crawlers)")?.token, "Meta-WebIndexer", "matchAgent Meta-WebIndexer (documented UA with URL)");
  eq(f, m.matchAgent("meta-webindexer/1.1")?.token, "Meta-WebIndexer", "matchAgent Meta-WebIndexer (documented bare UA)");
  eq(f, m.matchAgent("meta-webindexer/1.1 (+https://example.com/another-path)")?.token, "Meta-WebIndexer", "matchAgent Meta-WebIndexer by prefix, whatever follows");
  eq(f, m.matchAgent("meta-externalagent/1.1")?.token, "Meta-ExternalAgent", "Meta-ExternalAgent is not Meta-WebIndexer");
  const mwiLine = '203.0.113.9 - - [27/Nov/2026:10:00:00 +0000] "GET / HTTP/1.1" 200 512 "-" "meta-webindexer/1.1 (+/documentation/sharing/webmasters/web-crawlers)"';
  eq(f, m.matchAgent(m.parseLogLine(mwiLine).ua)?.token, "Meta-WebIndexer", "Meta-WebIndexer found in a combined-format log line");
  const gpt = m.AGENTS.find((a) => a.token === "GPTBot");
  eq(f, (await m.verifyIp(gpt, "132.196.86.5", { network: false })).status, "unverifiable", "offline verdict is unverifiable");
  eq(f, (await m.verifyIp(m.AGENTS.find((a) => a.token === "Bytespider"), "198.51.100.1")).status, "unverifiable", "no-method agent is unverifiable");
  const mwi = m.AGENTS.find((a) => a.token === "Meta-WebIndexer");
  ok(f, !!mwi && mwi.vendor === "Meta" && mwi.purpose === "search", "AGENTS needs Meta-WebIndexer (Meta, search)");
  if (mwi) eq(f, (await m.verifyIp(mwi, "203.0.113.9")).status, "unverifiable", "Meta-WebIndexer is unverifiable (no documented method)");
  for (const a of m.AGENTS.filter((x) => x.vendor === "Meta"))
    ok(f, !a.ranges && !a.rdns, `${a.token}: no Meta verification method is documented, so it must not carry ranges or rdns`);
  const cc = m.AGENTS.find((a) => a.token === "CCBot");
  ok(f, !!cc && cc.purpose !== "training", "CCBot must not be filed as a training crawler (Common Crawl doesn't present a block as a training opt-out)");
  const PURPOSES = new Set(["training", "search", "user", "mixed", "dataset", "other", "unknown"]);
  for (const a of m.AGENTS) {
    ok(f, a.token && a.vendor && a.purpose, `AGENTS entry ${JSON.stringify(a.token)} needs token, vendor, purpose`);
    ok(f, PURPOSES.has(a.purpose), `${a.token}: purpose "${a.purpose}" is not one the sample documents`);
    ok(f, guide.toLowerCase().includes(a.token.toLowerCase()), `AGENTS token ${a.token} is not named in the guide`);
    for (const u of a.ranges ?? []) ok(f, /^https:\/\//.test(u), `${a.token}: range file must be an https URL`);
  }
}

async function checkAiReferrals() {
  const f = "ai-referrals.mjs";
  const m = await imp(f);
  eq(f, m.classifyVisit({ medium: "ai-assistant" }).channel, "AI Assistant", "GA medium");
  eq(f, m.classifyVisit({ referrer: "-", landingUrl: "https://www.example.com/p?utm_source=chatgpt.com" }).assistant, "ChatGPT", "ChatGPT UTM");
  eq(f, m.classifyVisit({ referrer: "https://www.google.com/" }).channel, "Organic Search (Google)", "Google origin referrer");
  eq(f, m.classifyVisit({ referrer: "https://www.google.co.uk/" }).channel, "Organic Search (Google)", "Google country-domain referrer");
  eq(f, m.classifyVisit({ referrer: "google.de" }).channel, "Organic Search (Google)", "bare google.<tld> referrer");
  const gem = m.classifyVisit({ referrer: "https://gemini.google.com/" });
  eq(f, [gem.channel, gem.candidate], ["Referral", true], "gemini.google.com is a candidate, not Organic Search");
  eq(f, m.classifyVisit({ referrer: "https://notebooklm.google.com/" }).channel, "Referral", "notebooklm.google.com is not Organic Search");
  eq(f, m.classifyVisit({ referrer: "https://docs.google.com/document/d/x" }).channel, "Referral", "docs.google.com is not Organic Search");
  eq(f, m.classifyVisit({ referrer: "" }).channel, "Direct / unknown", "empty referrer");
  eq(f, m.classifyVisit({ referrer: "https://news.example.com/x" }).channel, "Referral", "ordinary referral");
  eq(f, m.classifyVisit({ referrer: "https://chat.perplexity-like.example.com/" }).candidate, true, "name hint flags a candidate");
  eq(f, m.classifyVisit({ referrer: "https://assistant.example.com/" }, new Set(["assistant.example.com"])).channel, "AI Assistant", "confirmed host");
  ok(f, m.CONFIRMED_AI_REFERRER_HOSTS.size === 0 || [...m.CONFIRMED_AI_REFERRER_HOSTS].every((h) => /^[a-z0-9.-]+$/.test(h)), "confirmed hosts must be bare hostnames");
  ok(f, m.gaChannelRecipe().includes("ai-assistant"), "GA recipe must use the ai-assistant medium");
}

async function checkRawHtml() {
  const f = "raw-html-check.mjs";
  const m = await imp(f);
  const csr = '<html><head><script type="application/ld+json">{"@type":"Product","name":"Trail Tent"}</script><script>window.D={"name":"Trail Tent waterproof"}</script></head><body><div id="root"></div></body></html>';
  const r1 = m.analyzeHtml(csr, {}, ["Trail Tent waterproof", "free shipping"]);
  eq(f, r1.phrases.map((p) => p.where), ["script-data", "absent"], "phrase location in a client-rendered page");
  eq(f, r1.jsonLd, { blocks: 1, invalid: 0 }, "JSON-LD count");
  const ssr = '<html><head><meta name="robots" content="nosnippet"><!-- <meta name="robots" content="noindex"> --><link rel="alternate" type="text/markdown" href="/p.md"><link rel="describedby" href="/llms.txt"><script type="application/ld+json">{bad json</script></head><body><p>Trail Tent waterproof</p><div data-nosnippet>x</div></body></html>';
  const r2 = m.analyzeHtml(ssr, { "x-robots-tag": "max-snippet:50" }, ["Trail Tent waterproof"]);
  eq(f, r2.phrases[0].where, "text", "phrase in server-rendered text");
  eq(f, r2.robots.rules, ["nosnippet", "max-snippet:50"], "robots rules from meta + header, comments ignored");
  eq(f, r2.dataNosnippetBlocks, 1, "data-nosnippet count");
  eq(f, [r2.markdownAlternate, r2.describedBy], [true, true], "llms.txt v2 link relations");
  eq(f, r2.jsonLd.invalid, 1, "invalid JSON-LD detected");
  eq(f, m.analyzeHtml("a".repeat(m.GOOGLEBOT_LIMIT_BYTES + 1)).overGooglebotLimit, true, "2MB limit flag");
  const ns = m.analyzeHtml('<html><body><noscript><p>Trail Tent price</p></noscript><div id="root"></div><script>window.D="Trail Tent stock"</script></body></html>', {}, ["Trail Tent price", "Trail Tent stock"]);
  eq(f, ns.phrases.map((p) => p.where), ["noscript", "script-data"], "phrase only in <noscript> is in the raw HTML, reported as noscript");
  const ua = m.analyzeHtml("<p>x</p>", { "x-robots-tag": "googlebot: nosnippet\notherbot: noindex, nofollow" });
  eq(f, [ua.robots.rules, ua.robots.otherAgents], [["nosnippet"], ["otherbot: noindex", "otherbot: nofollow"]], "X-Robots-Tag user-agent prefix: googlebot applies, others don't");
  ok(f, ua.robots.effects.some((e) => e.startsWith("nosnippet")), "X-Robots-Tag 'googlebot: nosnippet' must yield the nosnippet effect");
  eq(f, m.analyzeHtml("<p>x</p>", { "x-robots-tag": "googlebot: max-snippet:20, otherbot: noindex" }).robots.rules, ["max-snippet:20"], "joined X-Robots-Tag headers keep each scope");
  eq(f, m.analyzeHtml("<p>x</p>", { "x-robots-tag": "unavailable_after: 25 Jun 2010 15:00:00 PST" }).robots.otherAgents, [], "valued rules are not read as user agents");
  eq(f, m.analyzeHtml("<head><meta name=robots content=noindex><meta content='nosnippet' name='googlebot'/></head>").robots.rules, ["noindex", "nosnippet"], "robots meta with unquoted or reordered attributes");
  eq(f, m.analyzeHtml('<head><meta name="robots-extra" content="noindex"></head>').robots.rules, [], "other meta names are not robots rules");
}

const SAMPLES = [
  ["robots.txt", checkRobots],
  ["ai-snippet-controls.html", checkSnippetControls],
  ["llms.txt", checkLlmsTxt],
  ["verify-ai-crawlers.mjs", checkVerifyAiCrawlers],
  ["ai-referrals.mjs", checkAiReferrals],
  ["raw-html-check.mjs", checkRawHtml],
];
for (const [file, fn] of SAMPLES) {
  if (!existsSync(S(file))) { err(file, "sample file missing"); continue; }
  checkHeader(file);
  try { await fn(); } catch (e) { err(file, `check threw: ${e.stack ?? e}`); }
}
for (const s of index.samples ?? []) {
  const name = s.file.replace(/^code_samples\//, "");
  ok(name, SAMPLES.some(([f]) => f === name), `in index.json samples[] but has no check in validate-samples.mjs`);
}
if (errors) { console.error(`\n✗ ${errors} sample validation error(s).`); process.exit(1); }
console.log(`✓ all ${SAMPLES.length} samples pass (${checks} checks: structure, headers, and offline unit checks).`);
