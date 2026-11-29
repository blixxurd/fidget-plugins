# Technical SEO

A cited reference on **technical SEO best practices — crawling, indexing, rendering, structured data, migrations, and on-page optimization** — research, a synthesized master guide, and
config/markup samples. Durable context for humans **and** AI agents.

Built from **primary sources** (Google Search Central, web.dev, Chrome DevRel, schema.org):
**8 themed sections**, **129 claims** each put through 3-vote adversarial verification, and
**68 cited sources** — every guide claim traceable to a stored verbatim quote. A skill routes
Claude to the one relevant section on demand instead of loading the whole guide.

## Start here

📖 **[`docs/GUIDE.md`](docs/GUIDE.md)** — the master guide. Themed sections, every claim
cited, each linked to its sample.

💻 **[`code_samples/`](code_samples/)** — heavily-commented config/markup examples,
structurally validated in CI (not executed — see `code_samples/README.md`).

📦 **[`raw_outputs/`](raw_outputs/)** — the raw research this was built from.

## Use it as a Claude Code plugin

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install technical-seo@fidget
```

It ships as a Claude Code plugin: a skill routes Claude to the bundled guide,
samples, and sources on demand (it reads only the relevant section — it does not load the
whole guide). Packaging is in [`.claude-plugin/`](.claude-plugin/) and [`skills/`](skills/);
the content stays in `docs/`, `code_samples/`, and `raw_outputs/` — one source of truth.

## How it was built

A deep-research workflow gathered sources across several angles, fetched and saved the
primary sources, extracted falsifiable claims, and put each through **3-vote adversarial
verification** (a claim survived only if fewer than 2 of 3 skeptics refuted it). Survivors
were synthesized into the guide, every claim cited.

```
.
├── llms.txt                  # LLM-friendly index (llmstxt.org)
├── index.json                # machine-readable manifest: section ↔ sample ↔ source
├── AGENTS.md                 # orientation + ground rules for agents/humans
├── docs/GUIDE.md             # the master guide
├── code_samples/             # config/markup samples, validated in CI (+ section map)
├── raw_outputs/              # raw research (search, sources, claims, synthesis)
├── scripts/validate-index.mjs    # CI: manifest consistency (+ --fix for line ranges)
├── scripts/validate-samples.mjs  # CI: structural checks on the code samples
└── Makefile                  # `make check` runs both validators; CI runs it on push/PR
```

> **Using this as LLM context?** Point your tool at [`llms.txt`](llms.txt) (a structured
> index of every doc, sample, and source), or feed the master guide directly. Agents
> editing the repo should read [`AGENTS.md`](AGENTS.md) first.

## License

[MIT](LICENSE) © 2026 Fidget Softworks, LLC. The guidance is distilled from publicly
available primary sources, each cited in the guide; please consult the originals for
authoritative detail.
