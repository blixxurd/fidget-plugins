# Search log: Images, media & text alternatives

Theme slug: `media-and-alternatives`. Researched 2026-11-27 for the web-accessibility context skill.
Author: Fidget Softworks, LLC.

## Method

Went straight to the prioritized primary sources by URL instead of running open web searches,
because the theme maps one-to-one onto W3C pages (WCAG 2.2, Understanding WCAG 2.2, the WAI
Images Tutorial, and WAI "Making Audio and Video Media Accessible") plus MDN Web Docs for the
markup. Each page was downloaded with `curl`, converted to plain text, and every quote in
`claims.json` was checked by script as an exact substring of its page's whitespace-normalized
text (0 misses).

## Queries and fetches

| # | Request | Purpose |
|---|---------|---------|
| 1 | `curl https://www.w3.org/TR/WCAG22/` | Normative text of SC 1.1.1, 1.2.1–1.2.5, 1.4.2, 1.4.5 and glossary (captions, audio description, image of text) |
| 2 | `curl …/WAI/WCAG22/Understanding/non-text-content.html` | 1.1.1 intent, situations A–F, failures F30/F38/F39/F65 |
| 3 | `curl …/Understanding/images-of-text.html` | 1.4.5 intent and logotype/essential reasoning |
| 4 | `curl …/Understanding/captions-prerecorded.html` | 1.2.2 intent, H95/G87/G93, failures F8/F74/F75 |
| 5 | `curl …/Understanding/captions-live.html` | 1.2.4 intent and two-way call scope |
| 6 | `curl …/Understanding/audio-description-prerecorded.html` | 1.2.5 intent and the 1.2.3/1.2.5/1.2.8 relationship |
| 7 | `curl …/Understanding/audio-only-and-video-only-prerecorded.html` | 1.2.1 context |
| 8 | `curl …/Understanding/audio-description-or-media-alternative-prerecorded.html` | 1.2.3 context |
| 9 | `curl …/Understanding/audio-control.html` | 1.4.2 intent, "plays automatically", failures F23/F93 |
| 10 | `curl …/Understanding/name-role-value.html` | 4.1.2 context for icon-only controls |
| 11 | `curl https://www.w3.org/WAI/tutorials/images/decision-tree/` | alt decision tree |
| 12 | `curl …/tutorials/images/{decorative,functional,informative,complex,textual}/` | Per-type alt guidance |
| 13 | `curl https://www.w3.org/WAI/media/av/` and `…/av/{captions,transcripts,description,player}/` | WAI media guidance |
| 14 | `curl …/WAI/WCAG22/Techniques/html/H95`, `…/failures/F93`, `…/failures/F65`, `…/aria/ARIA6` | Technique and failure detail |
| 15 | `curl developer.mozilla.org …/Elements/img`, `…/Elements/track`, `…/Elements/video` | Markup: alt, title, kind default, autoplay |
| 16 | `curl developer.mozilla.org …/ARIA/Reference/Roles/img_role`, `…/Attributes/aria-label`, `…/Attributes/aria-hidden` | SVG role="img", icon-only buttons, hiding decorative icons |
| 17 | `curl developer.mozilla.org …/Media/Guides/Autoplay` | Browser autoplay blocking |

## Sources used in claims (all primary)

- WCAG 2.2 Recommendation — https://www.w3.org/TR/WCAG22/
- Understanding 1.1.1, 1.2.2, 1.2.4, 1.2.5, 1.4.2 (W3C WAI)
- WAI Images Tutorial: decision tree, decorative, functional, informative, complex, images of text
- WAI Making Audio and Video Media Accessible: captions, transcripts, media players
- WCAG 2.2 Techniques: H95, F93
- MDN Web Docs: `<img>`, `<track>`, ARIA img role, aria-label

## Read but not cited (with reason)

- Understanding 1.4.5 (images-of-text.html) — read; its "image of text in addition to real text meets the SC" note was drafted as a claim, then cut to stay within 25 claims. The normative 1.4.5 text is cited from the Recommendation instead.
- Understanding 1.2.1 and 1.2.3 — context only; the 1.2.1 wording is cited via the WAI transcripts page and the 1.2.3/1.2.5 relationship via Understanding 1.2.5.
- Understanding 4.1.2 (name-role-value) — context only; icon-only control naming is better stated on MDN aria-label.
- WAI "Description of Visual Information" (av/description/) — read; useful method guidance (integrated, text file, separate audio) but no claim fit within the cap after the 1.2.5 claims.
- WAI media home (av/) — overview only, no specific requirements.
- Techniques F65 and ARIA6 — read; F30 from the 1.1.1 failures list was preferred for the "filenames/placeholders" misconception, and MDN aria-label covered the same ground as ARIA6 more directly for icon buttons.
- MDN aria-hidden — read; "hide purely decorative icons" and "never on focusable elements" are solid, but dropped to stay within 25 claims. Good candidate for a follow-up claim.
- MDN `<video>` — read; "autoplay=\"false\" still autoplays" and the captions/transcripts accessibility note are practical but were not used for the cap.
- MDN Autoplay guide — read; browser autoplay blocking of audible media is vendor behavior that changes, and WCAG 1.4.2 still applies regardless, so not claimed.
- MDN `<img>` VoiceOver note (role="img" on SVG-sourced `<img>`) — rejected: assistive-technology bug claims need AT vendor confirmation, which was not available.

## Rejected / not pursued

- Third-party blogs and vendor articles on alt text (Axess Lab, Deque, WebAIM) — rejected: secondary; the W3C and MDN pages cover the same points as primary sources.
- Caption style guides (DCMP Captioning Key, BBC Subtitle Guidelines) — not used: they are referenced by Understanding 1.2.2 as resources but are not WCAG authority, and caption-quality metrics are outside AA conformance.
- Media-player comparison table linked from the WAI Media Players page — rejected: last updated July 2016, too stale to support a current recommendation.
