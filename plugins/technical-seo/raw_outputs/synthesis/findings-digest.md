# Findings digest

## Theme: Indexing Diagnosis

**Research question:** What are the current (2025–2026) statuses in the Google Search Console "Page indexing" (Index Coverage) report, and how does an experienced technical SEO diagnose why a page is not indexed? For each common reason, explain what it means and how to fix it: "Crawled - currently not indexed", "Discovered - currently not indexed", "Duplicate without user-selected canonical", "Duplicate, Google chose different canonical than user", "Excluded by 'noindex' tag", "Blocked by robots.txt", "Soft 404", "Not found (404)", "Page with redirect", "Alternate page with proper canonical tag", "Blocked due to unauthorized request (401)". Also cover the URL Inspection Tool (live test, view crawled page, request indexing) and the Crawl Stats report for diagnosis. Prioritize primary sources: Google Search Central documentation and Google Search Console Help.

**Summary.** Synthesis step was skipped or failed — returning 22 verified claims unmerged.

## Confirmed findings (survived 3-vote verification)

### [0] Being crawled does not guarantee indexing; each crawled page is separately evaluated for index suitability.
Confidence: high · Sources: [developers-google9]
Evidence: Not every page that is crawled will necessarily be indexed. After crawling, each page must be evaluated, consolidated, and assessed to determine its suitability for the index.

### [1] A soft 404 error occurs when a URL returns a page telling the user it does not exist while also returning a 200 (success) HTTP status code, and such pages are excluded from search results.
Confidence: high · Sources: [developers-google54]
Evidence: A soft 404 occurs "when a URL that returns a page telling the user that the page does not exist and also a 200 (success) status code."

### [2] The Crawl Stats report is Google's primary diagnostic tool for showing Googlebot's crawling history and revealing when Google encountered availability issues on a site.
Confidence: high · Sources: [developers-google54]
Evidence: Crawl Stats Report: The primary diagnostic tool shows Googlebot's crawling history. "The report shows when Google encountered availability issues on your site."

### [3] Google's 'Crawled - currently not indexed' status means the page was crawled but not indexed, and Google advises against resubmitting the URL for crawling.
Confidence: high · Sources: [support-google4]
Evidence: The page was crawled by Google but not indexed. It may or may not be indexed in the future; no need to resubmit this URL for crawling.

### [4] 'Discovered - currently not indexed' means Google found the URL but has not crawled it yet, typically because crawling it was expected to overload the site, so the crawl was rescheduled.
Confidence: high · Sources: [support-google4]
Evidence: The page was found by Google, but not crawled yet. Typically, Google wanted to crawl the URL but this was expected to overload the site; therefore Google rescheduled the crawl.

### [5] 'Soft 404' means the page returns a user-friendly 'not found' message to users but responds with a non-404 (e.g., 200) HTTP status code rather than a proper 404.
Confidence: high · Sources: [support-google4]
Evidence: The page request returns what we think is a soft 404 response. This means that it returns a user-friendly 'not found' message but not a 404 HTTP response code.

### [6] 'Duplicate, Google chose different canonical than user' means the page declares itself canonical but Google indexed a different URL it considers a better canonical instead.
Confidence: high · Sources: [support-google4]
Evidence: This page is marked as canonical for a set of pages, but Google thinks another URL makes a better canonical. Google has indexed the page that we consider canonical rather than this one.

### [7] Even when a site owner explicitly designates a canonical page, Google may select a different canonical URL, for reasons such as content quality, which produces the GSC status 'Duplicate, Google chose different canonical than user'.
Confidence: high · Sources: [developers-google55]
Evidence: Even if you explicitly designate a canonical page, Google might choose a different canonical for various reasons, such as the quality of the content.

### [8] To diagnose which URL Google treats as canonical for a given page, Google recommends using the URL Inspection tool in Search Console.
Confidence: high · Sources: [developers-google55]
Evidence: The page recommends using the URL Inspection tool to determine which page Google considers canonical.

### [9] The noindex directive can be implemented either as an HTML <meta> tag (e.g. <meta name="robots" content="noindex">) or as an HTTP response header (X-Robots-Tag: noindex), the latter being useful for non-HTML resources like PDFs.
Confidence: high · Sources: [developers-google2]
Evidence: `noindex` is a rule set with either a `<meta>` tag or HTTP response header and is used to prevent indexing content by search engines that support the `noindex` rule, such as Google.

### [10] For a noindex rule to work, the page must NOT be blocked by robots.txt, because a crawler blocked from the page never sees the noindex directive.
Confidence: high · Sources: [developers-google2]
Evidence: For the `noindex` rule to be effective, the page or resource **must not** be blocked by a robots.txt file, and it has to be otherwise accessible to the crawler.

### [11] A page in the "Blocked by robots.txt" status is prevented from being crawled and probably won't appear in Google Search results; if it does appear, the result won't include a description.
Confidence: high · Sources: [support-google5]
Evidence: probably won't appear in Google Search results ... won't include a description

### [12] Verified site owners diagnose robots.txt blocking by using the URL Inspection tool in Search Console and checking the Page indexing section status for the URL.
Confidence: high · Sources: [support-google5]
Evidence: Access the URL Inspection tool in Search Console / Inspect the URL from your Google search result / Check the "Page indexing" section status

### [13] To fix the block, use a robots.txt validator to identify which rule is blocking the page, then remove or modify that blocking rule per robots.txt syntax (or consult the hosting provider's documentation for platforms like Wix, Joomla, or Drupal).
Confidence: high · Sources: [support-google5]
Evidence: use a robots.txt validator to identify which rule is blocking your page ... Remove or modify the blocking rule according to robots.txt syntax guidelines

### [14] A robots.txt file controls crawler access to URLs but is not a mechanism to keep a page out of Google's index; noindex or password protection is required to prevent indexing.
Confidence: high · Sources: [developers-google3]
Evidence: it is not a mechanism for keeping a web page out of Google. To keep a web page out of Google, block indexing with `noindex` or password-protect the page.

### [15] A URL disallowed in robots.txt can still be indexed by Google if it is linked from other sites, even though Google won't crawl the blocked content.
Confidence: high · Sources: [developers-google3]
Evidence: A page that's disallowed in robots.txt can still be indexed if linked to from other sites. While Google won't crawl or index the content blocked by a robots.txt file, we might still find and index a disallowed URL if it is linked from other places on the web.

### [16] The URL Inspection tool provides information about Google's indexed version of a specific page and lets you test whether a URL might be indexable.
Confidence: high · Sources: [support-google6]
Evidence: The URL Inspection tool provides information about Google's indexed version of a specific page, and also allows you to test whether a URL might be indexable.

### [17] The live test feature checks the current page for indexing issues and structured data and is useful for confirming a fix, but a positive result does not guarantee appearance in Search results.
Confidence: high · Sources: [support-google6]
Evidence: Run a live test of a URL in your property to check for indexing issues, structured data, and more.

### [18] After fixing a page problem, the URL Inspection Tool lets you re-verify the fix by clicking 'Test Live URL', which runs a real-time test whose results are less comprehensive than the indexed Google information but useful for confirming fixes.
Confidence: high · Sources: [support-google7]
Evidence: The results are not as comprehensive as the Google index information, but the live test is useful when fixing a problem on a page.

### [19] Once indexing issues are resolved, the technical SEO can use the 'Request indexing' button to tell Google the page has changed and prompt another indexing attempt.
Confidence: high · Sources: [support-google7]
Evidence: click **Request indexing** to tell Google that the page has changed and is ready for another index attempt.

### [20] The URL Inspection Tool's 'View crawled page' / 'View tested page' function exposes the fetched HTML, HTTP requests and responses, and a screenshot of how Googlebot renders the page.
Confidence: high · Sources: [support-google7]
Evidence: click **View crawled page** or **View tested page**

### [21] To request a recrawl of a small number of individual URLs, use the URL Inspection tool's request indexing feature; you must be an owner or full user of the Search Console property to do so.
Confidence: high · Sources: [developers-google56]
Evidence: To request a crawl of individual URLs, use the URL Inspection tool... You must be an owner or full user of the Search Console property to be able to request indexing.

## Refuted claims (for transparency)

- "The tool reports one of three top-level index statuses: 'URL is on Google', 'URL is on Google, but has issues', or 'URL is not on Google'." (https://support.google.com/webmasters/answer/9012289?hl=en, vote 0-3)
