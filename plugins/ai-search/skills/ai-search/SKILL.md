---
name: ai-search
description: >-
  Cited, primary-source guidance on how AI crawlers, AI search features and AI assistants find,
  use and cite websites, and how a site controls that: AI bot user agents and robots.txt tokens
  (GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, Google-Extended, Applebot-Extended,
  PerplexityBot, CCBot and others), blocking AI training, Google AI Overviews and AI Mode
  eligibility and opt-outs, how ChatGPT, Claude, Perplexity, Copilot and Gemini cite sources,
  llms.txt and AI-preference standards, JavaScript rendering by AI crawlers, GEO/AEO claims, AI
  referral tracking and verifying AI bots in server logs.
when_to_use: >-
  Use for any question about how AI crawlers, AI search or AI assistants find, use and cite a site's
  content, or how its owner controls that, including a short factual one that seems easy to answer
  from memory: what a bot or user-agent token is called and does, which robots.txt rule, token or
  meta tag controls which use, or what a vendor documents. Also use when writing a robots.txt for AI
  bots, deciding whether to block AI crawlers, advising on AI search visibility, GEO, AEO or
  llms.txt, tracking ChatGPT or AI-assistant traffic in Google Analytics or Search Console, or
  checking whether a bot in the logs is real. Answer from this reference and cite vendor docs, not
  memory, even when no one asks for sources: bot names, tokens and policies change monthly.
---

# AI Search Visibility — cited reference

A fact-checked reference that makes you answer AI-search and AI-crawler questions from the
vendors' own documentation, not model memory: **every claim traces to a primary source** (OpenAI,
Anthropic, Google, Apple, Microsoft, Perplexity, Meta, Amazon, Common Crawl, Cloudflare, RFC 9309,
IETF drafts, W3C, EU law). It is built from 178 claims that survived 3-vote adversarial
verification, across 90 sources. **Don't dump the whole guide into context — route to the one
relevant section and read only that.**

## How to use it

1. **Route first.** Read the navigation manifest — it pre-joins each guide section (stable ids
   `#s0`…`#s6`) to its code samples and source keys:

   `${CLAUDE_PLUGIN_ROOT}/index.json`

   Pick the section whose `title` matches the task; note its `lines` range, `samples` and `sources`.

   | id | section | use it for |
   |----|---------|-----------|
   | `#s0` | The AI crawler landscape | which bot is which: training vs search vs user-triggered fetchers, per vendor; control tokens (Google-Extended, Applebot-Extended); who honors robots.txt; how each vendor lets you verify its traffic |
   | `#s1` | Controlling AI access | robots.txt for AI bots (RFC 9309 group rules), training opt-outs, Google's nosnippet / max-snippet / Search Console generative AI control, Anthropic and Microsoft controls, Cloudflare AI Crawl Control and pay per crawl, EU TDM opt-out and TDMRep |
   | `#s2` | Google AI Overviews & AI Mode | eligibility, grounding and query fan-out, what not to do (per-query pages, special schema, llms.txt), controls and Search Console reporting, rollout dates |
   | `#s3` | How ChatGPT, Claude, Perplexity and Copilot find and cite sources | getting into ChatGPT search, Claude, Perplexity, Copilot (Bing) and Gemini grounding; citation rules; publisher programs; Bing AI Performance and IndexNow |
   | `#s4` | llms.txt & emerging standards | llms.txt format, v2 and adoption status; IETF aipref; the shared `__usage_ai-training` token and who supports it when; RSL, Content Signals, TDMRep |
   | `#s5` | What AI systems read: rendering, structured data & content | JavaScript rendering by AI crawlers, Googlebot's 2MB limit, structured data, content guidance, "AEO/GEO" claims and what the GEO paper actually measured |
   | `#s6` | Measuring AI referrals & crawler activity | GA's AI Assistant channel, ChatGPT's UTM tag, Search Console's Generative AI report, Bing AI Performance, verifying bots in logs by IP file or reverse DNS, crawl-to-refer ratios |

2. **Read just that section** (use the `lines` range — do not load the whole file):

   `${CLAUDE_PLUGIN_ROOT}/docs/GUIDE.md`

   Each section is self-contained: principle → practices → inline citation keys → **Gaps** (what
   no primary source covers — say so rather than filling it in) → a `→ Code:` pointer.

3. **Open the sample** the section points to, under `${CLAUDE_PLUGIN_ROOT}/code_samples/`
   (`robots.txt`, `ai-snippet-controls.html`, `llms.txt`, `verify-ai-crawlers.mjs`,
   `ai-referrals.mjs`, `raw-html-check.mjs`; the scripts need only Node.js 20+).

4. **For provenance**, resolve a citation key (e.g. `[developers-google1]`) via
   `${CLAUDE_PLUGIN_ROOT}/raw_outputs/sources/INDEX.md`, which maps it to the fetched source text in
   `raw_outputs/sources/source-NN.md` and its URL.

5. **Only when provenance is in question** (a claim is disputed, or you need the exact wording),
   load the claims ledger: `${CLAUDE_PLUGIN_ROOT}/raw_outputs/claims/verified-claims.json` — about
   190 KB; each survivor carries its verbatim supporting quote and its 3-skeptic vote, and the
   dropped claims are kept with the reasons they were refuted. Don't load
   `raw_outputs/synthesis/findings-digest.md` (about 135 KB) for facts: only its numbered
   "Confirmed findings" entries are verified, and its Summary and Caveats paragraphs are
   unverified researcher notes. Open it only to trace how a section was written.

For fast "what should I do here?" decisions, jump to the **Quick decision cheat-sheet** and **Top
anti-patterns** (which include the common myths the sources correct) near the end of the guide.

## Verify on use — the freshness rule (important)

This reference is a snapshot, **verified November 2026**, of a field that changes monthly. Treat it
as an expert who keeps their sources open, not as gospel:

- **Before you rely on any claim tagged `RECENT CHANGE`, any dated statement, or anything announced
  but not yet in effect** (the shared `__usage_ai-training` signal, Microsoft's 2027 preferences),
  WebFetch the cited source URL (in the guide's Sources bibliography, or
  `raw_outputs/sources/INDEX.md`) and confirm it still says what the guide claims.
- **Treat the snapshot as stale after about 3 months** (compare today's date to `generated` in
  `index.json` and the "verified as of" line in the guide). Past that, re-check the section you are
  about to act on before giving a firm recommendation.
- **Always re-check crawler names, robots.txt tokens and vendor policies** against the vendor's page
  before a firm recommendation — even inside the 3 months. Vendors add bots and change what a token
  controls without notice.
- The samples carry their own `FRESHNESS:` line and source URLs in the header — re-check those before
  pasting a sample into production. `verify-ai-crawlers.mjs` fetches the vendors' IP files live, but
  its table of agents is a snapshot.
- Medium-confidence and secondary items are labeled in the guide (the Vercel/MERJ rendering study,
  Cloudflare Radar ratios, the archived ChatGPT UTM statement, Cloudflare's conflicting defaults);
  confirm before quoting them as fact.
- Where the guide lists a **Gap**, don't fill it from memory; say the sources don't cover it.

When you do verify and the source has changed, prefer the live source and say so.

## Fallback if the bundled files aren't reachable

Fetch the same files from the public repo with WebFetch instead:

- Manifest: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/ai-search/index.json`
- Guide: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/ai-search/docs/GUIDE.md`
- Samples: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/ai-search/code_samples/README.md`
- Source index: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/ai-search/raw_outputs/sources/INDEX.md`
- Claims ledger (heavy): `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/ai-search/raw_outputs/claims/verified-claims.json`
