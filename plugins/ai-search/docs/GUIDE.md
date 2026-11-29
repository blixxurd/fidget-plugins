# AI Search Visibility — cited reference

> A fact-checked reference on **how AI crawlers, AI search features and AI assistants find, use
> and cite websites, and how a site controls that**. Every factual claim is cited to its source —
> mostly the vendors' own documentation (OpenAI, Anthropic, Google, Apple, Microsoft, Perplexity,
> Meta, Amazon, Common Crawl, Cloudflare), plus RFC 9309, IETF drafts, a W3C Community Group report
> and EU law — and traceable through [`../raw_outputs/`](../raw_outputs/) to a verbatim supporting
> quote in the [verified-claim ledger](../raw_outputs/claims/verified-claims.json).

**Verified as of November 2026.** Every claim below was checked against the source shown in
November 2026. This field changes monthly: read the freshness contract below before you act on
anything here.

This is the synthesized **product**. The raw evidence — fetched source text and the 3-vote
adversarially-verified claim ledger — lives in [`../raw_outputs/`](../raw_outputs/) (start with its
[`README`](../raw_outputs/README.md) and the [source index](../raw_outputs/sources/INDEX.md)).

## Contents

- [0. The AI crawler landscape](#s0)
- [1. Controlling AI access](#s1)
- [2. Google AI Overviews & AI Mode](#s2)
- [3. How ChatGPT, Claude, Perplexity and Copilot find and cite sources](#s3)
- [4. llms.txt & emerging standards](#s4)
- [5. What AI systems read: rendering, structured data & content](#s5)
- [6. Measuring AI referrals & crawler activity](#s6)
- [Quick decision cheat-sheet](#quick-decision-cheat-sheet) · [Top anti-patterns](#top-anti-patterns) · [Sources](#sources)

> Stable anchors: each numbered section has a short id (`#s0`…) that survives title edits.
> Code samples and [`../index.json`](../index.json) link to these. Line numbers are derived.
>
> **Freshness contract.** Vendor statements are **as of November 2026** unless a claim carries its
> own date. Claims tagged **RECENT CHANGE**, anything dated, and anything announced but not yet in
> effect should be re-checked against the cited URL before you rely on it. Treat the whole snapshot
> as stale after about **3 months**, and re-check crawler names, robots.txt tokens and vendor
> policies before every firm recommendation.
>
> **Gaps are stated, not filled.** Where the research found no primary source, the section says so
> under **Gaps**. Nothing here is filled in from memory.

---

<a id="s0"></a>
## 0. The AI crawler landscape

**Principle.** AI vendors split their web access by **purpose**: a training crawler, a search or
index crawler, and a fetcher that acts when a user asks. Google and Apple instead crawl with their
search crawler and expose training as a robots.txt **control token** that never crawls. Decide per
purpose, then per token, and never trust a user-agent string on its own. *As of November 2026.*

**Who crawls for what**

| Vendor | Training | Search / index | User-triggered | Verify traffic by |
|---|---|---|---|---|
| OpenAI | `GPTBot` ([OpenAI bots][platform-openai]) | `OAI-SearchBot` ([OpenAI bots][platform-openai]) | `ChatGPT-User` ([OpenAI bots][platform-openai]) | one IP file per bot under openai.com: `gptbot.json`, `searchbot.json`, `chatgpt-user.json`, `adsbot.json` (OAI-AdsBot) ([OpenAI bots][platform-openai]) |
| Anthropic | `ClaudeBot` ([Anthropic crawlers][support-claude]) | `Claude-SearchBot` ([Anthropic crawlers][support-claude]) | `Claude-User` ([Anthropic crawlers][support-claude]); hosted browsers send `Claude-Agent` ([Anthropic browsers][support-claude2]) | source-IP list at `claude.com/crawling/bots.json` ([Anthropic crawlers][support-claude]); `Claude-Agent` IPs at `claude.com/.well-known/sail` ([Anthropic browsers][support-claude2]) |
| Google | `Google-Extended` — a token, not a crawler ([Google-Extended][developers-google1]) | `Googlebot` ([Google common crawlers][developers-google]) | user-triggered fetchers, e.g. `Google-Agent` and the Gemini Notebook fetcher ([user-triggered fetchers][developers-google3]) | reverse DNS to googlebot.com, google.com or googleusercontent.com plus a matching forward lookup, or Google's JSON IP-range lists ([verify Google requests][developers-google2]) |
| Apple | `Applebot-Extended` — a token, does not crawl ([Applebot][support-apple]) | `Applebot` ([Applebot][support-apple]) | not covered | reverse DNS in `applebot.apple.com`, or Apple's Applebot CIDR JSON ([Applebot][support-apple]) |
| Perplexity | not documented — PerplexityBot is not used to crawl for AI foundation models ([Perplexity crawlers][docs-perplexity]) | `PerplexityBot` ([Perplexity crawlers][docs-perplexity]) | `Perplexity-User` ([Perplexity crawlers][docs-perplexity]) | `perplexitybot.json` and `perplexity-user.json` at perplexity.ai ([Perplexity bots guide][docs-perplexity1]) |
| Microsoft | AI Training preference, from 1 Feb 2027 ([Bing, Oct 2026][blogs-bing]) | its crawlers collect content for Bing, Copilot and Microsoft 365 ([Bing, Oct 2026][blogs-bing]) | not covered | Bingbot: reverse DNS to `search.msn.com`, then forward-confirm ([Bing, 2012][blogs-bing4]) |
| Meta | `Meta-ExternalAgent` — training, or indexing content to improve products ([Meta crawlers][developers-facebook]) | `Meta-WebIndexer` — improves Meta AI search results, and allowing it helps Meta cite and link to your content; logs show `meta-webindexer/1.1`; not among the crawlers Meta says may bypass robots.txt (medium confidence); no robots.txt token documented (see Gaps) ([Meta crawlers][developers-facebook]) | `Meta-ExternalFetcher` ([Meta crawlers][developers-facebook]) | gap |
| Amazon | `Amazonbot` — may train Amazon AI models ([Amazonbot][developer-amazon]) | `Amzn-SearchBot` ([Amazonbot][developer-amazon]) | `Amzn-User` ([Amazonbot][developer-amazon]) | not covered |

**Common Crawl's `CCBot` sits outside these columns.** It is Common Crawl's crawler and checks
robots.txt before it fetches (details below) ([Common Crawl FAQ][commoncrawl1]). Its FAQ states Common
Crawl's purpose as giving researchers, companies and individuals a free copy of the Internet for research
and analysis ([Common Crawl FAQ][commoncrawl1]). Its About page adds that its data, typically after third
parties filter and process it, has been a primary training data source for many large language models
([About Common Crawl][commoncrawl2]). So disallowing CCBot keeps your pages out of future Common Crawl
crawls, a dataset its maintainer says third parties have widely used to train LLMs. That is not a
training opt-out: Common Crawl doesn't present it as one, and the training happens downstream, at third
parties, so this guide doesn't file CCBot as a training crawler (see Gaps). *As of November 2026.*
Verify it by its dedicated IP ranges with reverse DNS under `crawl.commoncrawl.org` (not over IPv6),
published as JSON at `index.commoncrawl.org/ccbot.json` ([CCBot][commoncrawl]).

**Key practices**

- **Treat the three purposes as independent switches.** OpenAI: `GPTBot` is the training crawler —
  disallowing it signals content should not train OpenAI's foundation models; `OAI-SearchBot`
  surfaces sites in ChatGPT search, and a site that blocks it isn't shown in ChatGPT search answers,
  though it can still appear as a navigational link ([OpenAI bots][platform-openai]). Anthropic:
  restricting `ClaudeBot` signals that future materials should be excluded from training; disabling
  `Claude-SearchBot` stops Anthropic indexing the site for search and may reduce its visibility in
  Claude's search results; disabling `Claude-User` prevents user-initiated retrievals
  ([Anthropic crawlers][support-claude]). Amazon: `Amazonbot` may be used to train Amazon AI models,
  while `Amzn-SearchBot` (search experiences such as Alexa) and `Amzn-User` (user-triggered fetches)
  don't crawl for generative AI training ([Amazonbot][developer-amazon]). Meta's split is less clean:
  `Meta-WebIndexer` crawls to improve Meta AI search results, and Meta says allowing it in robots.txt
  helps Meta cite and link to your content in Meta AI's responses, while `Meta-ExternalAgent` serves uses
  such as training foundation AI models or indexing content directly to improve products
  ([Meta crawlers][developers-facebook]). *As of November 2026.*
- **Control tokens don't crawl.** `Google-Extended` is a robots.txt product token, not a separate
  crawler: Googlebot, GoogleOther and other training- and grounding-related crawlers record a page's
  Google-Extended status, and Google applies it to restrict downstream training and non-Search grounding
  ([Google-Extended][developers-google1]; [Google common crawlers][developers-google]). It does not
  affect inclusion or ranking in Google Search; grounding in AI Overviews and AI Mode is managed
  through Search Console instead (§1) ([Google-Extended][developers-google1]). Apple: Applebot-crawled
  data powers search in Spotlight, Siri and Safari and may also train Apple's foundation models;
  disallowing `Applebot-Extended` opts out of that training, and since Applebot-Extended doesn't crawl,
  pages that disallow it can still appear in Apple search results ([Applebot][support-apple]).
- **Googlebot rules reach every Google Search surface.** robots.txt rules addressed to Googlebot
  affect Google Search, including Discover and all Search features, plus Google Images, Video mode
  and Google News ([Google common crawlers][developers-google]) — and AI Overviews and AI Mode have
  no robots.txt token of their own (§1, §2) ([AI features][developers-google5]).
- **User-triggered fetchers play by different rules.** OpenAI says `ChatGPT-User` fetches pages on
  user request rather than crawling automatically, that robots.txt rules may not apply to it, and
  that it is not the agent that controls ChatGPT search opt-outs ([OpenAI bots][platform-openai]).
  Perplexity says `Perplexity-User` generally ignores robots.txt, since a user requested the fetch
  ([Perplexity crawlers][docs-perplexity]). Meta says `Meta-ExternalFetcher` fetches links at a
  user's request (including for AI agents completing tasks) and may bypass robots.txt
  ([Meta crawlers][developers-facebook]). Google's user-triggered fetchers generally ignore
  robots.txt for the same reason ([user-triggered fetchers][developers-google3]).
- **What the automatic crawlers say about robots.txt.** Anthropic states its bots honor robots.txt
  directives and support the non-standard `Crawl-delay` extension ([Anthropic crawlers][support-claude]).
  Common Crawl says CCBot checks robots.txt first and fetches a page only if crawling it is allowed;
  disallowing CCBot stops it crawling the site ([Common Crawl FAQ][commoncrawl1]). Perplexity says
  PerplexityBot surfaces and links sites in its results and crawls from published IP ranges
  ([Perplexity crawlers][docs-perplexity]). Meta tells site owners to block its crawlers by adding a
  robots.txt disallow for the relevant crawler, and names only `Meta-ExternalFetcher` (user-requested
  fetches) and `FacebookExternalHit` (security or integrity checks) as crawlers that may bypass
  robots.txt; `Meta-WebIndexer` is not named as an exception, but the page gives no robots.txt group
  for it (medium confidence) ([Meta crawlers][developers-facebook]).
- **Verify before you trust a user agent.** Common Crawl warns that other crawlers falsely identify
  themselves as CCBot ([CCBot][commoncrawl]). Anthropic opt-outs go through robots.txt per subdomain,
  and its published IP list identifies its crawlers ([Anthropic crawlers][support-claude]). The
  verification method for each vendor is in the table; the how-to is in §6.

> **RECENT CHANGE (October 2026).** As of 30 October 2026, Anthropic has begun recognizing the IETF
> aipref-based machine-readable "no AI training" preference signal, rolling it out over time; a
> robots.txt rule that names ClaudeBot takes priority over the general signal
> ([Anthropic crawlers][support-claude]). Microsoft announced on 30 October 2026 that, starting
> 1 February 2027, it will honor new AI Training (robots.txt or page-level) and AI Grounding
> (page-level only) preferences covering content collected by its crawlers for Bing, Copilot and
> Microsoft 365, replacing NoArchive and NoCache for those uses ([Bing, Oct 2026][blogs-bing]). See §4.

**Gaps (no primary source found, so nothing is claimed)**

- **ByteDance's Bytespider:** no official ByteDance crawler documentation could be fetched, and the
  third-party pages disagree on whether it honors robots.txt. It appears here only in the §5
  rendering study.
- **Meta-WebIndexer's robots.txt token:** Meta doesn't document one. Its page prints no `User-agent:`
  line for Meta-WebIndexer (its robots.txt examples name only `meta-externalagent` and
  `meta-externalads`), and no verified claim says how a robots.txt product token follows from a logged
  user-agent string, so this guide doesn't derive one, and the robots.txt sample names no group for it
  (it stays on the `*` group; §1 and the cheat-sheet). Meta also never says outright that
  Meta-WebIndexer obeys robots.txt (it is only absent from the list of crawlers that may bypass it,
  hence medium confidence), doesn't compare it with Meta-ExternalAgent, whose description also covers
  indexing, and doesn't say which crawler's rule governs citation in Meta AI beyond the sentence quoted
  above. Checked in a follow-up round (`raw_outputs/claims/followup-checks/`).
- **Meta verification:** Meta's crawler page gives no IP list or reverse-DNS method for any of its
  crawlers, Meta-WebIndexer included, in the text read.
- **Common Crawl and training:** Common Crawl's pages don't say that disallowing CCBot keeps a site out
  of any model's training data, and nothing verified covers whether a block affects crawls already
  published or datasets third parties have already built from them. So CCBot is listed here as a way
  to stay out of future Common Crawl crawls, not as a training opt-out.
- **Microsoft:** no separate AI crawler user agent for Copilot is documented in the sources read. The
  Bingbot verification method comes from a 2012 post; no current Bing Webmaster Tools page could be
  read to confirm or extend it.
- **Amazon and Apple:** no verified claim covers how to verify Amazon's agents, or whether Apple has a
  user-triggered fetcher.
- **Perplexity:** nothing explicit says PerplexityBot honors robots.txt, beyond Perplexity
  recommending that sites allow it there.

→ Code: `code_samples/robots.txt` (one group per token, commented with what each controls),
`code_samples/verify-ai-crawlers.mjs` (find these agents in server logs and verify them)

---

<a id="s1"></a>
## 1. Controlling AI access

**Principle.** Match each control to the use it governs, and know which ones are only requests.
robots.txt is a **request, not access control**; training tokens don't touch search; Google's AI
features answer to Googlebot, snippet rules and a Search Console switch; and a preference signal
needs edge rules behind it if you need it enforced. *As of November 2026.*

**Key practices**

- **robots.txt is a request.** RFC 9309 rules are ones crawlers are asked to honor, not access
  authorization; a crawler that ignores them is not technically prevented from fetching pages
  ([RFC 9309][rfc-editor]).
- **A named group replaces `*`; it doesn't add to it.** A crawler falls back to the
  `user-agent: *` group only when no group matches its own product token, so a group that names
  `GPTBot` replaces the `*` rules for that crawler ([RFC 9309][rfc-editor]). Repeat any shared
  `Disallow` lines in every named group. A crawler no group names follows the `*` group: that is
  where Meta-WebIndexer, Meta's AI search crawler, ends up, since Meta documents no robots.txt token
  for it (§0) ([RFC 9309][rfc-editor]; [Meta crawlers][developers-facebook]).
- **Opt out of training one token at a time:** `GPTBot` ([OpenAI bots][platform-openai]), `ClaudeBot`
  ([Anthropic crawlers][support-claude]), `Google-Extended` ([Google-Extended][developers-google1]),
  `Applebot-Extended` ([Applebot][support-apple]); see §0 for Meta and Amazon. These don't touch
  search: OpenAI's OAI-SearchBot and GPTBot settings are independent ([OpenAI bots, developers site][developers-openai]);
  disallowing Google-Extended doesn't remove a site from Google Search and isn't a ranking signal
  ([Google-Extended][developers-google1]); Applebot-Extended is a control token, so pages can still be
  crawled by Applebot and appear in Apple search results ([Applebot][support-apple]).
- **`CCBot` is a separate choice, not a training opt-out.** Disallowing `CCBot` stops Common Crawl's
  crawler crawling the site ([Common Crawl FAQ][commoncrawl1]), which keeps your pages out of future
  Common Crawl crawls: a dataset its maintainer says has been a primary training data source for many
  large language models, typically after third parties filter and process it
  ([About Common Crawl][commoncrawl2]). Common Crawl states its own purpose as research and analysis
  ([Common Crawl FAQ][commoncrawl1]) and doesn't present a CCBot block as a training opt-out; the
  training is done by third parties, so this guide doesn't count it as one (§0). *As of November 2026.*
- **A training opt-out doesn't make you invisible.** Disallowing Google-Extended doesn't guarantee a
  site is never mentioned or linked in Google's generative AI responses: if other sites that allow
  Google-Extended mention or link to it, it may still appear ([Google-Extended][developers-google1]).
- **Google Search's AI features: Googlebot, snippet rules and the Search Console control.** Google has
  no separate robots.txt token for its AI features in Search: robots.txt rules for Googlebot govern
  crawling for Search, and `nosnippet`, `data-nosnippet`, `max-snippet` or `noindex` limit what is
  shown (as of the page's December 2025 update) ([AI features][developers-google5]).
  - `nosnippet` applies to AI Overviews and AI Mode as well as classic results, and also stops the
    page's content being used as a direct input for AI Overviews and AI Mode
    ([robots meta tag][developers-google4]).
  - `max-snippet` also caps how much page content may be used as direct input for AI Overviews and
    AI Mode, but it does not override separately granted permissions such as in-page structured data
    or a license agreement with Google ([robots meta tag][developers-google4]).
  - `noindex` is the control to remove content from Google Search entirely
    ([Search Console: AI control help][support-google]).
- **RECENT CHANGE — the Search generative AI control.** Since 31 August 2026 every website worldwide
  can use the Search generative AI control in Search Console to manage inclusion in Google Search's
  generative AI features: AI Overviews, AI Mode and generative AI features in Google Discover
  ([Search Console: AI control help][support-google]). Google announced it on 3 June 2026, when it began testing
  it ([Google blog, Jun 2026][blog]).
  - Choosing **Exclude** removes the site's links and content from those features, including use for
    grounding, and the site then receives no traffic or impressions from them
    ([Search Console: AI control help][support-google]). Content crawled from it isn't eligible as input to
    generate AI responses or previews in them, though other sites' similar content still can appear
    ([Search Console: AI control help][support-google]).
  - It is not used as a ranking or inclusion signal for other parts of Search
    ([Search Console: AI control help][support-google]).
  - Content is excluded within 1–2 days after the control goes live, though caching and propagation
    can make some content take longer ([Search Console: AI control help][support-google]).
  - It does not affect AI training: Google says to use Google-Extended to limit training and
    `noindex` to remove content from Google Search entirely ([Search Console: AI control help][support-google]).
- **Google-Extended is not the AI Overviews switch.** Disallowing it does not remove a site from
  Google Search, is not a ranking signal, and does not control grounding in AI Overviews or AI Mode;
  Google points site owners to the Search Console control for that ([Google-Extended][developers-google1]).
- **User-triggered fetchers may ignore robots.txt.** Google's user-triggered fetchers (the list
  includes Google-Agent for agents acting on user requests and the Gemini Notebook fetcher for
  user-supplied source URLs) generally ignore robots.txt because a user requested the fetch
  ([user-triggered fetchers][developers-google3]). ChatGPT-User fetches pages when a user asks ChatGPT
  or a custom GPT a question; robots.txt rules may not apply to it, and it is not the control for
  appearing in ChatGPT search ([OpenAI bots, developers site][developers-openai]). Perplexity-User generally ignores
  robots.txt ([Perplexity crawlers][docs-perplexity]); Meta-ExternalFetcher may bypass it
  ([Meta crawlers][developers-facebook]).
- **Anthropic: robots.txt per subdomain, not IP blocks.** Opting out of Anthropic's bots requires
  robots.txt, for every subdomain; blocking its IP addresses may not reliably work as an opt-out,
  because it stops Anthropic reading robots.txt ([Anthropic crawlers][support-claude]).
  **RECENT CHANGE:** Anthropic now also honors a general "no AI training" preference signal, but a
  robots.txt rule that names ClaudeBot takes priority over it for the path; if ClaudeBot is not named,
  Anthropic follows the general signal ([Anthropic crawlers][support-claude]).
- **Microsoft/Bing.** As announced in September 2023 for what was then Bing Chat, content tagged
  NOARCHIVE is not included or linked in Bing Chat answers, and content tagged NOCACHE may be included
  showing only URL, title and snippet ([Bing, 2023][blogs-bing3]). **RECENT CHANGE:** after
  1 March 2027 Microsoft will no longer read NoArchive and NoCache as training or grounding
  preferences, so sites relying on them must switch to the new preferences, which it honors from
  1 February 2027 ([Bing, Oct 2026][blogs-bing]).
- **Cloudflare, if your site is behind it.** Its "Disallow" option for Training only writes robots.txt
  directives, which crawlers can ignore; it is enforced at Cloudflare's edge only when Bot Preference
  Sync is enabled, and mixed Search-and-Training crawlers are excluded from that edge block
  ([Cloudflare policies doc][developers-cloudflare1]). Under pay per crawl (a beta feature of AI Crawl
  Control), an AI crawler either sends payment intent in request headers and gets HTTP 200, or receives
  HTTP 402 Payment Required with pricing; Cloudflare acts as Merchant of Record
  ([pay per crawl][developers-cloudflare2]).

> **RECENT CHANGE — Cloudflare's defaults conflict (medium confidence).** On 1 July 2026 Cloudflare
> announced that from 15 September 2026 new domains would by default have Training and Agent bots
> blocked on pages that display ads, with Search allowed ([Cloudflare blog][blog-cloudflare];
> [bots changelog][developers-cloudflare]). Its AI Crawler and Agent access policies documentation
> (last updated 2 November 2026) says new domains default to "Allow (do not block)" for Search, Agents
> and Training ([Cloudflare policies doc][developers-cloudflare1]). Check the dashboard rather than
> assume either default.

**EU law and machine-readable reservations**

- The text-and-data-mining exception in Article 4 of Directive (EU) 2019/790 applies only if
  rightholders have not expressly reserved use in an appropriate manner, such as machine-readable means
  for content made publicly available online ([Directive 2019/790][publications-europa];
  [DSM Directive, EUR-Lex][eur-lex-europa]).
- Article 53(1)(c) of the EU AI Act requires providers of general-purpose AI models to put in place a
  copyright policy that identifies and complies with Article 4(3) reservations, including through
  state-of-the-art technologies ([AI Act][publications-europa1]; [AI Act, EUR-Lex][eur-lex-europa1]).
- Signatories of the EU General-Purpose AI Code of Practice (a voluntary tool published 10 July 2025)
  commit, in Measure 1.3 of its Copyright chapter, to use crawlers that read and follow robots.txt as
  specified in RFC 9309 when crawling for text and data mining and model training
  ([GPAI Code][ec-europa]; [Commission page][digital-strategy-ec-europa]).
- In TDMRep, the Article 4 opt-out is expressed by setting `tdm-reservation` to `1` — in
  `/.well-known/tdmrep.json`, an HTTP response header, or HTML/EPUB/PDF metadata. TDMRep is a W3C
  Community Group report, not a W3C Standard ([TDMRep][w3]).

**Gaps**

- Whether robots.txt alone counts as an "appropriate" machine-readable reservation under DSM
  Article 4(3) is a legal question the primary sources don't settle; the GPAI Code commits only its
  signatories, and court rulings were not researched.
- Vendor statements describe each vendor's own intended behavior; no independent check of compliance
  was used.
- Cloudflare's July 2026 blog and its current docs describe different actions (Block versus
  Disallow) for multi-purpose crawlers such as Googlebot; the two were not reconciled.
- The syntax of Microsoft's new page-level AI Training and AI Grounding preferences is not part of
  the verified claims; read [Bing's October 2026 post][blogs-bing] before you implement them.

→ Code: `code_samples/robots.txt` (per-purpose groups, the `*` fallback rule),
`code_samples/ai-snippet-controls.html` (meta robots, `data-nosnippet`, `X-Robots-Tag`, TDMRep)

---

<a id="s2"></a>
## 2. Google AI Overviews & AI Mode

**Principle.** Google's AI features are part of Search. A page that is indexed and snippet-eligible
can be a supporting link, the answers are grounded in core ranking, and there is no separate AI
optimization layer. The one AI-specific switch is the Search Console opt-out. *As of November 2026.*

**Key practices**

- **Eligibility is ordinary indexing.** To be eligible as a supporting link in AI Overviews or AI
  Mode, a page must be indexed and eligible to be shown in Google Search with a snippet; there are no
  additional technical requirements (page last updated December 2025) ([AI features][developers-google5]).
- **RECENT CHANGE — a second condition.** Google's newer optimization guide adds that, besides meeting
  the Search technical requirements, a site must be included in Search generative AI features in
  Search Console to be eligible for display in them ([AI optimization guide][developers-google7];
  [attribution & factuality][developers-google9]). The older page dates from December 2025, before the
  control was announced (June 2026) and rolled out worldwide (August 2026)
  ([Google blog, Jun 2026][blog]; [Search Console: AI control help][support-google]); follow the newer guide.
- **No special optimizations.** Google says there are no additional requirements and no special
  optimizations necessary to appear in AI Overviews or AI Mode; standard SEO best practices remain
  relevant ([AI features][developers-google5]).
- **Grounded in core Search.** Google describes its generative AI search features as rooted in its
  core ranking and quality systems, using retrieval-augmented generation (grounding) that retrieves
  pages from the Search index via core ranking systems ([AI optimization guide][developers-google7]).
- **Query fan-out widens the source set.** Both AI Overviews and AI Mode may issue multiple related
  searches across subtopics and data sources, which lets Google show a wider and more diverse set of
  links than a classic web search ([AI features][developers-google5];
  [AI optimization guide][developers-google7]; [Search Console: impressions & clicks help][support-google2]).
- **AI Overviews often don't show.** They appear only when Google's systems judge them additive to
  classic Search; AI Mode and AI Overviews may use different models and show different links
  ([AI features][developers-google5]).
- **Don't build a page per fan-out query.** Creating separate pages for every query variation or
  fan-out query primarily to manipulate rankings or generative AI responses violates Google's scaled
  content abuse spam policy ([AI optimization guide][developers-google7]).
- **No special files, schema or chunking** (details in §5): structured data is not required and there
  is no special schema.org markup to add, though Google recommends it for rich results; publishing
  llms.txt for other services is fine, but Google Search ignores it; there is no requirement to
  "chunk" content and no ideal page length ([AI optimization guide][developers-google7]).
- **Controls** (details in §1): `nosnippet` and `max-snippet` limit AI use of a page
  ([robots meta tag][developers-google4]); the Search Console control excludes a whole site
  ([Search Console: AI control help][support-google]); Google-Extended is not the switch
  ([Google-Extended][developers-google1]).
- **Measurement** (details in §6): AI Overviews and AI Mode traffic is reported under the "Web"
  search type rather than separately ([AI features][developers-google5]); an AI Overview takes one
  position and a click on its external link counts as a click ([Search Console: impressions & clicks help][support-google2]);
  **RECENT CHANGE:** the Generative AI performance report shows AI Overviews and AI Mode impressions
  ([Search Console: Generative AI report help][support-google1]; [Search Central blog, Jun 2026][developers-google8]).

> **Dated rollouts.** Google began rolling out AI Overviews to everyone in the U.S. on 14 May 2024,
> with more countries to follow ([Google blog, May 2024][blog1]). On 20 May 2025 it began rolling out
> AI Mode to everyone in the U.S., with no Search Labs sign-up, after testing it in Labs earlier that
> year ([Google blog, May 2025][blog2]).

**Gaps**

- Google doesn't document how sources are chosen or ordered inside an AI Overview or AI Mode answer
  beyond core ranking and fan-out; no ranking factors specific to AI features are published.
- International rollout dates beyond the U.S. launches were not verified from primary sources.
- The sources don't say whether excluding a site with the Search Console control also removes it from
  Gemini app grounding (Google-Extended governs non-Search grounding, §3).
- Google's usage figures and its statements about click quality are its own unaudited claims and are
  not used.

→ Code: `code_samples/ai-snippet-controls.html` (page- and block-level controls for AI Overviews and AI Mode)

---

<a id="s3"></a>
## 3. How ChatGPT, Claude, Perplexity and Copilot find and cite sources

**Principle.** Each assistant reaches the web through a **search crawler or a search partner**, and
that is the documented way in. Its user-triggered fetcher and its training crawler are separate
switches. Claude, Perplexity and consumer Copilot document visible citations in their answers, and
the OpenAI and Anthropic APIs require developers to show them. *As of November 2026.*

**ChatGPT (OpenAI)**

- **Getting in.** To make a site eligible for ChatGPT search, allow OAI-SearchBot and make sure your
  host or CDN allows traffic from OpenAI's published searchbot IP addresses; placement is not
  guaranteed ([OpenAI help][help-openai]). Sites opted out of OAI-SearchBot won't be shown in ChatGPT
  search answers, though they can still appear as navigational links ([OpenAI bots, developers site][developers-openai]).
- **Search and training are independent.** A site can allow OAI-SearchBot to appear in ChatGPT search
  while disallowing GPTBot to keep content out of foundation-model training ([OpenAI bots, developers site][developers-openai]).
- **ChatGPT-User** visits pages for user actions, is not used for automatic crawling, may not be bound
  by robots.txt, and does not determine whether content appears in ChatGPT search
  ([OpenAI bots, developers site][developers-openai]).
- **Search partners.** ChatGPT search sometimes uses third-party search providers, rewriting the
  user's question into one or more targeted queries that it sends to them ([OpenAI help][help-openai]).
- **Citations in the API.** OpenAI's web search tool documentation requires developers whose interface
  displays web results, or information from them, to show inline citations as prominent, clickable
  links ([OpenAI web search tool][developers-openai1]).
- **Referral tag (archived only).** As of October 2026, OpenAI's Publishers and Developers FAQ said
  ChatGPT adds `utm_source=chatgpt.com` to referral URLs; by November 2026 that FAQ URL redirects to the
  ChatGPT Atlas retirement article, so the statement survives only in the archived copy
  ([archived FAQ][web-archive]; [FAQ URL][help-openai1]). Medium confidence; see §6.

**Claude (Anthropic)**

- **Claude-SearchBot** indexes content to improve Claude's search results; disallowing it may reduce a
  site's visibility and accuracy in user search results ([Anthropic crawlers][support-claude]).
- **Claude-User:** blocking it stops Claude retrieving a site's content in response to a user's query,
  which may reduce visibility for user-directed web search ([Anthropic crawlers][support-claude]).
- **Citations.** When Claude uses web search in its apps, every response includes citations to the
  sources it used; image results are powered by Bing, and each image includes a source link to the
  original page ([Claude web search][support-claude1]). Developers who display Claude API web search
  outputs directly to end users must include citations to the original source
  ([Claude web search tool][platform-claude]).
- **RECENT CHANGE:** as of 30 October 2026, Anthropic began recognizing a machine-readable signal that
  lets site owners say whether their content may be used to train AI models
  ([Anthropic crawlers][support-claude]). See §4.

**Perplexity**

- **PerplexityBot** surfaces and links websites in Perplexity results and is not used to crawl content
  for AI foundation models; Perplexity recommends allowing it, plus its published IP ranges, to appear
  in results ([Perplexity crawlers][docs-perplexity]).
- **Perplexity-User** visits pages when a user asks a question and generally ignores robots.txt,
  because the fetch is user-requested ([Perplexity crawlers][docs-perplexity]).
- **Citations.** Each Perplexity answer includes numbered citations linking to the original sources
  ([Perplexity help][perplexity]).
- **Publisher programs (medium confidence).** The Publishers Program, announced 30 July 2024, promised
  partner publishers a share of revenue when Perplexity earns revenue from an interaction that
  references their content ([Perplexity, Jul 2024][perplexity1]). Comet Plus, announced 25 August 2025,
  allocates revenue to participating publishers based on human visits, search citations and agent
  actions ([Perplexity, Aug 2025][perplexity2]).

**Microsoft Copilot (Bing)**

- **Grounding through Bing.** Copilot Chat grounds answers by sending generated web search queries of a
  few words, derived from the prompt, to the Bing search service, without user or tenant identifiers
  ([Copilot privacy][learn-microsoft]).
- **Citations.** Consumer Microsoft Copilot text responses grounded in web data include hyperlinked
  citations, listed below the text, to the websites used ([Copilot transparency note][support-microsoft]).
- **RECENT CHANGE — citation reporting.** Since its February 2026 public preview, Bing Webmaster Tools'
  AI Performance report shows how often a site's content is cited as a source in Microsoft Copilot,
  AI-generated summaries in Bing and select partner integrations, including which URLs are cited
  ([Bing, Feb 2026][blogs-bing1]; [Bing, Jun 2026][blogs-bing2]).
- **Freshness.** As of February 2026, Bing recommends IndexNow, which notifies participating search
  engines of added, updated or removed content, so that AI systems reference the current version of a
  page (medium confidence) ([Bing, Feb 2026][blogs-bing1]; [IndexNow][indexnow]).
- **Old and new controls:** NOARCHIVE/NOCACHE (2023, for Bing Chat) and the 2027 AI Training / AI
  Grounding preferences are in §1 ([Bing, 2023][blogs-bing3]; [Bing, Oct 2026][blogs-bing]).

**Gemini (Google)**

- Google Cloud documents that Gemini's Grounding with Google Search on Gemini Enterprise Agent Platform
  does not use web pages that have disallowed Google-Extended ([Google Cloud grounding][docs-cloud-google]).
- Disallowing Google-Extended does not affect a site's inclusion in Google Search and is not used as a
  Search ranking signal ([Google-Extended][developers-google1]). AI Overviews and AI Mode are in §2.

**Gaps**

- Anthropic doesn't document, in a page that could be read, which search provider powers Claude's text
  web results; only image search is documented (Bing).
- Microsoft's consumer Copilot transparency note documents grounding and citations but doesn't name
  Bing or a crawler (the Bing link is documented for Copilot Chat). No newer primary page confirms that
  Bing's 2023 NOCACHE/NOARCHIVE rules apply unchanged to Copilot.
- No current Perplexity publisher-program terms page (payout rates, eligibility) was found.
- Google's consumer Gemini app has no documented publisher-facing citation or crawler page beyond
  Google-Extended.
- How ChatGPT displays citations to its own users is not covered by a verified claim; only the API
  rule is.
- No referral tagging is documented for Claude, Perplexity, Copilot or Gemini (§6).

→ Code: `code_samples/robots.txt` (search crawlers allowed, training crawlers opted out)

---

<a id="s4"></a>
## 4. llms.txt & emerging standards

**Principle.** None of these is access control or a proven visibility lever. llms.txt is a proposal
for agents that Google Search ignores; the IETF aipref vocabulary is still a draft; the shared
`__usage_ai-training` robots.txt token is announced but not yet in effect at Google, Microsoft or
OpenAI; RSL, Content Signals and TDMRep are industry or community specs. Publish them if they are
cheap for you, and keep robots.txt and each vendor's own controls as the levers that work today.
*As of November 2026.*

**llms.txt — adoption status: proposal, not a standard**

- The llms.txt proposal was originally published in September 2024 ([llms.txt changes][llmstxt1];
  [llmstxt.org][llmstxt]). Its own site describes it as a proposal to standardise an `/llms.txt` file
  that helps agents use a website, not as an adopted web standard ([llmstxt.org][llmstxt]).
- **Format.** An H1 with the name of the project or site is the only required section; the other parts
  (a blockquote summary, detail sections and H2-delimited link lists) are optional and come in a fixed
  order ([llmstxt.org][llmstxt]).
- **Location.** The file can sit at the site root or at any subpath; it covers the URLs under its path,
  and where more than one file applies, agents should use the most specific one (v2)
  ([llmstxt.org][llmstxt]).
- **RECENT CHANGE — v2 (August 2026)** adds discovery through standard link relations:
  `rel="alternate" type="text/markdown"` points to a page's markdown version and `rel="describedby"`
  points to the llms.txt file covering it, sent as HTML `<link>` elements or an HTTP `Link` header
  ([llms.txt changes][llmstxt1]; [llmstxt.org][llmstxt]).
- **Not an access-control file.** The proposal says robots.txt tells automated tools what access is
  acceptable, while llms.txt is read on demand by an agent assisting a user ([llmstxt.org][llmstxt]).
- **Google Search ignores it.** Publishing llms.txt for other services is fine, but Google Search
  ignores the file, so it will neither harm nor help Google Search visibility
  ([AI optimization guide][developers-google7]). Google's AI features page says sites don't need new
  machine-readable files or "AI text files" to appear in AI Overviews or AI Mode (page last updated
  2025-12-10; medium confidence) ([AI features][developers-google5]).
- **RECENT CHANGE — Lighthouse audit.** Chrome Lighthouse has an llms.txt audit among its agentic
  browsing audits; it flags a server error when fetching the file, but a missing file (404) is marked
  Not Applicable because providing it is optional (page last updated 2026-05-05)
  ([Lighthouse][developer-chrome]).
- **Publishing is not reading.** According to the proposal, OpenAI, Anthropic and Google (Gemini)
  publish llms.txt files for their own developer documentation; that is not the same as their crawlers
  or assistants reading other sites' files (medium confidence) ([llmstxt.org][llmstxt]).

**IETF AI Preferences (aipref)**

- The working group's charter covers only how preferences are expressed and attached to content;
  technical enforcement and crawler authentication are explicitly out of scope
  ([aipref charter][datatracker-ietf]).
- As of November 2026 the vocabulary is still a working Internet-Draft
  (draft-ietf-aipref-vocab-08, 14 September 2026), not an RFC, and the draft says its contents don't
  reflect working-group consensus ([vocab-08][ietf]; [aipref documents][datatracker-ietf1]).
- The attachment draft (draft-ietf-aipref-attach-05, August 2026) attaches preferences to content
  fetched over HTTP in two ways: a robots.txt rule and an HTTP header field ([attach-05][ietf1]).

**The shared AI-training signal, `__usage_ai-training` — RECENT CHANGE, announced 30 October 2026**

- **Syntax.** Under the individual Internet-Draft "Machine-Readable Training Preference Signal"
  (revision 01, November 2026), the preference is expressed in a robots.txt group whose User-Agent is
  the policy token `__usage_ai-training`; a wildcard `User-Agent: *` group does not count
  ([training-signal draft][ietf2]).
- **Google** intends to support it in early 2027 and doesn't yet ([Google common crawlers][developers-google];
  [Google-Extended][developers-google1]). It plans to treat an opt-out through the token, where
  Google-Extended is not explicitly named, as if the site had disallowed Google-Extended
  ([Google blog, Oct 2026][developers-google6]).
- **Microsoft** will honor it in robots.txt, plus its own page-level AI Training and AI Grounding
  preferences, starting 1 February 2027 ([Bing, Oct 2026][blogs-bing]).
- **OpenAI** will honor it but aims to implement it "in the coming months", so it was not live when
  announced ([OpenAI][openai]).
- **Anthropic** has begun recognizing an aipref-based "no AI training" signal (from 30 October 2026,
  rolling out), and a robots.txt rule naming ClaudeBot takes priority ([Anthropic crawlers][support-claude]).

**Other preference and licensing specs**

- **RSL (Really Simple Licensing) 1.0** was published as an official specification by the RSL Technical
  Steering Committee on 10 December 2025; it is an industry specification, not an IETF or W3C standard
  ([RSL 1.0 release][rslstandard]; [RSL][rslstandard1]).
- **Cloudflare Content Signals** (launched 24 September 2025) add three robots.txt signals — `search`,
  `ai-input` and `ai-train` — set with a line such as `Content-Signal: search=yes, ai-train=no`
  ([Content Signals Policy][blog-cloudflare2]). Cloudflare says they express preferences and are not
  technical countermeasures, so some companies might ignore them, and recommends pairing them with WAF
  rules and Bot Management ([Content Signals Policy][blog-cloudflare2]). **RECENT CHANGE:** Cloudflare
  is testing an optional fourth field, `content-use` (`use=immediate`, `use=reference` or `use=full`),
  and adds `use=reference` to managed robots.txt files (doc last updated 2 November 2026)
  ([managed robots.txt][developers-cloudflare3]). The individual IETF draft that proposed the Content
  Signals categories (revision 00, October 2025) has expired and never had formal standing in the IETF
  process ([draft-romm-aipref-contentsignals][datatracker-ietf2]).
- **TDMRep** (final Community Group report, 10 May 2024) was published by a W3C Community Group and is
  not a W3C Standard or on the Standards Track; its site-wide declaration is a `tdmrep.json` file that
  must be hosted in `/.well-known`, with HTTP headers, HTML metadata and EPUB or PDF metadata as
  alternatives ([TDMRep][w3]).

**Gaps**

- No primary documentation from OpenAI, Anthropic, Google, Microsoft or Perplexity says its crawler or
  assistant reads other sites' llms.txt files. Secondary SEO coverage conflicts on this, so nothing is
  claimed either way.
- No primary source documents any major AI crawler honoring RSL license files, Content-Signal lines or
  TDMRep.
- Anthropic's position on the specific `__usage_ai-training` token was found only in secondary
  coverage; what is claimed is Anthropic's own statement about an aipref-based signal.
- The rule body under the training token beyond "a group named by the token, not `*`" is not in the
  verified claims; the robots.txt sample follows the draft's own example.
- The EU GPAI Code's treatment of machine-readable opt-outs, as it bears on TDMRep and Content Signals,
  was out of scope.

→ Code: `code_samples/llms.txt` (example file, marked with its adoption status),
`code_samples/robots.txt` (the shared training-signal group and Content Signals, annotated)

---

<a id="s5"></a>
## 5. What AI systems read: rendering, structured data & content

**Principle.** Serve the content in the **initial HTML**: in the only systematic evidence, the
December 2024 Vercel/MERJ study, the OpenAI, Anthropic, Meta, ByteDance and Perplexity crawlers it
measured did not render JavaScript (Gemini, through Googlebot's infrastructure, and AppleBot did).
For Google's AI features the bar is ordinary SEO, with
no special markup, files or chunking, and the most-quoted "GEO" numbers come from a lab benchmark,
not from production AI search. *As of November 2026.*

**Key practices**

- **Assume no JavaScript outside Google and Apple (medium confidence, one vendor study).** In a study
  published December 2024 (Vercel with MERJ, from Vercel network and nextjs.org logs), none of the major
  AI crawlers measured rendered JavaScript: OpenAI's OAI-SearchBot, ChatGPT-User and GPTBot, Anthropic's
  ClaudeBot, Meta-ExternalAgent, ByteDance's Bytespider and PerplexityBot ([Vercel study][vercel]). The
  same study reported that Gemini uses Googlebot's infrastructure and so gets full rendering, and that
  AppleBot renders JavaScript through a browser-based crawler ([Vercel study][vercel]).
- **Data embedded in the initial HTML may still be read.** The study notes that content shipped in the initial HTML
  response, such as embedded JSON data or delayed React Server Components payloads, may still be indexed
  by AI crawlers that don't execute JavaScript; it is client-side-rendered content they cannot read
  ([Vercel study][vercel]).
- **Google renders, but still recommends server-side rendering.** Google Search runs JavaScript with an
  evergreen Chromium, yet calls server-side or pre-rendering a great idea because not all bots can run
  JavaScript ([JavaScript SEO basics][developers-google11]). Its AI guide says Google can process content
  within JavaScript as long as it isn't blocked, while noting that SEO on JavaScript-framework sites is
  generally more complex ([AI optimization guide][developers-google7]).
- **RECENT CHANGE — Googlebot reads the first 2MB.** When crawling for Google Search, Googlebot crawls
  only the first 2MB of a supported file type (first 64MB of a PDF), and each referenced CSS or
  JavaScript resource is fetched separately under the same limit; Google updated this documentation on
  3 February 2026 ([Googlebot][developers-google12]; [crawler blog, Mar 2026][developers-google13];
  [Search updates][developers-google14]). Keep what must be read early in the document.
- **Google's AI features need nothing beyond Search eligibility.** A page must be indexed and eligible
  to be shown with a snippet, with no additional technical requirements; there are no special
  optimizations, and standard SEO best practices apply ([AI features][developers-google5]).
  **RECENT CHANGE:** the site must also be included in Search generative AI features via the Search
  Console setting ([attribution & factuality][developers-google9]). See §2.
- **Structured data: keep it, but it isn't an AI ticket.** It isn't required for Google's generative AI
  search features and no special schema.org markup is needed, though Google recommends continuing to
  use it for rich-result eligibility ([AI optimization guide][developers-google7]). Google's structured
  data guidelines prohibit marking up content that isn't visible to readers and require it to be a true
  representation of the page ([structured data policies][developers-google10]).
- **Content is the lever Google names.** Creating unique, non-commodity content is likely to influence
  a site's presence in generative AI search more in the long run than any other suggestion in Google's
  guide ([AI optimization guide][developers-google7]). There is no requirement to "chunk" content and
  no ideal page length; separate pages for every query variation or fan-out query, made mainly to
  manipulate rankings or AI responses, violate the scaled content abuse policy
  ([AI optimization guide][developers-google7]).
- **RECENT CHANGE — "AEO" and "GEO" are SEO.** In a guide published 15 May 2026, Google says that from
  Google Search's perspective, AEO and GEO work is still SEO, and points anyone considering third-party
  AEO/GEO services to its guidance on evaluating SEO advice ([AI optimization guide][developers-google7];
  [Search updates][developers-google14]; [Google blog, May 2026][developers-google15]). No third-party
  tool has access to Google's internal ranking or AI systems; Google warns against tools promising
  ranking success or claiming to use internal Google metrics ([AI optimization guide][developers-google7]).
  **RECENT CHANGE:** Google Search doesn't use llms.txt files, AI text files, special markup or Markdown
  versions, and publishing llms.txt will neither help nor harm Search visibility
  ([AI optimization guide][developers-google7]).

**Reading the GEO paper (arXiv 2311.09735, KDD 2024) for what it measured**

- Its main experiments didn't test a production AI search system: its two-step generative engine
  fetched only the top 5 Google results per query and had an LLM write the answer from them
  ([GEO paper][arxiv]; [arXiv abstract][arxiv1]).
- The best methods (Cite Sources, Quotation Addition, Statistics Addition) improved a source's visibility
  in generated answers by 30–40% relative on Position-Adjusted Word Count and 15–30% on Subjective
  Impression — the source of the widely quoted "up to 40%" figure ([GEO paper][arxiv]; [arXiv abstract][arxiv1]).
- The paper calls keyword stuffing ineffective, and its Perplexity.ai discussion says it "performs 10%
  worse than the baseline" without naming the metric ([GEO paper][arxiv]). Its Table 5 splits by
  metric: Keyword Stuffing scored 21.9 on Position-Adjusted Word Count against 24.1 with no optimization
  (worse), but 28.1 on Subjective Impression against 24.7 (better) ([GEO paper][arxiv];
  [GEO paper, PDF][arxiv2]). Appendix Table 7 shows the same pattern in every column: below the
  no-optimization baseline on all three Position-Adjusted Word Count columns (Word, Position, Overall)
  and above it on all eight Subjective Impression columns ([GEO paper][arxiv]; [GEO paper, PDF][arxiv2]).
  So don't quote "10% worse" as a general penalty: on the paper's own numbers keyword stuffing lost
  visibility on one metric and gained on the other. (arXiv v3; tables checked November 2026.)
- The Perplexity.ai test didn't use live web retrieval: because Perplexity doesn't let users specify
  source URLs, the authors uploaded source text as files, and evaluated a 200-sample subset
  ([GEO paper][arxiv]).
- The authors state they did not evaluate how GEO methods affect search rankings ([GEO paper][arxiv]).
- Gains are relative to competing sources: when all sources were optimized at once, Cite Sources raised
  the fifth-ranked site's visibility by 115.1% while the top-ranked site's fell by 30.3% on average
  ([GEO paper][arxiv]).

**Gaps**

- No AI vendor reviewed (OpenAI, Anthropic, Perplexity) documents whether its crawlers execute
  JavaScript; the rendering evidence is a single vendor study with late-2024 data, and behavior may
  have changed since.
- Microsoft Copilot and Bingbot rendering is not covered.
- Whether OpenAI, Anthropic or Perplexity read structured data (JSON-LD) or llms.txt files is not
  documented in the pages reviewed.
- No primary source supports paid "GEO/AEO" claims such as llms.txt raising AI citations or fixed
  percentage lifts from FAQ schema; figures like that were found only on vendor marketing pages.
- Whether the GEO paper's gains hold in today's production systems (AI Overviews, AI Mode, ChatGPT
  search, Claude) is not established by any primary source found.
- The GEO paper never says which metric its "10% worse" keyword-stuffing sentence refers to. That
  claim survived 1 of 3 refuted; the dissenting skeptic read Table 5 as worse on Position-Adjusted Word
  Count but better on Subjective Impression (vote record in `raw_outputs/claims/what-ai-systems-read/`).
  A follow-up round settled the per-metric figures: the Table 5 and Table 7 results stated above each
  survived 0 of 3 refuted (`raw_outputs/claims/followup-checks/`). Only the sentence's intended metric
  remains unstated by the paper.
- A Microsoft Advertising blog post on content for AI answers (October 2025) was reviewed, but the
  claim drawn from it did not survive verification, so nothing here rests on it
  ([Microsoft Advertising blog][about-ads-microsoft]).

→ Code: `code_samples/raw-html-check.mjs` (what a crawler that doesn't run JavaScript gets from a URL)

---

<a id="s6"></a>
## 6. Measuring AI referrals & crawler activity

**Principle.** Measure three things separately: **assistant referrals** in analytics, **Google's AI
features** in Search Console (where they sit inside organic and "Web" data), and **crawler activity**
in server logs, verified by published IP ranges or DNS. Each has a blind spot, so know it before you
compare numbers. *As of November 2026.*

**Analytics**

- **RECENT CHANGE — GA's AI Assistant channel.** Google Analytics' default channel group has an
  "AI Assistant" channel for visits from sources like ChatGPT, Gemini, Deepseek, Copilot or Grok, and it
  excludes Google's own AI Overviews and AI Mode ([GA channel definitions][support-google3]). GA
  announced it on 13 May 2026, naming ChatGPT, Gemini and Claude as examples ([GA announcement][support-google4]).
- **How a session lands there.** The medium must exactly match `ai-assistant`; Analytics sets that
  medium, and the campaign `(ai-assistant)`, when the referrer matches its list of AI assistants
  ([GA channel definitions][support-google3]).
- **Google's AI features count as organic.** GA counts clicks from AI Overviews and AI Mode in the
  Organic Search channel, not in AI Assistant ([GA channel definitions][support-google3]). Google Search
  uses the origin referrer policy, so the Referer a site receives holds only the scheme and host (for
  example `https://www.google.com/`), with no path, query or search terms
  ([identify Google Search traffic][developers-google16]) — nothing in it marks a click as coming from
  an AI feature.
- **Unrecognized assistants need a custom channel group.** The default channel group can't be edited;
  to classify AI referrers it doesn't recognize, create your own custom channel group
  ([GA channel definitions][support-google3]).
- **ChatGPT's UTM tag (medium confidence).** OpenAI's help center documented that ChatGPT adds
  `utm_source=chatgpt.com` to referral URLs, for publishers that allow OAI-SearchBot; as of November 2026
  that Atlas-era article redirects to an Atlas retirement page, so the quote survives only in an archived
  copy from October 2026 ([archived FAQ][web-archive]; [FAQ URL][help-openai1]).

**Search Console (Google's AI features)**

- Sites shown in AI Overviews and AI Mode are counted in overall search traffic, under the Performance
  report's "Web" search type rather than a separate search type ([AI features][developers-google5]).
- An AI Overview occupies a single position and every link in it gets that position; clicking an
  external link in it counts as a click ([Search Console: impressions & clicks help][support-google2]).
- A follow-up question in AI Mode is treated as a new query, with its impressions, position and clicks
  attributed to that query; Search Labs experiments are excluded ([Search Console: impressions & clicks help][support-google2]).
- **RECENT CHANGE — the Generative AI performance report** shows impressions from AI Overviews and AI
  Mode. Announced 3 June 2026 for a subset of sites, it was rolled out to all websites worldwide as of
  31 August 2026 ([Search Console: Generative AI report help][support-google1]; [Search Central blog, Jun 2026][developers-google8]).
  The documented metric is impressions (how many times links to the site were shown in a generative AI
  feature); Google says it may add more (medium confidence) ([Search Console: Generative AI report help][support-google1]).
  The report may not appear for a site with too few generative AI impressions, or one that has excluded
  itself from Search generative AI features ([Search Console: Generative AI report help][support-google1]).

**Bing Webmaster Tools**

- **RECENT CHANGE:** since 10 February 2026, Bing Webmaster Tools has an AI Performance report (public
  preview) that counts how often a site is cited in Microsoft Copilot, AI-generated summaries in Bing and
  select partner integrations ([Bing, Feb 2026][blogs-bing1]).

**Server logs: find and verify AI crawlers**

- **Google.** By hand: reverse-DNS the IP, check the name is in googlebot.com, google.com or
  googleusercontent.com, then forward-resolve that name and confirm it returns the original IP
  ([verify Google requests][developers-google2]). Google-Agent is the user agent for agents hosted on
  Google infrastructure that browse and act on a user's request; its traffic comes from the IP ranges in
  Google's `user-triggered-agents.json` ([user-triggered fetchers][developers-google3]). Google-Extended
  can't be identified in logs: it has no user agent of its own, only a robots.txt control token
  ([Google common crawlers][developers-google]).
- **OpenAI** publishes a separate IP range file per bot: `searchbot.json` (OAI-SearchBot), `gptbot.json`
  (GPTBot), `chatgpt-user.json` (ChatGPT-User) and `adsbot.json` (OAI-AdsBot) under openai.com
  ([OpenAI bots][platform-openai]). ChatGPT-User lines are user-initiated visits, not automatic crawling;
  robots.txt rules may not apply to them and they don't decide ChatGPT search inclusion
  ([OpenAI bots][platform-openai]).
- **Anthropic.** A crawler whose source IP is on its published list (`https://claude.com/crawling/bots.json`)
  is coming from Anthropic; it warns that blocking by IP may not reliably opt a site out (medium
  confidence) ([Anthropic crawlers][support-claude]). Anthropic-hosted browsers acting for a user add the
  token `Claude-Agent` to a normal browser user agent and come from IPs published at
  `https://claude.com/.well-known/sail`; check the IP, because anyone can send that user agent
  ([Anthropic browsers][support-claude2]).
- **Perplexity** publishes its ranges at `https://www.perplexity.ai/perplexitybot.json` (PerplexityBot)
  and `https://www.perplexity.ai/perplexity-user.json` (Perplexity-User) ([Perplexity bots guide][docs-perplexity1]).
- **Bing.** Reverse-resolve the IP to a name ending in `search.msn.com`, then forward-resolve that name
  and confirm it returns the same IP ([Bing, 2012][blogs-bing4]).
- **Apple and Common Crawl** — see the §0 table and the CCBot note under it ([Applebot][support-apple];
  [CCBot][commoncrawl]).
- **Meta.** Meta says Meta-WebIndexer's user agent in server logs will look like
  `meta-webindexer/1.1 (+/documentation/sharing/webmasters/web-crawlers)` or plain `meta-webindexer/1.1`
  (as of November 2026) ([Meta crawlers][developers-facebook]), so match on the `meta-webindexer` prefix
  rather than the whole string. No verified claim gives a way to verify any Meta crawler's IP, so the
  sample reports Meta agents as unverifiable (§0 Gaps).

**Crawl-to-refer ratios (secondary data, medium confidence)**

- Cloudflare's crawl-to-refer ratio divides a platform's crawler requests for HTML pages by the HTML page
  requests whose Referer names that platform; Cloudflare notes that Claude's native app sends no Referer,
  so the ratios may be overstated ([Cloudflare Radar blog][blog-cloudflare3]).
- Per Cloudflare Radar's 2025 Year in Review, Anthropic had the highest crawl-to-refer ratio among leading
  AI and search platforms in 2025, about 25,000:1 to 100,000:1 after May, while Perplexity had the lowest
  of the major AI platforms, generally below 200:1 from September ([Radar 2025 review][blog-cloudflare4]).

**Gaps**

- No vendor publishes the referrer hostnames its assistant sends, and Google Analytics doesn't publish the
  list of AI-assistant referrers behind its channel, so this guide names no referrer domains. Build your
  list from your own referral data (the sample shows how).
- No UTM parameter is documented for Perplexity, Claude, Microsoft Copilot or Gemini citation links.
- GA's two pages name example assistants inconsistently, and neither names Perplexity.
- Search Console documents no AI-only click data: the Generative AI report documents impressions, and AI
  feature clicks are mixed into the "Web" search type.
- Microsoft documents no IP range file or reverse-DNS method for Copilot's user-initiated fetches. The
  Bingbot steps come from a 2012 post; no current Microsoft page was fetched that documents a Bingbot IP
  list.
- Meta's and Amazon's crawler verification is not covered (§0).
- All crawl-to-refer figures are from Cloudflare's own network: they vary by period and site cohort,
  undercount native-app referrals, and no 2026 figure was confirmed from a Cloudflare page.
- No Microsoft page fetched says whether Bing's AI Performance report shows clicks as well as citations.

→ Code: `code_samples/verify-ai-crawlers.mjs` (find AI agents in logs, verify by IP list or reverse DNS),
`code_samples/ai-referrals.mjs` (classify AI-assistant referrals; GA custom-channel recipe)

---

<a id="quick-decision-cheat-sheet"></a>
## Quick decision cheat-sheet

| If you're deciding… | Default to… | Because |
|---|---|---|
| Keep content out of AI model training | Disallow each vendor's training token: `GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended` (and see §0 for Meta, Amazon) | Each vendor documents its own token, independent of search ([OpenAI bots][platform-openai]; [Anthropic crawlers][support-claude]; [Google-Extended][developers-google1]; [Applebot][support-apple]) |
| Keep Common Crawl's crawler off the site | Disallow `CCBot` (keeps your pages out of future Common Crawl crawls; a separate choice, not a training opt-out) | It checks robots.txt and stops crawling a site that disallows it ([Common Crawl FAQ][commoncrawl1]); Common Crawl says its data, typically after third parties filter and process it, has been a primary training source for many LLMs ([About Common Crawl][commoncrawl2]), but it doesn't present a CCBot block as a training opt-out |
| Stay citable in ChatGPT, Claude and Perplexity search | Allow `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and their published IPs at your CDN | These are the documented ways in ([OpenAI help][help-openai]; [Anthropic crawlers][support-claude]; [Perplexity crawlers][docs-perplexity]) |
| Stay citable in Meta AI | Don't block `Meta-WebIndexer`: name no group for it, so it falls back to your `*` group | Meta says allowing it helps Meta cite and link to your content, but documents no robots.txt token for it ([Meta crawlers][developers-facebook]; [RFC 9309][rfc-editor]) |
| Leave Google AI Overviews / AI Mode but stay in Search | Search Console's Search generative AI control → Exclude (whole site), or `nosnippet` per page | No AI token exists and Google-Extended isn't the control; `nosnippet` applies to AI Overviews and AI Mode, and a supporting link must be eligible for a snippet ([Search Console: AI control help][support-google]; [robots meta tag][developers-google4]; [AI features][developers-google5]; [Google-Extended][developers-google1]) |
| Limit how much of a page AI features use | `max-snippet` per page (a cap, not an opt-out) | It caps how much content may be a direct input for AI Overviews and AI Mode, but doesn't override separately granted permissions such as in-page structured data or a license agreement ([robots meta tag][developers-google4]) |
| Block Google-Extended? | Only to keep content out of Google's training and non-Search grounding (e.g. Gemini on Google Cloud) | No effect on Search inclusion, ranking or AI Overviews ([Google-Extended][developers-google1]; [Google Cloud grounding][docs-cloud-google]) |
| Opt out of Anthropic | robots.txt per subdomain, not an IP block | IP blocks may not reliably opt you out ([Anthropic crawlers][support-claude]) |
| Stop a fetcher that ignores robots.txt | An edge rule on verified IPs | robots.txt is a request; user-triggered fetchers may ignore it ([RFC 9309][rfc-editor]; [user-triggered fetchers][developers-google3]; [Perplexity crawlers][docs-perplexity]) |
| Is this really GPTBot / ClaudeBot / Googlebot? | Match the IP to the vendor's published ranges, or reverse + forward DNS | User agents are spoofed ([CCBot][commoncrawl]; [Anthropic browsers][support-claude2]; [verify Google requests][developers-google2]) |
| Publish an llms.txt? | Optional; expect no effect on Google Search | A proposal; Google Search ignores it ([llmstxt.org][llmstxt]; [AI optimization guide][developers-google7]) |
| Add special schema, AI files or chunking for AI search? | No; keep structured data for rich results, matching visible content | Not required by Google ([AI optimization guide][developers-google7]; [structured data policies][developers-google10]) |
| Make a JavaScript-heavy page readable to AI crawlers | Server-render or pre-render; ship content in the initial HTML | In the December 2024 Vercel/MERJ study the OpenAI, Anthropic, Meta, ByteDance and Perplexity crawlers didn't render JS (Gemini, via Googlebot's infrastructure, and AppleBot did); Google recommends it too ([Vercel study][vercel]; [JavaScript SEO basics][developers-google11]) |
| Add `__usage_ai-training` to robots.txt? | Fine to add; keep the vendor tokens too | Announced, not yet live at Google, Microsoft or OpenAI ([Google common crawlers][developers-google]; [Bing, Oct 2026][blogs-bing]; [OpenAI][openai]) |
| Using NoArchive / NoCache as your Bing AI control | Move to the new AI Training / AI Grounding preferences before 1 March 2027 | Microsoft stops reading them for AI after that ([Bing, Oct 2026][blogs-bing]) |
| Track AI-assistant visits in GA4 | The AI Assistant channel, plus a custom channel group for referrers it misses | The default group can't be edited ([GA channel definitions][support-google3]) |
| See AI Overview / AI Mode performance | Search Console's Generative AI report (impressions) and the "Web" search type | Not reported as a separate search type ([Search Console: Generative AI report help][support-google1]; [AI features][developers-google5]) |
| Hire a GEO/AEO service | Evaluate it as SEO advice | Google: AEO/GEO is still SEO, and no tool sees inside its systems ([AI optimization guide][developers-google7]) |
| Which Cloudflare default applies to a new domain? | Check the dashboard | Cloudflare's own sources conflict ([Cloudflare policies doc][developers-cloudflare1]; [Cloudflare blog][blog-cloudflare]) |

<a id="top-anti-patterns"></a>
## Top anti-patterns

Including the common myths the sources correct.

- ❌ **Myth: "Block Google-Extended to get out of AI Overviews."** It doesn't control grounding in AI
  Overviews or AI Mode; use the Search Console control or `nosnippet`. ([Google-Extended][developers-google1];
  [Search Console: AI control help][support-google])
- ❌ **Myth: "Blocking Google-Extended hurts rankings."** It isn't a Search ranking signal and doesn't affect
  inclusion. ([Google-Extended][developers-google1])
- ❌ **Myth: "llms.txt gets you into AI answers."** Google Search ignores it, it is a proposal, and no
  vendor documentation found says crawlers read other sites' files. ([AI optimization guide][developers-google7];
  [llmstxt.org][llmstxt])
- ❌ **Myth: "AI search needs special schema, AI text files or chunked content."** Not for Google: no
  special schema, no chunking requirement, no ideal length. ([AI optimization guide][developers-google7])
- ❌ **Myth: "GEO lifts visibility 40%."** That is a relative gain in a lab benchmark (top-5 Google
  results, an LLM-written answer, a file-upload Perplexity test) that didn't measure rankings, and it is
  relative to competing sources: when every source was optimized at once, the fifth-ranked site gained
  while the top-ranked site lost visibility. ([GEO paper][arxiv])
- ❌ **Myth: "AEO/GEO is a new discipline you need a specialist tool for."** Google: it's still SEO, and no
  third-party tool has access to its ranking or AI systems. ([AI optimization guide][developers-google7])
- ❌ **Keyword stuffing for AI** — the GEO paper calls it ineffective. In its Perplexity.ai test (Table 5)
  it scored 21.9 against 24.1 with no optimization on Position-Adjusted Word Count (worse) but 28.1
  against 24.7 on Subjective Impression (better), and appendix Table 7 shows that split in every column.
  The paper's "10% worse than the baseline" names no metric, so don't quote it as a general penalty (§5).
  ([GEO paper][arxiv]; [GEO paper, PDF][arxiv2])
- ❌ **Treating robots.txt as a lock.** It is a request, and user-triggered fetchers may ignore it.
  ([RFC 9309][rfc-editor]; [user-triggered fetchers][developers-google3]; [Perplexity crawlers][docs-perplexity])
- ❌ **A named AI-crawler group that forgets the shared rules.** It replaces the `*` group for that
  crawler. ([RFC 9309][rfc-editor])
- ❌ **Blocking a search crawler to stop training, or the reverse.** They are independent; blocking
  OAI-SearchBot drops you from ChatGPT search answers. ([OpenAI bots, developers site][developers-openai])
- ❌ **Blocking Anthropic by IP instead of robots.txt** — may not reliably opt you out.
  ([Anthropic crawlers][support-claude])
- ❌ **Trusting the user-agent string.** CCBot is impersonated and anyone can send `Claude-Agent`.
  ([CCBot][commoncrawl]; [Anthropic browsers][support-claude2])
- ❌ **Looking for Google-Extended in your logs.** It has no user agent. ([Google common crawlers][developers-google])
- ❌ **Assuming Cloudflare's "Disallow" blocks training crawlers.** It writes robots.txt unless Bot
  Preference Sync is on, and mixed-purpose crawlers are excluded. ([Cloudflare policies doc][developers-cloudflare1])
- ❌ **A page for every fan-out query** — scaled content abuse. ([AI optimization guide][developers-google7])
- ❌ **Content that exists only after client-side rendering** — the OpenAI, Anthropic, Meta, ByteDance
  and Perplexity crawlers in the December 2024 Vercel/MERJ study didn't render JavaScript (Gemini, via
  Googlebot's infrastructure, and AppleBot did). ([Vercel study][vercel])
- ❌ **Keeping NoArchive/NoCache as your Bing AI control past 1 March 2027.** ([Bing, Oct 2026][blogs-bing])

## Sources

Primary sources are the vendors' own crawler, help and developer documentation (OpenAI, Anthropic,
Google Search Central and Search Console Help, Google Analytics Help, Google Cloud, Apple, Microsoft
and Bing, Perplexity, Meta, Amazon, Common Crawl, Cloudflare), RFC 9309, IETF drafts and working-group
pages, the W3C TDMRep report, EU law, the RSL and llms.txt specifications, and the GEO paper. Secondary
data (the Vercel/MERJ rendering study and Cloudflare Radar figures) is labeled where used. Each key is
defined once; per-claim verbatim quotes and 3-vote verification live in
[`../raw_outputs/claims/verified-claims.json`](../raw_outputs/claims/verified-claims.json).

Three sources were read but carry no surviving claim, so nothing in this guide rests on them:
[Cloudflare, July 2025][blog-cloudflare1], [PPC Land][ppc] and the
[Microsoft Advertising blog][about-ads-microsoft].

Some keys name the same document in different forms. `[arxiv]`, `[arxiv1]` and `[arxiv2]` are all the
GEO paper (arXiv 2311.09735): the HTML rendering of version 3, the abstract page, and the PDF of the same
version 3; Tables 5 and 7, cited in §5, read the same in both. `[commoncrawl]`, `[commoncrawl1]` and
`[commoncrawl2]`, by contrast, are three different Common Crawl pages: CCBot, the FAQ and About.

[platform-openai]: https://platform.openai.com/docs/bots
[support-claude]: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
[developers-google]: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
[developers-google1]: https://developers.google.com/crawling/docs/google-extended
[developers-google2]: https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
[developers-google3]: https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
[support-apple]: https://support.apple.com/en-us/119829
[docs-perplexity]: https://docs.perplexity.ai/docs/resources/perplexity-crawlers
[blogs-bing]: https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
[developers-facebook]: https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
[commoncrawl]: https://commoncrawl.org/ccbot
[commoncrawl1]: https://commoncrawl.org/faq
[commoncrawl2]: https://commoncrawl.org/about
[developer-amazon]: https://developer.amazon.com/docs/amazonbot/amazonbot
[rfc-editor]: https://www.rfc-editor.org/rfc/rfc9309.txt
[support-google]: https://support.google.com/webmasters/answer/16908024
[developers-google4]: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
[developers-google5]: https://developers.google.com/search/docs/appearance/ai-features
[developers-google6]: https://developers.google.com/search/blog/2026/10/ai-training-control
[developers-openai]: https://developers.openai.com/api/docs/bots
[blog-cloudflare]: https://blog.cloudflare.com/content-independence-day-ai-options/
[developers-cloudflare]: https://developers.cloudflare.com/bots/changelog/
[developers-cloudflare1]: https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/
[developers-cloudflare2]: https://developers.cloudflare.com/ai-crawl-control/features/pay-per-crawl/what-is-pay-per-crawl/
[publications-europa]: https://publications.europa.eu/resource/cellar/214471fe-786e-11e9-9f05-01aa75ed71a1.0006.03/DOC_1
[eur-lex-europa]: https://eur-lex.europa.eu/eli/dir/2019/790/oj/eng
[publications-europa1]: https://publications.europa.eu/resource/cellar/dc8116a1-3fe6-11ef-865a-01aa75ed71a1.0006.03/DOC_1
[eur-lex-europa1]: https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng
[ec-europa]: https://ec.europa.eu/newsroom/dae/redirection/document/118115
[digital-strategy-ec-europa]: https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai
[w3]: https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/
[developers-cloudflare3]: https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/
[blog-cloudflare1]: https://blog.cloudflare.com/content-independence-day-no-ai-crawl-without-compensation/
[developers-google7]: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
[support-google1]: https://support.google.com/webmasters/answer/16984139
[support-google2]: https://support.google.com/webmasters/answer/7042828
[developers-google8]: https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports
[blog]: https://blog.google/products-and-platforms/products/search/new-opportunities-control-and-insights-for-website-owners/
[blog1]: https://blog.google/products/search/generative-ai-google-search-may-2024/
[blog2]: https://blog.google/products/search/google-search-ai-mode-update/
[help-openai]: https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt
[web-archive]: https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
[developers-openai1]: https://developers.openai.com/api/docs/guides/tools-web-search
[support-claude1]: https://support.claude.com/en/articles/10684626-enable-and-use-web-search
[platform-claude]: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool
[perplexity]: https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work
[perplexity1]: https://www.perplexity.ai/hub/blog/introducing-the-perplexity-publishers-program
[perplexity2]: https://www.perplexity.ai/hub/blog/introducing-comet-plus
[learn-microsoft]: https://learn.microsoft.com/en-us/copilot/plan/privacy-and-protections
[support-microsoft]: https://support.microsoft.com/en-us/privacy/microsoft-copilot/transparency-note
[blogs-bing1]: https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/
[blogs-bing2]: https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/
[blogs-bing3]: https://blogs.bing.com/webmaster/2023/9/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat/
[indexnow]: https://www.indexnow.org/
[docs-cloud-google]: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/grounding/grounding-with-google-search
[llmstxt]: https://llmstxt.org/
[llmstxt1]: https://llmstxt.org/changes.html
[developer-chrome]: https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt
[datatracker-ietf]: https://datatracker.ietf.org/wg/aipref/about/
[datatracker-ietf1]: https://datatracker.ietf.org/wg/aipref/documents/
[ietf]: https://www.ietf.org/archive/id/draft-ietf-aipref-vocab-08.html
[ietf1]: https://www.ietf.org/archive/id/draft-ietf-aipref-attach-05.html
[ietf2]: https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-01.html
[openai]: https://openai.com/index/helping-websites-express-ai-training-preferences/
[rslstandard]: https://rslstandard.org/press/rsl-1-specification-2025
[rslstandard1]: https://rslstandard.org/rsl
[blog-cloudflare2]: https://blog.cloudflare.com/content-signals-policy/
[datatracker-ietf2]: https://datatracker.ietf.org/doc/draft-romm-aipref-contentsignals/
[ppc]: https://ppc.land/google-microsoft-openai-and-anthropic-back-one-ai-training-opt-out/
[developers-google9]: https://developers.google.com/search/docs/fundamentals/gen-ai-attribution-factuality
[developers-google10]: https://developers.google.com/search/docs/appearance/structured-data/sd-policies
[developers-google11]: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
[developers-google12]: https://developers.google.com/search/docs/crawling-indexing/googlebot
[developers-google13]: https://developers.google.com/search/blog/2026/03/crawler-blog-post
[developers-google14]: https://developers.google.com/search/updates
[developers-google15]: https://developers.google.com/search/blog/2026/05/a-new-resource-for-optimizing
[vercel]: https://vercel.com/blog/the-rise-of-the-ai-crawler
[arxiv]: https://arxiv.org/html/2311.09735v3
[arxiv1]: https://arxiv.org/abs/2311.09735
[arxiv2]: https://arxiv.org/pdf/2311.09735v3
[about-ads-microsoft]: https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers
[support-google3]: https://support.google.com/analytics/answer/9756891
[support-google4]: https://support.google.com/analytics/answer/9164320
[help-openai1]: https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
[developers-google16]: https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic
[docs-perplexity1]: https://docs.perplexity.ai/guides/bots
[support-claude2]: https://support.claude.com/en/articles/18234133-how-do-anthropic-hosted-browsers-identify-themselves-when-they-browse-the-web-on-a-user-s-behalf
[blogs-bing4]: https://blogs.bing.com/webmaster/2012/8/How-to-Verify-that-Bingbot-is-Bingbot/
[blog-cloudflare3]: https://blog.cloudflare.com/ai-search-crawl-refer-ratio-on-radar/
[blog-cloudflare4]: https://blog.cloudflare.com/radar-2025-year-in-review/
