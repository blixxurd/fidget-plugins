# Technical SEO Context Skill — Design

**Date:** 2026-07-05
**Status:** Approved (user approved design in-session before build)
**Built with:** `context-skill-builder` (`bootstrap-context-skill` pipeline)
**Reference implementation mirrored:** `agent-harness-best-practices`

## Purpose

A context skill whose entire job is to make Claude behave like an experienced technical
SEO practitioner: every recommendation traces to a verified primary source (Google Search
Central, schema.org, web.dev, etc.), not model memory. Ships as a Claude Code plugin
(`technical-seo`) whose skill routes Claude to exactly **one** cited guide section per
question — one manifest lookup + one bounded, self-contained, already-cited read.

## Repo

`/Users/aaron/Projects/claude-plugins/technical-seo-best-practices` — sibling of
`agent-harness-best-practices`, same structure: `index.json` manifest, `docs/GUIDE.md`,
`code_samples/`, `raw_outputs/` provenance chain, `scripts/validate-index.mjs`,
`skills/technical-seo/SKILL.md`.

## Themes (5 deep-research runs → 5 guide sections)

1. **Crawling & indexing** — crawl budget, robots.txt, XML sitemaps, canonicalization,
   index coverage, noindex/nofollow.
2. **Rendering & performance** — JavaScript SEO (SSR/CSR/hydration/dynamic rendering),
   Core Web Vitals, page experience signals.
3. **Site architecture & structured data** — internal linking, URL structure,
   schema.org/JSON-LD, rich results eligibility.
4. **Migrations, i18n & diagnostics** — site migrations, redirects, hreflang,
   log-file analysis, audit workflows.
5. **On-page & content best practices** — titles/metas, headings, content quality
   signals, E-E-A-T, helpful-content guidance.

Guide closes with a **Quick decision cheat-sheet** and **Top anti-patterns**, per the
context-skill pattern.

## Samples (with anti-staleness — user requirement)

Samples are config/markup, not executable code: annotated JSON-LD blocks, robots.txt
patterns, redirect rules (nginx/htaccess), hreflang blocks, XML sitemap templates,
meta-tag templates. Verification level stated per sample (e.g. "JSON parses; types
match schema.org vocabulary as cited — not submitted to Rich Results Test").

Three staleness defenses:

1. **Provenance-dated headers** — every sample header carries the primary-source URLs it
   derives from plus a `verified against <source> as of <date>` line, using the same
   citation keys as the guide.
2. **Manifest pre-joins** — `index.json` links sample → section → sources; the CI
   validator fails on a sample citing a source outside the provenance chain.
3. **Verify-on-use routing** — `SKILL.md` instructs the consuming agent: before relying
   on a sample or claim whose verification date is >12 months old (or where Google
   guidance is known to move), WebFetch the cited source URL and confirm it still says
   what the header claims. Freshness checking is part of skill *use*, not just build.

Rejected alternative: a scheduled re-verification cron. Dated, machine-readable
verification stamps make a manual "re-verify sources older than N months" pass
mechanical, without standing infrastructure.

## Pipeline (per context-skill-builder assets/pipeline.md)

scaffold → deep-research ×5 (owns gathering + 3-vote adversarial verification) →
`research-to-raw-outputs.mjs` per theme → WebFetch-enrich source stubs → synthesize
guide with stable `<a id="sN">` anchors + inline citation keys → samples → routing
skill → `index.json` + `validate-index.mjs --fix` → green validator → git init/commit.

deep-research is the sole verifier; hand-added claims must be individually sourced with
a quoted passage or not ship.
