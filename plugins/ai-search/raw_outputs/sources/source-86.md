# blog.cloudflare.com

- **URL:** https://blog.cloudflare.com/ai-search-crawl-refer-ratio-on-radar/
- **Citation key:** [blog-cloudflare3]
- **Quality:** secondary
- **Angle/theme:** Measuring AI referrals & crawler activity
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim (byline and tag list dropped)

---

# The crawl before the fall… of referrals: understanding AI’s impact on content providers

Content publishers welcomed crawlers and bots from search engines because they helped drive traffic to their sites. The [crawlers](https://www.cloudflare.com/learning/bots/what-is-a-web-crawler/) would see what was published on the site and surface that material to users searching for it. Site owners could monetize their material because those users still needed to click through to the page to access anything beyond a short title.

[Artificial Intelligence (AI)](https://www.cloudflare.com/learning/ai/what-is-artificial-intelligence/) bots also crawl the content of a site, but with an entirely different delivery model. These [Large Language Models (LLMs)](https://www.cloudflare.com/learning/ai/what-is-large-language-model/) do their best to read the web to train a system that can repackage that content for the user, without the user ever needing to visit the original publication.

The AI applications might still try to cite the content, but we’ve found that very few users actually click through relative to how often the AI bot [scrapes](https://www.cloudflare.com/learning/bots/what-is-content-scraping/) a given website. We have discussed this challenge in smaller settings, and today we are excited to publish our findings as [a new metric shown on the AI Insights page on Cloudflare Radar](https://radar.cloudflare.com/ai-insights#crawl-to-refer-ratio).

Visitors to Cloudflare Radar can now review how often a given AI model sends traffic to a site relative to how often it crawls that site. We are sharing this analysis with a broad audience so that site owners can have better information to help them make decisions about which AI bots to allow or block and so that users can understand how AI usage in aggregate impacts Internet traffic.

## How does this measurement work?

As HTML pages are arguably the most valuable content for these crawlers, the ratios displayed are calculated by dividing the total number of requests from relevant user agents associated with a given search or AI platform where the response was of `Content-type: text/html` by the total number of requests for HTML content where the `Referer` header contained a hostname associated with a given search or AI platform.

The diagrams below illustrate two common crawling scenarios, and show that companies may use different user agents depending on the purpose of the crawler. The top one represents a simple transaction where the example AI platform is requesting content for the purposes of training an LLM, representing itself as `AIBot`. The bottom one represents a scenario where the example AI platform is requesting content to service a user request — looking for flight information, for example. In this case, it is representing itself as `AIBot-User`. Request traffic from both of these user agents would be aggregated under a single platform name for the purposes of our analysis.

![BLOG-2836 Image 1](https://blog.cloudflare.com/_emdash/api/media/file/01KW461H5XFP16PMQTCN86RXJA.png)

When a user clicks on a link on a website or application, the client will often send a [`Referer:` header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referer) as part of the request to the target site. In the diagram below, the example AI platform has returned content that contains links to external sites in response to a user interaction. When the user clicks on a link, a request is made to the content provider that includes `ai.example.com` in the `Referer:` header, letting them know where that request traffic came from. Hostnames are associated with their respective platforms for the purpose of our analysis.

![BLOG-2836 Image 2](https://blog.cloudflare.com/_emdash/api/media/file/01KW47GXHEV7RQ70PQH429CXNG.png)

## Observations

### Reviewing the ratios

The new metric is presented as a simple table, comparing the number of aggregate HTML page requests from crawlers (user agents) associated with a given platform to the number of HTML page requests from clients referred by a hostname associated with a given platform. The calculated ratio is always normalized to a single referral request.

The table below shows that for the period June 19-26, 2025, as an example, the ratios range from Anthropic’s 70,900:1 down to Mistral’s 0.1:1. This means that Anthropic’s AI platform Claude made nearly 71,000 HTML page requests for every HTML page referral, while Mistral sent 10x as many referrals as crawl requests. (However, traffic referred by Claude’s native app does not include a `Referer:` header, and we believe that the same holds true for traffic generated from other native apps as well. As such, because the referral counts only include traffic from the Web-based tools from these providers, these calculations may overstate the respective ratios, but it is unclear by how much.)

![BLOG-2836 Image 3](https://blog.cloudflare.com/_emdash/api/media/file/01KW44EXS7W3BFF4HAFX0CZS2X.png)

Of course, due in part to changes in crawling patterns, these ratios will change over time. The table above also displays the ratio changes as compared to the previous period, with changes ranging from increases of over 6% for DuckDuckGo and Yandex to Google’s 19.4% decrease. The week-over-week drop in Google’s ratio is related to an observed drop in crawling traffic from `GoogleBot` starting on June 24, while Yandex’s week-over-week growth is related to an observed increase in `YandexBot` crawling activity that started on June 21, as seen in the graphs below.

![BLOG-2836 Image 4](https://blog.cloudflare.com/_emdash/api/media/file/01KW45B723WPC466NNW1GDMT91.png)

![BLOG-2836 Image 5](https://blog.cloudflare.com/_emdash/api/media/file/01KW46K9SGZJPGP64SK68251KS.png)

Radar’s Data Explorer includes a [time series view of how these ratios change over time](https://radar.cloudflare.com/explorer?dataSet=bots.crawlers&groupBy=crawl_refer_ratio&dt=2025-05-01_2025-05-28), such as in the Baidu example below. The time series data is also available through an [API endpoint](https://developers.cloudflare.com/api/resources/radar/subresources/bots/subresources/web_crawlers/methods/timeseries_groups/).

### Patterns in referral traffic

Changes and trends in the underlying activity can be seen in the [associated Data Explorer view](https://radar.cloudflare.com/explorer?dataSet=bots.crawlers&groupBy=referer&timeCompare=1), as well as in the raw data available via API endpoints ([timeseries](https://developers.cloudflare.com/api/resources/radar/subresources/bots/subresources/web_crawlers/methods/timeseries_groups/), [summary](https://developers.cloudflare.com/api/resources/radar/subresources/bots/subresources/web_crawlers/methods/summary/)). Note that the shares of both referral and crawl traffic are relative to the sets of referrers and crawlers included in the graphs, and not Cloudflare traffic overall.

For example, in the referrer-centric view below, covering nearly the first four weeks of June 2025, we can see that referral traffic is dominated by search platform Google, with a fairly consistent diurnal pattern visible in the data. (The `google.*` entry covers referral traffic from the main [google.com](http://google.com) site, as well as local sites, such as [google.es](http://google.es) or [google.com.tw](http://google.com.tw).) Because of prefetching driven by the use of [speculation rules](https://developer.chrome.com/blog/search-speculation-rules), referral traffic coming from Google’s ASN (AS15169) is specifically excluded from analysis here, as it doesn’t represent active user consumption of content.

![BLOG-2836 Image 7](https://blog.cloudflare.com/_emdash/api/media/file/01KW47QFSZW3CPBPA2C583CYNJ.png)

Clear diurnal patterns are also visible in the referral request shares of other search platforms, although the request shares are a fraction of what is seen from Google.

![BLOG-2836 Image 8](https://blog.cloudflare.com/_emdash/api/media/file/01KW47M1918M513RZ04XEFQBR5.png)

Throughout June, the share of traffic referred by AI platforms was significantly lower, even in aggregate, than the share of traffic referred by search platforms.

![BLOG-2836 Image 9](https://blog.cloudflare.com/_emdash/api/media/file/01KW48HGXQMYMHX0C737BK5HBZ.png)

### Changes in crawling traffic

As noted above, the change in ratio values over time can be driven by shifts in crawling activity. These shifts are visible in the [crawling traffic shares available in Data Explorer](https://radar.cloudflare.com/explorer?dataSet=bots.crawlers&groupBy=user_agent&timeCompare=1), as well as in the raw data available via API endpoints ([timeseries](https://developers.cloudflare.com/api/resources/radar/subresources/bots/subresources/web_crawlers/methods/timeseries_groups/), [summary](https://developers.cloudflare.com/api/resources/radar/subresources/bots/subresources/web_crawlers/methods/summary/)). In the crawler-centric view below, covering nearly the first four weeks of June 2025, we can see that the share of requests related to Google’s crawling activity for both their `Googlebot` and `GoogleOther` identifiers falls over the course of the month, with several peak/valley periods. A similar pattern [observed in HTTP request traffic from Google’s AS15169](https://radar.cloudflare.com/explorer?dataSet=http&loc=as15169&dt=2025-05-31_2025-06-27) during that same time period loosely matches this observed drop in share.

![BLOG-2836 Image 10](https://blog.cloudflare.com/_emdash/api/media/file/01KW44F3T2RNMMPRNVJT3X4W31.png)

In addition, it appears that OpenAI’s `GPTBot` saw multiple periods where little-to-no crawling activity was observed throughout the month.

![BLOG-2836 image 11](https://blog.cloudflare.com/_emdash/api/media/file/01KW49KW94PZ0ZXYNKP4PDSHDE.png)

## What this means for content providers

These ratios directly impact the viability of content publication on the Internet. While they will vary over time, the trend continues to be more crawls and fewer referrals when compared in relation to each other. Legacy search index crawlers would scan your content a couple of times, or less, for each visitor sent. A site’s availability to crawlers made their revenue model more viable, not less.

The new data we are observing suggests that is no longer the case. These models continue to consume more content, more frequently, despite sending the same or less traffic to the source of its content.

We have [released new tools](https://blog.cloudflare.com/cloudflare-ai-audit-control-ai-content-crawlers/) over the last year to help site owners take control back. With a single click, publishers can [block the kinds of AI crawlers that train against their content](https://www.cloudflare.com/learning/ai/how-to-block-ai-crawlers/). And today, [we announced new ways](https://blog.cloudflare.com/introducing-pay-per-crawl) to make the exchange of value fair for both sides of the equation. However, we continue to recommend that content creators audit and then enforce their preferred policies for AI crawlers.

## One more thing…

In addition to providing these new insights around crawling and referral traffic and associated trends, we’ve also taken the opportunity to launch expanded Verified Bots content. The [Bots page on Cloudflare Radar](https://radar.cloudflare.com/bots) includes a paginated list of [Verified Bots](https://developers.cloudflare.com/bots/concepts/bot/verified-bots/), displaying the bot name, owner, category, and rank (based on request volume). This list has now been expanded into a [standalone directory in a new Bots section](https://radar.cloudflare.com/bots/directory). The directory, shown below, displays a card for each Verified Bot, showing the bot name, a description, the bot owner and category, and verification status. Users can search the directory by bot name, owner, or description, and can also filter by category (selecting just *Monitoring & Analytics* bots, for example).

![BLOG-2836 image 12](https://blog.cloudflare.com/_emdash/api/media/file/01KW48Z5S042X355R06VVGZBJM.png)

Clicking on a bot name within a card brings up a bot-specific page that includes metadata about the bot, information on how the bot’s user agent is represented in [HTTP request headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/User-Agent) and how it should be [specified in robots.txt directives](https://datatracker.ietf.org/doc/html/rfc9309#name-the-user-agent-line), and a traffic graph that shows associated HTTP request volume trends for the selected time period (with a default comparison to the previous period). Associated data is also available via the [API](https://developers.cloudflare.com/api/resources/radar/subresources/bots/). As we add additional information to these bot-specific pages in the future, we will document the updates in [Changelog entries](https://developers.cloudflare.com/changelog/?product=radar).

![BLOG-2836 image 13](https://blog.cloudflare.com/_emdash/api/media/file/01KW44JEGC9PXSNP7X0K6MYJG0.png)
