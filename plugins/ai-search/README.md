# AI Search Visibility

A cited reference on **how AI crawlers, AI search features and AI assistants find, use and cite
websites, and how a site controls that** — research, a synthesized master guide, and config,
markup and script samples. Durable context for humans **and** AI agents.

Built from **primary sources** — the vendors' own documentation (OpenAI, Anthropic, Google, Apple,
Microsoft, Perplexity, Meta, Amazon, Common Crawl, Cloudflare), RFC 9309, IETF drafts, W3C and EU
law: **7 themed sections**, **178 surviving claims** (of 183 checked, each put through 3-vote
adversarial verification) and **90 sources** — every guide claim traceable to a stored verbatim
quote. **Verified as of November 2026.** A skill routes Claude to the one relevant section on demand
instead of loading the whole guide.

## Start here

📖 **[`docs/GUIDE.md`](docs/GUIDE.md)** — the master guide. Seven themed sections, every claim
cited, each with the gaps the sources leave and a pointer to its sample:

| # | Section |
|---|---------|
| [s0](docs/GUIDE.md#s0) | The AI crawler landscape |
| [s1](docs/GUIDE.md#s1) | Controlling AI access |
| [s2](docs/GUIDE.md#s2) | Google AI Overviews & AI Mode |
| [s3](docs/GUIDE.md#s3) | How ChatGPT, Claude, Perplexity and Copilot find and cite sources |
| [s4](docs/GUIDE.md#s4) | llms.txt & emerging standards |
| [s5](docs/GUIDE.md#s5) | What AI systems read: rendering, structured data & content |
| [s6](docs/GUIDE.md#s6) | Measuring AI referrals & crawler activity |

💻 **[`code_samples/`](code_samples/)** — six samples, checked in CI (structure plus offline unit
checks; see [`code_samples/README.md`](code_samples/README.md) for the exact verification level):
a per-crawler `robots.txt`, meta robots / `X-Robots-Tag` snippet controls, an example `llms.txt`
marked with its adoption status, and three dependency-free Node scripts — verify AI crawlers in
server logs by published IP ranges or reverse DNS, classify AI-assistant referrals, and see what a
crawler that runs no JavaScript gets from a page.

📦 **[`raw_outputs/`](raw_outputs/)** — the raw research this was built from.

> **Freshness.** This field changes monthly. Re-check anything tagged **RECENT CHANGE** or dated
> against its source before relying on it, and treat the snapshot as stale after about 3 months.

## Use it as a Claude Code plugin

```
/plugin marketplace add https://fidget.io/marketplace.json
/plugin install ai-search@fidget
```

It ships as a Claude Code plugin: a skill routes Claude to the bundled guide, samples, and
sources on demand (it reads only the relevant section — it does not load the whole guide).
Packaging is in [`.claude-plugin/`](.claude-plugin/) and [`skills/`](skills/); the content stays in
`docs/`, `code_samples/`, and `raw_outputs/` — one source of truth.

## How it was built

One **researcher** per theme (seven in all) gathered primary sources and extracted falsifiable
claims, each with a verbatim supporting quote. **Three independent skeptics** per theme then tried
to refute every claim against its source. The survival rule: a claim survived only if **fewer than
2 of the 3 skeptics refuted it**, and a missing vote counted as a refutation. A follow-up round
(one researcher, the same three-skeptic check) then went back to three gaps the first pass left:
what Common Crawl says its data is used for, Meta's search crawler Meta-WebIndexer, and the GEO
paper's per-metric keyword-stuffing results. 178 of 183 claims survived across both rounds; the 5
dropped claims are kept with the reasons they failed. Survivors were synthesized into the guide,
every claim cited, and where a theme had no primary source the guide says so instead of filling
the gap. The researcher's claims, each skeptic's votes and the tallied report are kept per theme
in [`raw_outputs/claims/`](raw_outputs/claims/), with the follow-up round in
[`raw_outputs/claims/followup-checks/`](raw_outputs/claims/followup-checks/).

```
.
├── llms.txt                  # LLM-friendly index (llmstxt.org)
├── index.json                # machine-readable manifest: section ↔ sample ↔ source
├── AGENTS.md                 # orientation + ground rules for agents/humans
├── docs/GUIDE.md             # the master guide
├── code_samples/             # config, markup and script samples, checked in CI (+ section map)
├── raw_outputs/              # raw research (search, sources, claims + votes, synthesis)
├── skills/ai-search/         # the routing skill
├── scripts/validate-index.mjs    # CI: manifest consistency (+ --fix for line ranges)
├── scripts/validate-samples.mjs  # CI: structural and offline unit checks on the samples
└── Makefile                  # make check runs both validators; CI runs it on push/PR
```

> **Using this as LLM context?** Point your tool at [`llms.txt`](llms.txt) (a structured index of
> every doc, sample, and source), or feed the master guide directly. Agents editing the plugin
> should read [`AGENTS.md`](AGENTS.md) first.

## License

[MIT](LICENSE) © 2026 Fidget Softworks, LLC. The guidance is distilled from publicly available
primary sources, each cited in the guide; please consult the originals for authoritative detail.
