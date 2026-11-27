# Search log: The AI crawler landscape (crawler-landscape)

Researched 2026-11-27 by Fidget Softworks, LLC. Pages were fetched with `curl` and converted to text; every evidence quote in `raw_outputs/claims/crawler-landscape/claims.json` was checked by script as a substring of the whitespace-normalized page text (25 of 25 matched).

## Queries run

| Query / action | Tool | Result |
|---|---|---|
| Fetch platform.openai.com/docs/bots | curl | Read: OpenAI crawler overview (OAI-SearchBot, OAI-AdsBot, GPTBot, ChatGPT-User) |
| Fetch Anthropic help article 8896518 (crawlers) | curl | Read: ClaudeBot, Claude-User, Claude-SearchBot, robots.txt, Crawl-delay, IP list, Oct 30 2026 training signal |
| Fetch support.claude.com article 18234133 (hosted browsers) | curl | Read: Claude-Agent and its IP file; verified but cut to stay within 25 claims |
| Fetch developers.google.com/search/docs/crawling-indexing/google-common-crawlers | curl | Redirects to developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers; read |
| Fetch Google pages linked from it: google-extended, verify-google-requests, google-user-triggered-fetchers, allow-google-agent, changelog | curl | Read; changelog used to date Google-Agent (March 2026), the shared-signal note (October 30, 2026) and the new Google-Extended page (November 24, 2026) |
| Fetch support.apple.com/en-us/119829 (About Applebot) | curl | Read; page published September 4, 2026 |
| Fetch docs.perplexity.ai/guides/bots | curl | Redirects to docs.perplexity.ai/docs/resources/perplexity-crawlers; read |
| Fetch developers.facebook.com/docs/sharing/webmasters/web-crawlers/ | curl | Browser UA returned HTTP 400; a plain UA redirected to /documentation/sharing/webmasters/web-crawlers and returned the page as Markdown; read |
| Fetch commoncrawl.org/ccbot and commoncrawl.org/faq | curl | Read |
| Fetch developer.amazon.com/amazonbot | curl | Redirects to developer.amazon.com/docs/amazonbot/amazonbot; read (last modified October 26, 2026) |
| Fetch bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0 | curl, WebFetch | Script-rendered; no body text returned. Rejected (unreadable) |
| "Bing webmaster blog Copilot bingbot robots.txt NOCACHE NOARCHIVE Bing Chat content use" | WebSearch | Led to the 2023 Bing Chat controls post and 2026 secondary coverage of new AI preferences |
| "blogs.bing.com webmaster AI training AI grounding preferences robots.txt NOARCHIVE NOCACHE retire 2026" | WebSearch | Secondary coverage only; the original post was found through a link in seroundtable.com |
| Fetch blogs.bing.com/webmaster/feed | curl | October 30, 2026 post not in this feed (it is on the Search blog) |
| Fetch blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/ | curl | Read: primary source for Microsoft's AI Training / AI Grounding preferences covering Bing, Copilot, Microsoft 365 |
| "Bing \"Verify Bingbot\" reverse DNS search.msn.com bingbot.json official" | WebSearch | Found the 2012 Bing post on verifying Bingbot |
| Fetch blogs.bing.com/webmaster/2012/08/31/how-to-verify-that-bingbot-is-bingbot | curl | Read; partly outdated (says Bing publishes no IP list), so not used for a claim |
| Fetch bing.com/toolbox/bingbot.json | curl | Exists (JSON IP prefixes), but no current Microsoft documentation text was readable to quote |
| "Bytespider official ByteDance crawler documentation robots.txt user agent page" | WebSearch | Third-party pages only |
| Probe zhanzhang.toutiao.com, bytespider.bytedance.com, bytedance.com/en/bytespider | curl | Script-rendered app, DNS failure, and 404 in that order. No primary ByteDance source |

## Sources used (all primary)

- https://platform.openai.com/docs/bots
- https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers
- https://developers.google.com/crawling/docs/google-extended
- https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
- https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers
- https://support.apple.com/en-us/119829
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/
- https://developers.facebook.com/documentation/sharing/webmasters/web-crawlers
- https://commoncrawl.org/ccbot
- https://commoncrawl.org/faq
- https://developer.amazon.com/docs/amazonbot/amazonbot

## Read, not cited

- https://support.claude.com/en/articles/18234133 (Claude-Agent hosted browsers): accurate, but left out to stay within 25 claims; agentic browsers are close to the edge of this theme.
- https://developers.google.com/crawling/docs/crawlers-fetchers/allow-google-agent and https://developers.google.com/crawling/docs/changelog: used to date Google-Agent and the shared-signal note; left out to stay within 25 claims.
- https://blogs.bing.com/webmaster/2012/8/How-to-Verify-that-Bingbot-is-Bingbot/: primary, but from 2012, and its statement that Bing publishes no IP list is now contradicted by bing.com/toolbox/bingbot.json.

## Rejected

- bing.com/webmasters/help/* pages: script-rendered, so no text could be quoted.
- seroundtable.com, searchengineland.com, relevantaudience.com, ctol.digital, ppc.land, gracker.ai, how2shout.com, techenclave.com (Bing AI preference coverage): secondary; the Microsoft original was used instead.
- darkvisitors.com, knownagents.com, datadome.co, cside.com, stackfox.co, trakkr.ai, chrisleverseo.com (Bytespider): third-party, and they contradict one another on robots.txt compliance; no primary ByteDance source was available to check them against.
- techcommunity.microsoft.com thread on Verify Bingbot: user forum post, not authoritative.
- trustmyip.com Bingbot verifier: third-party tool.
