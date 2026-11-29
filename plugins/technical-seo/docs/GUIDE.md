# Technical SEO — cited reference

> A fact-checked reference on **technical SEO best practices — crawling, indexing, rendering,
> structured data, migrations, and on-page optimization**. Every best-practice claim is cited to a
> primary source (overwhelmingly Google Search Central and web.dev) and traceable through
> [`../raw_outputs/`](../raw_outputs/) to a verbatim supporting quote in the
> [verified-claim ledger](../raw_outputs/claims/verified-claims.json).

This is the synthesized **product**. The raw evidence — fetched source text and the 3-vote
adversarially-verified claim ledger — lives in [`../raw_outputs/`](../raw_outputs/) (start with its
[`README`](../raw_outputs/README.md) and the [source index](../raw_outputs/sources/INDEX.md)).

## Contents

- [0. Crawling & indexing](#s0)
- [1. Rendering & page performance](#s1)
- [2. Site architecture & internal linking](#s2)
- [3. Migrations, internationalization & diagnostics](#s3)
- [4. On-page & content](#s4)
- [5. Diagnosing indexing problems](#s5)
- [6. Structured data](#s6)
- [7. Sitemaps, logs & crawl diagnostics](#s7)
- [Quick decision cheat-sheet](#quick-decision-cheat-sheet) · [Top anti-patterns](#top-anti-patterns) · [Sources](#sources)

> Stable anchors: each numbered section has a short id (`#s0`…) that survives title edits.
> Code samples and [`../index.json`](../index.json) link to these. Line numbers are derived.
>
> **Freshness contract.** Google's guidance moves. Claims tagged **RECENT CHANGE** and any dated
> statement should be re-checked against the cited URL before you rely on it — see the skill's
> verify-on-use rule. Every claim here was verified as of **2026-07** against the source shown.

---

<a id="s0"></a>
## 0. Crawling & indexing

**Principle.** Keep the three levers separate: **robots.txt governs crawling, `noindex` governs
indexing, and canonical/redirects/sitemaps are consolidation _hints_.** Most ranking-visibility
bugs come from confusing these — especially blocking a page you actually want de-indexed.

**Key practices**

- **Don't manage crawl budget unless you're a large site.** It's a concern roughly at 1M+ pages
  changing weekly, or 10k+ pages changing daily (or many "Discovered – currently not indexed"
  URLs); smaller sites should not bother. Budget is set by the **crawl capacity limit** (parallel
  connections + fetch delay — rises with fast responses, falls with slow responses or errors) and
  **crawl demand** (inventory, popularity, staleness). ([Google crawl-budget guide][developers-google])
- **To save crawl budget, disallow unimportant URLs in robots.txt — never `noindex` them.** A
  `noindex` page must still be fetched before Google sees the tag, so it wastes crawl. Also: return
  404/410 for permanently-removed pages, eliminate soft 404s, avoid long redirect chains, consolidate
  duplicates, and keep sitemaps current with `<lastmod>`. ([Google crawl-budget guide][developers-google])
- **Page resources spend the crawl budget of _their_ host.** JS/CSS/images consume the budget of
  whatever hostname serves them, so moving them to a separate host/CDN shifts that load. Google's Web
  Rendering Service caches resources up to 30 days and **ignores your `Cache-Control` TTL** for that
  cache. ([Crawling December, 2024][developers-google8])
- **`robots.txt` is crawl control, not index control.** A disallowed URL can still be indexed if
  other sites link to it (its URL and anchor text can surface in results). To reliably keep a page
  out of the index, use password protection, `noindex`, or removal — not `robots.txt`.
  ([robots.txt intro][developers-google3])
- **`noindex` only works on a _crawlable_ page.** Deliver it as `<meta name="robots" content="noindex">`
  or an `X-Robots-Tag` header; when Googlebot sees it, the page is dropped from Search. Combining
  `noindex` with a `robots.txt` disallow is self-defeating — the crawler never fetches the page to read
  the directive. Use `X-Robots-Tag` for non-HTML files (PDF, video, images) that can't carry a meta
  tag. ([block-indexing][developers-google2]; [robots meta tag][developers-google4])
- **Canonicalization is a stack of hints, strongest first:** redirects (strong) ≈ `rel="canonical"`
  (strong) > sitemap inclusion (weak); they combine. None are required — absent any signal Google picks
  a canonical itself. Anti-patterns Google names explicitly: don't use `robots.txt` or the URL-removal
  tool for canonicalization, don't send conflicting signals, don't canonicalize to a URL fragment, and
  don't use `noindex` to force canonical choice within one site (it de-indexes the page).
  ([consolidate duplicate URLs][developers-google1])
- **Sitemaps** tell Google about new/updated pages and support image, video, and news extensions.
  ([Search crawling & indexing hub][developers-google5])

> **RECENT CHANGE (late 2025).** `nosnippet` now also blocks content from being a direct input to AI
> Overviews and AI Mode ([robots meta tag][developers-google4]). New JS-canonicalization guidance notes
> canonicalization happens **before and after rendering**, and Google warns its handling of `noindex`
> on JS-rendered pages is "not well defined and might change" — so never ship `noindex` in original page
> code for anything you might want indexed. Core crawler docs also **moved to `developers.google.com/crawling`**
> (shared across Google products), so update bookmarks. ([Search updates changelog][developers-google7])

→ Code: `code_samples/robots.txt`, `code_samples/canonical-and-noindex.html`

---

<a id="s1"></a>
## 1. Rendering & page performance

**Principle.** Google crawls, then **renders in a deferred queue**, then indexes — so JavaScript-injected
content only exists for Search after render. Prefer server-side or static rendering, and treat
**INP** as the interactivity metric that most rendering choices move.

**Key practices**

- **Rendering is a separate, queued phase.** Every 200-status HTML page goes to the render queue
  (JS present or not) unless a robots meta tag blocks it; a headless, evergreen Chrome then executes
  the JS. Without render, JS content may be missed. ([JS SEO basics][developers-google13];
  [how Search works][developers-google15])
- **The queue is faster than folklore says.** In a 2024 measurement study, the median crawl→render gap
  was ~10s and the 25th percentile ~4s (long tail to hours). Still, render is not free — architecture
  affects **crawl efficiency**: SSG/ISR rate "excellent," pure CSR "poor," even though both can
  eventually be indexed. (Vendor study — treat the exact figures as directional.) ([Vercel study][vercel])
- **Prefer SSR / static rendering / hydration over pure CSR — and over dynamic rendering.** Google now
  calls **dynamic rendering a deprecated workaround**, not a solution, and names SSR, static
  prerendering, or hydration as the replacements. SSR/pre-render is favored because it's faster for
  users and crawlers and not all bots run JS. ([dynamic rendering][developers-google14];
  [JS SEO basics][developers-google13])
- **Watch the rendering/INP trade-offs.** SSR gives fast FCP and lower TBT (→ lower INP) but can raise
  TTFB. Pure CSR's JS grows with the app and degrades INP; its tasks aren't auto-chunked, producing
  long main-thread tasks. web.dev/Chrome DevRel find **SSR-with-full-rehydration "rarely the best
  option"** — the gap between a page looking loaded and actually being interactive harms INP. Static
  rendering (SSG) gives the most consistent TTFB and lower INP/TBT, at the cost of an HTML file per URL.
  ([rendering on the web][web]; [rendering on the web (guide)][web1])
- **The three Core Web Vitals and their "good" thresholds** — all judged at the **75th percentile** of
  real-user field data: **LCP ≤ 2.5 s** (loading), **INP ≤ 200 ms** (interactivity), **CLS ≤ 0.1**
  (visual stability). "Poor" is LCP > 4 s, INP > 500 ms, CLS > 0.25; the band between is "needs
  improvement." **INP replaced FID as a stable Core Web Vital on March 12, 2024** — it measures
  full-lifecycle responsiveness (interaction → next paint), and hydration hurts it because server HTML
  must be augmented with handlers/state at load time.
  ([Web Vitals][web6]; [defining CWV thresholds][web4]; [INP in frameworks][developer-chrome])
- **Measure on field data, not lab.** CWV pass/fail is judged on real-user field data (e.g. the Chrome
  UX Report's rolling 28-day window), because real performance is a *distribution* — hence the
  percentile. Lab tools (Lighthouse) are for debugging, not for the ranking assessment. And CWV are
  **one of several page-experience signals, not a standalone ranking factor** — good scores don't
  guarantee ranking. ([field vs lab data][web9]; [Google page experience][developers-google53])
- **Known Googlebot rendering limits.** The Web Rendering Service is **stateless** — local storage,
  session storage, and cookies are cleared each page load — so content that depends on stored state
  won't render/index. ([fix Search JavaScript][developers-google16])

> Actionable default: server-render or statically generate content that must be indexed; reserve CSR
> for post-load interactivity, and measure INP in the field (not just lab).

→ Code: `code_samples/rendering-decision.txt`

---

<a id="s2"></a>
## 2. Site architecture & internal linking

**Principle.** Google infers structure from **crawlable `<a href>` links, not URL path depth**; keep
URLs clean and contain faceted/infinite spaces. (Structured data has its own section — see §6.)

**Key practices**

- **Structure comes from internal links, not URL paths.** Google works out hierarchy and relative
  importance from the links between pages — so link menus → categories → sub-categories → every product,
  and make sure every page you care about has at least one internal link (there's no ideal link count).
  ([ecommerce site structure][developers-google23]; [crawlable links][developers-google20])
- **Links must be crawlable `<a href>` anchors.** Google only follows an `<a>` element with an `href`
  resolving to a real address; JS-only navigation, `onclick`, and `javascript:` pseudo-URLs aren't
  reliably crawled. ([crawlable links][developers-google20])
- **Clean URLs.** Hyphens (not underscores) between words, readable words over long IDs, trim
  parameters that don't change content, and use the standard `&` parameter separator (commas/semicolons/
  brackets are hard to detect). Don't use URL fragments to change page content — Google generally
  ignores fragments. ([URL structure][developers-google19])
- **Contain faceted navigation and infinite spaces.** For filter/sort/session URLs you don't need
  indexed, **disallow them in `robots.txt`** — crawling permutations burns server resources for
  negligible benefit; `rel="canonical"`/`rel="nofollow"` are weaker long-term signals. `nofollow` links
  to dynamically-generated future calendar pages. (Explicitly documented Dec 2024.)
  ([faceted navigation][developers-google21]; [URL structure][developers-google19])
- **Pagination:** Google **no longer uses `rel="next"`/`rel="prev"`.** Give each page a unique URL (e.g.
  `?page=n`) with its own self-referencing canonical (never canonical every page to page 1, never put
  the page number in a fragment), and interlink pages with plain `<a href>` anchors so Googlebot can
  discover them (it won't trigger "load more" / infinite scroll). ([pagination][developers-google22])

> Structured data lives in §6; sitemaps and crawl diagnostics in §7.

---

<a id="s3"></a>
## 3. Migrations, internationalization & diagnostics

**Principle.** A migration is a **redirect-and-signal-transfer** exercise: permanent redirects, kept
long enough for signals to move, plus the right Search Console tooling for the specific move type. For
i18n, declare localized versions cleanly and let Google — not IP sniffing — target them.

**Key practices**

- **Use permanent, server-side redirects for URL changes.** Prefer HTTP **301/308**; the indexing
  pipeline treats them as a *strong* signal that the target should be canonical, while temporary
  redirects (302/303/307) are followed but are only a *weak* signal and can leave the old URL in
  results. ([site move with URL changes][developers-google32]; [301 redirects][developers-google34])
- **Keep redirects a long time.** Google says keep them "as long as possible, generally at least
  1 year"; the Change of Address flow requires maintaining them at least 180 days (longer while old URLs
  still get traffic). ([site move][developers-google32]; [Change of Address][support-google1])
- **Keep redirect chains short.** Googlebot follows up to ~10 hops, but redirect **directly to the final
  destination** — ideally no more than 3 hops, fewer than 5. ([site move][developers-google32])
- **Pick the right Search Console tool.** Use **Change of Address** for domain moves (all subdomains +
  www/non-www variants; prerequisite is a 301 old-homepage → new-homepage). It prioritizes crawling the
  new site, forwards signals, and prefers the new site as canonical. **Do NOT use it for HTTP→HTTPS** —
  Google detects that automatically. ([Change of Address][support-google1]; [site move][developers-google32])
- **Infrastructure-only moves (host/CDN, same URLs).** Lower DNS TTL to a few hours at least a week
  ahead; expect a temporary crawl-rate dip then recovery; verify Googlebot can reach the new infra with
  the URL Inspection Tool; four phases: prepare+test (IP-restricted, noindexed host) → switch DNS →
  monitor → shut down old host only after its traffic hits zero. ([site move without URL changes][developers-google33])
- **hreflang for international targeting.** Declare localized versions via any of three equivalent
  methods — HTML `<link rel="alternate" hreflang>`, HTTP `Link` headers, or XML sitemap entries — with
  **bidirectional, self-referencing** annotations (each version lists itself and every alternate; if two
  pages don't both point to each other the annotation may be ignored) and correct ISO 639-1 language /
  ISO 3166-1 Alpha-2 region codes. ([localized versions][developers-google36])
- **i18n URL structure & geotargeting.** Prefer distinct URLs per locale — ccTLDs give the clearest
  geotargeting; subdomains/subdirectories are easy to set up; URL parameters are discouraged. **Don't
  IP-sniff to adapt content**: most Google crawling originates from the US and Googlebot doesn't vary
  location, so IP-based localization can hide content from it. ([multi-regional sites][developers-google37])

> **RECENT CHANGE (2026).** Google's site-move guide now says to use the Change of Address tool for
> **all subdomain variants including www and non-www** during domain migrations
> ([Search updates changelog][developers-google7]). Separately, Search Console's **International
> Targeting report and country-targeting setting have been deprecated and removed** — hreflang itself
> remains fully supported. ([International Targeting deprecation][support-google2])

→ Code: `code_samples/redirects.conf`, `code_samples/hreflang.html`

---

<a id="s4"></a>
## 4. On-page & content

**Principle.** Write the on-page signals (title, description, headings) for **clarity and accuracy**;
Google frequently rewrites them, several long-held "ranking factors" here are myths, and "helpfulness"
is now a **core** ranking signal rather than a separate system.

**Key practices**

- **Titles are generated from many sources and often rewritten.** Google draws the title link from the
  `<title>`, on-page headings, `og:title`, prominent styled text, anchor text, and inbound-link text —
  and rewrites it for half-empty titles, obsolete dates, inaccurate titles, unclear heading hierarchy,
  language/script mismatch, or repeated boilerplate. Write unique, clear, concise, accurate titles and
  **don't keyword-stuff** them. ([title link][developers-google43]; [SEO starter guide][developers-google45])
- **Meta descriptions are a suggestion, not the snippet.** Google builds snippets mainly from page
  content, using the meta description only when it's a more accurate summary. Make each unique; avoid
  long keyword strings. Google explicitly ignores/rewrites descriptions that are empty, duplicated,
  off-topic, low-quality, or spammy. ([snippet control][developers-google44]; [better snippets][developers-google47])
- **The `meta` keywords tag does nothing** for Google Search — no effect on indexing or ranking.
  ([special tags][developers-google46])
- **Two myths, corrected by Google.** **E-E-A-T is not a ranking factor** ("Is E-A-T a Google ranking
  factor? No, it's not.") — it's a quality framework raters assess, in which **Trust is the most
  important** component; the "Experience" E was added in December 2022. And **heading order doesn't
  affect rankings** (it matters for accessibility, not Search). ([SEO starter guide][developers-google45];
  [E-E-A-T raters blog][developers-google49]; [creating helpful content][developers-google48])
- **"Helpful content" is now core.** In **March 2024** the standalone helpful content system was folded
  into Google's **core ranking systems** — helpfulness is a core signal, assessed via *people-first*,
  self-assessed content "created primarily for people, and not to manipulate rankings."
  ([ranking systems guide][developers-google51]; [creating helpful content][developers-google48])
- **Quality is judged by effort, originality, and skill.** Google's rater guidelines assess Main Content
  primarily by the effort, originality, and talent/skill required to create it — the bar that separates
  genuine work from low-effort or mass-produced/AI output. ([quality rater guidelines][services-google])

> **RECENT CHANGE (2025).** Google's **AI-generated-content policy became formal Search Central
> documentation on May 21, 2025** — AI content isn't banned, but it's held to the same people-first,
> high-effort quality bar; content made mainly to game rankings is spam regardless of how it's produced.
> ([Search updates changelog][developers-google7])

> Actionable default: unique accurate `<title>` per page, unique human-readable meta description,
> semantically correct headings for users/accessibility — and put effort into genuinely helpful,
> original content instead of chasing an "E-E-A-T score."

→ Code: `code_samples/on-page-meta.html`

---

<a id="s5"></a>
## 5. Diagnosing indexing problems

**Principle.** **Crawled ≠ indexed** — Google evaluates each crawled page separately for index
suitability, so diagnosis is a lookup: read the page's status in Search Console's **Page Indexing**
report (and the **URL Inspection** tool), match it to its cause, apply the fix. ([crawl budget /
crawled≠indexed][developers-google9])

**What the common Page Indexing statuses mean, and the fix**

| Status | Meaning | Fix |
|---|---|---|
| **Discovered – currently not indexed** | Google found the URL but hasn't crawled it yet — often because crawling it was expected to overload the site, so it was rescheduled | Improve server responsiveness/crawl capacity; strengthen internal links to raise the page's importance; give it time ([support-google4]) |
| **Crawled – currently not indexed** | Crawled but not (yet) indexed; may or may not be indexed later | Improve the page's quality, uniqueness, and value; Google says there's **no need to resubmit** repeatedly ([support-google4]) |
| **Duplicate, Google chose different canonical than user** | You marked the page canonical, but Google indexed a different URL it judged a better canonical (often on content quality) | Use **URL Inspection** to see Google's chosen canonical; strengthen/consolidate the intended page ([canonicalization troubleshooting][developers-google55]) |
| **Excluded by 'noindex' tag** | The page carries a `noindex` directive | If you want it indexed, remove `noindex` — and make sure the page is **not** robots.txt-blocked, or the removal is never seen ([block-indexing][developers-google2]) |
| **Blocked by robots.txt** | Disallowed from crawling; it probably won't appear in results, and if it does the result has no description | Run a robots.txt validator to find the blocking rule, then remove/modify it ([blocked by robots.txt][support-google5]) |
| **Soft 404** | The page shows a "not found" message but returns a **200** status | Return a real **404/410** for missing pages, or make the page substantive ([troubleshoot crawling][developers-google54]) |

> Note the trap that spans several statuses: a `noindex` on a robots.txt-**blocked** page is never seen,
> and a robots.txt-blocked page can still be indexed via inbound links — see §0.

**The two diagnostic tools**

- **URL Inspection tool** — shows Google's indexed version and its **chosen canonical**; **Live Test**
  checks the current page for indexing issues and structured data (use it to confirm a fix); **View
  crawled/tested page** exposes the fetched HTML, HTTP response, and page resources; **Request
  indexing** nudges Google after a fix (quota-limited, and doesn't guarantee indexing).
  ([URL Inspection][support-google6]; [test live URL / request indexing][support-google7];
  [ask Google to recrawl][developers-google56])
- **Crawl Stats report** — Googlebot's crawl history; the primary place to spot host **availability
  issues** (5xx spikes, slow responses) that suppress crawling. ([troubleshoot crawling][developers-google54])

→ Code: `code_samples/canonical-and-noindex.html`

---

<a id="s6"></a>
## 6. Structured data

**Principle.** Structured data makes a page **eligible** for rich results (it is not a ranking factor);
use **JSON-LD**, mark up only content that's actually on the page, and include every **required
property** for the type — then test before shipping, because Google retires features.

**Key practices**

- **Use JSON-LD.** Google recommends it as the easiest format to implement and maintain at scale, over
  microdata/RDFa. ([intro to structured data][developers-google28])
- **Quality policy: mark up what's visible.** Don't mark up content that isn't visible to users, don't
  create empty pages just to hold structured data, and **include all required properties** — a type is
  only rich-result-eligible if its required properties are present. ([intro to structured data][developers-google28])
- **Required properties for the common types:**
  - **Product** (product snippet): `name` plus at least one of `review`, `aggregateRating`, or
    `offers`. ([product snippet][developers-google58])
  - **Product** (merchant/shopping listing): a nested **`Offer`** with `price` > 0 and a 3-letter
    ISO 4217 `priceCurrency`. ([merchant listing][developers-google59])
  - **BreadcrumbList:** ≥ 2 `ListItem`s, each with an integer `position` and a `name` (the last item's
    `item` URL is optional — Google uses the page URL). ([breadcrumb][developers-google60])
  - **Organization:** no required properties; add what's relevant and use the **most specific**
    subtype (e.g. `OnlineStore`, a `LocalBusiness` subtype). ([organization][developers-google61])
  - **Recipe:** `recipeIngredient`, `recipeInstructions`, `cookTime`, `recipeYield`, `recipeCategory`,
    `recipeCuisine`, `nutrition`. ([schema.org/Recipe][schema])
- **Test before shipping, then monitor.** The **Rich Results Test** checks which Google rich results
  your markup is eligible for (live URL or pasted code, editable/re-testable); the **Schema Markup
  Validator** validates *all* schema.org markup without Google-feature warnings; Search Console's
  **Rich Results reports** show valid/invalid item counts, the issues causing invalidity, and let you
  verify fixes. ([Rich Results Test / validator][developers-google63]; [Search Console rich-results reports][support-google8])

> **RECENT CHANGE.** Several rich results were retired: **How-To** docs removed Sep 14, 2023;
> **practice problems** deprecated Nov 5, 2025 (phased out from Search/Console/Rich Results Test by
> Jan 2026); **FAQ** restricted to authoritative gov/health sites in 2023, then fully removed — not
> shown from May 7, 2026, docs/tooling removed June 15, 2026. Don't invest in a type without confirming
> it's still supported. ([Search updates changelog][developers-google7])

→ Code: `code_samples/structured-data.jsonld`

---

<a id="s7"></a>
## 7. Sitemaps, logs & crawl diagnostics

**Principle.** Sitemaps are a **discovery hint** listing your canonical, indexable URLs; **server logs**
are ground truth for how Googlebot actually spends crawl budget. Use both alongside the Crawl Stats
report.

**Key practices**

- **Sitemap limits:** one file ≤ **50 MB uncompressed** and ≤ **50,000 URLs**; beyond that, split and
  use a **sitemap index** (itself up to 50,000 sitemaps). ([build a sitemap][developers-google70])
- **List only canonical, indexable URLs** you want in results — not parameter/duplicate/noindex URLs.
  ([build a sitemap][developers-google70])
- **`<lastmod>` must be truthful.** Google only uses it when it's **consistently and verifiably
  accurate**; if it can't be trusted (e.g. every URL shows today), Google ignores it. ([build a sitemap][developers-google70])
- **Submit** via the Search Console Sitemaps report, the Search Console API, or a **`Sitemap:`
  directive in robots.txt** — the robots.txt sitemap URL must be **fully-qualified** (Google doesn't
  guess http/https/www variants). ([build a sitemap][developers-google70])
- **Extensions** for image (≤ 1,000 `image:image` per URL), video (needs `thumbnail_loc`, `title`,
  `description` ≤ 2048 chars, and `content_loc` or `player_loc`), and news (≤ 1,000 `news:news` per
  file) can be **combined in one sitemap** — order after `<loc>` doesn't matter.
  ([image sitemaps][developers-google66]; [combine extensions][developers-google69])
- **Log-file analysis** shows what Search Console can't: exactly which URLs Googlebot fetches and how
  often, exposing crawl-budget waste on low-value URLs (duplicate/sorted variants, infinite-scroll
  dupes, soft 404s) to consolidate or block. ([crawl budget][developers-google9])
- **Verify Googlebot before trusting a log line.** Manually: reverse-DNS the IP (`host`), confirm the
  hostname ends in `googlebot.com` / `google.com` / `googleusercontent.com`, then forward-DNS it back
  to the same IP (bidirectional). At scale: match against Google's published **CIDR IP-range JSON**
  (`common-crawlers.json`, `special-crawlers.json`, user-triggered). Spoofed user-agents are common,
  so this matters. ([verify Googlebot][developers-google39])
- **Crawl Stats report** complements logs with aggregated data — total requests, download size, average
  response time, grouped by response code, file type, purpose (Discovery vs Refresh), and Googlebot
  type, plus a **host-status** view for robots.txt/DNS/connectivity availability issues.
  ([Crawl Stats report][developers-google57])

→ Code: `code_samples/sitemap.xml`, `code_samples/robots.txt`

---

<a id="quick-decision-cheat-sheet"></a>
## Quick decision cheat-sheet

| If you're deciding… | Default to… | Because |
|---|---|---|
| Keep a page out of the index | `noindex` on a **crawlable** page (or password/removal) | `robots.txt` blocks crawling, not indexing — blocked pages still get indexed via links ([robots intro][developers-google3]) |
| Stop wasting crawl on junk URLs | `robots.txt` disallow | `noindex` still costs a fetch; disallow prevents the crawl ([crawl budget][developers-google]) |
| Should I manage crawl budget? | No, unless 1M+ (weekly) or 10k+ (daily) pages | Below that, Google crawls fine on its own ([crawl budget][developers-google]) |
| Rendering strategy for indexable content | SSR or static/SSG (not CSR, not dynamic rendering) | JS content needs render; SSG has best crawl efficiency; dynamic rendering is deprecated ([dynamic rendering][developers-google14]; [Vercel][vercel]) |
| Core Web Vitals to hit | LCP ≤ 2.5 s · INP ≤ 200 ms · CLS ≤ 0.1 (75th pct, field data) | The "good" thresholds Google's page-experience signals use ([defining CWV thresholds][web4]) |
| A page won't index | Read its Page Indexing status, then fix per that status | Crawled ≠ indexed; each status has a specific cause ([indexing report][support-google4]) |
| Structured data format | JSON-LD | Google recommends it; easiest to maintain; validate with the Rich Results Test ([intro][developers-google28]) |
| Sitemap too big | Split at 50k URLs / 50 MB, use a sitemap index | Hard protocol limits ([build sitemap][developers-google70]) |
| Is this really Googlebot in my logs? | Bidirectional reverse+forward DNS, or match CIDR IP JSON | User-agents are spoofed; verify before trusting ([verify Googlebot][developers-google39]) |
| Pagination markup | Unique `?page=n` + self-canonical + `<a href>` links | Google dropped `rel=next/prev`; won't trigger infinite scroll ([pagination][developers-google22]) |
| Container for faceted URLs | `robots.txt` disallow | More effective long-term than canonical/nofollow for crawl control ([faceted nav][developers-google21]) |
| Redirect type for a move | 301 / 308, direct to final URL, kept ≥ 1 year | Permanent redirects pass canonical signal; chains and short lifetimes lose it ([site move][developers-google32]) |
| HTTP→HTTPS in Search Console | Do nothing special (no Change of Address) | Google detects it automatically ([Change of Address][support-google1]) |
| Serve the right language version | hreflang (bidirectional) + distinct URLs, not IP sniffing | Googlebot crawls from the US and doesn't vary location ([multi-regional][developers-google37]) |
| Improve "E-E-A-T" | Put effort into original, people-first content | E-E-A-T isn't a ranking factor; helpfulness is core (Mar 2024) ([ranking systems][developers-google51]) |

<a id="top-anti-patterns"></a>
## Top anti-patterns

- ❌ **`noindex` + `robots.txt` disallow on the same URL** — the crawler never sees the `noindex`, so the
  page can stay indexed. Pick one. ([block-indexing][developers-google2])
- ❌ **Using `robots.txt` to keep a page out of Google** — blocked pages still get indexed via inbound links. ([robots intro][developers-google3])
- ❌ **Relying on `noindex` inside JS on pages you might want indexed** — Google's JS-`noindex` handling is "not well defined and might change." ([Search updates][developers-google7])
- ❌ **Dynamic rendering as a long-term JS-SEO strategy** — deprecated; use SSR/static/hydration. ([dynamic rendering][developers-google14])
- ❌ **JS-only navigation / `javascript:` links** — not reliably crawled; use real `<a href>`. ([crawlable links][developers-google20])
- ❌ **`rel="next"`/`rel="prev"` or canonical-to-page-1 for pagination** — Google no longer uses next/prev; self-canonical each page. ([pagination][developers-google22])
- ❌ **IP-based content localization** — Googlebot crawls from the US and won't see the localized variant. ([multi-regional][developers-google37])
- ❌ **Long redirect chains, or dropping redirects after a few months** — signals leak; go direct and keep ≥ 1 year. ([site move][developers-google32])
- ❌ **Keyword-stuffed titles / duplicated meta descriptions / meta keywords tag** — rewritten, ignored, or useless. ([title link][developers-google43]; [snippet][developers-google44]; [special tags][developers-google46])
- ❌ **Chasing an "E-E-A-T score" or heading-order as ranking levers** — Google says neither is a ranking factor. ([SEO starter guide][developers-google45])

## Sources

Primary sources are Google Search Central, Google Search Console Help, the Search Quality Rater
Guidelines, web.dev, and Chrome DevRel, plus one large-scale rendering study. Each key is defined once;
per-claim verbatim quotes and 3-vote verification live in
[`../raw_outputs/claims/verified-claims.json`](../raw_outputs/claims/verified-claims.json).

[developers-google]: https://developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget
[developers-google1]: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
[developers-google2]: https://developers.google.com/search/docs/crawling-indexing/block-indexing
[developers-google3]: https://developers.google.com/search/docs/crawling-indexing/robots/intro
[developers-google4]: https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag
[developers-google5]: https://developers.google.com/search/docs/crawling-indexing
[developers-google7]: https://developers.google.com/search/updates
[developers-google8]: https://developers.google.com/search/blog/2024/12/crawling-december-resources
[developers-google13]: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
[developers-google14]: https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering
[developers-google15]: https://developers.google.com/search/docs/fundamentals/how-search-works
[developers-google16]: https://developers.google.com/search/docs/crawling-indexing/javascript/fix-search-javascript
[web]: https://web.dev/articles/rendering-on-the-web
[web1]: https://web.dev/rendering-on-the-web/
[vercel]: https://vercel.com/blog/how-google-handles-javascript-throughout-the-indexing-process
[developer-chrome]: https://developer.chrome.com/docs/aurora/inp-in-frameworks
[developers-google19]: https://developers.google.com/search/docs/crawling-indexing/url-structure
[developers-google20]: https://developers.google.com/search/docs/crawling-indexing/links-crawlable
[developers-google21]: https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation
[developers-google22]: https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading
[developers-google23]: https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure
[developers-google32]: https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes
[developers-google33]: https://developers.google.com/search/docs/crawling-indexing/site-move-no-url-changes
[developers-google34]: https://developers.google.com/search/docs/crawling-indexing/301-redirects
[developers-google36]: https://developers.google.com/search/docs/specialty/international/localized-versions
[developers-google37]: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites
[support-google1]: https://support.google.com/webmasters/answer/9370220?hl=en
[support-google2]: https://support.google.com/webmasters/answer/12474899
[developers-google43]: https://developers.google.com/search/docs/appearance/title-link
[developers-google44]: https://developers.google.com/search/docs/appearance/snippet
[developers-google45]: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
[developers-google46]: https://developers.google.com/search/docs/crawling-indexing/special-tags
[developers-google47]: https://developers.google.com/search/blog/2017/06/better-snippets-for-your-users
[developers-google48]: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
[developers-google49]: https://developers.google.com/search/blog/2022/12/google-raters-guidelines-e-e-a-t
[developers-google51]: https://developers.google.com/search/docs/appearance/ranking-systems-guide
[services-google]: https://services.google.com/fh/files/misc/hsw-sqrg.pdf
[web4]: https://web.dev/articles/defining-core-web-vitals-thresholds
[web6]: https://web.dev/articles/vitals
[web9]: https://web.dev/articles/lab-and-field-data-differences
[developers-google53]: https://developers.google.com/search/docs/appearance/page-experience
[developers-google9]: https://developers.google.com/crawling/docs/crawl-budget
[developers-google54]: https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors
[developers-google55]: https://developers.google.com/search/docs/crawling-indexing/canonicalization-troubleshooting
[developers-google56]: https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
[support-google4]: https://support.google.com/webmasters/answer/7440203?hl=en
[support-google5]: https://support.google.com/webmasters/answer/13144973?hl=en
[support-google6]: https://support.google.com/webmasters/answer/9012289?hl=en
[support-google7]: https://support.google.com/webmasters/answer/12482179?hl=en
[developers-google28]: https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data
[developers-google58]: https://developers.google.com/search/docs/appearance/structured-data/product-snippet
[developers-google59]: https://developers.google.com/search/docs/appearance/structured-data/merchant-listing
[developers-google60]: https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
[developers-google61]: https://developers.google.com/search/docs/appearance/structured-data/organization
[schema]: https://schema.org/Recipe
[developers-google63]: https://developers.google.com/search/docs/appearance/structured-data
[support-google8]: https://support.google.com/webmasters/answer/7552505?hl=en
[developers-google70]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
[developers-google66]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps
[developers-google69]: https://developers.google.com/search/docs/crawling-indexing/sitemaps/combine-sitemap-extensions
[developers-google39]: https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
[developers-google57]: https://developers.google.com/search/blog/2020/11/search-console-crawl-stats-report
