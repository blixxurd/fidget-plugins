// Social links: which platform a link points to, from its host alone, and the plugin's own
// standard icon for it. The icons in scripts/icons/ are a pinned copy of Simple Icons (CC0,
// version and source in SOURCE.json) plus two generic glyphs of ours (email.svg, link.svg).
// A clone shows a platform's real icon from that set, never the site's own SVG, and never
// the site's account address: the link becomes href="#".
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { call } from "./browser.mjs";
import { averageColor } from "./png.mjs";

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

// platformFor("https://www.instagram.com/someone/") -> "instagram"; null for any other link.
export function platformFor(href) {
  let u;
  try {
    u = new URL(String(href));
  } catch {
    return null;
  }
  if (u.protocol === "mailto:") return "email";
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile|open|api|chat)\./, "");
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

// The file name a clone uses for a platform's icon, under assets/social/.
export const iconAsset = (platform) => (PLATFORMS[platform]?.icon && existsSync(join(ICON_DIR, `${platform}.svg`)) ? `${platform}.svg` : "link.svg");

// The platforms' display names, and the lowercase words a scanner sees in them and in their
// hosts ("linkedin", "linked", "in", "twitter"), so a clone may name and show them.
export const PLATFORM_NAMES = Object.values(PLATFORMS).map((p) => p.name);
export const PLATFORM_WORDS = [...new Set([
  ...PLATFORM_NAMES.flatMap((n) => [n.toLowerCase().replace(/\s+/g, ""), ...n.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z0-9]+/)]),
  ...Object.values(PLATFORMS).flatMap((p) => p.hosts.map((h) => h.split(".")[0])),
  "twitter", "feed", "atom", "mail",
].filter(Boolean))].sort();

// A page's social links per section, as extract stores them: the platform, the icon file to
// use, the link's box and the icon's size, its color (an <img> icon's is read off the
// screenshot), its own background, and the hover and focus looks its probe measured (null
// when no probe reached it; at 390 px none does). Links to anything else are dropped here.
export async function socialOf(page, sections, { states = [], img = null } = {}) {
  const out = {};
  for (const sec of sections) {
    if (sec.hidden) continue;
    const raw = await call(page, "iconLinks", { attr: "data-dc-ref", name: sec.name });
    const found = [];
    for (const l of raw || []) {
      const platform = platformFor(l.href);
      if (!platform) continue;
      const st = /^p\d+$/.test(l.probe || "") ? states[Number(l.probe.slice(1))] : null;
      const color = l.color ?? (img && l.box.w > 0 && l.box.h > 0 ? averageColor(img, l.box.x, l.box.y, l.box.w, l.box.h) : null);
      found.push({
        platform,
        name: PLATFORMS[platform].name,
        icon: `assets/social/${iconAsset(platform)}`,
        standard: iconAsset(platform) !== "link.svg",
        box: l.box,
        glyph: l.icon,
        color,
        bg: l.bg,
        radius: l.radius,
        hover: st ? st.hover || {} : null,
        focus: st ? st.focus || {} : null,
      });
    }
    if (found.length) out[sec.name] = found;
  }
  return out;
}

// Copies the icons a page's social links need into the clone's assets/social/, from the
// plugin's own set, and lists them. A file already there is left alone (the clone may have
// edited it).
export function copyIcons(root, platforms) {
  const dir = join(root, "assets", "social");
  const files = [];
  for (const file of new Set(platforms.map(iconAsset))) {
    const to = join(dir, file);
    if (!existsSync(to)) {
      mkdirSync(dir, { recursive: true });
      copyFileSync(join(ICON_DIR, file), to);
    }
    files.push(`assets/social/${file}`);
  }
  return files.sort();
}
