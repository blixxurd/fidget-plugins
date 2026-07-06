# Findings digest

## Theme: On-page & Content

**Research question:** What are the current (2025–2026) on-page SEO and content best practices — title tags and meta descriptions (how Google rewrites them), heading structure, content quality signals, E-E-A-T, the helpful content system (now part of core ranking), keyword usage vs. natural language, and content freshness? Prioritize primary sources: Google Search Central documentation, Google's search quality rater guidelines, ranking-systems documentation, Google engineer statements. Focus on actionable, verifiable guidance an experienced SEO would apply, and note where guidance changed recently (e.g., helpful content update absorbed into core updates, AI-generated content policy).

**Summary.** Synthesis step was skipped or failed — returning 9 verified claims unmerged.

## Confirmed findings (survived 3-vote verification)

### [0] Google generates title links automatically from multiple on-page and off-page sources beyond the <title> element, including headings, og:title meta tags, prominent styled text, anchor text, and inbound link text.
Confidence: high · Sources: [developers-google43]
Evidence: Content in <title> elements, Main visual title shown on the page, Heading elements such as <h1> elements, Content in og:title meta tags, Other content that's large and prominent through the use of style treatments, Other text contained in the page, Anchor text on the page, Text within links that point to the page, [WebSite structured data].

### [1] Google rewrites or replaces title links under specific detectable conditions: half-empty titles, obsolete dates, titles inaccurate to page content, unclear heading hierarchy, language/script mismatch with the page, and repeated boilerplate across pages.
Confidence: high · Sources: [developers-google43]
Evidence: Half-empty title elements, Obsolete dates that don't match visible page content, Inaccurate titles that don't reflect actual page content, Multiple equally-prominent headings with unclear hierarchy, Language/writing system mismatches between title and content, Repeated boilerplate text across similar pages

### [2] Google explicitly advises against keyword stuffing in title elements, saying repeating the same words or phrases multiple times serves no purpose.
Confidence: high · Sources: [developers-google43]
Evidence: Avoid keyword stuffing. It's sometimes helpful to have a few descriptive terms in the <title> element, but there's no reason to have the same words or phrases appear multiple times.

### [3] Google generates search result snippets primarily from the page content itself, and only sometimes uses the meta description tag — specifically when it would give users a more accurate description than content taken directly from the page. Meta descriptions are therefore a suggestion, not a guarantee, of what appears in the snippet.
Confidence: high · Sources: [developers-google44]
Evidence: Snippets are primarily created from the page content itself. However, Google sometimes uses the meta description HTML element if it might give users a more accurate description of the page than content taken directly from the page.

### [4] Google advises against duplicating the same meta description across pages: identical or similar descriptions site-wide are unhelpful when individual pages appear in search results, so each page should have a unique description.
Confidence: high · Sources: [developers-google44]
Evidence: Identical or similar descriptions on every page of a site aren't helpful when individual pages appear in search results.

### [5] Meta descriptions consisting of long keyword strings are less likely to be displayed as the snippet — Google favors descriptions that clearly convey the page's content over keyword stuffing, supporting the natural-language-over-keywords guidance.
Confidence: high · Sources: [developers-google44]
Evidence: Keep in mind that meta descriptions comprised of long strings of keywords don't give users a clear idea of the page's content, and are less likely to be displayed as a snippet.

### [6] Google states that E-E-A-T (E-A-T) is not itself a ranking factor, directly contradicting a common SEO belief that it is a scored signal.
Confidence: high · Sources: [developers-google45]
Evidence: Is E-A-T a Google ranking factor? No, it's not.

### [7] Google says heading element order does not affect rankings — semantic heading order matters for accessibility (screen readers) but not for Google Search.
Confidence: high · Sources: [developers-google45]
Evidence: from Google Search perspective, it doesn't matter if you're using them out of order

### [8] Google generates title links from multiple sources, not just the <title> element, and recommends titles that are unique per page, clear, concise, and accurately descriptive.
Confidence: high · Sources: [developers-google45]
Evidence: unique to the page, clear and concise, and accurately describes the contents
