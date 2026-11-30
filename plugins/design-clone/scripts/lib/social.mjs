// Social links: which platform a link points to, from its host alone, and the plugin's own
// standard icon for it. The icons in scripts/icons/ are a pinned copy of Simple Icons (CC0,
// version and source in SOURCE.json) plus two generic glyphs of ours (email.svg, link.svg).
// A clone shows a platform's real icon from that set, never the site's own SVG, and never
// the site's account address: the link becomes href="#".
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { call } from "./browser.mjs";
import { suspectLook } from "./color.mjs";

// A social link's hover or focus look, from its probe's: the glyph's color is its icon color's
// change (an SVG whose fill stays put while the link's color turns white keeps its fill), and
// the link's text color only when the glyph is its letters. Suspect when the glyph would
// vanish against what is behind it.
function glyphLook(st, change, l, rest) {
  if (!st) return null;
  if (!change) return {};
  const out = { ...change };
  delete out.suspect;
  if ("iconColor" in (st.base || {}) || l.iconKind === "img" || l.iconKind === "css") {
    delete out.color;
    if (out.iconColor) out.color = out.iconColor;
  }
  delete out.iconColor;
  const touched = Object.fromEntries(["color", "backgroundColor"].filter((k) => k in out).map((k) => [k, out[k]]));
  const why = suspectLook({ color: rest, backgroundColor: l.bg ?? "rgba(0, 0, 0, 0)" }, touched, { backdrop: st.backdrop });
  if (why) out.suspect = why;
  return out;
}

export const ICON_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "icons");

// Every platform detected, by key: its display name, the hosts its links use, and whether the
// set has its icon. A platform without one (LinkedIn was taken out of Simple Icons; VK and the
// rest were never in our list) gets the generic link glyph.
export const PLATFORMS = {
  facebook: { name: "Facebook", hosts: ["facebook.com", "fb.com", "fb.me"], icon: true },
  x: { name: "X", hosts: ["x.com", "twitter.com"], icon: true },
  instagram: { name: "Instagram", hosts: ["instagram.com", "instagr.am"], icon: true },
  linkedin: { name: "LinkedIn", hosts: ["linkedin.com", "lnkd.in"], icon: false },
  youtube: { name: "YouTube", hosts: ["youtube.com", "youtu.be"], icon: true },
  tiktok: { name: "TikTok", hosts: ["tiktok.com"], icon: true },
  bluesky: { name: "Bluesky", hosts: ["bsky.app"], icon: true },
  threads: { name: "Threads", hosts: ["threads.net", "threads.com"], icon: true },
  reddit: { name: "Reddit", hosts: ["reddit.com", "redd.it"], icon: true },
  whatsapp: { name: "WhatsApp", hosts: ["wa.me", "whatsapp.com"], icon: true },
  messenger: { name: "Messenger", hosts: ["messenger.com", "m.me"], icon: true },
  pinterest: { name: "Pinterest", hosts: ["pin.it"], icon: true },
  discord: { name: "Discord", hosts: ["discord.gg", "discord.com", "discordapp.com"], icon: true },
  twitch: { name: "Twitch", hosts: ["twitch.tv"], icon: true },
  mastodon: { name: "Mastodon", hosts: ["mastodon.social", "mastodon.online", "mastodon.world", "mstdn.social", "mas.to", "fosstodon.org", "hachyderm.io", "infosec.exchange", "techhub.social", "universeodon.com"], icon: true },
  spotify: { name: "Spotify", hosts: ["spotify.com"], icon: true },
  "apple-podcasts": { name: "Apple Podcasts", hosts: ["podcasts.apple.com"], icon: true },
  github: { name: "GitHub", hosts: ["github.com"], icon: true },
  rss: { name: "RSS", hosts: ["feeds.feedburner.com"], icon: true },
  email: { name: "Email", hosts: [], icon: true },
  vk: { name: "VK", hosts: ["vk.com"], icon: false },
  telegram: { name: "Telegram", hosts: ["t.me", "telegram.me"], icon: false },
  snapchat: { name: "Snapchat", hosts: ["snapchat.com"], icon: false },
  tumblr: { name: "Tumblr", hosts: ["tumblr.com"], icon: false },
  medium: { name: "Medium", hosts: ["medium.com"], icon: false },
  vimeo: { name: "Vimeo", hosts: ["vimeo.com"], icon: false },
  flickr: { name: "Flickr", hosts: ["flickr.com"], icon: false },
  dribbble: { name: "Dribbble", hosts: ["dribbble.com"], icon: false },
  behance: { name: "Behance", hosts: ["behance.net"], icon: false },
  soundcloud: { name: "SoundCloud", hosts: ["soundcloud.com"], icon: false },
  patreon: { name: "Patreon", hosts: ["patreon.com"], icon: false },
  weibo: { name: "Weibo", hosts: ["weibo.com"], icon: false },
  xing: { name: "XING", hosts: ["xing.com"], icon: false },
};

const BY_HOST = new Map(Object.entries(PLATFORMS).flatMap(([key, p]) => p.hosts.map((h) => [h, key])));
// A feed: /feed, /rss, /atom, feed.xml, rss.xml, index.rss, and the like.
const FEED_PATH = /(^|\/)(feed|feeds|rss|atom)(\/|\.xml|\.rss|\.atom)?$|\.(rss|atom)$|(^|\/)(rss|atom|feed)[-_.]?[a-z0-9]*\.xml$/i;

// A share=… value that isn't a platform key: twitter is X; mail and e-mail are email.
const SHARE_KEYS = { twitter: "x", mail: "email", "e-mail": "email", fb: "facebook" };

// platformFor("https://www.instagram.com/someone/") -> "instagram"; null for any other link.
export function platformFor(href) {
  let u;
  try {
    u = new URL(String(href));
  } catch {
    return null;
  }
  if (u.protocol === "mailto:") return "email";
  // Share buttons that open the app: whatsapp://send?text=…, fb-messenger://share?link=….
  if (u.protocol === "whatsapp:") return "whatsapp";
  if (u.protocol === "fb-messenger:") return "messenger";
  if (!/^https?:$/.test(u.protocol)) return null;
  // WordPress share buttons (Jetpack's) link back to the page itself with ?share=<platform>:
  // ?share=reddit, ?share=twitter, ?share=jetpack-whatsapp. Print, Pocket and the like aren't
  // social links.
  const share = (u.searchParams.get("share") || "").toLowerCase().replace(/^jetpack-/, "");
  const key = Object.hasOwn(SHARE_KEYS, share) ? SHARE_KEYS[share] : share;
  if (key && Object.hasOwn(PLATFORMS, key)) return key;
  // m.me is Messenger's own short host, not a mobile subdomain.
  if (u.hostname.toLowerCase() === "m.me") return "messenger";
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile|open|api|chat)\./, "");
  // Facebook's send dialog shares to Messenger.
  if (BY_HOST.get(host) === "facebook" && /^\/dialog\/send/.test(u.pathname)) return "messenger";
  if (BY_HOST.has(host)) return BY_HOST.get(host);
  // A subdomain of a known host (de-de.facebook.com, music.youtube.com).
  for (const [h, key] of BY_HOST) if (host.endsWith(`.${h}`)) return key;
  // Pinterest runs on a country domain per market: pinterest.com, pinterest.co.uk, pinterest.de.
  if (/(^|\.)pinterest\.[a-z]{2,3}(\.[a-z]{2})?$/.test(host)) return "pinterest";
  // A Mastodon server of its own: a profile path (/@name) on a host that says so.
  if (/mastodon|mstdn/.test(host) && /^\/@[\w.-]+/.test(u.pathname)) return "mastodon";
  if (FEED_PATH.test(u.pathname.replace(/\/$/, ""))) return "rss";
  return null;
}

// The file in scripts/icons/ for a platform: its own icon, or the generic link glyph.
export function iconFor(platform) {
  const p = PLATFORMS[platform];
  const own = join(ICON_DIR, `${platform}.svg`);
  return p?.icon && existsSync(own) ? own : join(ICON_DIR, "link.svg");
}

// The file name a clone uses for a platform's icon, under assets/social/. The source's own
// platform (cloning github.com) gets the generic glyph: its mark is the brand there.
export const iconAsset = (platform, own = null) => (platform !== own && PLATFORMS[platform]?.icon && existsSync(join(ICON_DIR, `${platform}.svg`)) ? `${platform}.svg` : "link.svg");

// The platform a source site itself is, if any: github.com is "github".
export function ownPlatform(url) {
  try {
    const p = platformFor(`${new URL(String(url)).origin}/`);
    return p === "email" || p === "rss" ? null : p;
  } catch {
    return null;
  }
}

// The platforms' display names, and the lowercase words a scanner sees in them and in their
// hosts ("linkedin", "linked", "in", "twitter"), so a clone may name and show them.
export const PLATFORM_NAMES = Object.values(PLATFORMS).map((p) => p.name);
export const PLATFORM_WORDS = [...new Set([
  ...PLATFORM_NAMES.flatMap((n) => [n.toLowerCase().replace(/\s+/g, ""), ...n.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/)]),
  ...Object.values(PLATFORMS).flatMap((p) => p.hosts.map((h) => h.split(".")[0])),
  "twitter", "feed", "atom", "mail",
].filter(Boolean))].sort();

// A page's social links per section, as extract stores them: the platform, the icon file to
// use, the link's box and the glyph's own (iconBox; glyph is its size), the glyph's color (its
// style's when sure, else read off the screenshot, as colorFrom says), the link's own
// background, and the hover and focus looks its probe measured (null
// when no probe reached it; at 390 px none does). Links to anything else are dropped here.
export async function socialOf(page, sections, { states = [], img = null, own = null } = {}) {
  const out = {};
  for (const sec of sections) {
    if (sec.hidden) continue;
    const raw = await call(page, "iconLinks", { attr: "data-dc-ref", name: sec.name });
    const found = [];
    for (const l of raw || []) {
      const platform = platformFor(l.href);
      if (!platform) continue;
      const st = /^p\d+$/.test(l.probe || "") ? states[Number(l.probe.slice(1))] : null;
      // The glyph's own box: the element that draws it, or else the part of the link's box the
      // screenshot shows painted apart from its background.
      const back = img ? backdropOf(img, l.box, l.iconBox, l.bg) : null;
      const iconBox = l.iconBox ?? (back ? inkBox(img, l.box, back, l.radius) : null) ?? l.box;
      // Its color: what its style says for sure, or else the main color of the pixels in its
      // box that aren't the background.
      let color = l.color ?? null, colorFrom = l.color ? "style" : null;
      if (!color && back && iconBox.w > 0 && iconBox.h > 0) {
        color = inkColor(img, iconBox, back);
        if (color) colorFrom = "screenshot";
      }
      found.push({
        platform,
        name: PLATFORMS[platform].name,
        icon: `assets/social/${iconAsset(platform, own)}`,
        standard: iconAsset(platform, own) !== "link.svg",
        box: l.box,
        iconBox,
        glyph: { w: iconBox.w, h: iconBox.h },
        iconKind: l.iconKind ?? null,
        color,
        colorFrom,
        bg: l.bg,
        radius: l.radius,
        hover: glyphLook(st, st?.hover, l, color),
        focus: glyphLook(st, st?.focus, l, color),
      });
    }
    if (found.length) out[sec.name] = found;
  }
  return out;
}

// Pixels of the decoded screenshot, inside it; null outside.
const pixelAt = (img, x, y) => {
  if (x < 0 || y < 0 || x >= img.width || y >= img.height) return null;
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2]];
};
// Far from every one of the background colors.
const far = (p, backs, d = 60) => backs.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > d);
const hex = (p) => "#" + p.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const rgbOf = (s) => {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s || "");
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};

// The color behind a social glyph, as a list: the link's own background when it has one (a
// white glyph in a red link on a white page is still white), or else the most common color
// along the edge of the link's box (or of the glyph's, a few pixels out, when the link is no
// bigger).
export function backdropOf(img, box, iconBox, bg) {
  const own = rgbOf(bg);
  if (own) return [own];
  const b = box && iconBox && box.w <= iconBox.w + 2 && box.h <= iconBox.h + 2 ? { x: iconBox.x - 3, y: iconBox.y - 3, w: iconBox.w + 6, h: iconBox.h + 6 } : box;
  if (!b || b.w < 2 || b.h < 2) return null;
  const counts = new Map();
  const add = (x, y) => {
    const p = pixelAt(img, Math.round(x), Math.round(y));
    if (!p) return;
    const k = p.map((v) => v >> 3).join(",");
    const e = counts.get(k) || { n: 0, p };
    e.n++;
    counts.set(k, e);
  };
  for (let x = b.x; x < b.x + b.w; x++) {
    add(x, b.y);
    add(x, b.y + b.h - 1);
  }
  for (let y = b.y; y < b.y + b.h; y++) {
    add(b.x, y);
    add(b.x + b.w - 1, y);
  }
  const edge = [...counts.values()].sort((p, q) => q.n - p.n)[0]?.p;
  return edge ? [edge] : null;
}

// The part of a link's box painted apart from its background: where the glyph is. A round
// link's corners show the page, so they are left out.
export function inkBox(img, box, back, radius = null) {
  const r = /%$/.test(radius || "") ? (parseFloat(radius) / 100) * Math.min(box.w, box.h) : parseFloat(radius) || 0;
  const cut = Math.ceil(Math.min(r, box.w / 2, box.h / 2) * 0.3);
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = box.y + cut; y < box.y + box.h - cut; y++) {
    for (let x = box.x + cut; x < box.x + box.w - cut; x++) {
      const p = pixelAt(img, x, y);
      if (!p || !far(p, back)) continue;
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// The glyph's color off the screenshot: of the pixels in its box that aren't the background,
// the most common color (anti-aliased edges, blends of the two, lose to the glyph's own).
export function inkColor(img, box, back) {
  const counts = new Map();
  for (let y = box.y; y < box.y + box.h; y++) {
    for (let x = box.x; x < box.x + box.w; x++) {
      const p = pixelAt(img, x, y);
      if (!p || !far(p, back)) continue;
      const k = p.map((v) => v >> 4).join(",");
      const e = counts.get(k) || { n: 0, sum: [0, 0, 0] };
      e.n++;
      for (let c = 0; c < 3; c++) e.sum[c] += p[c];
      counts.set(k, e);
    }
  }
  const top = [...counts.values()].sort((p, q) => q.n - p.n)[0];
  return top && top.n >= 4 ? hex(top.sum.map((v) => v / top.n)) : null;
}

// Copies the icons a page's social links need into the clone's assets/social/, from the
// plugin's own set, and lists them. A file already there is left alone (the clone may have
// edited it).
export function copyIcons(root, platforms, own = null) {
  const dir = join(root, "assets", "social");
  const files = [];
  for (const file of new Set(platforms.map((p) => iconAsset(p, own)))) {
    const to = join(dir, file);
    if (!existsSync(to)) {
      mkdirSync(dir, { recursive: true });
      copyFileSync(join(ICON_DIR, file), to);
    }
    files.push(`assets/social/${file}`);
  }
  return files.sort();
}
