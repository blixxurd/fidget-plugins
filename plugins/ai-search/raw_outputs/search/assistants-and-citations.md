# Search log: How ChatGPT, Claude, Perplexity and Copilot find and cite sources

Theme slug: `assistants-and-citations`. Researched 2026-11-27 by Fidget Softworks, LLC.
Pages were fetched with `curl` and turned into plain text. Every `evidence` quote in
`raw_outputs/claims/assistants-and-citations/claims.json` was checked by script against that
text, with whitespace normalized, before the file was written.

## Queries run

1. `help.openai.com publishers and developers FAQ ChatGPT search utm_source=chatgpt.com` (web search)
2. `OpenAI help "utm_source=chatgpt.com" referral publishers 2026` (web search)
3. `support.claude.com enabling and using web search Claude citations` (web search)
4. `"How do Anthropic-hosted browsers identify themselves" Claude-Agent support.claude.com` (web search)
5. `Perplexity publisher program revenue share Comet Plus publishers 2026` (web search)
6. `Perplexity help center how does Perplexity work searches the internet sources citations` (web search, limited to perplexity.ai domains)
7. `blogs.bing.com webmaster Copilot citations AI performance report Bing Webmaster Tools` (web search)
8. `learn.microsoft.com Microsoft Copilot web search Bing grounding queries sent to Bing citations websites` (web search, limited to Microsoft domains)
9. `Anthropic subprocessors list Brave Search web search Claude trust center` (web search)
10. Direct fetches of the priority URLs listed in the brief, plus the links they point to (Google-Extended, IndexNow, Bing grounding post).

## Sources read and used

| Source | Quality | Used for |
|---|---|---|
| https://developers.openai.com/api/docs/bots (redirected from platform.openai.com/docs/bots) | primary | OAI-SearchBot, GPTBot, ChatGPT-User roles and robots.txt behavior |
| https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt | primary | ChatGPT search eligibility, third-party search providers |
| https://web.archive.org/web/20261004224023/https://help.openai.com/en/articles/12627856-publishers-and-developers-faq | primary (archived copy) | utm_source=chatgpt.com referral tagging |
| https://developers.openai.com/api/docs/guides/tools-web-search | primary | API citation display requirement |
| https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler | primary | ClaudeBot, Claude-User, Claude-SearchBot; training-preference signal |
| https://support.claude.com/en/articles/10684626-enable-and-use-web-search | primary | Claude web search citations; Bing-powered image results |
| https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool | primary | API citation display requirement |
| https://docs.perplexity.ai/docs/resources/perplexity-crawlers (redirected from docs.perplexity.ai/guides/bots) | primary | PerplexityBot and Perplexity-User |
| https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work | primary | Numbered citations in answers |
| https://www.perplexity.ai/hub/blog/introducing-the-perplexity-publishers-program | primary | Publishers Program revenue share (2024) |
| https://www.perplexity.ai/hub/blog/introducing-comet-plus | primary | Comet Plus revenue allocation (2025) |
| https://learn.microsoft.com/en-us/copilot/plan/privacy-and-protections | primary | Copilot Chat grounding through the Bing search service |
| https://support.microsoft.com/en-us/privacy/microsoft-copilot/transparency-note | primary | Consumer Copilot hyperlinked citations |
| https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/ | primary | AI Performance report; IndexNow recommendation |
| https://blogs.bing.com/search/2026/6/New-AI-Visibility-Insights-in-Bing-Webmaster-Tools-Intents-Topics-Citation-Share-Compare/ | primary | June 2026 report expansion (supporting source) |
| https://blogs.bing.com/webmaster/2023/9/Announcing-new-options-for-webmasters-to-control-usage-of-their-content-in-Bing-Chat/ | primary | NOCACHE / NOARCHIVE for Bing Chat |
| https://www.indexnow.org/ | primary | IndexNow participants (supporting source) |
| https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/grounding/grounding-with-google-search | primary | Gemini grounding honors Google-Extended |
| https://developers.google.com/crawling/docs/google-extended | primary | Google-Extended scope; no effect on Search |

## Sources read but not cited

| Source | Reason |
|---|---|
| https://openai.com/index/introducing-chatgpt-search/ | 2024 launch post; its points on providers and partners are covered by the current help page. |
| https://support.claude.com/en/articles/18234133 (Anthropic-hosted browsers, Claude-Agent) | On theme only at the edge (agentic browsing, not search or citation); left out to stay within 25 claims. Noted in caveats. |
| https://blogs.bing.com/search/2026/2/Elevating-the-Role-of-Grounding-on-the-AI-Web/ | Says "Microsoft grounding powers nearly every major AI assistant", a broad vendor statement that can't be checked. |
| https://www.indexnow.org/documentation | Protocol mechanics (key file, 10,000 URLs per post) belong to a crawler or indexing theme, not this one. |
| https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers | Covered more precisely by the Google-Extended page. |
| https://docs.perplexity.ai/docs/search/quickstart | API product page; says nothing about how sites get indexed or cited. |

## Sources rejected

| Source | Reason |
|---|---|
| https://help.openai.com/en/articles/12627856-publishers-and-developers-faq (live) | Now returns 302 to /en/articles/20001371 ("ChatGPT Atlas retirement"); the archived copy was used instead. |
| https://www.perplexity.ai/publishers | 404. |
| https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a | Rendered by JavaScript; no body text came back from curl or WebFetch. |
| https://trust.anthropic.com/subprocessors (from anthropic.com/subprocessors) | Rendered by JavaScript; could not confirm the reported Brave Search entry. |
| https://ai.google.dev/gemini-api/docs/google-search | Redirects to a JavaScript-rendered AI Studio page; the Google Cloud grounding page was used instead. |
| Axios, Search Engine Journal, TechCrunch, Digiday, Press Gazette, an independent developer's blog, stackposture, conductatlas (search results) | Secondary. Primary sources existed for every claim made, and the secondary-only points (Comet Plus 80% share, Brave Search subprocessor) were left out instead. |
| Third-party pages on the Bing AI Performance report (seroundtable, searchengineland, similarweb and others) | Secondary; the Bing blog posts are primary. |
