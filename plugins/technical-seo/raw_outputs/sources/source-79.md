# developers.google.com

- **URL:** https://developers.google.com/crawling/docs/crawlers-fetchers/verify-google-requests
- **Citation key:** [developers-google39]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below).

---

## Supporting quotes for verified claims

- **Claim:** To verify a Googlebot request manually, run a reverse DNS lookup on the accessing IP (via the host command), confirm the resulting domain ends in googlebot.com, google.com, or googleusercontent.com, then run a forward DNS lookup on that domain and confirm it resolves back to the original accessing IP (bidirectional verification).
  - **Quote:** “All three primary Google pages state the identical procedure: reverse DNS lookup on the accessing IP, verify the domain is 'either googlebot.com, google.com, or googleusercontent.com,' then a forward DNS lookup confirming it resolves back to the original IP. Example given: host 66.249.66.1 -> crawl-66-249-66-1.googlebot.com -> resolves back to 66.249.66.1.”
- **Claim:** For automated/large-scale verification, Google publishes JSON files of crawler IP ranges in CIDR notation, segmented by crawler type — common-crawlers.json (Googlebot), special-crawlers.json (e.g. AdsBot), and user-triggered-fetchers files — that operators can match crawler IPs against.
  - **Quote:** “Google publishes common-crawlers.json ('Standard crawlers like Googlebot'), special-crawlers.json ('Specialized crawlers such as AdsBot'), and user-triggered-fetchers.json. Docs state the recommended method for large-scale lookups is to 'match the crawler's IP address to the lists of Google crawlers' and fetchers' IP ranges' and 'The IP addresses in the JSON files are represented in CIDR format' (e.g. 66.249.64.0/19). Files are at developers.google.com/static/crawling/ipranges/. Corroborated by Search Engine Journal, Search Engine Land, MERJ.”
