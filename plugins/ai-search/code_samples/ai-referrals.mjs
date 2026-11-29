#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// Sample: ai-referrals.mjs — classify visits that came from AI assistants, and
//         build the Google Analytics custom channel rule for the ones GA misses
// Guide section: #s6 (measuring AI referrals)
// Thesis: use only signals that are documented. GA puts a session in its "AI
//         Assistant" channel when the medium is exactly "ai-assistant", which GA
//         sets when the referrer matches its own (unpublished) list. ChatGPT added
//         utm_source=chatgpt.com to referral URLs (archived OpenAI doc). Google
//         Search sends an origin-only referrer, and GA counts AI Overviews / AI
//         Mode clicks as Organic Search, so those can't be split out by referrer.
//         No vendor publishes its assistant's referrer hostnames, so the host list
//         below starts EMPTY: fill it from hosts you have confirmed in your own
//         referral data. Assistant names are used only to flag candidates.
// Usage:
//   node code_samples/ai-referrals.mjs referrers.txt [--recipe]
//     referrers.txt: one visit per line — "referrer" or
//     "referrer<TAB>landing URL" or "referrer<TAB>landing URL<TAB>GA medium";
//     a bare hostname works as the referrer.
//   --recipe prints the GA custom channel group rule for CONFIRMED_AI_REFERRER_HOSTS.
// Sources (verified November 2026):
//   [support-google3]    https://support.google.com/analytics/answer/9756891
//   [support-google4]    https://support.google.com/analytics/answer/9164320
//   [web-archive]        https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
//   [developers-google16] https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic
//   [blog-cloudflare3]   https://blog.cloudflare.com/ai-search-crawl-refer-ratio-on-radar/
// Requirements: Node.js 20 or later. No dependencies.
// Verification: classifyVisit() is unit-checked offline in CI by
//   scripts/validate-samples.mjs against the documented cases (GA medium,
//   ChatGPT UTM, Google origin referrer incl. a country domain, empty referrer,
//   confirmed host, name-hint candidate, and google.* subdomains that are not
//   Search hosts). The CLI was run by hand on Node 22.22.0 on 2026-11-27
//   against a synthetic referrer list (including google.* subdomains). Not
//   tested against a live GA property; the recipe is a rule to enter in GA's
//   UI, not an API call.
// FRESHNESS: verified November 2026. GA's channel and OpenAI's UTM behaviour are
//   both 2026 changes (the UTM doc is already archived-only); re-check the
//   sources after about 3 months, and before trusting the UTM rule.
// ─────────────────────────────────────────────────────────────────────────────

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// GA sets this medium (and campaign "(ai-assistant)") for referrers on its list. [support-google3]
export const GA_AI_MEDIUM = "ai-assistant";

// ChatGPT's referral tag — documented in OpenAI's Atlas-era FAQ, which now
// redirects away; survives in the October 2026 archive. [web-archive]
export const CHATGPT_UTM_SOURCE = "chatgpt.com";

// Referrer hosts YOU have confirmed in your own data. Empty on purpose: no vendor
// publishes the hostnames its assistant sends, and GA doesn't publish the list
// behind its AI Assistant channel (GUIDE #s6, Gaps).
export const CONFIRMED_AI_REFERRER_HOSTS = new Set([]);

// Assistant names GA uses as examples (ChatGPT, Gemini, Deepseek, Copilot, Grok;
// Claude in its announcement) [support-google3] [support-google4], plus
// Perplexity. Used ONLY to flag hosts for review — never to classify a visit.
export const ASSISTANT_NAME_HINTS = ["chatgpt", "gemini", "deepseek", "copilot", "grok", "claude", "perplexity"];

// Google Search's referrer is origin-only, e.g. https://www.google.com/. [developers-google16]
// Anchored to google.<tld> and www.google.<tld> only: other google.* subdomains
// are not Search hosts and must not be filed as Organic Search.
const GOOGLE_SEARCH_HOST = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/;

function hostOf(ref) {
  const s = String(ref ?? "").trim();
  if (!s || s === "-" || s === "(direct)") return "";
  try { return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`).hostname.toLowerCase(); }
  catch { return ""; }
}

function utmSource(landingUrl) {
  try { return new URL(String(landingUrl)).searchParams.get("utm_source") ?? ""; } catch { return ""; }
}

/**
 * Classify one visit. Rules run in this order; the first match wins.
 * -> { channel, rule, assistant?, candidate?, note? }
 */
export function classifyVisit({ referrer = "", landingUrl = "", medium = "" } = {}, confirmedHosts = CONFIRMED_AI_REFERRER_HOSTS) {
  if (String(medium).trim() === GA_AI_MEDIUM)
    return { channel: "AI Assistant", rule: "GA medium exactly ai-assistant" };
  if (utmSource(landingUrl).toLowerCase() === CHATGPT_UTM_SOURCE)
    return { channel: "AI Assistant", assistant: "ChatGPT", rule: "utm_source=chatgpt.com", note: "documented only in an archived OpenAI FAQ" };
  const host = hostOf(referrer);
  if (host && confirmedHosts.has(host))
    return { channel: "AI Assistant", rule: `confirmed host ${host}` };
  if (!host)
    return { channel: "Direct / unknown", rule: "no referrer", note: "native apps may send no Referer (Cloudflare reports this for Claude's app)" };
  // Name hints run before the Google rule, so an assistant-named host is never
  // filed as Organic Search.
  if (ASSISTANT_NAME_HINTS.some((n) => host.includes(n)))
    return { channel: "Referral", rule: `host ${host}`, candidate: true, note: "name looks like an AI assistant: confirm, then add to CONFIRMED_AI_REFERRER_HOSTS" };
  if (GOOGLE_SEARCH_HOST.test(host))
    return { channel: "Organic Search (Google)", rule: "origin-only Google referrer", note: "AI Overviews / AI Mode clicks are inside this and can't be split by referrer; GA counts them as Organic Search" };
  return { channel: "Referral", rule: `host ${host}` };
}

/** The GA custom channel group rule to enter in GA's UI. [support-google3] */
export function gaChannelRecipe(confirmedHosts = CONFIRMED_AI_REFERRER_HOSTS) {
  const esc = (h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const hosts = [...confirmedHosts];
  return [
    "GA default channel groups can't be edited; create a custom channel group. [support-google3]",
    'Channel "AI Assistant (custom)" — match ANY of:',
    `  1. medium exactly matches "${GA_AI_MEDIUM}"          (what GA's own channel uses)`,
    `  2. source exactly matches "${CHATGPT_UTM_SOURCE}"           (ChatGPT's utm_source; archived doc)`,
    hosts.length
      ? `  3. source matches regex ^(${hosts.map(esc).join("|")})$`
      : "  3. (no confirmed hosts yet — add them to CONFIRMED_AI_REFERRER_HOSTS first)",
    "Clicks from Google's AI Overviews and AI Mode stay in Organic Search either way.",
  ].join("\n");
}

function main(argv) {
  const files = argv.filter((a) => !a.startsWith("--"));
  if (!files.length) { console.log("usage: node ai-referrals.mjs <referrers.txt> [--recipe]"); process.exit(2); }
  const counts = new Map();
  const candidates = new Map();
  for (const f of files) {
    for (const line of readFileSync(f, "utf8").split(/\r?\n/)) {
      if (!line.trim()) continue;
      const [referrer, landingUrl = "", medium = ""] = line.split("\t");
      const c = classifyVisit({ referrer, landingUrl, medium });
      const key = c.assistant ? `${c.channel} — ${c.assistant}` : c.channel;
      counts.set(key, (counts.get(key) ?? 0) + 1);
      if (c.candidate) { const h = hostOf(referrer); candidates.set(h, (candidates.get(h) ?? 0) + 1); }
    }
  }
  console.log("visits by channel:");
  for (const [k, n] of [...counts].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(7)}  ${k}`);
  if (candidates.size) {
    console.log("\nAI-assistant candidates (review each, then add confirmed hosts to CONFIRMED_AI_REFERRER_HOSTS):");
    for (const [h, n] of [...candidates].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(7)}  ${h}`);
  }
  if (argv.includes("--recipe")) console.log(`\n${gaChannelRecipe()}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
