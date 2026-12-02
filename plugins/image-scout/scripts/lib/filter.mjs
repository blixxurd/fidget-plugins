// Which results are worth downloading, and in what order.
//
// - Stock agencies are dropped: their previews carry a watermark, or are licensed copies with
//   the mark cut out of the preview only. Matched on both the image's host and its page's host.
// - "wary" sites often watermark or repost (photographer galleries, social networks, print
//   shops, wallpaper sites): kept, but flagged for a closer look.
// - "free" sites give their photos away watermark-free (Unsplash, Pexels, Pixabay, Wikimedia
//   Commons and the like): flagged, and moved up a little.
// - A credit, title or file name naming an agency, or an AI generator, is flagged too.
// - Results the engine says are too small or the wrong shape are dropped before downloading;
//   the real size is checked again after.

// Host suffixes (a host matches when it is the suffix or ends in ".suffix").
export const STOCK = [
  "shutterstock.com", "istockphoto.com", "dreamstime.com", "123rf.com", "depositphotos.com",
  "stock.adobe.com", "ftcdn.net", "fotolia.com", "bigstockphoto.com", "canstockphoto.com",
  "canstockphoto.ca", "pond5.com", "stocksy.com", "agefotostock.com", "superstock.com",
  "masterfile.com", "featurepics.com", "colourbox.com", "vectorstock.com", "crushpixel.com",
  "pixtastock.com", "pixta.jp", "panthermedia.net", "imago-images.com", "imago-images.de",
  "sciencephoto.com", "mediastorehouse.com", "photos.com", "westend61.de", "robertharding.com",
  "dissolve.com", "offset.com", "eyeem.com", "picfair.com", "stockfresh.com", "fotosearch.com",
  "lovepik.com", "pngtree.com", "elements.envato.com", "envatousercontent.com",
  "storyblocks.com", "megapixl.com", "yayimages.com", "photocase.com", "mauritius-images.com",
  "plainpicture.com", "akg-images.com", "akg-images.de", "bridgemanimages.com", "granger.com",
  "maryevans.com", "topfoto.co.uk", "aflo.com", "amanaimages.com", "fineartamerica.com",
  "pixels.com", "stockphotosecrets.com", "photodune.net", "graphicriver.net", "jupiterimages.com",
  "thinkstockphotos.com", "corbisimages.com", "alamy.com", "alamy.de", "alamy.es", "alamy.it",
  "alamyimages.fr", "gettyimages.com", "gettyimages.co.uk", "gettyimages.ca", "gettyimages.com.au",
  "gettyimages.de", "gettyimages.fr", "gettyimages.es", "gettyimages.it", "gettyimages.in",
  "gettyimages.ie", "gettyimages.co.jp", "gettyimages.ae", "gettyimages.nl", "gettyimages.be",
];

// Paths that mark a paid preview on a site that also has free images.
export const STOCK_PATHS = [/(^|\.)freepik\.com\/premium-/i, /(^|\.)rawpixel\.com\/.*premium/i];

export const WARY = [
  "smugmug.com", "photoshelter.com", "zenfolio.com", "pixieset.com", "500px.com", "500px.org",
  "pinterest.com", "pinimg.com", "facebook.com", "fbsbx.com", "fbcdn.net", "instagram.com",
  "cdninstagram.com", "x.com", "twimg.com", "tiktok.com", "redbubble.com", "etsy.com",
  "etsystatic.com", "vecteezy.com", "freepik.com", "rawpixel.com", "deviantart.com",
  "wixstatic.com", "squarespace-cdn.com", "picclickimg.com", "ebayimg.com", "amazon.com",
  "media-amazon.com", "flickr.com", "staticflickr.com",
  // Wallpaper sites repost others' photos and often stamp their own name on them.
  "wallpaperswide.com", "wallpapers.com", "wallpaperbat.com", "wallpaperaccess.com",
  "wallpapercave.com", "wallpaperflare.com", "hdqwalls.com", "alphacoders.com", "wallpapersafari.com",
];

export const FREE = [
  "unsplash.com", "pexels.com", "pixabay.com", "stocksnap.io",
  "burst.shopify.com", "kaboompics.com", "picjumbo.com", "reshot.com", "negativespace.co",
  "gratisography.com", "freerangestock.com", "nappy.co", "isorepublic.com", "skitterphoto.com",
  "lifeofpix.com", "foodiesfeed.com", "nasa.gov", "openverse.org", "pdimagearchive.org",
  "pxhere.com", "goodfreephotos.com", "publicdomainpictures.net", "libreshot.com", "picryl.com",
  "nps.gov",
];

const AGENCY = /getty|istock|shutterstock|alamy|adobe stock|dreamstime|depositphotos|123rf|\bap\b|associated press|reuters|afp|\bepa\b|bloomberg|corbis/i;
// An agency named in the image's file name or title ("Photo-Name-Shutterstock.png") marks a
// licensed copy hosted elsewhere.
const AGENCY_NAME = /shutterstock|istock|getty[-_ ]?images|adobe[-_ ]?stock|dreamstime|depositphotos|123rf|alamy|bigstock/i;
// Whole names only: "firefly" alone is an insect, "dalle" is Italian, "imagen" Spanish.
const AI = /made with google ai|\bai[-_ ]generated|generated (with|by) ai|generative[-_ ]ai|midjourney|\bdall[·.\-_]e\b|adobe[-_ ]firefly|stable[-_ ]diffusion/i;
const pathOf = (u) => {
  try {
    const x = new URL(u);
    return decodeURIComponent(x.pathname);
  } catch {
    return "";
  }
};

const host = (u) => {
  try {
    return new URL(u).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
};
export const matches = (h, list) => list.some((s) => h === s || h.endsWith(`.${s}`));

// Why a result is dropped as stock, or null.
export function stockReason(r) {
  for (const u of [r.imageUrl, r.pageUrl]) {
    if (!u) continue;
    const h = host(u);
    if (matches(h, STOCK)) return `stock site ${h}`;
    let path = "";
    try {
      const x = new URL(u);
      path = x.hostname + x.pathname;
    } catch {}
    if (STOCK_PATHS.some((re) => re.test(path))) return `paid preview on ${h}`;
  }
  return null;
}

// Wikimedia Commons is free; files uploaded to one Wikipedia (/wikipedia/en/...) are often
// non-free images used under fair use, so those aren't marked.
const commons = (u) => {
  try {
    const x = new URL(u);
    return x.hostname === "commons.wikimedia.org" || (x.hostname === "upload.wikimedia.org" && x.pathname.startsWith("/wikipedia/commons/"));
  } catch {
    return false;
  }
};

export function flagsFor(r) {
  const hosts = [host(r.imageUrl), host(r.pageUrl)].filter(Boolean);
  const flags = [];
  if (hosts.some((h) => matches(h, FREE)) || commons(r.imageUrl) || commons(r.pageUrl)) flags.push("free-site");
  if (hosts.some((h) => matches(h, WARY))) flags.push("often-watermarked");
  const text = `${r.credit || ""} ${r.title || ""}`;
  const paths = `${pathOf(r.imageUrl)} ${pathOf(r.pageUrl)}`;
  if ((r.credit && AGENCY.test(r.credit)) || AGENCY_NAME.test(`${pathOf(r.imageUrl)} ${r.title || ""}`)) flags.push("agency-credit");
  if (AI.test(text) || AI.test(paths)) flags.push("ai-generated");
  return flags;
}

// Shapes a slot can ask for; any other value means any shape.
export function shapeOk(shape, w, h) {
  if (!w || !h || !shape || shape === "any") return true;
  const r = w / h;
  if (shape === "wide") return r >= 1.2;
  if (shape === "tall") return r <= 1 / 1.2;
  if (shape === "square") return r > 0.8 && r < 1.25;
  return true;
}

export const sizeOk = (slot, w, h) => (!w || !slot.minWidth || w >= slot.minWidth) && (!h || !slot.minHeight || h >= slot.minHeight);

// A key that two copies of the same image share: host + path, with the query kept when the
// path alone doesn't name a file.
export function sameImageKey(r) {
  try {
    const u = new URL(r.imageUrl);
    const named = /\.(jpe?g|png|gif|webp|avif)$/i.test(u.pathname) || u.pathname.length > 24;
    return `${u.hostname.replace(/^www\./, "")}${u.pathname}${named ? "" : u.search}`.toLowerCase();
  } catch {
    return r.imageUrl;
  }
}

// Merges the engines' lists into one ordered shortlist. Results alternate between engines by
// rank, then free sites move up 4 places and flagged ones down. Past the first PER_SITE results
// from one site, the rest go to the back, so one site can't fill a sheet. Returns
// { kept, dropped }.
export const PER_SITE = 2;
export function shortlist(lists, slot, { exclude = new Set() } = {}) {
  const dropped = { stock: 0, small: 0, shape: 0, duplicate: 0 };
  const queues = lists.map((l) => [...l]);
  const merged = [];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) merged.push(q.shift());
  const seen = new Set(exclude);
  const kept = [];
  merged.forEach((r, i) => {
    const key = sameImageKey(r);
    if (seen.has(key) || seen.has(r.imageUrl)) return void dropped.duplicate++;
    seen.add(key);
    seen.add(r.imageUrl);
    if (stockReason(r)) return void dropped.stock++;
    if (!sizeOk(slot, r.width, r.height)) return void dropped.small++;
    if (!shapeOk(slot.shape, r.width, r.height)) return void dropped.shape++;
    const flags = flagsFor(r);
    let score = i;
    if (flags.includes("free-site")) score -= 4;
    if (flags.includes("often-watermarked")) score += 3;
    if (flags.includes("ai-generated")) score += 6;
    if (!r.width) score += 2;
    kept.push({ ...r, flags, score, key });
  });
  kept.sort((a, b) => a.score - b.score);
  const perSite = new Map();
  const front = [], back = [];
  for (const r of kept) {
    const n = (perSite.get(r.site) || 0) + 1;
    perSite.set(r.site, n);
    (n <= PER_SITE ? front : back).push(r);
  }
  return { kept: [...front, ...back], dropped };
}
