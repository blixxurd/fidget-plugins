// Downloads a slot's shortlist, best first, until it has enough images that are real, big
// enough, the right shape and not copies of one already there. Three at a time. A result whose
// host refuses the download is tried once more from the engine's own copy, when it has one.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { shapeOk, sizeOk } from "./filter.mjs";
import { EXT, imageInfo } from "./imagesize.mjs";
import { get } from "./net.mjs";
import { ownPage } from "./parse.mjs";

// How many candidates a slot gets: four per image wanted, at least 8, at most 24.
export const shortlistSize = (count) => Math.max(8, Math.min(24, count * 4));

const originOf = (u) => {
  try {
    return new URL(u).origin + "/";
  } catch {
    return null;
  }
};

export async function fetchImage(c, { userAgent, acceptLanguage, getter = get, deadline = Date.now() + 45000 }) {
  const headers = {
    "User-Agent": userAgent,
    // JPEG and PNG first: an image CDN that picks the format from this header (Unsplash's
    // auto=format, say) then sends the format every site and tool takes.
    Accept: "image/jpeg,image/png,image/gif;q=0.9,image/webp;q=0.8,image/*;q=0.7,*/*;q=0.5",
    "Accept-Language": acceptLanguage,
    "Accept-Encoding": "identity",
  };
  const tries = [{ url: c.imageUrl, referer: originOf(c.pageUrl), via: "original" }];
  if (c.fallbackUrl) tries.push({ url: c.fallbackUrl, referer: "https://www.bing.com/", via: "engine-copy" });
  let why = "no address";
  for (const t of tries) {
    try {
      const r = await getter(t.url, { headers: { ...headers, ...(t.referer ? { Referer: t.referer } : {}) }, deadline });
      if (r.status !== 200) {
        why = `HTTP ${r.status}`;
        continue;
      }
      const info = imageInfo(r.body);
      if (!info) {
        why = "not a JPEG, PNG, GIF, WebP or AVIF image";
        continue;
      }
      return { body: r.body, info, via: t.via };
    } catch (e) {
      why = e.message;
    }
  }
  return { why };
}

// slot: the slot's settings; st: its state (candidates, next number); kept: the shortlist.
// Returns { got: [candidate records], failures: [{ site, why }] }; files go to
// <dir>/candidates/<slot>/<n>.<ext>. A slot gets `budget` ms in all (each download at most 45 s
// of it), so one slow host can't hold up a search.
export async function fillSlot({ dir, slot, st, kept, attempt, query, net, workers = 3, budget = 75000 }) {
  const end = Date.now() + budget;
  const need = shortlistSize(slot.count);
  const limit = Math.min(kept.length, need * 3);
  const hashes = new Set(st.candidates.map((c) => c.sha1));
  const found = [];
  const failures = [];
  let next = 0;
  const worker = async () => {
    while (found.length < need && next < limit && Date.now() < end - 1000) {
      const idx = next++;
      const c = kept[idx];
      const r = await fetchImage(c, { ...net, deadline: Math.min(end, Date.now() + 45000) });
      if (!r.body) {
        failures.push({ site: c.site, why: r.why });
        continue;
      }
      const { width, height, type } = r.info;
      if (!sizeOk(slot, width, height)) {
        failures.push({ site: c.site, why: `${width}×${height} is under the slot's minimum` });
        continue;
      }
      if (!shapeOk(slot.shape, width, height)) {
        failures.push({ site: c.site, why: `${width}×${height} is not ${slot.shape}` });
        continue;
      }
      const sha1 = createHash("sha1").update(r.body).digest("hex");
      if (hashes.has(sha1)) continue;
      hashes.add(sha1);
      if (found.length < need) found.push({ idx, c, r, sha1 });
    }
  };
  await Promise.all(Array.from({ length: workers }, worker));
  // Numbered in shortlist order, not in the order the downloads finished.
  found.sort((a, b) => a.idx - b.idx);
  const folder = join(dir, "candidates", slot.id);
  mkdirSync(folder, { recursive: true });
  const got = found.map(({ c, r, sha1 }) => {
    const n = st.next++;
    const file = join("candidates", slot.id, `${n}.${EXT[r.info.type]}`);
    writeFileSync(join(dir, file), r.body);
    return {
      n,
      attempt,
      query,
      file,
      engine: c.engine,
      rank: c.rank,
      imageUrl: c.imageUrl,
      pageUrl: c.pageUrl,
      imagePage: ownPage(c.imageUrl, c.pageUrl),
      title: c.title,
      site: c.site,
      credit: c.credit,
      flags: c.flags,
      key: c.key,
      width: r.info.width,
      height: r.info.height,
      type: r.info.type,
      bytes: r.body.length,
      sha1,
      via: r.via,
    };
  });
  return { got, failures };
}
