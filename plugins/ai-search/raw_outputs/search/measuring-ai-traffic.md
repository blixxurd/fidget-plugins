# Search log: Measuring AI referrals & crawler activity

Theme slug: `measuring-ai-traffic`
Researched: 2026-11-27
Author: Fidget Softworks, LLC

Pages were downloaded with `curl` and converted to plain text. Each `evidence` string in
`raw_outputs/claims/measuring-ai-traffic/claims.json` was checked by script against that text,
with whitespace collapsed, before the file was written.

## Queries run

1. `ChatGPT search utm_source=chatgpt.com referral help.openai.com publishers`
2. `Search Console Performance report AI Overviews AI Mode traffic included support.google.com`
3. `GA4 default channel group "AI assistants" channel`
4. `OpenAI help center "utm_source=chatgpt.com" publishers FAQ OAI-SearchBot analytics` (extended)
5. `"utm_source=chatgpt.com" site:openai.com OR site:help.openai.com OR site:developers.openai.com`
6. `Cloudflare blog crawl-to-refer ratio AI crawlers Anthropic OpenAI Perplexity 2026`
7. `Anthropic ClaudeBot Claude-User Claude-SearchBot IP addresses verify crawler support.claude.com`
8. `Cloudflare Radar 2025 Year in Review crawl-to-refer ratio AI platforms`
9. `Bing Webmaster Tools AI Performance report Copilot citations blogs.bing.com`
10. `verify bingbot reverse DNS search.msn.com bingbot.json Bing Webmaster`
11. `developers.openai.com commerce merchants "utm_source" chatgpt.com product feed link tracking`
12. `Perplexity referral traffic analytics referrer perplexity.ai publishers documentation track traffic`

## Sources read and used

| Source | Quality | Used for |
|---|---|---|
| https://support.google.com/analytics/answer/9756891 (Default channel group) | primary | AI Assistant channel definition and rule; AI Overviews and AI Mode in Organic Search; default group can't be edited |
| https://support.google.com/analytics/answer/9164320 (What's new in Google Analytics) | primary | AI Assistant channel announced 2026-05-13 |
| https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq | primary (archived) | utm_source=chatgpt.com statement |
| https://help.openai.com/en/articles/12627856-publishers-and-developers-faq | primary | Live URL checked; on 2026-11-27 it redirects (302, then 301) to "ChatGPT Atlas retirement" (article 20001371) |
| https://platform.openai.com/docs/bots | primary | Per-bot IP range files; ChatGPT-User behavior |
| https://developers.google.com/search/docs/appearance/ai-features | primary | AI features counted in Search Console "Web" search type |
| https://support.google.com/webmasters/answer/7042828 | primary | How AI Overviews and AI Mode clicks, impressions and positions are counted |
| https://support.google.com/webmasters/answer/16984139 | primary | Generative AI performance report: scope, metric, rollout date, missing-report causes |
| https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports | primary | Report announced 2026-06-03 for a subset of sites; more metrics may come later |
| https://developers.google.com/search/docs/monitor-debug/identify-google-search-traffic | primary | Google Search referrer policy is origin only |
| https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests | primary | Reverse and forward DNS verification; IP range file names |
| https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers | primary | Google-Agent and user-triggered-agents.json |
| https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers | primary | Google-Extended has no user agent string of its own |
| https://docs.perplexity.ai/guides/bots | primary | PerplexityBot and Perplexity-User IP range files |
| https://support.claude.com/en/articles/8896518 | primary | Anthropic crawler IP list (links to claude.com/crawling/bots.json) |
| https://support.claude.com/en/articles/18234133 | primary | Claude-Agent user-agent token and IP list at /.well-known/sail |
| https://blogs.bing.com/webmaster/2012/8/How-to-Verify-that-Bingbot-is-Bingbot/ | primary (2012) | Bingbot reverse and forward DNS check |
| https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/ | primary | Bing AI Performance report: scope and launch date |
| https://blog.cloudflare.com/ai-search-crawl-refer-ratio-on-radar/ | secondary | How the crawl-to-refer ratio is defined; native-app Referer caveat |
| https://blog.cloudflare.com/radar-2025-year-in-review/ | secondary | Crawl-to-refer ranges for 2025 |

Live checks made on 2026-11-27, cited in caveats only:
- https://claude.com/crawling/bots.json returned JSON (creationTime 2026-10-20).
- https://openai.com/searchbot.json, https://www.perplexity.ai/perplexitybot.json and
  https://developers.google.com/static/crawling/ipranges/user-triggered-agents.json all returned JSON.
- https://www.bing.com/toolbox/bingbot.json returned 200.

## Sources read but not cited

- https://blog.cloudflare.com/crawlers-click-ai-bots-training/ (Cloudflare, 2025-08-29): has
  crawl-to-refer figures for January to July 2025, such as Anthropic at 38,065:1 and OpenAI at
  1,091:1 in July 2025. The 2025 Year in Review covers the same metric over the full year, so
  only that post is cited, which avoids conflicting point figures.
- https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/
  (2026-06-16): adds Intents, Topics, Citation Share and Compare to the AI Performance report.
  It is relevant but was cut to stay within the 25-claim limit.
- https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt: says to allow
  OAI-SearchBot and OpenAI's searchbot IPs. That is about access control rather than
  measurement, and other themes cover it.
- https://developers.openai.com/commerce/guides/submit-product-feeds.md: has no UTM or attribution
  guidance now. The old best-practices page only points here.
- The Google Analytics source-category spreadsheet (a PDF linked from answer 9756891): lists only
  search, social, video and shopping sources, with no AI assistant entries. Its absence is noted
  in caveats.

## Rejected

- searchenginejournal.com, searchengineland.com, seroundtable.com, cmswire.com,
  practicalecommerce.com, martech.org, neilpatel.com, techwyse.com, xponent21.com and dev.to:
  secondary coverage of GA4 and Search Console changes. Google's own help pages and blog cover
  the same facts.
- searchengineland.com/anthropic-claude-bots-470171: says Anthropic doesn't publish IP ranges,
  which Anthropic's own help page now contradicts.
- ppc.land/claudebot: secondary; Anthropic's own page was used instead.
- Shopify community thread about `utm_source=chatgpt.com&utm_medium=feed` and `oppcref`: one
  merchant's anecdote, not documentation.
- meetanshi.com, rightblogger.com, brandclickx.com, swetrix.com and usehardal.com: vendor and
  blog how-to guides on AI referrer tracking, with no primary authority.
- Similarweb and Chartbeat AI traffic figures, as relayed by blogs: third-party estimates, not
  the crawl-to-referral data the scope asks for, and not fetched from the source.
- ithome.com.tw, betanews.com and infoq.com: secondary retellings of the Cloudflare Year in
  Review. The Cloudflare post itself was used.
- trustmyip.com and fraudblocker.com: ad-supported tool pages on Bingbot verification.
- Results whose titles were URL fragments or query-string variants of the OpenAI FAQ: duplicate
  index entries of one page.
