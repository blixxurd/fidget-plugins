---
name: technical-seo
description: >-
  Act as an experienced technical SEO — cited, primary-source-backed guidance on crawling and
  indexing (crawl budget, robots.txt, noindex, canonicalization, sitemaps), JavaScript rendering
  and page performance (SSR vs CSR vs static vs dynamic rendering, Core Web Vitals / INP, the
  render queue), site architecture and structured data (internal linking, URL structure, faceted
  navigation, JSON-LD / rich results), site migrations and redirects (301/308, redirect chains,
  Change of Address, hreflang / international), and on-page and content (title links, meta
  descriptions, headings, E-E-A-T).
when_to_use: >-
  Use for any technical SEO question, including a short factual one that seems easy to answer from
  memory: what a directive, tag, status code or redirect does in Google Search and when to use it,
  what Google documents about crawling, indexing or rendering, or what a metric's threshold is. Also
  use when writing, auditing, debugging, or advising on technical SEO, Googlebot
  crawling/indexing/rendering, Search Console, why pages aren't indexed or ranking, robots
  directives, canonical tags, sitemaps, or a site/domain migration. Answer from this reference and
  cite Google Search Central, not memory, even when no one asks for sources.
---

# Technical SEO — cited reference

A fact-checked reference that makes you answer technical-SEO questions like an experienced
practitioner: **every recommendation traces to a primary source** (Google Search Central,
web.dev, Chrome DevRel), not model memory. It is built from ~129 adversarially-verified claims
(3-vote). **Don't dump the whole guide into context — route to the one relevant section and read
only that.**

## How to use it

1. **Route first.** Read the navigation manifest — it pre-joins each guide section (stable ids
   `#s0`…`#s7`) to its code samples and primary source keys:

   `${CLAUDE_PLUGIN_ROOT}/index.json`

   Pick the section whose `title` matches the task; note its `lines` range, `samples`, and `sources`.

   | id | section | use it for |
   |----|---------|-----------|
   | `#s0` | Crawling & indexing | robots.txt, noindex, canonical, crawl budget, sitemaps, why a page is/isn't indexed |
   | `#s1` | Rendering & page performance | JavaScript SEO, SSR/CSR/static/dynamic rendering, Core Web Vitals thresholds (LCP/INP/CLS), render queue |
   | `#s2` | Site architecture & internal linking | internal linking, URL structure, faceted navigation, pagination |
   | `#s3` | Migrations, i18n & diagnostics | site/domain moves, 301/308 redirects, Change of Address, hreflang |
   | `#s4` | On-page & content | title links, meta descriptions, headings, E-E-A-T myths, helpful-content-as-core |
   | `#s5` | Diagnosing indexing problems | why a page isn't indexed, Page Indexing report statuses, URL Inspection, Crawl Stats |
   | `#s6` | Structured data | JSON-LD, rich-result types + required properties (Product/Breadcrumb/Organization/Recipe), Rich Results Test, deprecations |
   | `#s7` | Sitemaps, logs & crawl diagnostics | XML sitemap limits/lastmod/extensions, submission, server-log analysis, verifying Googlebot |

2. **Read just that section** (use the `lines` range — do not load the whole file):

   `${CLAUDE_PLUGIN_ROOT}/docs/GUIDE.md`

   Each section is self-contained: principle → practices → inline citation keys → a `→ Code:`
   pointer to its sample.

3. **Open the sample** the section points to, under `${CLAUDE_PLUGIN_ROOT}/code_samples/`
   (robots.txt, canonical/noindex, rendering decision aid, JSON-LD, redirects, hreflang, on-page meta).

4. **For provenance**, resolve a citation key (e.g. `[developers-google2]`) via
   `${CLAUDE_PLUGIN_ROOT}/raw_outputs/sources/INDEX.md`. Per-claim evidence (the verbatim
   supporting quote + verification vote) is in
   `${CLAUDE_PLUGIN_ROOT}/raw_outputs/claims/verified-claims.json` — heavy; load only when you
   need claim-level provenance.

For fast "what should I do here?" decisions, jump to the **Quick decision cheat-sheet** and
**Top anti-patterns** near the end of the guide.

## Verify on use — the freshness rule (important)

Google's guidance changes often, and this reference is a snapshot (verified **2026-07**). Treat it
as an expert who keeps their sources open, not as gospel:

- **Before you rely on any claim tagged `RECENT CHANGE`, any dated statement, or any specific
  structured-data / rich-result type**, WebFetch the cited source URL (in the guide's Sources
  bibliography, or `raw_outputs/sources/INDEX.md`) and confirm it still says what the guide claims.
- **If the snapshot is more than ~12 months old** (compare today's date to the `generated` field in
  `index.json` and the "verified as of" date in the guide), do the same check for whatever section
  you're about to act on before giving a firm recommendation.
- The sample files carry their own `FRESHNESS:` line and source URLs in the header — re-check those
  before pasting a sample into production.
- The Vercel render-timing figures in #s1 come from a single vendor study (medium confidence) — treat
  the exact numbers as directional, and confirm before quoting them as fact.

When you do verify and the source has changed, prefer the live source and say so.

## Fallback if the bundled files aren't reachable

Fetch the same files from the public repo with WebFetch instead:

- Manifest: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/technical-seo/index.json`
- Guide: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/technical-seo/docs/GUIDE.md`
- Source index: `https://raw.githubusercontent.com/blixxurd/fidget-plugins/main/plugins/technical-seo/raw_outputs/sources/INDEX.md`
