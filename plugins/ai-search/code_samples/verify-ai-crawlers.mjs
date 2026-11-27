#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Sample: verify-ai-crawlers.mjs — find AI crawlers in server logs and check
//         that each one is who its user agent says it is
// Guide sections: #s0 (AI crawler landscape), #s6 (measuring crawler activity)
// Thesis: a user-agent string proves nothing — others falsely identify as CCBot,
//         and anyone can send Claude-Agent. Count AI agents by token, then verify
//         each IP the way its vendor documents: its published IP-range file, or
//         reverse DNS into the vendor's domain plus a forward lookup back to the
//         same IP. Agents with no documented method are reported as
//         "unverifiable", never as genuine. Google-Extended never appears in
//         logs: it is a robots.txt token with no user agent of its own.
// Usage:
//   node code_samples/verify-ai-crawlers.mjs access.log [more.log ...] [--no-network] [--json]
//   cat access.log | node code_samples/verify-ai-crawlers.mjs -
// Input: one request per line, client IP as the first field and the user agent as
//   the LAST double-quoted field (Apache/nginx "combined" format). Behind a proxy
//   or CDN, log the real client IP first or every check will fail.
// Sources (verified November 2026):
//   [platform-openai]   https://platform.openai.com/docs/bots
//   [support-claude]    https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
//   [support-claude2]   https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf
//   [developers-google2] https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
//   [developers-google3] https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
//   [developers-google] https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
//   [support-apple]     https://support.apple.com/en-us/119829
//   [docs-perplexity1]  https://docs.perplexity.ai/guides/bots
//   [blogs-bing4]       https://blogs.bing.com/webmaster/2012/8/How-to-Verify-that-Bingbot-is-Bingbot/
//   [commoncrawl]       https://commoncrawl.org/ccbot
//   [commoncrawl1]      https://commoncrawl.org/faq
//   [commoncrawl2]      https://commoncrawl.org/about
//   [developers-facebook] https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
//   [developer-amazon]  https://developer.amazon.com/docs/amazonbot/amazonbot
// Requirements: Node.js 20 or later (global fetch, node:dns/promises). No dependencies.
// Verification: the pure functions (log parsing, token matching, IPv4/IPv6 CIDR
//   matching, range-file parsing, including scoping a shared file to one agent
//   in JSON and TOML-style text and failing closed when the scope isn't found)
//   are unit-checked offline in CI by scripts/validate-samples.mjs. The script
//   was also executed by hand on Node 22.22.0 on 2026-11-27 with live lookups:
//   all nine range files in AGENTS were fetched and parsed; IPs taken from them
//   verified for GPTBot, ClaudeBot, Claude-Agent, PerplexityBot and CCBot (IPv4
//   and IPv6); a Googlebot IP verified by reverse DNS plus forward confirmation;
//   spoofed GPTBot, Googlebot and ChatGPT-User lines from documentation IP
//   ranges were reported FAILED. After the scoping change, the Claude-Agent
//   path was re-run live the same day: a listed IP verified, an unlisted one
//   FAILED, and an unknown scope came back unverifiable. It has not been run on
//   production logs, and the Apple and Bing reverse-DNS paths were not exercised.
//   Meta-WebIndexer was added later the same day from Meta's documented log
//   strings: its token matching is unit-checked offline only, and it has no
//   network path (no Meta verification method is documented).
// FRESHNESS: verified November 2026. Vendors add bots, rename tokens and move
//   IP files; treat the AGENTS table as stale after about 3 months and re-check
//   it against the sources above before trusting a FAILED verdict.
// ─────────────────────────────────────────────────────────────────────────────

import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { reverse, lookup } from "node:dns/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const GOOGLE_DOMAINS = ["googlebot.com", "google.com", "googleusercontent.com"]; // [developers-google2]
const ANTHROPIC_IPS = "https://claude.com/crawling/bots.json"; // [support-claude]

// purpose: training | search | user (user-triggered fetch) | mixed (training or
//   indexing) | dataset (crawls for a free web dataset; blocking it is not a training
//   opt-out) | other | unknown
// ranges: published IP-range files; rdns: domains a reverse lookup must end in.
export const AGENTS = [
  // OpenAI publishes one IP file per bot under openai.com. [platform-openai]
  { token: "GPTBot", vendor: "OpenAI", purpose: "training", ranges: ["https://openai.com/gptbot.json"] },
  { token: "OAI-SearchBot", vendor: "OpenAI", purpose: "search", ranges: ["https://openai.com/searchbot.json"] },
  { token: "ChatGPT-User", vendor: "OpenAI", purpose: "user", ranges: ["https://openai.com/chatgpt-user.json"] },
  { token: "OAI-AdsBot", vendor: "OpenAI", purpose: "other", ranges: ["https://openai.com/adsbot.json"] },
  // Anthropic: a source IP on its published list comes from Anthropic. [support-claude]
  { token: "ClaudeBot", vendor: "Anthropic", purpose: "training", ranges: [ANTHROPIC_IPS] },
  { token: "Claude-SearchBot", vendor: "Anthropic", purpose: "search", ranges: [ANTHROPIC_IPS] },
  { token: "Claude-User", vendor: "Anthropic", purpose: "user", ranges: [ANTHROPIC_IPS] },
  // Hosted browsers add Claude-Agent to a normal browser UA; IPs listed under
  // Claude-Agent in this file. [support-claude2] `scope` makes collectCidrs()
  // take only the entries under that name, and fail closed if it finds none.
  { token: "Claude-Agent", vendor: "Anthropic", purpose: "user", ranges: ["https://claude.com/.well-known/sail"], scope: "Claude-Agent" },
  // Google: reverse DNS into these domains + forward confirm. [developers-google2]
  // (Google-Agent's IPs are also listed in user-triggered-agents.json. [developers-google3])
  { token: "Googlebot", vendor: "Google", purpose: "search", rdns: GOOGLE_DOMAINS },
  { token: "Google-Agent", vendor: "Google", purpose: "user", rdns: GOOGLE_DOMAINS },
  // Apple: reverse DNS in applebot.apple.com (a CIDR JSON file also exists). [support-apple]
  { token: "Applebot", vendor: "Apple", purpose: "search", rdns: ["applebot.apple.com"] },
  // Perplexity publishes both files. [docs-perplexity1]
  { token: "PerplexityBot", vendor: "Perplexity", purpose: "search", ranges: ["https://www.perplexity.ai/perplexitybot.json"] },
  { token: "Perplexity-User", vendor: "Perplexity", purpose: "user", ranges: ["https://www.perplexity.ai/perplexity-user.json"] },
  // Bingbot: reverse DNS ending in search.msn.com + forward confirm. [blogs-bing4]
  { token: "bingbot", vendor: "Microsoft", purpose: "search", rdns: ["search.msn.com"] },
  // Common Crawl: IP JSON, and reverse DNS (not over IPv6). [commoncrawl]
  // Purpose "dataset", not "training": Common Crawl states its purpose as a free
  // copy of the Internet for research and analysis [commoncrawl1], and says its
  // data, typically after third parties filter and process it, has been a primary
  // training data source for many LLMs [commoncrawl2]. It doesn't present blocking
  // CCBot as a training opt-out; the training is done by third parties.
  { token: "CCBot", vendor: "Common Crawl", purpose: "dataset", ranges: ["https://index.commoncrawl.org/ccbot.json"], rdns: ["crawl.commoncrawl.org"], rdnsIPv4Only: true },
  // No verification method in the verified claims — reported as unverifiable.
  { token: "Meta-ExternalAgent", vendor: "Meta", purpose: "mixed", note: "no documented verification method" }, // [developers-facebook]
  { token: "Meta-ExternalFetcher", vendor: "Meta", purpose: "user", note: "no documented verification method" },
  // Meta-WebIndexer improves Meta AI search results. Meta says its log UA looks
  // like "meta-webindexer/1.1 (+/documentation/sharing/webmasters/web-crawlers)"
  // or plain "meta-webindexer/1.1", so the token matches that prefix whatever
  // follows it. Like Meta's other agents, no verification method. [developers-facebook]
  { token: "Meta-WebIndexer", vendor: "Meta", purpose: "search", note: "no documented verification method" },
  { token: "Amazonbot", vendor: "Amazon", purpose: "training", note: "verification not covered by a verified claim" }, // [developer-amazon]
  { token: "Amzn-SearchBot", vendor: "Amazon", purpose: "search", note: "verification not covered by a verified claim" },
  { token: "Amzn-User", vendor: "Amazon", purpose: "user", note: "verification not covered by a verified claim" },
  { token: "Bytespider", vendor: "ByteDance", purpose: "unknown", note: "no official documentation could be fetched" },
];

// ── IP parsing and CIDR matching (IPv4 + IPv6, BigInt) ───────────────────────
function ipv4ToBigInt(s) {
  const parts = s.split(".");
  if (parts.length !== 4) return null;
  let n = 0n;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p) || Number(p) > 255) return null;
    n = (n << 8n) | BigInt(Number(p));
  }
  return n;
}

function ipv6ToBigInt(input) {
  let s = input.toLowerCase().split("%")[0];
  const lastColon = s.lastIndexOf(":");
  if (lastColon >= 0 && s.slice(lastColon + 1).includes(".")) {
    const v4 = ipv4ToBigInt(s.slice(lastColon + 1));
    if (v4 === null) return null;
    s = `${s.slice(0, lastColon + 1)}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  let groups = head;
  if (halves.length === 2) {
    const fill = 8 - head.length - tail.length;
    if (fill < 1) return null;
    groups = [...head, ...Array(fill).fill("0"), ...tail];
  }
  if (groups.length !== 8) return null;
  let n = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    n = (n << 16n) | BigInt(parseInt(g, 16));
  }
  return n;
}

/** Parse an IP string to { v: 4|6, n: BigInt }; IPv4-mapped IPv6 becomes IPv4. */
export function parseIp(raw) {
  const s = String(raw ?? "").trim().replace(/^\[|\]$/g, "");
  if (!s) return null;
  if (s.includes(":")) {
    const n = ipv6ToBigInt(s);
    if (n === null) return null;
    if (n >> 32n === 0xffffn) return { v: 4, n: n & 0xffffffffn };
    return { v: 6, n };
  }
  const n = ipv4ToBigInt(s);
  return n === null ? null : { v: 4, n };
}

/** True when ip (string) falls inside cidr ("a.b.c.d/len", "x::/len", or a bare IP). */
export function ipInCidr(ip, cidr) {
  const [addr, lenRaw] = String(cidr).split("/");
  const a = parseIp(ip), net = parseIp(addr);
  if (!a || !net || a.v !== net.v) return false;
  const bits = a.v === 4 ? 32 : 128;
  const len = lenRaw === undefined ? bits : Number(lenRaw);
  if (!Number.isInteger(len) || len < 0 || len > bits) return false;
  const shift = BigInt(bits - len);
  return a.n >> shift === net.n >> shift;
}

const CIDR_RE = /^(?:\d{1,3}(?:\.\d{1,3}){3}|[0-9a-fA-F:]*:[0-9a-fA-F:.]*)(?:\/\d{1,3})?$/;
const isCidr = (s) => CIDR_RE.test(s) && !!parseIp(s.split("/")[0]);

/** Quoted IPs and bare CIDRs in a piece of non-JSON text. */
const cidrsInText = (text) => [
  ...[...String(text).matchAll(/["']([0-9a-fA-F.:]+(?:\/\d{1,3})?)["']/g)].map((m) => m[1]),
  ...[...String(text).matchAll(/[0-9a-fA-F.:]+\/\d{1,3}/g)].map((m) => m[0]),
].filter(isCidr);

// ── TOML-style text, just enough to scope a range file ──────────────────────
/** A line with any "#" comment (outside quotes) removed, and its net [ ] depth. */
function scanLine(line) {
  let quote = null, depth = 0, out = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\" && quote === '"') { out += c + (line[++i] ?? ""); continue; }
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "#") break;
    else if (c === "[") depth++;
    else if (c === "]") depth--;
    out += c;
  }
  return { text: out, depth };
}
/** "agents.\"Claude-Agent\"" -> ["agents", "claude-agent"] (lower-cased). */
const keyPath = (k) => [...k.matchAll(/"([^"]*)"|'([^']*)'|([^.\s"']+)/g)].map((m) => (m[1] ?? m[2] ?? m[3]).toLowerCase());
const quotedStrings = (v) => [...String(v).matchAll(/"([^"]*)"|'([^']*)'/g)].map((m) => m[1] ?? m[2]);

/** Split TOML-style text into tables (single- or double-bracket headers), each a list of key = value entries. */
function tomlTables(text) {
  const tables = [{ path: [], entries: [] }]; // the first is the root, before any header
  let open = 0; // [ ] depth of a value that runs over several lines
  for (const raw of String(text).split(/\r?\n/)) {
    const { text: line, depth } = scanLine(raw);
    if (open > 0) { tables.at(-1).entries.at(-1).value += `\n${line}`; open += depth; continue; }
    const t = line.trim();
    if (!t) continue;
    const header = t.match(/^\[\[?([^[\]]+)\]\]?$/);
    if (header) { tables.push({ path: keyPath(header[1]), entries: [] }); continue; }
    const kv = t.match(/^((?:"[^"]*"|'[^']*'|[^="'])+?)\s*=\s*([\s\S]*)$/);
    if (!kv) continue;
    tables.at(-1).entries.push({ key: keyPath(kv[1]), value: kv[2] });
    open = Math.max(0, depth);
  }
  for (const tbl of tables) tbl.name = quotedStrings(tbl.entries.find((e) => e.key.join(".") === "name")?.value ?? "")[0]?.toLowerCase();
  return tables;
}

/**
 * Pull the CIDR / IP strings out of a range file's text.
 *
 * Without `scope`, every IP in the file is used: the file is dedicated to the
 * agents that point at it. With `scope` (an agent whose IPs are "listed under"
 * its name in a shared file), only entries that belong to that scope are used,
 * whatever the format, matched case-insensitively:
 *   - JSON: the value of a key named `scope`, or an object whose "name" is `scope`;
 *   - TOML-style text: a table whose header path includes `scope` (e.g. agents.Claude-Agent),
 *     a table whose name = `scope`, or a key named `scope`.
 * In either format, a scoped entry's "prefix_sets" list pulls in the entries of
 * that name. (Anthropic's sail file was TOML when checked on 2026-11-27: a
 * services table named Claude-Agent pointing by name at the prefix_sets
 * table that holds the IPs.) If nothing in the file belongs to `scope`, the
 * result is empty and the caller fails closed: no IP from the file is trusted.
 */
export function collectCidrs(text, scope) {
  const out = new Set();
  const walk = (node) => {
    if (typeof node === "string") { if (isCidr(node.trim())) out.add(node.trim()); return; }
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node && typeof node === "object") Object.values(node).forEach(walk);
  };
  const s = scope ? String(scope).toLowerCase() : null;
  let doc;
  try { doc = JSON.parse(text); } catch { doc = undefined; }

  if (doc !== undefined) {
    if (!s) { walk(doc); return [...out]; }
    const scoped = [];
    const named = [];
    const visit = (node) => {
      if (Array.isArray(node)) { node.forEach(visit); return; }
      if (!node || typeof node !== "object") return;
      if (typeof node.name === "string") { named.push(node); if (node.name.toLowerCase() === s) scoped.push(node); }
      for (const [k, v] of Object.entries(node)) { if (k.toLowerCase() === s) scoped.push(v); visit(v); }
    };
    visit(doc);
    for (const node of [...scoped]) {
      const refs = (Array.isArray(node?.prefix_sets) ? node.prefix_sets : []).map((r) => String(r).toLowerCase());
      for (const n of named) if (refs.includes(n.name.toLowerCase()) && !scoped.includes(n)) scoped.push(n);
    }
    scoped.forEach(walk);
    return [...out];
  }

  if (!s) { cidrsInText(text).forEach((c) => out.add(c)); return [...out]; }
  const tables = tomlTables(text);
  const picked = new Set(tables.filter((tbl) => tbl.path.includes(s) || tbl.name === s));
  const values = tables.filter((tbl) => !picked.has(tbl)).flatMap((tbl) => tbl.entries.filter((e) => e.key.includes(s)).map((e) => e.value));
  for (const tbl of [...picked]) {
    const refs = tbl.entries.filter((e) => e.key.at(-1) === "prefix_sets").flatMap((e) => quotedStrings(e.value).map((r) => r.toLowerCase()));
    for (const other of tables) if (other.name && refs.includes(other.name)) picked.add(other);
  }
  for (const tbl of picked) values.push(...tbl.entries.map((e) => e.value));
  for (const v of values) cidrsInText(v).forEach((c) => out.add(c));
  return [...out];
}

// ── Log parsing and agent matching ───────────────────────────────────────────
/** { ip, ua } from a log line, or null when the first field isn't an IP. */
export function parseLogLine(line) {
  const first = String(line).trim().split(/\s+/)[0] ?? "";
  if (!parseIp(first)) return null;
  const quoted = [...String(line).matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  return { ip: first.replace(/^\[|\]$/g, ""), ua: quoted.length ? quoted[quoted.length - 1] : "" };
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS = AGENTS.map((a) => [a, new RegExp(`(?<![A-Za-z0-9-])${escapeRe(a.token)}(?![A-Za-z0-9])`, "i")]);

/** The AGENTS entry whose token appears in the user agent, or null. */
export function matchAgent(ua) {
  for (const [agent, re] of MATCHERS) if (re.test(ua)) return agent;
  return null;
}

// ── Verification (network) ───────────────────────────────────────────────────
const rangeCache = new Map();
async function loadRanges(url, scope) {
  const key = `${url}#${scope ?? ""}`;
  if (!rangeCache.has(key)) {
    rangeCache.set(key, (async () => {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cidrs = collectCidrs(await res.text(), scope);
      if (!cidrs.length) throw new Error(scope
        ? `no IP ranges found under "${scope}"; the file could not be scoped to this agent, so none of its IPs are trusted (failing closed)`
        : "no IP ranges found in file");
      return cidrs;
    })());
  }
  return rangeCache.get(key);
}

async function checkRdns(ip, domains) {
  let names;
  try { names = await reverse(ip); } catch { return { ok: false, why: "no reverse DNS (PTR) record" }; }
  const name = names.find((n) => domains.some((d) => n === d || n.endsWith(`.${d}`)));
  if (!name) return { ok: false, why: `PTR ${names.join(", ") || "(none)"} not under ${domains.join(" / ")}` };
  let addrs;
  try { addrs = await lookup(name, { all: true }); } catch { return { ok: false, why: `forward lookup of ${name} failed` }; }
  const want = parseIp(ip);
  if (!addrs.some((a) => { const p = parseIp(a.address); return p && p.v === want.v && p.n === want.n; }))
    return { ok: false, why: `${name} does not resolve back to ${ip}` };
  return { ok: true, why: `reverse ${name}, forward-confirmed` };
}

/** -> { status: "verified" | "failed" | "unverifiable", why } */
export async function verifyIp(agent, ip, { network = true } = {}) {
  if (!agent.ranges && !agent.rdns) return { status: "unverifiable", why: agent.note ?? "no documented method" };
  if (!network) return { status: "unverifiable", why: "--no-network" };
  const reasons = [];
  let ranAny = false;
  for (const url of agent.ranges ?? []) {
    try {
      const cidrs = await loadRanges(url, agent.scope);
      ranAny = true;
      if (cidrs.some((c) => ipInCidr(ip, c))) return { status: "verified", why: `in ${url}` };
      reasons.push(`not in ${url}`);
    } catch (e) { reasons.push(`${url}: ${e.message}`); }
  }
  if (agent.rdns && !(agent.rdnsIPv4Only && parseIp(ip)?.v === 6)) {
    const r = await checkRdns(ip, agent.rdns);
    ranAny = true;
    if (r.ok) return { status: "verified", why: r.why };
    reasons.push(r.why);
  }
  return { status: ranAny ? "failed" : "unverifiable", why: reasons.join("; ") };
}

// ── CLI ───────────────────────────────────────────────────────────────────────
async function* readLines(files) {
  for (const f of files) {
    const input = f === "-" ? process.stdin : createReadStream(f);
    for await (const line of createInterface({ input, crlfDelay: Infinity })) yield line;
  }
}

async function main(argv) {
  const flags = new Set(argv.filter((a) => a.startsWith("--")));
  const files = argv.filter((a) => !a.startsWith("--"));
  if (!files.length || flags.has("--help")) {
    console.log("usage: node verify-ai-crawlers.mjs <access.log|-> [...] [--no-network] [--json]");
    process.exit(files.length ? 0 : 2);
  }
  const network = !flags.has("--no-network");
  const stats = new Map(); // token -> { agent, requests, ips: Map(ip -> count) }
  let lines = 0;
  for await (const line of readLines(files)) {
    lines++;
    const rec = parseLogLine(line);
    if (!rec) continue;
    const agent = matchAgent(rec.ua);
    if (!agent) continue;
    const s = stats.get(agent.token) ?? { agent, requests: 0, ips: new Map() };
    s.requests++;
    s.ips.set(rec.ip, (s.ips.get(rec.ip) ?? 0) + 1);
    stats.set(agent.token, s);
  }

  const results = [];
  for (const { agent, requests, ips } of stats.values()) {
    const row = { token: agent.token, vendor: agent.vendor, purpose: agent.purpose, requests, verified: [], failed: [], unverifiable: [] };
    for (const [ip, count] of ips) {
      const v = await verifyIp(agent, ip, { network });
      row[v.status].push({ ip, requests: count, why: v.why });
    }
    results.push(row);
  }
  results.sort((a, b) => b.requests - a.requests);

  if (flags.has("--json")) { console.log(JSON.stringify({ lines, agents: results }, null, 2)); return; }

  const total = results.reduce((n, r) => n + r.requests, 0);
  console.log(`${lines} log lines, ${total} requests from known AI agents\n`);
  const pad = (s, n) => String(s).padEnd(n);
  const lpad = (s, n) => String(s).padStart(n);
  console.log(`${pad("agent", 20)}${pad("vendor", 13)}${pad("purpose", 10)}${lpad("requests", 9)}${lpad("verified", 10)}${lpad("FAILED", 8)}${lpad("unverifiable", 14)}  (unique IPs)`);
  for (const r of results)
    console.log(`${pad(r.token, 20)}${pad(r.vendor, 13)}${pad(r.purpose, 10)}${lpad(r.requests, 9)}${lpad(r.verified.length, 10)}${lpad(r.failed.length, 8)}${lpad(r.unverifiable.length, 14)}`);

  const failed = results.flatMap((r) => r.failed.map((f) => ({ token: r.token, ...f })));
  if (failed.length) {
    console.log("\nFAILED — the user agent claims this crawler but the IP does not check out (treat as spoofed):");
    for (const f of failed) console.log(`  ${pad(f.token, 18)} ${pad(f.ip, 40)} ${f.requests} req  ${f.why}`);
  }
  const unver = results.filter((r) => r.unverifiable.length);
  if (unver.length) {
    console.log("\nUnverifiable (no documented method, lookups not run, or a range file that couldn't be read or scoped):");
    for (const r of unver) console.log(`  ${pad(r.token, 18)} ${r.unverifiable[0].why}`);
  }
  if (results.some((r) => r.purpose === "user"))
    console.log("\nNote: user-triggered fetchers act on a person's request; several vendors say robots.txt may not apply to them.");
  console.log("Not in logs by design: Google-Extended (a robots.txt token with no user agent of its own).");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(e); process.exit(1); });
}
