# AI Search Visibility

A cited reference on **how AI crawlers, AI search features and AI assistants find, use and cite websites, and how a site controls that** — research, a synthesized master guide, and (optionally)
runnable code samples. Durable context for humans **and** AI agents.

## Start here

📖 **[`docs/GUIDE.md`](docs/GUIDE.md)** — the master guide. Themed sections, every claim
cited, each linked to its runnable sample.

💻 **[`code_samples/`](code_samples/)** — runnable, heavily-commented examples.

📦 **[`raw_outputs/`](raw_outputs/)** — the raw research this was built from.

## Use it as a Claude Code plugin

This repo ships as a Claude Code plugin: a skill routes Claude to the bundled guide,
samples, and sources on demand (it reads only the relevant section — it does not load the
whole guide). Packaging is in [`.claude-plugin/`](.claude-plugin/) and [`skills/`](skills/);
the content stays in `docs/`, `code_samples/`, and `raw_outputs/` — one source of truth.

## How it was built

One researcher per theme gathered primary sources and extracted falsifiable claims, each
with a verbatim supporting quote. Three independent skeptics then tried to refute every
claim against its source (**3-vote adversarial verification**: a claim survived only if
fewer than 2 of 3 refuted it). Survivors were synthesized into the guide, every claim cited;
the votes are kept in `raw_outputs/claims/`.

```
.
├── llms.txt                  # LLM-friendly index (llmstxt.org)
├── index.json                # machine-readable manifest: section ↔ sample ↔ source
├── AGENTS.md                 # orientation + ground rules for agents/humans
├── docs/GUIDE.md             # the master guide
├── code_samples/             # runnable samples (+ README mapping them to sections)
├── raw_outputs/              # raw research (search, sources, claims, synthesis)
└── scripts/validate-index.mjs  # CI validator + --fix for derived line ranges
```

## License

MIT. Guidance is distilled from publicly available primary sources, each cited in the guide.
