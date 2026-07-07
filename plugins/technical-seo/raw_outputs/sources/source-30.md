# developers.google.com

- **URL:** https://developers.google.com/search/docs/crawling-indexing/javascript/fix-search-javascript
- **Citation key:** [developers-google16]
- **Quality:** primary
- **Retrieval:** Verified primary quotes captured by deep-research 3-vote verification (below). Full-page text not mirrored; each quote is the passage that supported a surviving claim.

---

## Supporting quotes for verified claims

- **Claim:** Googlebot's Web Rendering Service is stateless (it clears local storage, session storage, and cookies across page loads, each load starting clean) and retrieves content only over HTTP — it does not support WebSockets or WebRTC — so sites must provide an HTTP fallback or content delivered over those protocols will not be indexed.
  - **Quote:** “Google: 'WRS does not retain state across page loads. Local Storage and Session Storage data are cleared across page loads' and 'HTTP Cookies are cleared across page loads.' Also: 'Googlebot uses HTTP requests to retrieve content from your server. It does not support other types of connections, such as WebSockets or WebRTC connections... make sure to provide an HTTP fallback.' Claims 13 and 14 merged, both 3-0 primary.”
  - **Verification:** deep-research 3-vote (survived)
