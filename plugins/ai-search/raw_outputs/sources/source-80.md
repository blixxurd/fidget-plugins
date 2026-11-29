# support.google.com

- **URL:** https://support.google.com/analytics/answer/9164320
- **Citation key:** [support-google4]
- **Quality:** primary
- **Angle/theme:** Measuring AI referrals & crawler activity
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim

---

# What's new in Google Analytics

This article provides information on the latest releases in Google Analytics for this year. For information on releases from past years, see the [What's New archive](https://support.google.com/analytics/topic/13420477).

## Releases

- [November 18, 2026]
- [November 11, 2026]
- [November 6, 2026]
- [October 5, 2026]
- [September 29, 2026]
- [September 21, 2026]
- [September 9, 2026]
- [August 11, 2026]
- [August 10, 2026]
- [July 30, 2026]
- [July 28, 2026]
- [July 13, 2026]
- [June 11, 2026]
- [June 8, 2026]
- [May 13, 2026]
- [May 7, 2026]
- [May 4, 2026]
- [April 29, 2026]
- [February 10, 2026]
- [January 16, 2026]

## November 18, 2026

### Google Analytics for Firebase (GA4F) SDK agent skills

App developers leveraging the GA4F SDK can now use Firebase agent skills to empower your coding agents to make changes to your behavioral and conversion tracking for your iOS and Android apps. Initial integration and screen view logging are supported, with support for additional development tasks coming soon.

For more details, see [the Firebase blog post](https://firebase.blog/posts/2026/11/firebase-skills-for-google-analytics).

## November 11, 2026

### New diagnostic in Google Analytics for user-provided data issues

We’ve launched a new diagnostic to alert users of issues with user-provided data (UPD) implementation. If your property fails to receive data or encounters quality issues, diagnostics appear in Google Analytics Admin and Data streams panels. These alerts help you identify implementation issues, and determine if you need to update your tag configuration or change your collection methods for UPD.

[Learn more about user-provided data ](https://support.google.com/analytics/answer/14077171)and [User-provided data diagnostics](https://support.google.com/analytics/answer/17141398).

## November 6, 2026

### Data Manager in Google Analytics (beta)

We’ve launched Data Manager in Google Analytics, a unified hub in your admin console that enables you to seamlessly connect and control product links, data streams, and first-party data. You can also use Data Manager to address diagnostic alerts and monitor connection health.

Learn more about [Data Manager in Google Analytics](https://support.google.com/analytics/answer/18107176).

## October 5, 2026

### User Groups Admin API

Google Analytics now supports a User Groups Admin API, allowing you to manage user group access to your Google Analytics properties and accounts at scale. User groups simplify the process of managing access for large teams, and the User Groups API enables you to maintain and update these configurations programmatically.

This release introduces the following capabilities:

- **Manage user groups**: Create new groups, edit existing group details, or delete groups using their unique identifier.
- **Manage group membership**: Add users to specific user groups, remove users from groups, and assign permission levels as either a Member or Owner.

To use these API features, User Admin or Org Admin permissions are required on the given organization.

Learn more about the [reference docs](https://developers.google.com/marketing-platform/devguides/api/admin/v1/rest) or see the [Developer Changelog](https://developers.google.com/marketing-platform/devguides/api/admin/v1/changelog#2026-09-18_new_access_management_methods) for details.

## September 29, 2026

### Improved app conversion management and reporting capabilities for Google Ads customers

We're extending our cross-channel reporting features and conversion management tools to support app conversions. App conversions are now fully supported in your conversion reports, including performance, attribution analysis, and attribution models, unlocking new cross-channel insights.

Additionally, conversion attribution settings are now adjustable independently for your app conversions, giving you more control over how conversion credit is assigned across channels in your reports.

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property. Cross-channel budgeting features currently support web conversions only.

## September 21, 2026

### Hostname filters

Google Analytics now supports **_Include_ data filters** for hostnames, allowing you to create an allowlist of approved domains authorized to send event data to your property. Previously, filtering was limited to _Exclude_ filters, which required ongoing manual updates to keep up with new sources of spam. By allowing you to define a list of approved hostnames, this feature simplifies configuration and helps ensure the integrity of your analytics data with minimal maintenance. Details to note:

- **Measurement protocol**: Hostname _Include_ filters will not be applied to events sent from the Measurement Protocol, ensuring this data remains unblocked.
- **Empty hostnames**: _Include_ filters will automatically block events with empty hostnames (such as _gtag.js_ traffic), as a missing hostname typically indicates spam or abnormal traffic.

## September 9, 2026

### Dashboards

**Dashboards **are now available in Google Analytics. Dashboards are a highly flexible way to help businesses view their KPIs on a single report. This launch features enhanced UI capabilities, such as intuitive data visualization creation, drag-and-drop functionality, and new report visualizations.

[Learn more about Dashboards.](https://support.google.com/analytics/answer/17217303)

## August 11, 2026

### Updated conversion window configuration

Google Analytics conversions now support custom integer lookback windows for click-through conversions (CTC) and engaged-view conversions (EVC). This update allows Google Analytics to align conversion attribution lookback windows more closely to your unique business cycles.

This update introduces the following custom options:

- **Engaged-view conversion (EVC) windows**: Edit EVC conversion windows to any integer from 1 to 30 days (previously fixed at 3 days).
- **Click-through conversion (CTC) windows**: Set CTC conversion windows to any integer from 1 to 90 days (previously limited to preset values of 1, 7, 14, 30, 60, or 90 days).

You can configure custom conversion windows in Google Analytics under **Advertising** > **Conversion management** > **more options icon** [Image: more menu ] > **Settings**, as well as in the linked Google Ads conversion management interface.

## August 10, 2026

### Campaign data import validation report

We’ve launched a new validation report to help you verify and improve the quality of your [campaign data imports](https://support.google.com/analytics/answer/10071305).

The campaign data import validation report assists you in assessing your non-Google campaign data and imported campaign data. This helps you pinpoint campaigns that lack useful campaign performance data, like cost, clicks, and impressions, and enables you to review previously imported campaign data.

[Learn more about the Campaign data import validation report](https://support.google.com/analytics/answer/17231531)

## July 30, 2026

### New diagnostic in Google Analytics for aggregate parameter issues

We’ve launched a new [diagnostic](https://support.google.com/analytics/answer/16973975) to alert users of issues with campaign data accuracy due to missing URL parameters. Properties where aggregate identifiers (GBRAID and gad_) are missing from the URL will see a new diagnostic, including the problematic URLs and ways to resolve the issue. These identifiers are important for campaign data accuracy.

[Learn more about Aggregate Identifiers](https://support.google.com/analytics/answer/16479993)

## July 28, 2026

### Campaign data import currency update

We've updated campaign data import to require a currency field whenever you upload cost data. This ensures your campaign reporting stays accurate, even if you decide to make changes to your property's currency settings.

When importing your campaign data, you can now choose to map the currency directly from a column in your data source or apply a single, fixed currency to the entire dataset. Any existing campaign data imports will continue to report under the assumption that the imported cost matches your current property currency.

[Learn more about Campaign data import](https://support.google.com/analytics/answer/10071305)

## July 13, 2026

### AdMob linking within Google Analytics

Google Analytics now offers a direct, native product linking flow with AdMob within the Google Analytics Admin interface.
You will see a new "AdMob Links" option under the "Product Links" section in your Google Analytics Admin console. You can now manage connections between App Data Streams and AdMob apps directly within this interface, provided you have Admin or Editor access in Google Analytics and Administrator rights in AdMob.

This update allows you to create, view, or remove these links seamlessly, and powers all of the benefits of AdMob linking:

- Access more customizable features, better facilitate the flow of your data, and view more complete user metrics.
- Enhance data flow transparency to gain insight into performance and user engagement.
- Leverage ad impressions as conversions for [Google Ads tROAS campaigns for ad revenue](https://support.google.com/google-ads/answer/13799577) for customers who [link](https://support.google.com/analytics/answer/9379420) their Google Analytics property to a Google Ads account.

## June 11, 2026

### New Source Group field with update to Source Platform values for improved source analysis

Source grouping is a new dimension concept that consolidates source values for common online platforms - Facebook, Instagram, and TikTok. A single value for a given source is vital for performance and attribution analysis (example: “Facebook”; not “facebook”, “fb”, and “Meta-facebook”), and the Source Group field consolidates various source values to provide that single reporting value.

Source Platform is an existing field that we are updating and improving some classifications to align with our updates for Source Group.

This update enables advertisers to:

- **Better analyze and optimize their cross-channel performance** - Source grouping helps to standardize source dimension values in order to improve your budget analysis and source reporting. You will be able to identify performance and optimization opportunities from both first and third-party platforms and inventory sources. This makes cross-channel reporting in the advertising section more simple and actionable.
- **Standardize reporting** - This update provides the same level of granularity for third-party platforms (TikTok, Pinterest, Amazon) as it does for Google inventory (YouTube, Search, Maps) and automatically bundles disparate messy source values (example: %instagram%, ig) into clean, high-level categories like Instagram (Source Group) /Meta Ads (Source Platform).
- **Future-proof for AI** - Includes built-in grouping for emerging traffic sources like ChatGPT (OpenAI) and Perplexity.
- **Review retroactive insights** - As Source Group is populated retroactively, you can use dimensions to analyze your historical data to take action and optimize advertising.

### Hostname filter

Hostname filters are a new type of filter within the existing Data Filter section of the Admin section. It allows customers to filter out (exclude) events based on their hostname (example: “[google.com](http://google.com)”).

This enables you to make sure any data that does not come from an approved domain is not collected, and therefore can’t distract from your desired analysis.

## June 8, 2026

### New Google Business Profile integration

You can now centrally report on your local business, website, and app metrics. Link your Google Analytics properties with Google Business Profiles (GBP) directly within the Admin panel. This integration enables the seamless import of high-value first-party GBP data. A new dedicated reporting collection surfaces key GBP metrics including interactions, phone calls, bookings, direction requests, and website clicks.

**Metric details:** Access seven core GBP metrics directly in your reports: GBP interactions, calls, bookings, directions, website clicks, messages, and menus.

**Reporting**: A new dedicated collection for Google Business Profiles is automatically added to the Reports menu upon linking, providing a structured view of how your local assets drive engagement.

**Data availability**: GBP metrics are available on a rolling 6-month window. If a selected date range extends beyond this period, Analytics will load the most recent data available from the profile.

This integration helps bridge the gap for measuring in-store intent by providing proxy metrics for physical visits. By centralizing these insights, businesses can better understand the full customer journey and how assets like Search and Maps contribute to overall cross-channel value.

## May 13, 2026

### New AI Assistant traffic measurement

Google Analytics now provides a dedicated way to measure and analyze traffic originating from popular AI assistants. You can now identify how users are discovering your site through chatbots like ChatGPT, Gemini, and Claude via a new **AI Assistant** channel in your Default Channel Group reports.

This update introduces the following changes to your traffic source dimensions:

- **Medium**: A new "ai-assistant" value is automatically assigned when the referrer matches a recognized AI Assistant
- **Channel Group**: These visits are categorized under the "AI Assistant" channel
- **Campaign**: Traffic from these sources will be identified with the "(ai-assistant)" campaign name

This feature helps you monitor how generative AI impacts your business by tracking user clicks, trending AI sources, and how this traffic compares to traditional channels like organic search.

## May 7, 2026

### Data Manager API support for Google Analytics server-to-server events

[Data Manager API](https://developers.google.com/data-manager/api) provides you with an alternative to [Measurement Protocol ](https://developers.google.com/analytics/devguides/collection/protocol/ga4?utm_source=googleblog-adsdevs&utm_medium=blog&utm_campaign=adr-dm-api-r5&utm_content=learnmore-mp)(MP) for sending recommended and custom events directly to your Google Analytics property. You can send events to both your Google Analytics web and app data streams, provided they’re not reserved events.

[Learn more about the steps to upgrade](https://developers.google.com/data-manager/api/devguides/events/analytics/measurement-protocol/upgrade/steps)

## May 4, 2026

### Conversion support in the Data API

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property.

Cross-channel [conversion reporting data](https://support.google.com/analytics/answer/16638051) is now available from the Google Analytics Data API in alpha for Google Analytics and Google Ads customers. Google Analytics developers can now gain programmatic access to the same paid and organic reporting data that's available in the Analytics advertising section's Conversion performance report. Refer to the [Google Analytics Data API changelog](https://developers.google.com/analytics/devguides/reporting/data/v1/changelog#2026-04-23_added_support_for_conversion_reporting_in_v1_alpha) for more details about this new API surface.

## April 29, 2026

### Configure your Google Analytics settings using Task Assistant

To help you get the most out of your Google Analytics property, we are introducing Task Assistant. Task Assistant provides tailored recommendations to help you optimize your configuration and improve data collection,. Available from the left navigation menu, it organizes these recommendations into actionable categories, such as connecting your accounts, enhancing your reporting, and fixing data issues. You can easily manage your property's progress by marking tasks as complete as you finish them, or skipping tasks that aren't relevant to your current business goals. Return back to the Task Assistant for additional tasks.

[Learn more about Task Assistant](https://support.google.com/analytics/answer/16888318)

## February 10, 2026

### Generated insights on the Home page

We’ve added **Generated insights** to your Home page. This feature summarizes the top three data changes since your last visit, including key configuration updates, anomalies, and seasonality trends.This helps you quickly catch up on what’s happening in your property and spot performance shifts without needing to dig into detailed reports.

[Learn more about Generated insights](https://support.google.com/analytics/answer/15598263)

### Cross-channel budgeting (Beta)

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property.

The Google Analytics team is excited to announce the release of cross-channel budgeting. Use cross-channel budgeting to track performance and optimize paid channel investments.

## January 16, 2026

### Cross-channel budgeting (Beta)

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property.

The Google Analytics team is excited to announce the release of cross-channel budgeting. Use cross-channel budgeting to track performance and optimize paid channel investments.

- **Projection plans** help you identify areas for improvement and make quick optimization decisions. You can see how advertising channels are expected to perform against your performance indicators (KPIs) like spend, conversions, and revenue.
- **Scenario plans** help you determine the optimal distribution of your budget for future media initiatives by letting you explore potential ROI at different budget levels.

With these tools, you'll be able to answer critical questions like, "Is my spend on track?", "How many future conversions are forecasted based on my planned spend?" and “How should I allocate my budgets to maximize revenue and ROI?”

[Learn more about cross-channel budgeting](https://support.google.com/analytics/answer/14896117)

### Improved web conversion management and reporting capabilities for Google Ads customers (Beta)

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property.

More flexible web conversion management tools and new cross-channel reporting features are now available for marketers and advertisers.

Conversion attribution settings are now adjustable independently for every conversion, enabling customers to fine-tune their bidding strategies in Google Ads, eliminate a common cause of conversion reporting discrepancies versus Google Ads, and gain greater confidence in the efficacy of their ad spend.

We’re also adding more comprehensive cross-channel reporting features and capabilities, including new reporting dimension filters, to unlock new insights.

[Learn more about cross-channel conversion reporting in Analytics](https://support.google.com/analytics/answer/16638051)

### Conversion attribution analysis report (Beta)

This feature may not be available to your Google Analytics property. The Google Analytics team is actively working to expand this feature to more properties. Reach out to your support team if you have questions about the eligibility of your property.

The **Conversion attribution analysis **report is a new addition to the advertising workspace that provides customers with the ability to uncover the full value of their marketing channels across the entire customer journey.

This report helps you visualize how different touchpoints contribute to your bottom line through two specialized views:

- [**Assisted conversions (Last Click)**](https://support.google.com/analytics/answer/16590327)**:** This view allows you to see "Assists"—touchpoints that engaged customers early in their journey but weren't the final click. This is essential for identifying undervalued upper-funnel channels, such as YouTube or Demand Gen, that drive interest before a final search or direct visit.

- [**Refined funnel analysis (Data-driven attribution)**](https://support.google.com/analytics/answer/16590328)**:** This view categorizes touchpoints into Early, Mid, and Late stages. We now separate single-touchpoint paths from multi-touchpoint journeys, giving you a clearer picture of which campaigns are closing complex journeys versus those that act as standalone drivers.

By using these new insights, advertisers can better justify upper-funnel spend and build a more holistic budget strategy that rewards every stage of the funnel.
