// Contact sheets: the candidates for a slot in one picture, each numbered with its size and
// site, so the agent can look at a dozen images in one read. Drawn by Chrome from a local HTML
// file and screenshotted. Also the close-up "look" at one candidate: the whole image as large as
// the window draws it, and its four corners enlarged, where signatures and site names sit.
import { writeFileSync } from "node:fs";
import { relative } from "node:path";
import { pathToFileURL } from "node:url";
import { sleep } from "./chrome.mjs";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const FLAG_TEXT = { "free-site": "free-photo site", "often-watermarked": "often watermarked", "agency-credit": "agency credit", "ai-generated": "AI-generated" };

// items: [{ n, file (absolute), width, height, site, flags, credit }]
export function sheetHtml({ heading, items, columns = 4, big = false }) {
  const tiles = items
    .map((c) => {
      const flags = (c.flags || []).map((f) => `<span class="flag ${esc(f)}">${esc(FLAG_TEXT[f] || f)}</span>`).join("");
      return `<figure><div class="pic"><img src="${esc(pathToFileURL(c.file).href)}" alt=""><b>${esc(c.n)}</b></div>
<figcaption><span class="dims">${esc(c.width)}×${esc(c.height)}</span> <span class="site">${esc(c.site || "")}</span>${flags ? `<br>${flags}` : ""}${c.credit ? `<br><span class="credit">credit: ${esc(c.credit)}</span>` : ""}</figcaption></figure>`;
    })
    .join("\n");
  const pic = big ? "max-height: 1000px;" : "height: 230px;";
  const img = big ? "max-height: 1000px;" : "max-height: 100%;";
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(heading)}</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file:; style-src 'unsafe-inline'">
<style>
  body { margin: 0; padding: 16px; font: 14px/1.35 -apple-system, "Segoe UI", Roboto, sans-serif; background: #fff; color: #111; }
  h1 { font-size: 16px; margin: 0 0 12px; font-weight: 600; }
  main { display: grid; grid-template-columns: repeat(${columns}, minmax(0, 1fr)); gap: 14px; }
  figure { margin: 0; }
  .pic { position: relative; ${pic} background: #d9d9d9; display: flex; align-items: center; justify-content: center; }
  .pic img { max-width: 100%; ${img} display: block; }
  .pic b { position: absolute; top: 6px; left: 6px; background: #111; color: #fff; font-size: 18px; min-width: 28px; padding: 2px 7px; border-radius: 6px; text-align: center; }
  figcaption { margin-top: 5px; color: #333; font-size: 13px; overflow-wrap: anywhere; }
  .dims { font-weight: 600; }
  .flag { display: inline-block; margin: 3px 4px 0 0; padding: 0 6px; border-radius: 4px; font-size: 12px; background: #eee; }
  .flag.often-watermarked, .flag.agency-credit, .flag.ai-generated { background: #ffe3b3; }
  .flag.free-site { background: #d6f5d6; }
  .credit { color: #666; font-size: 12px; }
</style></head><body><h1>${esc(heading)}</h1><main>
${tiles}
</main></body></html>`;
}

// The four corners of one image, each a quarter of its width and height, enlarged to half the
// page's width (or less, for a tall image, so the page stays about one screen high).
export function cornersHtml({ heading, file, width, height }) {
  const ratio = width && height ? width / height : 1.5;
  const w = Math.min(690, Math.round(400 * ratio));
  const h = Math.round(w / ratio);
  const src = esc(pathToFileURL(file).href);
  const corner = (name, x, y) => `<figure><div class="corner" style="width:${w}px;height:${h}px"><img src="${src}" alt="" style="${x}:0;${y}:0"></div><figcaption>${name}</figcaption></figure>`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(heading)}</title>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src file:; style-src 'unsafe-inline'">
<style>
  body { margin: 0; padding: 16px; font: 14px/1.35 -apple-system, "Segoe UI", Roboto, sans-serif; background: #fff; color: #111; }
  h1 { font-size: 16px; margin: 0 0 12px; font-weight: 600; }
  main { display: grid; grid-template-columns: repeat(2, max-content); gap: 14px; }
  figure { margin: 0; }
  .corner { position: relative; overflow: hidden; background: #d9d9d9; }
  .corner img { position: absolute; width: 400%; height: 400%; display: block; }
  figcaption { margin-top: 4px; color: #333; font-size: 13px; }
</style></head><body><h1>${esc(heading)}</h1><main>
${corner("top left", "left", "top")}
${corner("top right", "right", "top")}
${corner("bottom left", "left", "bottom")}
${corner("bottom right", "right", "bottom")}
</main></body></html>`;
}

// Writes the HTML next to the PNG, opens it in the tab, waits for the pictures and screenshots
// the whole page.
export async function renderHtml(tab, { htmlPath, pngPath, html }) {
  writeFileSync(htmlPath, html);
  await tab.navigate(pathToFileURL(htmlPath).href);
  const end = Date.now() + 15000;
  while (Date.now() < end) {
    const done = await tab.evaluate("[...document.images].every((i) => i.complete)").catch(() => false);
    if (done) break;
    await sleep(200);
  }
  writeFileSync(pngPath, await tab.screenshot({ full: true }));
  return pngPath;
}

export const renderSheet = (tab, { htmlPath, pngPath, ...opts }) => renderHtml(tab, { htmlPath, pngPath, html: sheetHtml(opts) });

export const shown = (cwd, p) => {
  const r = relative(cwd, p);
  return r && !r.startsWith("..") ? r : p;
};
