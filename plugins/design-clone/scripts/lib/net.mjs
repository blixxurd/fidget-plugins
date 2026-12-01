// Which addresses the scripts may open. Only the public web: never a file, never this machine,
// the local network or a cloud metadata address. The source's address and the chosen pages are
// read from reference/source.json, which the scripts seal, never from session.json, which
// anything may edit. Every page is also checked here before it is opened, and every page the
// browser loads into a frame is checked again on the way (guardContext), so a redirect can't
// lead there either.
import { lookup as dnsLookup } from "node:dns/promises";
import { isIP } from "node:net";
import { SealError, sealedJson } from "./seal.mjs";

// The one switch for the test suite, whose fixture sites run on 127.0.0.1: an environment
// variable, never a flag or a session field, so no pre-approved command line can set it. It
// lets loopback through and nothing else.
export const loopbackAllowed = () => process.env.DESIGN_CLONE_TEST_LOOPBACK === "1";

const v4 = (ip) => ip.split(".").reduce((n, x) => n * 256 + Number(x), 0);
const inV4 = (n, base, bits) => Math.floor(n / 2 ** (32 - bits)) === Math.floor(v4(base) / 2 ** (32 - bits));

const V4_RANGES = [
  ["0.0.0.0", 8, "an unspecified address"],
  ["10.0.0.0", 8, "a private address"],
  ["100.64.0.0", 10, "a carrier-grade NAT address"],
  ["127.0.0.0", 8, "this machine (loopback)"],
  ["169.254.0.0", 16, "a link-local address (cloud metadata lives there)"],
  ["172.16.0.0", 12, "a private address"],
  ["192.0.0.0", 24, "a reserved address"],
  ["192.0.2.0", 24, "a documentation address"],
  ["192.88.99.0", 24, "a reserved relay address"],
  ["192.168.0.0", 16, "a private address"],
  ["198.18.0.0", 15, "a benchmarking address"],
  ["198.51.100.0", 24, "a documentation address"],
  ["203.0.113.0", 24, "a documentation address"],
  ["224.0.0.0", 4, "a multicast address"],
  ["240.0.0.0", 4, "a reserved address"],
];

function classifyV4(ip) {
  const n = v4(ip);
  for (const [base, bits, what] of V4_RANGES) if (inV4(n, base, bits)) return { public: false, loopback: base === "127.0.0.0", what };
  return { public: true };
}

// The eight 16-bit groups of an IPv6 address, with a dotted IPv4 tail and a zone id handled.
function hextets(ip) {
  let s = ip.replace(/%.*$/, "").toLowerCase();
  const dotted = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (dotted) {
    const n = v4(dotted[1]);
    s = s.slice(0, -dotted[1].length) + `${Math.floor(n / 65536).toString(16)}:${(n % 65536).toString(16)}`;
  }
  const [head, tail] = s.split("::");
  const a = head ? head.split(":") : [];
  const b = tail !== undefined && tail ? tail.split(":") : [];
  const fill = s.includes("::") ? Array(8 - a.length - b.length).fill("0") : [];
  return [...a, ...fill, ...b].map((h) => parseInt(h || "0", 16));
}

const v4Of = (hi, lo) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;

function classifyV6(ip) {
  const h = hextets(ip);
  const zeros = (k) => h.slice(0, k).every((x) => x === 0);
  if (h.every((x) => x === 0)) return { public: false, what: "an unspecified address" };
  if (zeros(7) && h[7] === 1) return { public: false, loopback: true, what: "this machine (loopback)" };
  // IPv4-mapped (::ffff:a.b.c.d), IPv4-compatible (::a.b.c.d) and NAT64 (64:ff9b::a.b.c.d):
  // judged by the IPv4 address inside.
  if ((zeros(5) && h[5] === 0xffff) || zeros(6) || (h[0] === 0x64 && h[1] === 0xff9b && h.slice(2, 6).every((x) => x === 0))) return classifyV4(v4Of(h[6], h[7]));
  if (h[0] === 0x2002) return classifyV4(v4Of(h[1], h[2])); // 6to4
  if ((h[0] & 0xfe00) === 0xfc00) return { public: false, what: "a private address" };
  if ((h[0] & 0xffc0) === 0xfe80 || (h[0] & 0xffc0) === 0xfec0) return { public: false, what: "a link-local address" };
  if ((h[0] & 0xff00) === 0xff00) return { public: false, what: "a multicast address" };
  if (h[0] === 0x2001 && h[1] === 0x0db8) return { public: false, what: "a documentation address" };
  if (h[0] === 0x2001 && h[1] === 0) return { public: false, what: "a Teredo tunnel address" };
  if (h[0] === 0x0100 && h.slice(1, 4).every((x) => x === 0)) return { public: false, what: "a discard address" };
  return { public: true };
}

// { public, loopback, what } for an IP address, or null for something that isn't one.
export function classifyIp(ip) {
  const bare = String(ip).replace(/^\[|\]$/g, "");
  const kind = isIP(bare.replace(/%.*$/, ""));
  if (kind === 4) return classifyV4(bare);
  if (kind === 6) return classifyV6(bare);
  return null;
}

const LOCAL_NAME = /^(localhost|.*\.localhost)\.?$/i;
const allowedHere = (c) => c.public || (c.loopback && loopbackAllowed());

// The verdict on a host from its name alone: an IP literal or a localhost name. null when the
// name has to be looked up.
export function hostVerdict(host) {
  const h = String(host).replace(/^\[|\]$/g, "");
  if (LOCAL_NAME.test(h)) return loopbackAllowed() ? { ok: true } : { ok: false, reason: `${h} is this machine; only public sites are read` };
  const c = classifyIp(h);
  if (!c) return null;
  return allowedHere(c) ? { ok: true } : { ok: false, reason: `${h} is ${c.what}; only public sites are read` };
}

// checkAddress(url) -> { ok, reason, addresses }: an http(s) address on the public web, every
// address its name resolves to included. `lookup` is for the tests.
export async function checkAddress(url, { lookup = dnsLookup } = {}) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return { ok: false, reason: `not an address: ${String(url).slice(0, 80)}`, addresses: [] };
  }
  if (!/^https?:$/.test(u.protocol)) return { ok: false, reason: `only http and https addresses are read, not ${u.protocol.replace(/:$/, "")}:`, addresses: [] };
  if (u.username || u.password) return { ok: false, reason: "an address with a user name or password in it is not read", addresses: [] };
  const host = u.hostname.replace(/^\[|\]$/g, "");
  const byName = hostVerdict(host);
  if (byName) return { ...byName, addresses: classifyIp(host) ? [host] : [] };
  let found;
  try {
    found = await lookup(host, { all: true, verbatim: true });
  } catch (e) {
    return { ok: false, reason: `${host} did not resolve (${e.code || e.message})`, addresses: [] };
  }
  const addresses = (Array.isArray(found) ? found : [found]).map((a) => (typeof a === "string" ? a : a.address));
  if (!addresses.length) return { ok: false, reason: `${host} did not resolve`, addresses };
  for (const a of addresses) {
    const c = classifyIp(a);
    if (!c || !allowedHere(c)) return { ok: false, reason: `${host} resolves to ${a}, ${c?.what || "not a usable address"}; only public sites are read`, addresses };
  }
  return { ok: true, addresses };
}

// The same site: http or https, the same host but for a leading "www.", the same port (the
// two schemes' default ports count as the same).
export function sameSite(a, b) {
  try {
    const x = new URL(a), y = new URL(b);
    if (!/^https?:$/.test(x.protocol) || !/^https?:$/.test(y.protocol)) return false;
    const key = (u) => u.hostname.toLowerCase().replace(/^www\./, "");
    return key(x) === key(y) && (x.port || "default") === (y.port || "default");
  } catch {
    return false;
  }
}

// The source and the chosen pages, from the sealed reference/source.json: { url, pages:
// [{ id, url }] }. Throws SealError when the file is missing or was edited, and refuses a page
// that isn't on the source's site.
export function trustedSource(out) {
  const src = sealedJson(out, "source.json");
  if (!src || typeof src.url !== "string" || !/^https?:\/\//i.test(src.url)) throw new SealError("reference/source.json has no http(s) address");
  for (const p of src.pages || []) if (!sameSite(p.url, src.url)) throw new SealError(`the chosen page ${p.id} (${p.url}) is not on the source's site`);
  return src;
}

// The chosen pages as session.json lists them, each checked against the sealed source.json
// before its id names a file: session.json is the agent's to edit, source.json is not.
export function sealedPages(out, s) {
  const ids = new Set((trustedSource(out).pages || []).map((p) => p.id));
  for (const pg of s.pages || []) if (!ids.has(pg?.id)) throw new SealError(`page ${JSON.stringify(pg?.id)} in session.json is not among the chosen pages in reference/source.json; run choose`);
  return s.pages || [];
}

// The source address of a chosen page, by id.
export function sourcePageUrl(out, id) {
  const p = (trustedSource(out).pages || []).find((x) => x.id === id);
  if (!p) throw new SealError(`page "${id}" is not among the chosen pages in reference/source.json; run choose`);
  return p.url;
}

// Guards a browser context that reads the source, so nothing it loads reaches an address that
// isn't on the public web. Every request to a literal private or loopback address, or a
// localhost name, is aborted, and so is every document (the page, its frames) whose name
// resolves to one, or doesn't resolve. A redirect step the browser follows is never offered to
// the route, so each step of a document's is checked as it starts, and one that fails is cut
// off by navigating away from it. What was stopped is kept on ctx.__dcBlocked, each marked
// main (the page's own navigation) or not.
//
// Only the page's own navigation can stop the page, and nothing here ever navigates the page
// while open() reads it: a step of the chain open() started is handed to that open()
// (ctx.__dcOpens), which records the reason, sends the page to about:blank and waits for that
// before it returns. A frame's step (an ad's sync redirect to a host that doesn't resolve,
// say) only sends that frame to about:blank, and a resource is only aborted. A request whose
// frame Playwright can't name yet (issued before its frame exists) is never taken for the
// page's own unless its chain started at the very address an open() is loading. A step of the
// page's own that comes while no open() runs (a script navigating after load) sends the page
// to about:blank through page.__dcNav, which the next open() waits for before it starts.
// `blank` is browser.mjs's, which returns only once the trip has landed.
export async function guardContext(ctx, { blank = (page) => page.goto("about:blank").catch(() => {}) } = {}) {
  const cache = new Map();
  const blocked = [];
  const pending = new Map();
  ctx.__dcBlocked = blocked;
  ctx.__dcPending = pending;
  ctx.__dcOpens = new Set();
  const verdictFor = async (url, document) => {
    try {
      const u = new URL(url);
      if (!/^https?:$/.test(u.protocol)) return null;
      const host = u.hostname.replace(/^\[|\]$/g, "");
      const byName = hostVerdict(host);
      if (byName || !document) return byName;
      if (!cache.has(host)) cache.set(host, checkAddress(`${u.protocol}//${u.host}/`));
      return await cache.get(host);
    } catch {
      return null;
    }
  };
  // followed: the browser goes on with it (a redirect step), so it has to be cut off; a
  // request the route aborted is stopped already.
  const record = (req, verdict, followed) => {
    const document = req.resourceType() === "document";
    const root = chainRoot(req);
    const b = { url: req.url(), reason: verdict.reason, document, followed, main: false, root };
    blocked.push(b);
    if (!document) return;
    const { frame, page } = whose(req);
    if (frame && frame !== page.mainFrame()) {
      if (followed) frame.goto("about:blank").catch(() => {});
      return;
    }
    const owner = [...ctx.__dcOpens].find((o) => (page ? o.page === page : o.owns(b)));
    if (owner) b.main = owner.claim(b);
    else if (page) {
      b.main = true;
      if (followed) page.__dcNav = Promise.resolve(page.__dcNav).then(() => blank(page));
    }
  };
  await ctx.route("**/*", async (route) => {
    const req = route.request();
    const verdict = await verdictFor(req.url(), req.resourceType() === "document");
    if (verdict && !verdict.ok) {
      record(req, verdict, false);
      return route.abort("blockedbyclient").catch(() => {});
    }
    return route.continue().catch(() => {});
  });
  // Each step's check, by the address its chain started from, so open() can wait for its own.
  ctx.on("request", (req) => {
    if (!req.redirectedFrom() || req.resourceType() !== "document") return;
    const check = verdictFor(req.url(), true)
      .then((verdict) => {
        if (verdict && !verdict.ok) record(req, verdict, true);
      })
      .catch(() => {});
    pending.set(check, chainRoot(req));
    check.finally(() => pending.delete(check));
  });
}

// The frame a request is for and its page, or nulls when Playwright can't say yet.
function whose(req) {
  try {
    const frame = req.frame();
    const page = frame.page();
    return page ? { frame, page } : { frame: null, page: null };
  } catch {
    return { frame: null, page: null };
  }
}

// The address a redirect chain started from.
function chainRoot(req) {
  let r = req;
  try {
    while (r.redirectedFrom()) r = r.redirectedFrom();
  } catch {}
  return r.url();
}
