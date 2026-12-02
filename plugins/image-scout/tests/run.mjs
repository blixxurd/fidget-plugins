#!/usr/bin/env node
// The plugin's own checks, run by `make check`. Offline: the browser cases drive the installed
// Google Chrome against fake Bing and Google pages served on 127.0.0.1, and skip with a message
// when there is no Chrome. Each failure names its case; a pass prints one line.
//
//   node tests/run.mjs            unit cases, then the browser cases
//   node tests/run.mjs --unit     unit cases only
//   node tests/run.mjs --browser  browser cases only
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deflateSync } from "node:zlib";

const PLUGIN = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPTS = join(PLUGIN, "scripts");
const mode = process.argv.includes("--unit") ? "unit" : process.argv.includes("--browser") ? "browser" : "all";
// The fixtures live on 127.0.0.1, which downloads never reach otherwise (net.mjs).
process.env.IMAGE_SCOUT_TEST_LOOPBACK = "1";
const tmp = mkdtempSync(join(tmpdir(), "image-scout-check-"));
const home = process.cwd();
process.on("exit", () => {
  process.chdir(home);
  rmSync(tmp, { recursive: true, force: true });
});

let cases = 0;
const failures = [];
const check = (name, ok, detail = "") => {
  cases++;
  if (!ok) failures.push(detail ? `${name}\n      ${String(detail).split("\n").join("\n      ")}` : name);
  return ok;
};
const lib = (name) => import(pathToFileURL(join(SCRIPTS, "lib", name)).href);
const scout = () => import(pathToFileURL(join(SCRIPTS, "scout.mjs")).href);
const messageOf = async (fn) => {
  try {
    await fn();
    return "";
  } catch (e) {
    return e.message;
  }
};
const throwsWith = async (fn, re) => {
  try {
    await fn();
    return "did not throw";
  } catch (e) {
    return re.test(e.message) ? true : e.message;
  }
};

// ---- fixture images: PNGs drawn here, one flat color each ------------------------------------
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
export function png(w, h, [r, g, b] = [90, 120, 150]) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const gif = (w, h) => {
  const b = Buffer.alloc(20);
  b.write("GIF89a", 0, "latin1");
  b.writeUInt16LE(w, 6);
  b.writeUInt16LE(h, 8);
  return b;
};
const sha1 = (b) => createHash("sha1").update(b).digest("hex");

// ---- unit cases --------------------------------------------------------------------------------
async function unit() {
  const parse = await lib("parse.mjs");
  const size = await lib("imagesize.mjs");
  const net = await lib("net.mjs");
  const filter = await lib("filter.mjs");
  const ch = await lib("challenge.mjs");
  const human = await lib("human.mjs");
  const engines = await lib("engines.mjs");
  const state = await lib("state.mjs");
  const dl = await lib("download.mjs");
  const chrome = await lib("chrome.mjs");

  // parse: Bing
  const m = (o) => JSON.stringify(o).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const bing = parse.parseBing(`<div>
<a class="iusc" m="${m({ murl: "https://a.example/one.jpg", purl: "https://a.example/p1", t: "One & two", md5: "aa" })}" href="/images/search?view=detailV2&amp;expw=2400&amp;exph=1600&amp;cdnurl=https%3a%2f%2fth.bing.com%2fth%2fid%2fR.aa%3fpid%3dImgRaw"><img src="t.jpg"></a>
<a class="iusc" m="${m({ murl: "https://a.example/one.jpg", purl: "https://a.example/p1b" })}" href="/x"></a>
<a class="iusc" m="{not json" href="/x"></a>
<a class="iusc" m="${m({ murl: "javascript:alert(1)" })}" href="/x"></a>
<a class="other" m="${m({ murl: "https://a.example/no.jpg" })}"></a>
<a class="iusc x" m="${m({ murl: "https://b.example/two.png", purl: "https://b.example/p2", t: "Two" })}" href="/y"></a></div>`);
  check("parse: Bing keeps real results once, in order", bing.length === 2 && bing[0].rank === 1 && bing[1].imageUrl === "https://b.example/two.png", JSON.stringify(bing));
  check("parse: Bing reads size, title, site and its own copy", bing[0].width === 2400 && bing[0].height === 1600 && bing[0].title === "One & two" && bing[0].site === "a.example" && bing[0].fallbackUrl === "https://th.bing.com/th/id/R.aa?pid=ImgRaw" && bing[0].key === "aa", JSON.stringify(bing[0]));

  // parse: Google
  const rec = (doc, img, w, h, page, title, credit = null) =>
    `"k${doc}":[1,[0,"${doc}",["https://encrypted-tbn0.gstatic.com/images?q\\u003dtbn:x",100,150],["${img}",${h},${w}],null,7,"rgb(1,2,3)",null,0,{"2000":[null,"example.org","90KB"],"2003":[null,"r${doc}","${page}","${title}",null,0,null,null,null,0,null,null,"Site",null,null,null,null,"example.org",${JSON.stringify(credit)}]}]]`;
  const google = parse.parseGoogle(`<div data-docid="d2" data-lpage="https://p.example/2"></div><div class="x" data-docid="d1" data-lpage="https://p.example/1"></div>
<script>var x = {${rec("d1", "https://i.example/1.jpg?a\\u003d1", 2000, 1000, "https://p.example/1", "First [one] {x}")},${rec("d2", "https://i.example/2.jpg", 800, 600, "https://p.example/2", "Second", ["Getty Images", ["Someone"]])},${rec("d3", "https://i.example/3.jpg", 1200, 1200, "https://p.example/3", "Third")},${rec("d1", "https://i.example/1.jpg", 1, 1, "x", "dup")}};</script>`);
  check("parse: Google orders results as the tiles show them, then the rest", google.map((r) => r.key).join(",") === "d2,d1,d3", google.map((r) => r.key).join(","));
  const g1 = google.find((r) => r.key === "d1");
  check("parse: Google reads the full image, its size, page and title", g1?.imageUrl === "https://i.example/1.jpg?a=1" && g1.width === 2000 && g1.height === 1000 && g1.pageUrl === "https://p.example/1" && g1.title === "First [one] {x}", JSON.stringify(g1));
  check("parse: Google reads the credit line", google[0].credit === "Getty Images, Someone", google[0].credit);
  check("parse: balanced skips brackets inside strings", JSON.stringify(parse.balanced('[1,"a]b",{"c":"}"}] tail', 0)) === '[1,"a]b",{"c":"}"}]');

  // imagesize
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, ...Buffer.alloc(14), 0xff, 0xc0, 0x00, 0x11, 0x08, 0x01, 0xe0, 0x02, 0x80, 0x03, ...Buffer.alloc(12)]);
  const webp = (fourcc, fill) => {
    const b = Buffer.alloc(40);
    b.write("RIFF", 0, "latin1");
    b.write("WEBP", 8, "latin1");
    b.write(fourcc, 12, "latin1");
    fill(b);
    return b;
  };
  const vp8x = webp("VP8X", (b) => (b.writeUIntLE(1919, 24, 3), b.writeUIntLE(1079, 27, 3)));
  const vp8l = webp("VP8L", (b) => b.writeUInt32LE((99 & 0x3fff) | ((49 & 0x3fff) << 14), 21));
  const vp8 = webp("VP8 ", (b) => (b.writeUInt16LE(640, 26), b.writeUInt16LE(360, 28)));
  const avif = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from("ftypavif\0\0\0\0mif1avif", "latin1"), Buffer.from([0, 0, 0, 0x14]), Buffer.from("ispe", "latin1"), Buffer.alloc(4), Buffer.from([0, 0, 0x0f, 0, 0, 0, 0x08, 0x70])]);
  const sizes = [
    ["png", png(3, 2), "png 3x2"],
    ["gif", gif(5, 4), "gif 5x4"],
    ["jpeg", jpeg, "jpeg 640x480"],
    ["webp VP8X", vp8x, "webp 1920x1080"],
    ["webp VP8L", vp8l, "webp 100x50"],
    ["webp VP8", vp8, "webp 640x360"],
    ["avif", avif, "avif 3840x2160"],
  ];
  for (const [name, buf, want] of sizes) {
    const i = size.imageInfo(buf);
    check(`imagesize: ${name}`, i && `${i.type} ${i.width}x${i.height}` === want, JSON.stringify(i));
  }
  check("imagesize: SVG and HTML are not images", !size.imageInfo(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10"></svg>')) && !size.imageInfo(Buffer.from("<!doctype html><html>...</html>")));

  // net
  const ips = { "8.8.8.8": true, "10.1.2.3": false, "172.16.0.1": false, "172.32.0.1": true, "192.168.1.1": false, "169.254.169.254": false, "100.64.0.1": false, "127.0.0.1": false, "0.0.0.0": false, "224.0.0.1": false, "::1": false, "fe80::1": false, "fd00::1": false, "::ffff:10.0.0.1": false, "::ffff:8.8.8.8": true, "2606:4700::1111": true };
  const wrong = Object.entries(ips).filter(([ip, ok]) => net.isPublicIp(ip) !== ok);
  check("net: public and private addresses told apart", !wrong.length, wrong.map(([ip]) => ip).join(", "));
  for (const u of ["file:///etc/passwd", "http://user:pw@a.example/", "http://printer.local/", "http://10.0.0.1/x", "http://169.254.169.254/latest/meta-data", "http://[::1]/"]) {
    check(`net: refuses ${u}`, net.urlProblem(u) !== null);
  }
  check("net: the test switch lets 127.0.0.1 through", net.urlProblem("http://127.0.0.1:9/x") === null);
  const lookupErr = await new Promise((r) => net.guardedLookup("localhost", { all: true }, (e) => r(e)));
  check("net: a name resolving to a non-public address is refused", lookupErr?.code === "ENOTPUBLIC" || lookupErr?.code === "ENOTFOUND", lookupErr?.message);

  const served = { "/ok": () => [200, { "content-type": "image/png" }, png(4, 4)] };
  const srv = createServer((req, res) => {
    const path = req.url.split("?")[0];
    if (path === "/redir-private") return res.writeHead(302, { location: "http://10.0.0.1/x" }).end();
    if (path === "/redir-ok") return res.writeHead(301, { location: "/ok" }).end();
    if (path === "/loop") return res.writeHead(302, { location: "/loop" }).end();
    if (path === "/big") return res.writeHead(200, { "content-length": String(40 * 1024 * 1024) }).end();
    if (path === "/drip") {
      // A byte every 150 ms for 3 s: never silent long enough for the silence timeout.
      res.writeHead(200, { "content-type": "image/png" });
      let n = 0;
      const t = setInterval(() => (++n > 20 ? (clearInterval(t), res.end()) : res.write("x")), 150);
      return res.on("close", () => clearInterval(t));
    }
    const h = served[path];
    if (!h) return res.writeHead(404).end();
    const [s, headers, body] = h();
    res.writeHead(s, headers).end(body);
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const ok = await net.get(`${base}/redir-ok`).catch((e) => e);
  check("net: follows a redirect to a public address", ok.status === 200 && size.imageInfo(ok.body)?.type === "png", ok.message);
  check("net: refuses a redirect to a private address", (await throwsWith(() => net.get(`${base}/redir-private`), /not a public address/)) === true);
  const v6 = [["::ffff:7f00:1", false], ["::ffff:a9fe:a9fe", false], ["::ffff:c0a8:101", false], ["::ffff:0:7f00:1", false], ["2002:c0a8:101::1", false], ["2001:0:4136:e378::1", false], ["::ffff:808:808", true], ["2606:4700::1111", true]];
  check("net: IPv4 inside IPv6 is judged as IPv4, however it's written", v6.every(([ip, want]) => net.isPublicIp(ip) === want), JSON.stringify(v6.filter(([ip, want]) => net.isPublicIp(ip) !== want)));
  const port = srv.address().port;
  check("net: the loopback address spelled as IPv6 is refused", (await throwsWith(() => net.get(`http://[::ffff:127.0.0.1]:${port}/ok`), /not a public address/)) === true);
  const t0 = Date.now();
  const drip = await messageOf(() => net.get(`${base}/drip`, { deadline: Date.now() + 700 }));
  check("net: a download that trickles in stops at its deadline", /too long/.test(drip) && Date.now() - t0 < 2000, `${drip} after ${Date.now() - t0} ms`);
  check("net: stops a redirect loop", (await throwsWith(() => net.get(`${base}/loop`), /too many redirects/)) === true);
  check("net: refuses a file over the size cap", (await throwsWith(() => net.get(`${base}/big`), /larger than/)) === true);
  srv.close();

  check("parse: a Pexels image's own page, when the engine gave another photo's", parse.ownPage("https://images.pexels.com/photos/30837715/pexels-photo-30837715.jpeg?cs=srgb", "https://www.pexels.com/photo/coffee-beans-on-a-counter-top-16682441/") === "https://www.pexels.com/photo/30837715/");
  check("parse: no own page when the engine's page is already it", parse.ownPage("https://images.pexels.com/photos/16682441/pexels-photo-16682441/free-photo.jpeg", "https://www.pexels.com/photo/coffee-beans-on-a-counter-top-16682441/") === null && parse.ownPage("https://a.example/x.jpg", "https://a.example/p") === null);
  check("parse: a Wikimedia image's file page", parse.ownPage("https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Tram_28_Lisbon.jpg/1280px-Tram_28_Lisbon.jpg", "https://en.wikipedia.org/wiki/Lisbon") === "https://commons.wikimedia.org/wiki/File:Tram_28_Lisbon.jpg" && parse.ownPage("https://upload.wikimedia.org/wikipedia/commons/a/ab/Tram_28_Lisbon.jpg", "https://commons.wikimedia.org/wiki/File:Tram_28_Lisbon.jpg") === null);

  // filter
  check("filter: stock sites are dropped by image or page host", !!filter.stockReason({ imageUrl: "https://media.istockphoto.com/x.jpg" }) && !!filter.stockReason({ imageUrl: "https://a.example/x.jpg", pageUrl: "https://www.gettyimages.co.uk/detail/1" }));
  check("filter: paid previews on mixed sites are dropped, free ones kept", !!filter.stockReason({ imageUrl: "https://img.freepik.com/premium-photo/x.jpg" }) && !filter.stockReason({ imageUrl: "https://img.freepik.com/free-photo/x.jpg" }));
  check("filter: a host only matches on a dot boundary", !filter.stockReason({ imageUrl: "https://notistockphoto.com/x.jpg" }));
  const flags = (r) => filter.flagsFor(r).join(",");
  check("filter: flags free sites, wary sites, agency and AI credits", flags({ imageUrl: "https://images.unsplash.com/p" }) === "free-site" && flags({ imageUrl: "https://i.pinimg.com/x.jpg" }) === "often-watermarked" && flags({ imageUrl: "https://a.example/x", credit: "Getty Images" }) === "agency-credit" && flags({ imageUrl: "https://a.example/x", credit: "Made with Google AI" }) === "ai-generated");
  check("filter: Wikimedia Commons is a free site, a Wikipedia's own uploads aren't", flags({ imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/ab/Lake.jpg" }) === "free-site" && flags({ imageUrl: "https://upload.wikimedia.org/wikipedia/en/a/ab/Poster.jpg", pageUrl: "https://en.wikipedia.org/wiki/Film" }) === "");
  check("filter: an agency named in the file name or title is flagged", flags({ imageUrl: "https://a.example/uploads/Pour-over-coffee-Photo-Name-Shutterstock.png" }) === "agency-credit" && flags({ imageUrl: "https://a.example/x.jpg", title: "Harbor at dawn | Getty Images" }) === "agency-credit");
  check("filter: AI words in a page address are flagged", flags({ imageUrl: "https://a.example/x.jpg", pageUrl: "https://a.example/photo/1-dark-coffee-bean-generative-ai" }) === "ai-generated");
  check("filter: fireflies, Italian and Spanish titles aren't taken for AI", [{ title: "Fireflies in a summer meadow" }, { title: "Vista dalle colline" }, { title: "Imagen de un café" }].every((x) => flags({ imageUrl: "https://a.example/x.jpg", ...x }) === ""));
  const shapes = [["wide", 1600, 900, true], ["wide", 1000, 1000, false], ["tall", 800, 1200, true], ["tall", 1200, 800, false], ["square", 1000, 1050, true], ["square", 1600, 900, false], ["any", 10, 1000, true]];
  check("filter: shapes", shapes.every(([s, w, h, want]) => filter.shapeOk(s, w, h) === want));
  const r = (engine, rank, host, w = 2000, h = 1200, extra = {}) => ({ engine, rank, imageUrl: `https://${host}/${engine}${rank}.jpg`, pageUrl: `https://${host}/p${engine}${rank}`, site: host, width: w, height: h, ...extra });
  const { kept, dropped } = filter.shortlist(
    [
      [r("bing", 1, "one.example"), r("bing", 2, "one.example"), r("bing", 3, "one.example"), r("bing", 4, "www.shutterstock.com"), r("bing", 5, "two.example")],
      [r("google", 1, "three.example"), r("google", 2, "small.example", 300, 200), r("google", 3, "images.pexels.com"), { ...r("bing", 1, "one.example"), engine: "google" }],
    ],
    { minWidth: 1000, shape: "wide" }
  );
  const order = kept.map((x) => `${x.engine[0]}${x.rank}`).join(",");
  check("filter: shortlist alternates engines, lifts free sites, caps a site at two", order === "b1,g1,g3,b2,b5,b3", order);
  check("filter: shortlist counts what it dropped", dropped.stock === 1 && dropped.small === 1 && dropped.duplicate === 1, JSON.stringify(dropped));

  // challenge
  check("challenge: Google's sorry page", ch.blocker({ engine: "google", url: "https://www.google.com/sorry/index?continue=x" })?.kind === "captcha");
  check("challenge: Google's consent page", ch.blocker({ engine: "google", url: "https://consent.google.com/ml?continue=x" })?.kind === "consent");
  check("challenge: a visible reCAPTCHA frame", ch.blocker({ engine: "bing", url: "https://www.bing.com/images", frames: ["https://www.google.com/recaptcha/api2/anchor?k=x&size=normal"] })?.kind === "captcha");
  check("challenge: an invisible reCAPTCHA is left alone", ch.blocker({ engine: "bing", url: "https://www.bing.com/images", frames: ["https://www.google.com/recaptcha/api2/anchor?k=x&size=invisible"] }) === null);
  check("challenge: a title-only match is soft, so a results page for \"verify\" isn't taken for a check", ch.blocker({ engine: "bing", url: "https://www.bing.com/images/search?q=verify", title: "verify - Search" })?.soft === true && !ch.blocker({ engine: "google", url: "https://www.google.com/sorry/index" })?.soft);
  check("challenge: a short human-verification page", ch.blocker({ engine: "bing", url: "https://www.bing.com/x", text: "One more step. Please verify you are human." })?.kind === "captcha");
  check("challenge: a results page is fine", ch.blocker({ engine: "bing", url: "https://www.bing.com/images/search?q=x", title: "x - Search", text: "Images ".repeat(400) }) === null);

  // human
  human.setRandom(() => 0.5);
  const path = human.mousePath({ x: 0, y: 0 }, { x: 300, y: 400 });
  human.setRandom(Math.random);
  check("human: the pointer path ends on the target", path.length === 20 && path.at(-1).x === 300 && path.at(-1).y === 400, `${path.length} ${JSON.stringify(path.at(-1))}`);
  const wobbly = human.mousePath({ x: 0, y: 0 }, { x: 500, y: 0 });
  check("human: the pointer path bows but stays near the line", wobbly.every((p) => Math.abs(p.y) < 200 && p.x > -60 && p.x < 560), JSON.stringify(wobbly.slice(0, 3)));
  check("human: keys carry their key, code and key code", human.keyInfo("a").code === "KeyA" && human.keyInfo("a").windowsVirtualKeyCode === 65 && human.keyInfo("Z").modifiers === 8 && human.keyInfo(" ").code === "Space" && human.keyInfo("é") === null);

  // engines: filters set by address
  const bu = engines.filteredUrl("bing", "https://www.bing.com/images/search?q=x", { minWidth: 1600, minHeight: 900, shape: "wide" });
  check("engines: Bing size and shape filter", new URL(bu).searchParams.get("qft") === "+filterui:imagesize-custom_1600_900+filterui:aspect-wide", bu);
  check("engines: Bing filter already in place is left alone", engines.filteredUrl("bing", bu, { minWidth: 1600, minHeight: 900, shape: "wide" }) === null && engines.filteredUrl("bing", "https://www.bing.com/images/search?q=x", { shape: "any" }) === null);
  const gu = engines.filteredUrl("google", "https://www.google.com/search?q=x", { minWidth: 1600, shape: "square" });
  check("engines: Google image results with size and shape", new URL(gu).searchParams.get("udm") === "2" && new URL(gu).searchParams.get("tbs") === "isz:l,iar:s", gu);
  check("engines: Google filter already in place is left alone", engines.filteredUrl("google", gu, { minWidth: 1600, shape: "square" }) === null);
  check("engines: test homes need the loopback switch", engines.home("bing") === "https://www.bing.com/images");

  // chrome: switches
  const args = chrome.chromeArgs("/p", { position: { left: 5, top: 6 } });
  check("chrome: starts without automation switches, with its own profile", args.includes("--user-data-dir=/p") && args.includes("--disable-blink-features=AutomationControlled") && !args.some((a) => /enable-automation|headless/.test(a)) && args.includes("--window-position=5,6"), args.join(" "));

  // state
  const cwd = join(tmp, "state");
  mkdirSync(join(cwd, ".image-scout", "r"), { recursive: true });
  process.chdir(cwd);
  check("state: the run folder stays inside the working directory", (await throwsWith(() => state.runDir(".."), /inside the working directory/)) === true && (await throwsWith(() => state.runDir("/etc"), /inside the working directory/)) === true);
  check("state: the run folder is .image-scout/<name>", (await throwsWith(() => state.runDir("docs"), /\.image-scout\/<name>/)) === true && state.runDir(".image-scout/x").endsWith(join(".image-scout", "x")));
  check("state: started from the home folder, the default data folders are allowed", (await messageOf(() => state.dataDir(join(homedir(), ".cache", "image-scout"), homedir()))) === "");
  check("state: the profile never lives in the project", (await throwsWith(() => state.dataDir(join(cwd, "data")), /outside the project/)) === true);
  writeFileSync(join(cwd, ".image-scout/r/slots.json"), JSON.stringify({ slots: [{ id: "Bad Id", query: "" }, { id: "a", query: "x", count: 40, shape: "round" }, { id: "a", query: "y", minWidth: -3 }] }));
  const err = await messageOf(() => state.openRun(state.runDir(".image-scout/r")));
  check("state: slots.json problems are reported together", /id must be/.test(err) && /no query/.test(err) && /count must be/.test(err) && /shape must be/.test(err) && /used twice/.test(err) && /minWidth/.test(err), err);
  writeFileSync(join(cwd, ".image-scout/r/slots.json"), JSON.stringify({ slots: [{ id: "a", query: "  x   y " }] }));
  const run = state.openRun(state.runDir(".image-scout/r"));
  run.state.slots.a.status = "downloading";
  run.save();
  check("state: a slot left downloading by a killed search is pending again", state.openRun(state.runDir(".image-scout/r")).state.slots.a.status === "pending");
  check("state: a run normalizes slots and keeps git out", run.slots[0].query === "x y" && run.slots[0].count === 1 && readFileSync(join(cwd, ".image-scout/.gitignore"), "utf8") === "*\n");

  // download: fillSlot with a fake network
  const bodies = { "https://h/ok1.png": png(1200, 700, [1, 2, 3]), "https://h/ok2.png": png(1300, 700, [4, 5, 6]), "https://copy/1.png": png(1250, 700, [7, 8, 9]), "https://h/small.png": png(300, 200), "https://h/dup.png": png(1200, 700, [1, 2, 3]), "https://h/html": Buffer.from("<html></html>") };
  const getter = async (url) => (url === "https://h/403.png" ? { status: 403, body: Buffer.alloc(0) } : bodies[url] ? { status: 200, body: bodies[url] } : Promise.reject(new Error("ECONNREFUSED")));
  const k = (u, extra = {}) => ({ engine: "bing", rank: 1, imageUrl: u, pageUrl: "https://h/page", site: "h", flags: [], key: u, ...extra });
  const st = { candidates: [], next: 1 };
  mkdirSync(join(cwd, "dl"), { recursive: true });
  const filled = await dl.fillSlot({
    dir: join(cwd, "dl"),
    slot: { id: "s", count: 1, minWidth: 1000, shape: "wide" },
    st,
    kept: [k("https://h/403.png", { fallbackUrl: "https://copy/1.png" }), k("https://h/small.png"), k("https://h/html"), k("https://h/ok1.png"), k("https://h/dup.png"), k("https://h/gone.png"), k("https://h/ok2.png")],
    attempt: 1,
    query: "q",
    net: { userAgent: "UA", acceptLanguage: "en", getter },
    workers: 3,
  });
  check("download: keeps real, big-enough, distinct images in shortlist order", filled.got.map((c) => c.imageUrl).join(" ") === "https://h/403.png https://h/ok1.png https://h/ok2.png" && filled.got.map((c) => c.n).join(",") === "1,2,3", filled.got.map((c) => c.imageUrl).join(" "));
  check("download: falls back to the engine's copy", filled.got[0].via === "engine-copy" && filled.got[0].width === 1250);
  check("download: says why the others failed", filled.failures.length === 3 && filled.failures.some((f) => /minimum/.test(f.why)) && filled.failures.some((f) => /not a JPEG/.test(f.why)), JSON.stringify(filled.failures));
  check("download: writes the files", filled.got.every((c) => existsSync(join(cwd, "dl", c.file))));
  check("download: shortlist size", dl.shortlistSize(1) === 8 && dl.shortlistSize(3) === 12 && dl.shortlistSize(12) === 24);
  process.chdir(home);

  await commands();
}

// ---- the commands that need no browser: pick, unpick, retry, unfilled, status, finish -------
async function quiet(fn) {
  const log = console.log;
  let out = "";
  console.log = (s) => (out += s + "\n");
  try {
    await fn();
  } finally {
    console.log = log;
  }
  try {
    return JSON.parse(out);
  } catch {
    return out;
  }
}

async function commands() {
  const { main } = await scout();
  const cwd = join(tmp, "cmd");
  const run = join(cwd, ".image-scout", "page");
  mkdirSync(join(run, "candidates"), { recursive: true });
  process.chdir(cwd);
  writeFileSync(join(run, "slots.json"), JSON.stringify({ slots: [{ id: "hero", query: "lake", minWidth: 1000 }, { id: "gallery", query: "boats", count: 2 }, { id: "later", query: "x" }] }));
  const cand = (slot, n, buf, ext) => {
    mkdirSync(join(run, "candidates", slot), { recursive: true });
    const file = join("candidates", slot, `${n}.${ext}`);
    writeFileSync(join(run, file), buf);
    return { n, attempt: 1, query: "q", file, engine: "bing", rank: n, imageUrl: `https://h/${slot}${n}.${ext}`, pageUrl: `https://h/${slot}${n}`, title: "t", site: "h", credit: null, flags: [], key: `${slot}${n}`, width: 1200, height: 800, type: ext === "gif" ? "gif" : "png", bytes: buf.length, sha1: sha1(buf), via: "original" };
  };
  const shared = png(12, 8, [200, 0, 0]);
  const s = (candidates, status = "searched", queries = ["q"]) => ({ status, queries, attempts: [{ query: queries[0] }], candidates, picks: [], unfilled: null, next: candidates.length + 1 });
  writeFileSync(join(run, "state.json"), JSON.stringify({ version: 1, slots: { hero: s([cand("hero", 1, shared, "png"), cand("hero", 2, png(12, 8, [0, 200, 0]), "png"), cand("hero", 3, gif(12, 8), "gif")], "searched", ["lake"]), gallery: s([cand("gallery", 1, shared, "png"), cand("gallery", 2, png(12, 8, [0, 0, 200]), "png"), cand("gallery", 3, png(12, 8, [9, 9, 9]), "png")], "searched", ["boats"]), later: s([], "pending", ["x"]) } }));
  const R = ".image-scout/page";
  const fails = (argv, re) => throwsWith(() => quiet(() => main(argv)), re);

  const p1 = await quiet(() => main(["pick", R, "hero", "1", "--alt", "A calm lake"]));
  check("pick: records the pick and its alt text", p1.picked === 1 && p1.alt === "A calm lake", JSON.stringify(p1));
  check("pick: a full slot refuses another", (await fails(["pick", R, "hero", "2"], /unpick one first/)) === true);
  check("pick: the same image can't fill two slots", (await fails(["pick", R, "gallery", "1"], /already picked for slot hero/)) === true);
  check("pick: an unknown candidate is named", (await fails(["pick", R, "gallery", "9"], /no candidate 9/)) === true);
  check("pick: an unknown slot is named", (await fails(["pick", R, "nope", "1"], /no slot "nope"/)) === true);
  await quiet(() => main(["pick", R, "gallery", "2"]));
  check("retry: a pending slot can't be retried", (await fails(["retry", R, "later", "y"], /still pending/)) === true);
  check("retry: the same query is refused", (await fails(["retry", R, "gallery", "Boats"], /already been searched/)) === true);
  check("unfilled: needs a reason", (await fails(["unfilled", R, "gallery"], /--why/)) === true);
  check("finish: needs --to", (await fails(["finish", R], /--to/)) === true);
  check("finish: refuses unsettled slots", (await fails(["finish", R, "--to", "img"], /not every slot is settled/)) === true);
  check("finish: --to stays inside the working directory", (await fails(["finish", R, "--to", "../out", "--partial"], /inside the working directory/)) === true);
  check("finish: the manifest stays inside the working directory", (await fails(["finish", R, "--to", "img", "--manifest", "/tmp/x.json", "--partial"], /inside the working directory/)) === true);
  mkdirSync(join(cwd, "img"), { recursive: true });
  writeFileSync(join(cwd, "img", "hero.png"), "the user's own file");
  await quiet(() => main(["unfilled", R, "later", "--why", "nothing fit"]));
  const f1 = await quiet(() => main(["finish", R, "--to", "img", "--partial", "--manifest", "image-sources.json"]));
  check("finish: never replaces a file it didn't write", readFileSync(join(cwd, "img", "hero.png"), "utf8") === "the user's own file" && existsSync(join(cwd, "img", "hero~2.png")), JSON.stringify(f1.images));
  check("finish: names files after their slots", existsSync(join(cwd, "img", "gallery-1.png")) && f1.images.length === 2, JSON.stringify(f1.images));
  const man = JSON.parse(readFileSync(join(cwd, "image-sources.json"), "utf8"));
  check("finish: the manifest has sources, alt text, the notice and the gaps", man.images[0].source.page === "https://h/hero1" && man.images[0].alt === "A calm lake" && /copyright/.test(man.notice) && man.unfilled.map((u) => u.slot).join(",") === "gallery,later", JSON.stringify(man.unfilled));
  await quiet(() => main(["unpick", R, "hero"]));
  await quiet(() => main(["pick", R, "hero", "3", "--alt", "x"]));
  const f2 = await quiet(() => main(["finish", R, "--to", "img", "--partial", "--manifest", "image-sources.json"]));
  check("finish: a swap replaces what it wrote before and removes the old file", existsSync(join(cwd, "img", "hero.gif")) && !existsSync(join(cwd, "img", "hero~2.png")) && f2.removed?.includes("img/hero~2.png") && readFileSync(join(cwd, "img", "hero.png"), "utf8") === "the user's own file", JSON.stringify(f2));
  const st = await quiet(() => main(["status", R]));
  check("status: counts every state", st.totals.slots === 3 && st.totals.picked === 1 && st.totals.unfilled === 1, JSON.stringify(st.totals));

  // A file the user changed after a finish is theirs: the next finish leaves it.
  writeFileSync(join(cwd, "img", "gallery-1.png"), "resized by the user");
  const f3 = await quiet(() => main(["finish", R, "--to", "img", "--partial", "--manifest", "image-sources.json"]));
  check("finish: never replaces a file the user changed since", readFileSync(join(cwd, "img", "gallery-1.png"), "utf8") === "resized by the user" && f3.images.some((i) => i.file === "img/gallery-1~2.png"), JSON.stringify(f3.images));

  // A second run, for another page, into the same manifest; its slot "team" (two images) and
  // slot "team-1" would both make team-1.png.
  const other = join(cwd, ".image-scout", "other");
  mkdirSync(other, { recursive: true });
  writeFileSync(join(other, "slots.json"), JSON.stringify({ slots: [{ id: "team", query: "t", count: 2 }, { id: "team-1", query: "u" }] }));
  const oc = (slot, n, buf) => {
    mkdirSync(join(other, "candidates", slot), { recursive: true });
    const file = join("candidates", slot, `${n}.png`);
    writeFileSync(join(other, file), buf);
    return { n, attempt: 1, query: "q", file, engine: "google", rank: n, imageUrl: `https://o/${slot}${n}.png`, pageUrl: `https://o/${slot}${n}`, title: "t", site: "o", credit: null, flags: [], key: `o${slot}${n}`, width: 1200, height: 800, type: "png", bytes: buf.length, sha1: sha1(buf), via: "original" };
  };
  const picked = (cands, ns) => ({ status: "searched", queries: ["q"], attempts: [{ query: "q" }], candidates: cands, picks: ns.map((n) => ({ n, alt: "a" })), unfilled: null, next: cands.length + 1 });
  writeFileSync(join(other, "state.json"), JSON.stringify({ version: 1, slots: { team: picked([oc("team", 1, png(10, 8, [1, 1, 1])), oc("team", 2, png(10, 8, [2, 2, 2]))], [1, 2]), "team-1": picked([oc("team-1", 1, png(10, 8, [3, 3, 3]))], [1]) } }));
  writeFileSync(join(cwd, "package.json"), "{}");
  check("finish: refuses to overwrite a file that isn't an image-scout manifest", (await fails(["finish", ".image-scout/other", "--to", "img2", "--manifest", "package.json"], /isn't an image-scout manifest/)) === true && readFileSync(join(cwd, "package.json"), "utf8") === "{}");
  const f4 = await quiet(() => main(["finish", ".image-scout/other", "--to", "img2", "--manifest", "image-sources.json"]));
  const names = f4.images.map((i) => i.file).sort();
  check("finish: two picks never share a file name", names.length === 3 && new Set(names).size === 3 && names.includes("img2/team-1~2.png"), names.join(" "));
  const both = JSON.parse(readFileSync(join(cwd, "image-sources.json"), "utf8"));
  check("finish: runs for other pages add to the same manifest", both.generator === "image-scout" && both.images.filter((i) => i.run === "page").length === 2 && both.images.filter((i) => i.run === "other").length === 3, JSON.stringify(both.images.map((i) => `${i.run}/${i.slot}`)));
  process.chdir(home);
}

// ---- browser cases -------------------------------------------------------------------------------
function fixtureServer(log) {
  const images = new Map();
  const img = (name) => {
    if (!images.has(name)) {
      const [w, h, c] = name.split("-");
      images.set(name, png(Number(w), Number(h), [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]));
    }
    return images.get(name);
  };
  const page = (body, script = "") => `<!doctype html><html><head><meta charset="utf-8"><title>fixture</title><style>body{margin:0;font:16px sans-serif} .tile{display:inline-block;width:220px;height:160px;margin:6px;background:#ccc} #tall{height:4000px}</style></head><body>${body}${script ? `<script>${script}</script>` : ""}</body></html>`;
  let base = "";
  const srv = createServer((req, res) => {
    const u = new URL(req.url, "http://x");
    log.push({ path: u.pathname, search: u.search, ua: req.headers["user-agent"] || "", referer: req.headers.referer || "" });
    const html = (s) => res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(s);
    const q = u.searchParams.get("q") || "";
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    if (u.pathname === "/form") {
      return html(page(`<input id="q" style="margin:120px 40px;width:300px;height:30px"><button id="b" style="width:120px;height:40px">go</button><div id="tall"></div>`, `window.pageSecret = 42; window.keys = []; window.clicks = []; document.addEventListener("keydown", (e) => keys.push({ k: e.key, t: performance.now(), trusted: e.isTrusted })); document.getElementById("b").addEventListener("click", (e) => clicks.push(e.isTrusted));`));
    }
    if (u.pathname === "/bing/images" || u.pathname === "/bing/images/search") {
      // Like the real pages, the results page keeps its search box pinned at the top.
      const box = `<form action="/bing/images/search" style="position:sticky;top:0;margin:0;padding:20px;background:#fff"><input id="sb_form_q" name="q" value="${esc(q)}" style="width:500px;height:36px"></form>`;
      if (u.pathname === "/bing/images") return html(page(box));
      const m = (o) => esc(JSON.stringify(o));
      const tile = (img, page, w, h, extra = "") => `<a class="iusc tile" m="${m({ murl: img, purl: page, t: `result for ${q}`, md5: img })}" href="/images/search?view=detailV2&amp;expw=${w}&amp;exph=${h}${extra}"></a>`;
      return html(page(box + tile(`${base}/img/1400-800-336699.png`, `${base}/p/b1`, 1400, 800) + tile(`${base}/img/1500-800-993366.png`, "https://www.istockphoto.com/photo/x", 1500, 800) + tile(`${base}/img/300-200-999999.png`, `${base}/p/small`, 300, 200) + tile(`${base}/img/forbidden`, `${base}/p/b4`, 1600, 900, `&amp;cdnurl=${encodeURIComponent(`${base}/img/1600-900-669933.png`)}`) + tile(`${base}/img/1300-700-${q.length % 2 ? "aa" : "bb"}5511.png`, `${base}/p/b5`, 1300, 700) + `<div id="tall"></div>`));
    }
    if (u.pathname === "/google/imghp" || u.pathname === "/google/search") {
      if (/sorry/.test(q)) return res.writeHead(302, { location: `/sorry/index?continue=${encodeURIComponent(req.url)}` }).end();
      const box = `<form action="/google/search" style="position:sticky;top:0;margin:0;padding:20px;background:#fff"><textarea name="q" style="width:500px;height:36px">${esc(q)}</textarea><input type="hidden" name="udm" value="2"></form>`;
      const enter = `document.querySelector("textarea").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); e.target.form.submit(); } });`;
      if (u.pathname === "/google/imghp") return html(page(box, enter));
      const rec = (doc, img, w, h, pageUrl) => `"k${doc}":[1,[0,"${doc}",["${base}/thumb",100,150],["${img}",${h},${w}],null,7,"rgb(1,2,3)",null,0,{"2003":[null,"r","${pageUrl}","title ${doc}",null,0,null,null,null,0,null,null,"Site",null,null,null,null,"127.0.0.1",null]}]]`;
      const tiles = ["g1", "g2"].map((d) => `<div class="tile" data-docid="${d}" data-lpage="${base}/p/${d}"></div>`).join("");
      return html(page(box + tiles + `<div id="tall"></div>`, `${enter} var data = {${rec("g1", `${base}/img/1800-1000-118844.png`, 1800, 1000, `${base}/p/g1`)},${rec("g2", `${base}/img/1400-800-336699.png`, 1400, 800, `${base}/p/g2`)}};`));
    }
    if (u.pathname.startsWith("/sorry/")) return html(page(`<p>Our systems have detected unusual traffic from your computer network.</p>`));
    if (u.pathname === "/img/forbidden") return res.writeHead(403).end();
    if (u.pathname.startsWith("/img/")) return res.writeHead(200, { "content-type": "image/png" }).end(img(u.pathname.slice(5).replace(/\.png$/, "")));
    res.writeHead(404).end();
  });
  return new Promise((r) =>
    srv.listen(0, "127.0.0.1", () => {
      base = `http://127.0.0.1:${srv.address().port}`;
      r({ srv, base });
    })
  );
}

async function browser() {
  const chrome = await lib("chrome.mjs");
  if (!chrome.findChrome()) {
    console.log("browser cases skipped: Google Chrome is not installed");
    return;
  }
  const human = await lib("human.mjs");
  const sheet = await lib("sheet.mjs");
  const log = [];
  const { srv, base } = await fixtureServer(log);
  const profile = join(tmp, "data", "chrome-profile");
  try {
    const b = await chrome.launch({ profile });
    try {
      const tab = b.tab;
      check("browser: navigator.webdriver is off and the user agent is Chrome's own", (await tab.evaluate("navigator.webdriver")) === false && !/Headless/.test(b.version.userAgent), b.version.userAgent);
      const bounds = (await b.send("Browser.getWindowForTarget", { targetId: tab.targetId })).bounds;
      check("browser: the window is parked past the corner", bounds.left >= b.screen.width - 40, JSON.stringify({ bounds, screen: b.screen }));
      await tab.navigate(`${base}/form`);
      check("browser: our scripts can't see the page's globals", (await tab.evaluate("typeof window.pageSecret")) === "undefined" && (await tab.evaluate("document.getElementById('q') !== null")) === true);
      const box = await tab.evaluate(() => {
        const r = document.getElementById("q").getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      });
      const eng = await lib("engines.mjs");
      const mid = [Math.round(box.x + box.width / 2), Math.round(box.y + box.height / 2)];
      const free = await eng.onBox(tab, "#q", ...mid);
      await tab.evaluate(() => {
        const d = document.createElement("div");
        d.id = "veil";
        d.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.2)";
        document.body.append(d);
      });
      const covered = await eng.onBox(tab, "#q", ...mid);
      await tab.evaluate(() => document.getElementById("veil").remove());
      check("browser: a search box under a dialog isn't clicked", free === true && covered === false, JSON.stringify({ free, covered }));
      await human.clickBox(tab, box);
      await human.type(tab, "abc");
      await human.selectAll(tab);
      await human.type(tab, "hello world");
      const value = await tab.evaluate("document.getElementById('q').value");
      check("browser: typing lands in the field, and select-all replaces it", value === "hello world", value);
      // Page globals are read through a script element's text, written back into the DOM.
      const readGlobal = (name) => tab.evaluate((n) => {
        const s = document.createElement("script");
        s.textContent = `document.documentElement.dataset.out = JSON.stringify(window[${JSON.stringify(n)}])`;
        document.documentElement.appendChild(s);
        s.remove();
        return JSON.parse(document.documentElement.dataset.out || "null");
      }, name);
      const keys = await readGlobal("keys");
      const typed = keys.filter((k) => k.k.length === 1);
      const gaps = typed.slice(1, 3).map((k, i) => k.t - typed[i].t);
      check("browser: keys are trusted events, a person's gap apart", typed.length === 15 && typed.every((k) => k.trusted) && gaps.every((g) => g >= 60 && g <= 800), `${typed.length} keys, gaps ${gaps.map(Math.round).join(",")}`);
      const btn = await tab.evaluate(() => {
        const r = document.getElementById("b").getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      });
      await human.clickBox(tab, btn);
      check("browser: a click is a trusted click", JSON.stringify(await readGlobal("clicks")) === "[true]");
      human.setPace(0.1);
      await human.scroll(tab, 1200, { x: 400, y: 400 });
      check("browser: the wheel scrolls the page", (await tab.evaluate("scrollY")) > 800, String(await tab.evaluate("scrollY")));
      mkdirSync(join(tmp, "sheet"), { recursive: true });
      const items = [1, 2, 3].map((n) => {
        const file = join(tmp, "sheet", `${n}.png`);
        writeFileSync(file, png(300, 200, [n * 60, 80, 120]));
        return { n, file, width: 300, height: 200, site: "h.example", flags: n === 2 ? ["free-site"] : [] };
      });
      const out = await sheet.renderSheet(tab, { htmlPath: join(tmp, "sheet", "s.html"), pngPath: join(tmp, "sheet", "s.png"), heading: "slot <x>", items });
      const shot = (await lib("imagesize.mjs")).imageInfo(readFileSync(out));
      const drawn = await tab.evaluate("[...document.images].filter((i) => i.naturalWidth === 300).length");
      check("browser: a contact sheet draws every candidate", drawn === 3 && shot?.type === "png" && shot.width > 600, `${drawn} drawn, ${JSON.stringify(shot)}`);
    } finally {
      await b.close();
    }

    // The whole run against fake engines: search, the shortlist, downloads, sheets, a Google
    // check nobody answers, pick and finish.
    process.env.IMAGE_SCOUT_TEST_BING = `${base}/bing/images`;
    process.env.IMAGE_SCOUT_TEST_GOOGLE = `${base}/google/imghp`;
    human.setPace(0.05);
    const { main } = await scout();
    const cwd = join(tmp, "e2e");
    mkdirSync(join(cwd, ".image-scout", "site"), { recursive: true });
    process.chdir(cwd);
    writeFileSync(join(cwd, ".image-scout/site/slots.json"), JSON.stringify({ slots: [{ id: "hero", query: "lake", minWidth: 1000, shape: "wide" }, { id: "fields", query: "fields" }, { id: "boats", query: "boats sorry", minWidth: 1000 }, { id: "dunes", query: "dunes" }] }));
    const data = join(tmp, "data");
    const r = await quiet(() => main(["search", ".image-scout/site", "--data", data, "--wait", "0"]));
    const hero = r.searched?.find((x) => x.slot === "hero");
    check("e2e: both engines answer and the slot gets candidates", /results/.test(hero?.engines?.bing) && /results/.test(hero?.engines?.google) && hero.candidates >= 3, JSON.stringify(hero));
    check("e2e: stock and small results are dropped", hero?.dropped?.stock === 1 && hero?.dropped?.small === 1, JSON.stringify(hero?.dropped));
    check("e2e: a contact sheet per slot", r.searched?.filter((x) => x.sheet && existsSync(join(cwd, x.sheet))).length === 4, JSON.stringify(r.searched?.map((x) => x.sheet)));
    check("e2e: an unanswered Google check blocks Google, and Bing carries on", r.blocked?.some((x) => /^Google/.test(x)) && /skipped/.test(r.searched?.find((x) => x.slot === "dunes")?.engines?.google) && /results/.test(r.searched?.find((x) => x.slot === "dunes")?.engines?.bing) && r.pending?.length === 0, JSON.stringify({ blocked: r.blocked, dunes: r.searched?.find((x) => x.slot === "dunes") }));
    // "fields" goes to Google first, then Bing: Bing's query must reach Bing, not the Google
    // page left in front.
    const asked = (path) => log.filter((l) => l.path === path).map((l) => new URLSearchParams(l.search).get("q"));
    check("e2e: each engine gets every query in its own tab", ["lake", "fields", "boats sorry", "dunes"].every((q) => asked("/bing/images/search").includes(q)) && ["lake", "fields", "boats sorry"].every((q) => asked("/google/search").includes(q)) && r.searched?.filter((x) => /^\d+ results/.test(x.engines?.bing || "")).length === 4, JSON.stringify({ bing: asked("/bing/images/search"), google: asked("/google/search") }));
    const typed = log.filter((l) => l.path === "/bing/images/search").map((l) => new URLSearchParams(l.search));
    check("e2e: queries are typed into the box, then filtered", typed.some((p) => p.get("q") === "lake" && !p.get("qft")) && typed.some((p) => p.get("qft") === "+filterui:imagesize-custom_1000_1+filterui:aspect-wide"), typed.map(String).join(" | "));
    const fetches = log.filter((l) => l.path.startsWith("/img/"));
    check("e2e: downloads use Chrome's own user agent and the page's origin as referrer", fetches.length > 0 && fetches.every((f) => /Chrome\//.test(f.ua) && !/Headless/.test(f.ua)) && fetches.some((f) => f.referer === `${base}/`), JSON.stringify(fetches.slice(0, 2)));
    const st = await quiet(() => main(["status", ".image-scout/site"]));
    const n = st.slots.find((x) => x.slot === "hero").candidates;
    const look = await quiet(() => main(["look", ".image-scout/site", "hero", "1", "2", "--data", data]));
    check("e2e: look draws each candidate large, with its corners, and says where it's from", n >= 2 && look.looks?.length === 2 && look.looks.every((l) => existsSync(join(cwd, l.look)) && existsSync(join(cwd, l.corners)) && /^http/.test(l.page) && l.width > 0), JSON.stringify(look));
    // The fake engines serve the same images for every query, and the same image can't fill two
    // slots, so each slot takes the first candidate not already picked.
    for (const slot of ["hero", "fields", "boats", "dunes"]) {
      for (let n = 1; n <= 12; n++) {
        const ok = await quiet(() => main(["pick", ".image-scout/site", slot, String(n), "--alt", `${slot} alt`])).then(() => true, () => false);
        if (ok) break;
      }
    }
    const done = await quiet(() => main(["finish", ".image-scout/site", "--to", "public/images"])).catch((e) => ({ error: e.message }));
    check("e2e: finish copies the picks and writes the manifest", done.images?.length === 4 && done.images.every((i) => existsSync(join(cwd, i.file))) && existsSync(join(cwd, "public/images/image-sources.json")), JSON.stringify(done));
  } finally {
    process.chdir(home);
    srv.close();
  }
}

if (mode !== "browser") await unit();
if (mode !== "unit") await browser();
if (failures.length) {
  console.error(`${failures.length} of ${cases} cases failed:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log(`image-scout: ${cases} cases passed`);
