#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Sample: raw-html-check.mjs — what a crawler that doesn't run JavaScript gets
// Guide section: #s5 (what AI systems read)
// Thesis: in the only systematic study (Vercel with MERJ, December 2024), the
//         OpenAI, Anthropic, Meta, ByteDance and Perplexity crawlers it measured
//         did not render JavaScript (Gemini, via Googlebot's infrastructure, and
//         AppleBot did); content in the initial HTML — including JSON embedded in
//         it — may still be read, but client-side-rendered content can't be by
//         crawlers that don't run JavaScript. Googlebot renders, yet Google
//         still recommends server-side or pre-rendering, and reads only the first
//         2MB of a file. This fetches a page once, runs no JavaScript, and reports
//         where your key phrases are, the size against 2MB, and the controls that
//         decide what Google's AI features may show or use.
// Usage:
//   node code_samples/raw-html-check.mjs <https://url | page.html> [--expect "phrase" ...] [--json]
// Sources (verified November 2026):
//   [vercel]             https://vercel.com/blog/the-rise-of-the-ai-crawler
//   [developers-google11] https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
//   [developers-google12] https://developers.google.com/search/docs/crawling-indexing/googlebot
//   [developers-google4] https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
//   [developers-google5] https://developers.google.com/search/docs/appearance/ai-features
//   [developers-google10] https://developers.google.com/search/docs/appearance/structured-data/sd-policies
//   [llmstxt1]           https://llmstxt.org/changes.html
// Requirements: Node.js 20 or later (global fetch). No dependencies. Regex-based
//   HTML scanning — good enough for a diagnostic, not a full HTML parser.
// Verification: analyzeHtml() is unit-checked offline in CI by
//   scripts/validate-samples.mjs (phrase in text / only in <noscript> / only in
//   script data / absent, robots meta quoted and unquoted, X-Robots-Tag effects
//   with and without a user-agent prefix, JSON-LD parse, llms.txt link
//   relations, 2MB flag). The CLI was run by hand on Node 22.22.0 on 2026-11-27
//   against local HTML files and one live public URL. It does not render
//   JavaScript, so it shows what non-rendering crawlers get, not what Googlebot
//   sees after rendering.
// FRESHNESS: verified November 2026. The rendering evidence is from late 2024
//   and crawler behaviour may have changed; re-check the sources after about
//   3 months and before treating "only in script data" as safe.
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const GOOGLEBOT_LIMIT_BYTES = 2 * 1024 * 1024; // first 2MB of a supported file [developers-google12]

const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const norm = (s) => decode(s).replace(/\s+/g, " ").trim().toLowerCase();

// Rule names that carry their own "name: value", so a leading "name:" is not a user agent.
const VALUED_RULES = new Set(["max-snippet", "max-image-preview", "max-video-preview", "unavailable_after"]);

/**
 * Split X-Robots-Tag lines into rules that reach Google and rules scoped to
 * other user agents. A value may name a user agent before its rules
 * ("googlebot: nosnippet"); rules without one apply to every crawler. Header
 * syntax per [developers-google4]. When several headers arrive joined into one
 * comma-separated value (as fetch joins them), a scope carries over to the
 * rules after it until the next "agent:" prefix: pass one header per line to
 * keep them apart.
 */
function xRobotsRules(lines) {
  const google = [];
  const otherAgents = [];
  for (const line of lines) {
    let agent = null; // null: no user agent named, so the rule applies to all
    for (const part of line.split(",")) {
      let rule = part.trim();
      const m = rule.match(/^([a-z0-9_.-]+)\s*:\s*(.*)$/i);
      if (m && !VALUED_RULES.has(m[1].toLowerCase())) { agent = m[1].toLowerCase(); rule = m[2].trim(); }
      if (!rule) continue;
      if (agent === null || agent === "googlebot") google.push(rule);
      else otherAgents.push(`${agent}: ${rule.toLowerCase()}`);
    }
  }
  return { google, otherAgents };
}

function robotsRules(values, otherAgents = []) {
  const rules = values.flatMap((v) => v.split(",")).map((r) => r.trim().toLowerCase()).filter(Boolean);
  const effects = [];
  if (rules.includes("noindex")) effects.push("noindex: out of Google Search entirely, AI features included");
  if (rules.includes("nosnippet")) effects.push("nosnippet: no snippet, and not a direct input for AI Overviews / AI Mode");
  const ms = rules.find((r) => r.startsWith("max-snippet:"));
  if (ms) effects.push(`${ms}: also caps direct input for AI Overviews / AI Mode (not over separately granted permissions)`);
  return { rules, effects, otherAgents };
}

const stripTags = (s) => s
  .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ");

/**
 * Analyze raw HTML (no JavaScript run). headers: a plain object of response
 * headers (lower-case keys). phrases: strings you expect a crawler to read.
 */
export function analyzeHtml(rawHtml, headers = {}, phrases = []) {
  const bytes = Buffer.byteLength(rawHtml, "utf8");
  const html = rawHtml.replace(/<!--[\s\S]*?-->/g, " "); // commented-out markup is not live
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const jsonLd = scripts.filter((m) => /type\s*=\s*["']?application\/ld\+json/i.test(m[1]));
  const jsonLdResults = jsonLd.map((m) => { try { JSON.parse(m[2]); return true; } catch { return false; } });
  const scriptText = norm(scripts.map((m) => m[2]).join(" "));
  // <noscript> content is in the raw HTML but is not the page's visible text,
  // so it is reported as its own location.
  const noscriptText = norm(
    [...html.replace(/<script\b[\s\S]*?<\/script>/gi, " ").matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)]
      .map((m) => stripTags(m[1])).join(" "),
  );
  const visible = norm(stripTags(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " "),
  ));
  // name and content may be quoted or unquoted, in either order.
  const metaRobots = [...html.matchAll(/<meta\b[^>]*\bname\s*=\s*(["']?)(?:robots|googlebot)\1(?=[\s/>])[^>]*>/gi)]
    .map((m) => { const c = m[0].match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i); return c ? (c[1] ?? c[2] ?? c[3]) : ""; });
  const xRobots = xRobotsRules(String(headers["x-robots-tag"] ?? "").split(/\n/).filter(Boolean));
  const phrasesOut = phrases.map((p) => {
    const q = norm(p);
    const where = visible.includes(q) ? "text" : noscriptText.includes(q) ? "noscript" : scriptText.includes(q) ? "script-data" : "absent";
    return { phrase: p, where };
  });
  return {
    bytes,
    overGooglebotLimit: bytes > GOOGLEBOT_LIMIT_BYTES,
    visibleChars: visible.length,
    scriptCount: scripts.length,
    jsonLd: { blocks: jsonLd.length, invalid: jsonLdResults.filter((ok) => !ok).length },
    robots: robotsRules([...metaRobots, ...xRobots.google], xRobots.otherAgents),
    dataNosnippetBlocks: (html.match(/\sdata-nosnippet(?=[\s=>])/gi) ?? []).length,
    markdownAlternate: /<link\b[^>]*rel\s*=\s*["']alternate["'][^>]*type\s*=\s*["']text\/markdown["']/i.test(html)
      || /<link\b[^>]*type\s*=\s*["']text\/markdown["'][^>]*rel\s*=\s*["']alternate["']/i.test(html)
      || /rel="?alternate"?;\s*type="?text\/markdown/i.test(String(headers.link ?? "")),
    describedBy: /<link\b[^>]*rel\s*=\s*["']describedby["']/i.test(html) || /rel="?describedby/i.test(String(headers.link ?? "")),
    phrases: phrasesOut,
  };
}

async function load(target) {
  if (/^https?:\/\//i.test(target)) {
    const res = await fetch(target, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    const headers = Object.fromEntries([...res.headers].map(([k, v]) => [k.toLowerCase(), v]));
    return { status: res.status, headers, html: await res.text() };
  }
  return { status: "file", headers: {}, html: readFileSync(target, "utf8") };
}

async function main(argv) {
  const expect = [];
  const rest = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--expect") expect.push(argv[++i] ?? "");
    else rest.push(argv[i]);
  }
  const target = rest.find((a) => !a.startsWith("--"));
  if (!target) { console.log('usage: node raw-html-check.mjs <url|file.html> [--expect "phrase" ...] [--json]'); process.exit(2); }
  const { status, headers, html } = await load(target);
  const r = analyzeHtml(html, headers, expect);
  if (rest.includes("--json")) { console.log(JSON.stringify({ target, status, ...r }, null, 2)); return; }

  console.log(`${target}  (status ${status}, no JavaScript run)`);
  console.log(`size: ${(r.bytes / 1024).toFixed(1)} KB${r.overGooglebotLimit ? "  ⚠ over 2MB: Googlebot reads only the first 2MB" : ""}`);
  console.log(`visible text: ${r.visibleChars} chars; <script> blocks: ${r.scriptCount}`);
  if (r.visibleChars < 200 && r.scriptCount > 0)
    console.log("  ⚠ little text without JavaScript: this page may be client-rendered; the OpenAI, Anthropic, Meta, ByteDance and Perplexity crawlers in the December 2024 Vercel/MERJ study did not render JavaScript (Gemini and AppleBot did)");
  for (const p of r.phrases) {
    const label = {
      text: "in the HTML text",
      noscript: "only inside <noscript> (in the raw HTML, not visible text; the sources don't cover how AI crawlers treat it)",
      "script-data": "only inside <script> data (may be read; not visible text)",
      absent: "NOT in the raw HTML (client-rendered or missing)",
    }[p.where];
    console.log(`  "${p.phrase}": ${label}`);
  }
  console.log(`JSON-LD blocks: ${r.jsonLd.blocks}${r.jsonLd.invalid ? ` (${r.jsonLd.invalid} fail to parse)` : ""} — not required for Google's AI features; must match visible content`);
  console.log(`robots rules: ${r.robots.rules.join(", ") || "(none)"}`);
  for (const e of r.robots.effects) console.log(`  - ${e}`);
  if (r.robots.otherAgents.length) console.log(`  (X-Robots-Tag rules scoped to other user agents, not applied above: ${r.robots.otherAgents.join(", ")})`);
  console.log(`data-nosnippet blocks: ${r.dataNosnippetBlocks}`);
  console.log(`llms.txt v2 links: markdown alternate ${r.markdownAlternate ? "yes" : "no"}, describedby ${r.describedBy ? "yes" : "no"}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch((e) => { console.error(e.message); process.exit(1); });
}
