# Search log: ARIA, accessible names & dynamic content

Theme slug: `aria-and-dynamic-content`. Researched 2026-11-27. Claims file:
[`../claims/aria-and-dynamic-content/claims.json`](../claims/aria-and-dynamic-content/claims.json).

## Method

The priority sources were fetched with `curl` and turned into plain text. Every `evidence`
string in `claims.json` was then checked by script against that text, with whitespace
collapsed. All 25 quotes matched. The web searches were used only to find primary
documentation on single-page-app routing, because the W3C sources do not cover it.

## Queries run

1. `single page application route change announce screen reader focus management w3.org OR developer.mozilla.org`:
   this returned no W3C or MDN normative pages, only community posts, a mailing-list archive, a bug tracker and npm packages.
2. `client-side routing accessibility route announcer focus heading framework documentation`:
   this found framework documentation (SvelteKit, Nuxt, React Router), the Gatsby user-testing write-up and design-system guidance.
3. GitHub API commit history for `techniques/aria/ARIA27.html` in `w3c/wcag`, to date when the ariaNotify technique was added. It has a single commit, dated 2026-05-11.

## Sources read (used)

| Source | Status / date seen | Used for |
|---|---|---|
| https://www.w3.org/TR/using-aria/ | W3C Discontinued Draft, 24 February 2026 | Rules of ARIA use; the document's discontinued status |
| https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/ | APG | "No ARIA is better than bad ARIA"; a role is a promise |
| https://www.w3.org/TR/html-aria/ | W3C Recommendation, 11 August 2026 | Redundant roles; naming-prohibited elements; native vs aria-* attributes |
| https://www.w3.org/TR/wai-aria-1.2/ | W3C Recommendation, 06 June 2023 | aria-label vs aria-labelledby; dialog name; status, alert and live-region politeness; aria-hidden; aria-modal |
| https://www.w3.org/TR/accname-1.2/ | W3C Working Draft, 04 November 2026 | Computation steps: Hidden Not Referenced, LabelledBy, AriaLabel, Host Language Label, Name From Content, Tooltip |
| https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/ | APG | Cardinal rules of naming; aria-label overriding content; no role name in the name |
| https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/ | APG | Disclosure roles, states and keys |
| https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ | APG | Site navigation does not use the menu role |
| https://www.w3.org/WAI/ARIA/apg/patterns/menubar/examples/menubar-navigation/ | APG | Warning against using a menubar for typical site navigation |
| https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ | APG | Menu button roles, states and keys |
| https://www.w3.org/WAI/ARIA/apg/patterns/menubar/ | APG | Tab does not move between menu items (claim cut for length) |
| https://www.w3.org/WAI/ARIA/apg/patterns/tabs/ | APG | Tabs roles, states and keys; automatic activation note |
| https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ | APG | Modal dialog focus, return focus, aria-modal caution |
| https://www.w3.org/WAI/WCAG22/Techniques/html/H102 | WCAG 2.2 technique | Native `<dialog>` behaviors the browser handles |
| https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html | Understanding WCAG 2.2 | 4.1.2 intent; native controls; failures F59 and F68 |
| https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html | Understanding WCAG 2.2 | 4.1.3 text, scope, exclusions and techniques (ARIA22, ARIA19, ARIA23, ARIA25, ARIA27) |
| https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22 | updated 12 January 2026 | role=status; explicit aria-atomic; the container must exist before the message |
| https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA27 | updated 11 May 2026 | ariaNotify is experimental and only a progressive enhancement |
| https://github.com/w3c/wcag/commit/7d72cb56ab1b98f2947b051ccc716a6b01815dee | commit dated 2026-05-11 | Date ARIA27 was added |
| https://svelte.dev/docs/kit/accessibility | vendor docs | SvelteKit route announcement and focus behavior |
| https://nuxt.com/docs/4.x/guide/best-practices/accessibility | vendor docs (Nuxt 4.x) | Nuxt and Vue Router do not move focus; NuxtRouteAnnouncer |
| https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing | secondary, 11 July 2019 | User-testing evidence on focus targets after a route change |

## Researched but cut from claims.json (25-claim cap)

These quotes were confirmed in the fetched text and can be added back if another theme does
not cover them:

- Using ARIA, third rule: "if using role=button the element must be able to receive focus and a user must be able to activate the action associated with the element using both the enter (on WIN OS) or return (MAC OS) and the space key."
- accname 1.2, Hidden Not Referenced note: off-screen content and `opacity:0` are not considered hidden for naming, while `display:none`, `visibility:hidden` and `aria-hidden="true"` are. aria-labelledby can still pull in hidden text.
- APG naming, Rule 4 (Avoid Browser Fallback): "the HTML title and placeholder attributes are used as last resort sources of content for accessible names." Rule 5 and the guidance on concise names say not to include the role name (for example "button") in the accessible name.
- Understanding 4.1.2: F59 (scripted div/span control without a role) and F68 (control without a programmatically determined name).
- APG Menu and Menubar: "Tab and Shift + Tab do not move focus among the items in the menu."
- Understanding 4.1.3: a dialog that takes focus, and content revealed by expanding a menu, accordion or tab, are not status messages. A search results list is not a status message, but "18 results returned" is.
- APG Tabs: arrow keys move between tabs. Automatic activation is recommended only when panels display "without noticeable latency".
- APG Dialog (Modal): mark a dialog modal only when application code blocks all interaction outside it and visual styling obscures that content.
- WAI-ARIA 1.2 aria-hidden: "Authors MAY, with caution, use aria-hidden to hide visibly rendered content from assistive technologies only if the act of hiding this content is intended to improve the experience…"
- WAI-ARIA 1.2: role=alert has an implicit aria-live of assertive and aria-atomic of true. ARIA22 recommends an explicit `aria-atomic="true"` on role=status.
- WCAG 2.5.3 Label in Name: the accessible name contains the visible label text, and the best practice is to put that text at the start of the name. This was likely covered by a forms or labels theme.

## Rejected sources

- oneuptime.com blog, testparty.ai blog, levelup.gitconnected.com, medium.com post, accessibilitytips.netlify.app: secondary blogs; primary framework docs and W3C pages cover the same points.
- WebAIM mailing-list messages and w3c-wai-ig list archive (2016): discussion threads, not guidance or research.
- bugzilla.mozilla.org bug 1574044: a bug report about MDN's own site, not guidance.
- npm packages (screen-reader-route-manager, react-self-focused): library readmes, not authoritative guidance.
- LinkedIn engineering blog (2018, Ember): an older company blog post; SvelteKit and Nuxt docs give current framework behavior.
- bbc.github.io/gel routing and primer.style app-like experiences: design-system guidance, credible but secondary for a W3C-scoped theme; not needed once the framework docs and user research were in hand.
- reactrouter.com accessibility how-to and gatsbyjs.com 2020 follow-up post: found but not fetched; the SvelteKit and Nuxt docs already show the vendor-behavior point.
- Gatsby 2019 post's later "advice now looks like this" section (skip link that takes focus on route change): kept out of the claims because it is the author's evolving recommendation, not a tested result.
