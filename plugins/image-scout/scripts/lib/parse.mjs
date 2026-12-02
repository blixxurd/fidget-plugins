// Reads image results out of a results page's HTML, as the browser holds it after loading and
// scrolling. Pure functions over a string, so the tests can feed them fixtures.
//
// Each result: { engine, rank, imageUrl, pageUrl, title, site, credit, width, height,
// fallbackUrl, key }. width and height are the full image's, as the engine reports them (null
// when it doesn't); fallbackUrl is the engine's own copy of the full image, when it keeps one.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decodeEntities = (s) =>
  String(s)
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);

const attrs = (tag) => {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-\w:.]*)\s*=\s*"([^"]*)"/g)) out[m[1].toLowerCase()] = decodeEntities(m[2]);
  return out;
};

const httpUrl = (u) => {
  try {
    const x = new URL(u);
    return x.protocol === "http:" || x.protocol === "https:" ? x.href : null;
  } catch {
    return null;
  }
};

const hostOf = (u) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

// Bing: every result is an <a class="iusc"> whose m attribute is JSON with the image (murl),
// its page (purl) and title (t); the link's own address carries the full size (expw, exph) and
// Bing's copy of the image (cdnurl).
export function parseBing(html) {
  const out = [];
  const seen = new Set();
  for (const m of String(html).matchAll(/<a\b[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (!/(^|\s)iusc(\s|$)/.test(a.class || "") || !a.m) continue;
    let j;
    try {
      j = JSON.parse(a.m);
    } catch {
      continue;
    }
    const imageUrl = httpUrl(j.murl);
    if (!imageUrl || seen.has(imageUrl)) continue;
    seen.add(imageUrl);
    let width = null, height = null, fallbackUrl = null;
    try {
      const href = new URL(a.href || "", "https://www.bing.com");
      width = Number(href.searchParams.get("expw")) || null;
      height = Number(href.searchParams.get("exph")) || null;
      fallbackUrl = httpUrl(href.searchParams.get("cdnurl"));
    } catch {}
    const pageUrl = httpUrl(j.purl);
    out.push({
      engine: "bing",
      rank: out.length + 1,
      imageUrl,
      pageUrl,
      title: String(j.t || j.desc || "").replace(/\s+/g, " ").trim(),
      site: hostOf(pageUrl || imageUrl),
      credit: null,
      width,
      height,
      fallbackUrl,
      key: j.md5 || null,
    });
  }
  return out;
}

// The JSON value (array or object) that starts at s[i], or null. Strings are skipped whole, so
// brackets inside them don't count.
export function balanced(s, i) {
  const open = s[i];
  if (open !== "[" && open !== "{") return null;
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (c === '"') {
      for (k++; k < s.length && s[k] !== '"'; k++) if (s[k] === "\\") k++;
      continue;
    }
    if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") {
      depth--;
      if (depth === 0) {
        try {
          return JSON.parse(s.slice(i, k + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

// Google: the page's scripts hold one record per result,
//   [1,[0,"<docid>",[thumb,h,w],[image,h,w],…,{"2003":[null,_,page,title,…,site(12),…,
//   domain(17),[credit,[authors]](18)]}]]
// and the tiles (data-docid with data-lpage) give the order on screen.
export function parseGoogle(html) {
  const s = String(html);
  const records = new Map();
  for (const m of s.matchAll(/\[1,\[0,"([^"]+)",\["/g)) {
    if (records.has(m[1])) continue;
    const v = balanced(s, m.index);
    const r = v?.[1];
    if (!Array.isArray(r) || !Array.isArray(r[3])) continue;
    const [img, h, w] = r[3];
    const imageUrl = httpUrl(img);
    if (!imageUrl) continue;
    const meta = r.find((x) => x && typeof x === "object" && !Array.isArray(x)) || {};
    const page = Array.isArray(meta["2003"]) ? meta["2003"] : [];
    const credit = Array.isArray(page[18]) ? [page[18][0], ...(Array.isArray(page[18][1]) ? page[18][1] : [])].filter((x) => typeof x === "string" && x.trim()).join(", ") || null : null;
    records.set(m[1], {
      imageUrl,
      pageUrl: httpUrl(page[2]),
      title: typeof page[3] === "string" ? page[3].replace(/\s+/g, " ").trim() : "",
      siteName: typeof page[12] === "string" ? page[12] : null,
      credit,
      width: Number(w) || null,
      height: Number(h) || null,
    });
  }
  const order = [];
  for (const m of s.matchAll(/<div\b[^>]*\bdata-lpage="[^"]*"[^>]*>/gi)) {
    const a = attrs(m[0]);
    if (a["data-docid"] && !order.includes(a["data-docid"])) order.push(a["data-docid"]);
  }
  for (const id of records.keys()) if (!order.includes(id)) order.push(id);
  const out = [];
  const seen = new Set();
  for (const id of order) {
    const r = records.get(id);
    if (!r || seen.has(r.imageUrl)) continue;
    seen.add(r.imageUrl);
    out.push({
      engine: "google",
      rank: out.length + 1,
      imageUrl: r.imageUrl,
      pageUrl: r.pageUrl,
      title: r.title,
      site: hostOf(r.pageUrl || r.imageUrl),
      credit: r.credit,
      width: r.width,
      height: r.height,
      fallbackUrl: null,
      key: id,
    });
  }
  return out;
}

export const PARSERS = { bing: parseBing, google: parseGoogle };

// The image's own page on sites whose image addresses name it (Pexels, Wikimedia), or null when
// the page the engine gave is already that page or there's no telling. Engines sometimes give a
// page that only shows the image among others (a Pexels photo page lists related photos), and the
// license lives on the image's own page.
export function ownPage(imageUrl, pageUrl) {
  let u;
  try {
    u = new URL(imageUrl);
  } catch {
    return null;
  }
  const page = String(pageUrl || "");
  if (/(^|\.)pexels\.com$/.test(u.hostname)) {
    const id = u.pathname.match(/^\/photos\/(\d+)\//)?.[1];
    if (!id) return null;
    if (new RegExp(`pexels\\.com/(?:[a-z-]+/)?photo/(?:[^/]*-)?${id}/?$`).test(page.split(/[?#]/)[0])) return null;
    return `https://www.pexels.com/photo/${id}/`;
  }
  if (u.hostname === "upload.wikimedia.org") {
    const m = u.pathname.match(/^\/wikipedia\/([a-z-]+)\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/);
    if (!m) return null;
    const host = m[1] === "commons" ? "commons.wikimedia.org" : `${m[1]}.wikipedia.org`;
    const own = `https://${host}/wiki/File:${m[2]}`;
    let name = m[2];
    try {
      name = decodeURIComponent(m[2]);
    } catch {}
    const there = page.match(/\/wiki\/File:([^?#]+)/)?.[1];
    let thereName = there;
    try {
      thereName = there && decodeURIComponent(there);
    } catch {}
    return thereName && thereName.replace(/ /g, "_") === name.replace(/ /g, "_") ? null : own;
  }
  return null;
}
