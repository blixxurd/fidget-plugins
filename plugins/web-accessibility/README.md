# Web Accessibility

A cited reference on **building web pages and apps that meet WCAG 2.2 AA and work with assistive
technology** — research, a synthesized master guide, and HTML/CSS/ARIA samples. Durable context for
humans **and** AI agents.

Built from **primary sources** (W3C's WCAG 2.2, Understanding documents and Techniques, WAI-ARIA, ARIA
in HTML, the ARIA Authoring Practices Guide and WAI tutorials; the WHATWG HTML Standard; MDN; the EU,
DOJ, Access Board and FTC texts): **8 themed sections**, **192 surviving claims** out of 200 put through
3-vote adversarial verification, and **133 indexed sources** (127 of them back at least one surviving
claim and are cited in the guide). Every guide claim traces to a stored verbatim quote. **Verified as of
November 2026.** A skill routes Claude to the one relevant section on demand instead of loading the
whole guide.

## Install

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install web-accessibility@fidget
```

## Start here

📖 **[`docs/GUIDE.md`](docs/GUIDE.md)** — the master guide. Eight sections, every claim cited, each
linked to its sample, with **Gap** notes where the evidence runs out:

| id | Section | Sample |
|----|---------|--------|
| [`#s0`](docs/GUIDE.md#s0) | Conformance & the legal landscape | [`conformance-claim.txt`](code_samples/conformance-claim.txt) |
| [`#s1`](docs/GUIDE.md#s1) | Semantic HTML, landmarks & page structure | [`page-structure.html`](code_samples/page-structure.html) |
| [`#s2`](docs/GUIDE.md#s2) | ARIA, accessible names & dynamic content | [`modal-dialog.html`](code_samples/modal-dialog.html), [`dynamic-content.html`](code_samples/dynamic-content.html) |
| [`#s3`](docs/GUIDE.md#s3) | Keyboard, focus & pointer targets | [`focus-and-targets.css`](code_samples/focus-and-targets.css), [`modal-dialog.html`](code_samples/modal-dialog.html), [`page-structure.html`](code_samples/page-structure.html) |
| [`#s4`](docs/GUIDE.md#s4) | Forms, errors & authentication | [`form-errors.html`](code_samples/form-errors.html) |
| [`#s5`](docs/GUIDE.md#s5) | Color, contrast, text resizing, reflow & motion | [`color-and-motion.css`](code_samples/color-and-motion.css), [`contrast-ratio.mjs`](code_samples/contrast-ratio.mjs) |
| [`#s6`](docs/GUIDE.md#s6) | Images, media & text alternatives | [`image-alternatives.html`](code_samples/image-alternatives.html), [`media-alternatives.html`](code_samples/media-alternatives.html) |
| [`#s7`](docs/GUIDE.md#s7) | Testing, auditing & conformance reports | [`manual-test-checklist.txt`](code_samples/manual-test-checklist.txt) |

💻 **[`code_samples/`](code_samples/)** — 11 heavily-commented samples, structurally validated in CI;
the contrast-ratio tool is executed (see [`code_samples/README.md`](code_samples/README.md)).

📦 **[`raw_outputs/`](raw_outputs/)** — the raw research this was built from.

## Use it as a Claude Code plugin

This repo ships as a Claude Code plugin: a skill routes Claude to the bundled guide, samples, and
sources on demand (it reads only the relevant section — it does not load the whole guide). Packaging is
in [`.claude-plugin/`](.claude-plugin/) and [`skills/`](skills/); the content stays in `docs/`,
`code_samples/`, and `raw_outputs/` — one source of truth.

## How it was built

One **researcher** per theme gathered primary sources and extracted falsifiable claims, each with a
verbatim supporting quote. **Three independent skeptics** then tried to refute every claim against its
source. **The survival rule:** a claim survived only if fewer than 2 of the 3 skeptics refuted it, and a
missing vote counted as a refutation. Of 200 claims, 192 survived and 8 were dropped; the dropped claims
are kept for transparency and the guide does not use them. Survivors were synthesized into the guide,
every claim cited; where a theme lost a claim or never had one, the guide says so in a **Gap** note
instead of filling it from memory.

The votes are kept in `raw_outputs/claims/<theme>/` — the researcher's `claims.json`, each skeptic's
`votes-1.json` to `votes-3.json` with a reason per vote, and the tallied `report.json` — and the merged
ledger is [`raw_outputs/claims/verified-claims.json`](raw_outputs/claims/verified-claims.json).

```
.
├── llms.txt                  # LLM-friendly index (llmstxt.org)
├── index.json                # machine-readable manifest: section ↔ sample ↔ source
├── AGENTS.md                 # orientation + ground rules for agents/humans
├── docs/GUIDE.md             # the master guide
├── code_samples/             # HTML/CSS/ARIA samples, validated in CI (+ section map)
├── raw_outputs/              # raw research (search, sources, claims, synthesis)
├── skills/web-accessibility/ # the routing skill
├── scripts/validate-index.mjs    # CI: manifest consistency (+ --fix for line ranges)
├── scripts/validate-samples.mjs  # CI: structural checks on the samples; runs contrast-ratio.mjs
└── .github/workflows/validate.yml  # runs both validators on push/PR
```

> **Using this as LLM context?** Point your tool at [`llms.txt`](llms.txt) (a structured index of
> every doc, sample, and source), or feed the master guide directly. Agents editing the repo should read
> [`AGENTS.md`](AGENTS.md) first.

## License

[MIT](LICENSE) © 2026 Fidget Softworks, LLC. The guidance is distilled from publicly available sources,
each cited in the guide; please consult the originals for authoritative detail. Nothing here is legal
advice.
