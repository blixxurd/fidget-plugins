# Code samples

Config, markup and dependency-free Node scripts — each opens with a dense header comment (thesis,
guide section, the sources it rests on, its exact verification level and a `FRESHNESS` line) so
it's useful even read as an excerpt. Behaviour statements in the comments trace to verified claims;
directive syntax is copied from the cited source pages.

**Verification level.** Every sample is checked in CI by
[`../scripts/validate-samples.mjs`](../scripts/validate-samples.mjs) (Node standard library only):

- **Structural checks** — `robots.txt` uses known directives only, every `User-agent` token is one
  the guide documents and carries a comment, every named group repeats the `*` group's
  `Disallow` lines (RFC 9309: a named group replaces `*`), and no group names Meta-WebIndexer, whose
  robots.txt token Meta doesn't document (a comment explains it instead); the HTML sample's robots rules and
  `X-Robots-Tag` lines use known rules, with one live robots meta, a `data-nosnippet` block and a
  valid `tdm-reservation`; `llms.txt` follows the proposal's order (H1 first, blockquote, link lists)
  and states its adoption status.
- **Offline unit checks** of the three scripts' pure functions (IPv4/IPv6 CIDR matching, range-file
  parsing, including scoping a shared file to one agent and failing closed when that can't be done,
  log parsing, token matching including Meta-WebIndexer's documented log strings, referral
  classification, raw-HTML analysis), plus checks on the verifier's agent table: purposes from its
  documented set, CCBot not filed as training, and no verification method on Meta's agents, which
  Meta doesn't document. No network in CI.
- **Header checks** — every cited `[key]` exists in [`../index.json`](../index.json), and the sections
  a header names match the manifest.

Beyond CI, the three scripts were run by hand on Node 22.22.0 on 2026-11-27; each header says
exactly what was exercised (the log verifier ran live against every vendor IP file it uses). None of
the samples was tested against a live crawler, Search Console, Bing Webmaster Tools or a Google
Analytics property.

**Freshness.** Verified **November 2026**. This field changes monthly: treat any sample as stale
after about 3 months and re-check its sources (listed in its header) before deploying it — crawler
names, robots.txt tokens and vendor IP files especially.

## Sample → section map

(This table is a projection of [`../index.json`](../index.json); keep them in sync.)

| Sample | What it is | Guide section |
|--------|------------|---------------|
| [`robots.txt`](robots.txt) | Per-purpose groups for AI crawlers, each token commented with what it controls; the shared `__usage_ai-training` group; Content Signals (commented) | [#s0 Crawler landscape](../docs/GUIDE.md#s0), [#s1 Controlling AI access](../docs/GUIDE.md#s1), [#s3 Assistants](../docs/GUIDE.md#s3), [#s4 llms.txt & standards](../docs/GUIDE.md#s4) |
| [`ai-snippet-controls.html`](ai-snippet-controls.html) | `max-snippet` / `nosnippet` / `noindex` as meta and `X-Robots-Tag`, `data-nosnippet`, Bing's NOARCHIVE/NOCACHE (ending 2027), TDMRep | [#s1 Controlling AI access](../docs/GUIDE.md#s1), [#s2 Google AI Overviews & AI Mode](../docs/GUIDE.md#s2) |
| [`llms.txt`](llms.txt) | Example llms.txt, marked with its adoption status (proposal; ignored by Google Search) and the v2 link relations | [#s4 llms.txt & standards](../docs/GUIDE.md#s4) |
| [`verify-ai-crawlers.mjs`](verify-ai-crawlers.mjs) | Find AI agents in server logs; verify each IP by the vendor's published range file or reverse + forward DNS | [#s0 Crawler landscape](../docs/GUIDE.md#s0), [#s6 Measuring](../docs/GUIDE.md#s6) |
| [`ai-referrals.mjs`](ai-referrals.mjs) | Classify AI-assistant referrals from documented signals; flag candidate hosts; print the GA custom channel rule | [#s6 Measuring](../docs/GUIDE.md#s6) |
| [`raw-html-check.mjs`](raw-html-check.mjs) | What a crawler that runs no JavaScript gets: phrase location, 2MB limit, robots effects, JSON-LD, llms.txt links | [#s5 What AI systems read](../docs/GUIDE.md#s5) |

Run the scripts with Node.js 20 or later; none needs `npm install`:

```bash
node code_samples/verify-ai-crawlers.mjs /var/log/nginx/access.log
node code_samples/ai-referrals.mjs referrers.txt --recipe
node code_samples/raw-html-check.mjs https://www.example.com/page --expect "a key sentence"
```
