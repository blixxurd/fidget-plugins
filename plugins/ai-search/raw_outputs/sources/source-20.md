# developers.cloudflare.com

- **URL:** https://developers.cloudflare.com/bots/changelog/
- **Citation key:** [developers-cloudflare]
- **Quality:** primary
- **Angle/theme:** Controlling AI access
- **Retrieval:** Fetched 2026-11-27 with curl (desktop browser User-Agent); main content, verbatim (full changelog as published).

---

# Changelog

[Subscribe to RSS](/bots/changelog/index.xml)

## 2026-11-13

**Swahili language support for Challenge Pages**

Cloudflare Challenge Pages now support Swahili (Kenya), allowing visitors whose browser language preference is `sw` or `sw-ke` to receive a localized challenge experience.

Refer to [supported languages](/cloudflare-challenges/reference/supported-languages/) for more information about language detection and supported language codes.

## 2026-07-01

**New options to manage AI traffic**

All customers can now manage AI crawlers by behavior — [Search, Agent, and Training](/bots/concepts/bot/#ai-bots) — instead of a single Block AI bots toggle. Configure these options from [Block AI Bots](/bots/additional-configurations/block-ai-bots/). New defaults, in which Training and Agent are blocked on pages that display ads while Search remains allowed, take effect for new domains on September 15, 2026.

## 2026-07-01

**BotBase and Business Insights for Enterprise Bot Management**

Enterprise Bot Management customers can now use [BotBase](/bots/botbase/), a searchable directory of all tracked bots and agents with their behavior classification and detection IDs, and [Business Insights](/bots/business-insights/), a dashboard showing site-wide and per-operator crawl-to-referral ratios alongside bot traffic to your content.

## 2025-07-02

**Managed robots.txt will prepend existing files**

Cloudflare will prepend our managed `robots.txt` before your existing `robots.txt`, combining both into a single response.

## 2025-06-26

**Web Bot Auth is now available for bot verification**

Web Bot Auth is an authentication method that leverages cryptographic signatures in HTTP messages to verify that a request comes from an automated bot. This provides a more robust way of verifying bots.

## 2025-05-14

**Anomaly detection events now receive a bot score of 2**

Events detected by the [anomaly detection engine](/bots/concepts/bot-detection-engines/#anomaly-detection-enterprise) are now given a bot score of 2.

## 2025-05-08

**Machine Learning model v9 is now the default model**

[Machine Learning model v9](/bots/reference/machine-learning-models/#model-versions-and-release-notes) is now the default model for all new zones and existing zones set to use the latest machine learning model.

## 2025-04-28

**Managed robots.txt is now available**

Direct AI crawlers on what they can and cannot scrape from your website or application by [implementing a `robots.txt` file](/bots/additional-configurations/managed-robots-txt/) to your domain.

## 2025-04-24

**Bot Detection Alerts are now available**

You can now create a [Bot Detection Alert](/bots/reference/alerts/) to notify you when Cloudflare detects a spike in Bot traffic on your website.

## 2024-08-19

**AI bots is now a managed rule**

[AI bots protection](/bots/concepts/bot/#ai-bots) has been upgraded from a custom rule to a managed rule.
