// Two fixture sites made in code, each served from its own origin by tests/run.mjs, shaped
// like the sites of the first real runs. Neither loads anything from the network.
//
// newsSite: a city news site. A nav of categories, subcategories and a second archive page;
// dated articles linked only from the page body; ad slots; a video embed that never loads; an
// off-canvas menu and a collapsed one (height 0) at 390; a quote whose attribution is a
// <footer>; a footer band of links that is not a <footer> element, followed by a short tag
// line, with a row of social icons (the site's own inline SVGs, an <img> icon, a platform the
// plugin's set lacks, and an email link); more than 16 link looks in the header.
//
// agencySite: an agency site built on React. Every page is top-level (/services, /careers)
// and shares one layout; the home page's content wrapper has a white background, holds 14
// bands and is over 16,000 px tall at 390 px; a reCAPTCHA badge sits in the corner.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const words = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua".split(" ");
const text = (n, seed = 0) => Array.from({ length: n }, (_, i) => words[(i * 7 + seed) % words.length]).join(" ");

// ---- news ------------------------------------------------------------------------------------

const CATEGORIES = ["news", "politics", "schools", "transit", "housing", "food", "arts", "sports", "weather", "health", "business", "opinion"];
const SUBCATEGORIES = [["news", "north-side"], ["news", "south-side"], ["news", "west-side"], ["politics", "city-hall"], ["arts", "music"], ["food", "openings"]];
const ARTICLES = Array.from({ length: 8 }, (_, i) => `/2026/11/${String(10 + i).padStart(2, "0")}/story-${i + 1}/`);

const newsCss = `
body { margin: 0; font: 17px/1.6 Georgia, serif; color: #222222; background: #ffffff; }
.masthead { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; padding: 18px 40px; border-bottom: 3px solid #111111; position: relative; }
.masthead .wordmark { font: 700 30px/1 "Helvetica Neue", Arial, sans-serif; color: #111111; margin-right: 24px; }
.masthead a { font: 600 13px/1.2 "Helvetica Neue", Arial, sans-serif; text-decoration: none; }
.masthead .menu-button { display: none; width: 32px; height: 32px; background: #111111; border: 0; }
.drawer { position: fixed; top: 0; left: 0; width: 300px; height: 100vh; background: #111111; transform: translateX(-100%); }
.drawer a { display: block; color: #ffffff; padding: 12px 20px; }
.collapse { display: none; }
.lede { display: grid; grid-template-columns: 2fr 1fr; gap: 32px; padding: 40px; background: #f6f3ee; }
.lede .big { height: 420px; background: #8a7d6b; }
.lede h2 { font-size: 34px; line-height: 1.15; margin: 12px 0; color: #111111; }
.river { padding: 40px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; }
.river article { border-top: 1px solid #dddddd; padding-top: 16px; }
.river h3 { font-size: 21px; line-height: 1.25; margin: 0 0 8px; }
.river a { color: #b3261e; }
.story { max-width: 720px; margin: 0 auto; padding: 48px 20px; }
.story h1 { font-size: 44px; line-height: 1.1; margin: 0 0 12px; color: #111111; }
.story time { display: block; color: #6b6b6b; font: 14px/1.4 "Helvetica Neue", Arial, sans-serif; margin-bottom: 24px; }
.story blockquote { margin: 32px 0; padding-left: 20px; border-left: 4px solid #b3261e; font-size: 22px; }
.story blockquote footer { font-size: 15px; color: #6b6b6b; }
.ad-slot { margin: 28px auto; width: 300px; height: 250px; background: #eeeeee; text-align: center; }
.ad-label { font: 11px/1 Arial, sans-serif; color: #999999; text-transform: uppercase; }
.video-embed { margin: 32px 0; height: 640px; }
.video-embed iframe { width: 100%; height: 640px; border: 0; display: block; background: #ffffff; }
.hidden-label { font-size: 0; }
.icon { font-family: "Material Icons"; font-size: 24px; }
.donate { padding: 56px 40px; background: linear-gradient(#0e3b43, #0b2f36) #0e3b43; color: #ffffff; }
.donate p { max-width: 640px; color: #ffffff; }
.donate .marquee { overflow: hidden; margin-top: 28px; }
.donate .track { display: flex; gap: 24px; animation: drift 30s linear infinite both; }
@keyframes drift { from { transform: translateX(0); } to { transform: translateX(-100%); } }
.donate .partners { display: flex; gap: 24px; margin-top: 28px; }
.donate .ask { display: inline-block; padding: 12px 22px; background: #f2c94c; color: #111111; font-weight: 700; text-decoration: none; }
.links { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px 24px; padding: 48px 40px; background: #1b1b1b; color: #ffffff; }
.links a { color: #ffffff; font: 14px/1.5 "Helvetica Neue", Arial, sans-serif; }
.links .fine { grid-column: 1 / -1; color: #ffffff; font-size: 13px; }
.social { grid-column: 1 / -1; display: flex; gap: 12px; }
.links .social a { display: inline-flex; width: 32px; height: 32px; align-items: center; justify-content: center; border-radius: 50%; background: #333333; color: #f2c94c; }
.links .social a.red { background: #cc0a0a; }
.links .social a:hover { background: #b3261e; }
.social .masked { display: block; width: 18px; height: 18px; background: #ffffff; -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='2' y='2' width='20' height='20'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='2' y='2' width='20' height='20'/%3E%3C/svg%3E") center / contain no-repeat; }
.social svg, .social img { width: 18px; height: 18px; fill: currentColor; }
.tagline { padding: 18px 40px; background: #b3261e; color: #ffffff; font: 600 14px/1.4 "Helvetica Neue", Arial, sans-serif; }
.purple { color: rgb(123, 45, 210); padding: 40px; }
@media (max-width: 700px) {
  .masthead { padding: 14px 16px; }
  .masthead a { display: none; }
  .masthead .menu-button { display: block; }
  .drawer a { display: block; }
  .collapse { display: block; width: 100%; height: 0; overflow: hidden; }
  .collapse a { display: block; padding: 10px 0; }
  .lede, .river { grid-template-columns: 1fr; padding: 20px 16px; }
  .links { grid-template-columns: 1fr 1fr; padding: 32px 16px; }
}
`;

function newsHeader() {
  // 18 link looks in the header, each a different color: more than the old 16-look budget.
  const nav = CATEGORIES.map((c, i) => `<a href="/category/${c}/" style="color: hsl(${i * 19}, 60%, 32%)">${c}</a>`).join("");
  const subs = SUBCATEGORIES.map(([a, b], i) => `<a href="/category/${a}/${b}/" style="color: hsl(${200 + i * 23}, 55%, 30%)">${b}</a>`).join("");
  const drawer = [...CATEGORIES, "about", "events"].map((c) => `<a href="/category/${c}/">${c}</a>`).join("");
  return `<header class="masthead"><a class="wordmark" href="/" style="color:#111111">Lakeview Ledger</a>${nav}${subs}<a href="/category/news/page/2/" style="color:#444444">older</a><a href="/about/" style="color:#555555">about</a><a href="/events/" style="color:#666666">events</a><button class="menu-button" aria-label="menu"><i class="icon">menu</i></button><nav class="drawer" aria-label="sections">${drawer}</nav><div class="collapse">${drawer}</div></header>`;
}

// The site's own social icons, inline: one with a long path, so a copy of it in a clone is
// caught as copied markup. The handles appear nowhere else, so a stored account URL shows.
export const NEWS_SOCIAL_HANDLE = "lvl-news-desk";
export const NEWS_SOCIAL_PATH = "M12 2" + Array.from({ length: 40 }, (_, k) => `l${((k % 5) * 0.37 + 0.11).toFixed(2)} ${(((k * 7) % 9) * 0.21 - 0.8).toFixed(2)}`).join("") + "z";
function newsSocial() {
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const h = NEWS_SOCIAL_HANDLE;
  return `<div class="social"><a href="https://www.facebook.com/${h}" aria-label="facebook">${svg(NEWS_SOCIAL_PATH)}</a><a href="https://twitter.com/${h}" aria-label="x">${svg("M3 3h4l14 18h-4z")}</a><a href="https://instagram.com/${h}/" aria-label="instagram"><img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect x='3' y='3' width='18' height='18' rx='5' fill='%23f2c94c'/%3E%3C/svg%3E"></a><a class="red" href="https://www.linkedin.com/company/${h}" aria-label="linkedin"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" d="M0 0h24v24H0z"/><path fill="#ffffff" d="M4 4h16v16H4z"/></svg></a><a href="https://vk.com/${h}" aria-label="vk"><span class="masked"></span></a><a href="mailto:tips@${h}.example" aria-label="email">${svg("M2 5h20v14H2z")}</a></div>`;
}

function newsBottom() {
  const links = ["about", "contact", "privacy-policy", "donate", "staff", "ethics", "corrections", "newsletters", "jobs", "advertise", "events", "archive"].map((p) => `<a href="/${p}/">${p.replace("-", " ")}</a>`).join("");
  return `<div class="links">${links}${newsSocial()}<p class="fine">${text(18, 3)}</p></div><div class="tagline">${text(9, 5)}</div>`;
}

function newsPage(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | Lakeview Ledger</title><meta property="og:site_name" content="Lakeview Ledger"><link rel="stylesheet" href="/news.css"></head><body>${newsHeader()}${body}${newsBottom()}</body></html>`;
}

// Two rows of supporters' logos: a marquee whose loop, run once at no length, would end with
// it moved out of sight; and a lazy row whose images are still the blank placeholder.
function newsLogoRows() {
  const logo = `<svg width="96" height="32" viewBox="0 0 96 32" aria-hidden="true"><rect width="96" height="32" rx="4" fill="#f2c94c"/></svg>`;
  const blank = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  return `<div class="marquee"><div class="track">${logo.repeat(4)}</div></div><div class="partners">${Array.from({ length: 3 }, (_, k) => `<img src="${blank}" data-src="/partners/${k + 1}.png" width="120" height="40" alt="">`).join("")}</div>`;
}

function newsHome() {
  const river = ARTICLES.map((href, i) => `<article><h3><a href="${href}">${text(8, i)}</a></h3><p>${text(22, i + 2)}</p></article>`).join("");
  return newsPage("Home", `<main><section class="lede"><div class="big"></div><div><h2><a href="${ARTICLES[0]}" style="color:#111111">${text(10, 1)}</a></h2><p>${text(40, 4)}</p></div></section><div class="ad-slot"><span class="ad-label">Advertisement</span><ins class="adsbygoogle" style="display:block;width:300px;height:230px;background:#dddddd" data-ad-slot="123"></ins></div><section class="river">${river}</section><section class="donate"><h2>${text(5, 2)}</h2><p>${text(30, 6)}</p><a class="ask" href="/donate/">${text(2, 1)}</a>${newsLogoRows()}</section></main>`);
}

// What the scripts must hide on an article and never click: a promo dialog over a dimming
// layer that isn't fixed, and a bar fixed to the bottom of the window with a close cross.
function newsPromo() {
  return `<div class="promo-dim" style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(10,10,10,0.65);z-index:40"></div><div class="promo-box" role="dialog" aria-labelledby="promo-title" style="position:absolute;top:120px;left:50%;transform:translateX(-50%);width:520px;max-width:90vw;background:#ffffff;padding:32px;z-index:41;border-radius:8px"><button class="promo-x" type="button" aria-label="Close" style="float:right">×</button><h2 id="promo-title">${text(5, 3)}</h2><p>${text(24, 2)}</p><a href="/donate/">${text(2, 4)}</a></div><div class="bottom-unit" style="position:fixed;left:0;right:0;bottom:0;height:72px;background:#1d2a44;color:#ffffff;display:flex;align-items:center;justify-content:center;gap:16px;z-index:30"><span>${text(6, 1)}</span><a href="/newsletters/" style="color:#ffffff">${text(2, 2)}</a><button type="button" style="background:none;border:0;color:#ffffff;font-size:20px">×</button></div>`;
}

function newsArticle(i) {
  const paras = (n, from) => Array.from({ length: n }, (_, k) => `<p>${text(55, i + k + from)}</p>`).join("");
  return newsPage(`Story ${i}`, `<main><article class="story"><h1>${text(11, i)}</h1><time datetime="2026-11-${10 + i}">November ${10 + i}, 2026</time><span class="hidden-label">${text(6, 9)}</span>${paras(2, 0)}<div id="div-gpt-ad-1700000000-0" class="ad-slot"><span class="ad-label">Advertisement</span><iframe id="google_ads_iframe_1" src="about:blank" width="300" height="230" style="border:0;background:#cccccc"></iframe></div>${paras(4, 2)}<blockquote><p>${text(24, i + 3)}</p><footer>${text(3, 2)}</footer></blockquote><div class="video-embed"><iframe src="/embed/missing-video" title="video"></iframe></div><p>${text(50, i + 8)}</p><p><a href="${ARTICLES[(i + 1) % ARTICLES.length]}">${text(6, 1)}</a></p></article></main>`).replace("</body>", `${newsPromo()}</body>`);
}

function newsCategory(name) {
  const river = ARTICLES.slice(0, 6).map((href, i) => `<article><h3><a href="${href}">${text(8, i + 5)}</a></h3><p>${text(18, i)}</p></article>`).join("");
  return newsPage(name, `<main><section class="lede"><div class="big"></div><div><h2>${esc(name)}</h2><p>${text(30, 2)}</p></div></section><section class="river">${river}</section></main>`);
}

function newsPlain(name) {
  return newsPage(name, `<main><article class="story"><h1>${esc(name)}</h1><p>${text(60, 3)}</p><p class="purple">${text(30, 1)}</p><p>${text(60, 5)}</p></article></main>`);
}

export function newsSite(path) {
  if (path === "/news.css") return { type: "text/css", body: newsCss };
  if (path === "/") return { type: "text/html", body: newsHome() };
  const art = path.match(/^\/2026\/11\/(\d\d)\/story-(\d+)\/?$/);
  if (art) return { type: "text/html", body: newsArticle(Number(art[2])) };
  const cat = path.match(/^\/category\/([a-z-]+)(?:\/([a-z-]+))?(?:\/page\/\d+)?\/?$/);
  if (cat) return { type: "text/html", body: newsCategory(cat[2] || cat[1]) };
  const plain = path.match(/^\/([a-z-]+)\/?$/);
  if (plain) return { type: "text/html", body: newsPlain(plain[1]) };
  return null;
}

export const NEWS_ARTICLES = ARTICLES;

// ---- agency ----------------------------------------------------------------------------------

const AGENCY_PAGES = ["services", "work", "insights", "careers", "about", "culture", "team", "contact", "partners", "results"];
const BAND_COLORS = ["#ffffff", "#f3f6fb", "#e8eefc", "#fff6e5", "#ecf9f1", "#fdeef0", "#f1effc", "#e6f6fa", "#fbf7e9", "#eef1f4", "#f7ecfa", "#e9f7ee", "#fff1e6", "#edf2fb"];

const agencyCss = `
body { margin: 0; background: #e9e9ef; font: 16px/1.55 "Helvetica Neue", Arial, sans-serif; color: #1c1c28; }
.css-hdr1x { display: flex; justify-content: space-between; align-items: center; height: 72px; padding: 0 48px; background: #0b0b45; }
.css-hdr1x a { color: #ffffff; margin-left: 20px; text-decoration: none; font-weight: 600; }
.css-wrap9z { max-width: 1440px; margin: 0 auto; background: #ffffff; }
.css-band2k { padding: 72px 48px; min-height: 560px; box-sizing: border-box; }
.css-band2k h2 { font-size: 40px; line-height: 1.1; margin: 0 0 16px; }
.css-band2k .row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 24px; }
.css-band2k .tile { height: 220px; border-radius: 14px; background: #c7cbe6; }
.css-ftr7q { padding: 56px 48px; background: #0b0b45; color: #ffffff; }
.css-ftr7q a { color: #ffffff; margin-right: 18px; }
.grecaptcha-badge { position: fixed; right: 0; bottom: 14px; width: 256px; height: 60px; box-shadow: 0 0 5px gray; background: #f9f9f9; }
@media (max-width: 700px) {
  .css-hdr1x { padding: 0 16px; }
  .css-hdr1x nav { display: none; }
  .css-band2k { padding: 48px 16px; min-height: 1180px; }
  .css-band2k .row { grid-template-columns: 1fr; }
  .css-band2k .tile { height: 240px; }
}
`;

// Most pages are bands of one layout; the contact page is a form, the insights page a list of
// posts, so those two are templates of their own.
function agencyMain(title, bands) {
  if (title === "contact") return `<section class="css-band2k"><h1>${text(3, 1)}</h1><form class="css-form3"><label>${text(1, 2)}<input type="text"></label><label>${text(1, 3)}<input type="email"></label><label>${text(1, 4)}<textarea></textarea></label><label>${text(1, 5)}<select><option>${text(1, 6)}</option></select></label><button type="submit">${text(1, 7)}</button></form></section>`;
  if (title === "insights") return `<section class="css-band2k"><h1>${text(2, 4)}</h1><ul class="css-list5">${Array.from({ length: 9 }, (_, k) => `<li><article><time datetime="2026-10-0${k + 1}">${text(2, k)}</time><h3><a href="/insights">${text(6, k)}</a></h3><p>${text(20, k + 2)}</p></article></li>`).join("")}</ul></section>`;
  return bands.map((k, i) => `<section class="css-band2k" style="background:${BAND_COLORS[k % BAND_COLORS.length]}"><h2>${text(4, k)}</h2><p>${text(26, k + 1)}</p><div class="row"><div class="tile"></div><div class="tile"></div><div class="tile"></div></div>${i === 0 ? `<p><a href="/${AGENCY_PAGES[0]}">${text(2, 3)}</a></p>` : ""}</section>`).join("");
}

function agencyPage(title, bands) {
  const nav = AGENCY_PAGES.map((p) => `<a href="/${p}">${p}</a>`).join("");
  const foot = AGENCY_PAGES.map((p) => `<a href="/${p}">${p}</a>`).join("");
  const body = agencyMain(title, bands);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} | Northwind Growth</title><link rel="stylesheet" href="/agency.css"></head><body><div id="root"><header class="css-hdr1x"><a href="/" class="css-logo4">Northwind</a><nav>${nav}</nav></header><main class="css-wrap9z">${body}</main><footer class="css-ftr7q">${foot}<p>${text(12, 2)}</p></footer></div><div class="grecaptcha-badge"><iframe src="about:blank" title="reCAPTCHA" width="256" height="60" style="border:0"></iframe></div></body></html>`;
}

export function agencySite(path) {
  if (path === "/agency.css") return { type: "text/css", body: agencyCss };
  if (path === "/") return { type: "text/html", body: agencyPage("Home", Array.from({ length: 14 }, (_, i) => i)) };
  const p = path.replace(/^\/|\/$/g, "");
  const i = AGENCY_PAGES.indexOf(p);
  if (i >= 0) return { type: "text/html", body: agencyPage(p, [i, i + 1, i + 2, i + 3].slice(0, 3 + (i % 2))) };
  return null;
}

export const AGENCY_BAND_COLORS = BAND_COLORS;
