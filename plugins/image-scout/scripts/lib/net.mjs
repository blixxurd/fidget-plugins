// Downloads the images a search found. Their addresses come from search results, which anyone
// can influence, so every request (and every redirect) goes only to a public address: never
// this machine, the local network, link-local addresses such as the cloud metadata service at
// 169.254.169.254, or other reserved ranges. The check runs inside the connection's own DNS
// lookup, so a name can't resolve to a public address for the check and a private one for the
// request.
//
// IMAGE_SCOUT_TEST_LOOPBACK=1 lets 127.0.0.1 through, nothing else, for the test fixtures.
import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";

const v4 = (ip) => ip.split(".").map(Number);

// An IPv6 address as its eight 16-bit groups, or null. Takes "::" and a dotted IPv4 tail.
function groups6(ip) {
  let s = ip.toLowerCase().replace(/%.*$/, "");
  const dotted = s.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (dotted) {
    const [a, b, c, d] = dotted.slice(1).map(Number);
    s = s.slice(0, -dotted[0].length) + ((a << 8) | b).toString(16) + ":" + ((c << 8) | d).toString(16);
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const g = halves.length === 2 ? [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail] : head;
  return g.length === 8 ? g.map((x) => parseInt(x || "0", 16)) : null;
}
const v4From = (hi, lo) => `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;

export function isPublicIp(ip) {
  const kind = isIP(ip);
  if (kind === 4) {
    const [a, b, c] = v4(ip);
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // carrier-grade NAT
    if (a === 169 && b === 254) return false; // link-local, cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 192 && b === 0 && (c === 0 || c === 2)) return false;
    if (a === 198 && (b === 18 || b === 19)) return false; // benchmarking
    if (a === 198 && b === 51 && c === 100) return false;
    if (a === 203 && b === 0 && c === 113) return false;
    if (a >= 224) return false; // multicast and reserved
    return true;
  }
  if (kind === 6) {
    // Compared as numbers, so every spelling of an address counts the same: Node writes
    // [::ffff:127.0.0.1] as [::ffff:7f00:1].
    const g = groups6(ip);
    if (!g) return false;
    const zero = (from, to) => g.slice(from, to).every((x) => x === 0);
    // IPv4 inside IPv6: mapped (::ffff:a.b.c.d), compatible (::a.b.c.d, which takes in :: and
    // ::1), translated (::ffff:0:a.b.c.d) and 6to4 (2002:aabb:ccdd::) are judged as IPv4.
    if (zero(0, 5) && (g[5] === 0xffff || g[5] === 0)) return isPublicIp(v4From(g[6], g[7]));
    if (zero(0, 4) && g[4] === 0xffff && g[5] === 0) return isPublicIp(v4From(g[6], g[7]));
    if (g[0] === 0x2002) return isPublicIp(v4From(g[1], g[2]));
    if (g[0] === 0x2001 && g[1] === 0) return false; // Teredo, which hides an IPv4 address
    if (g[0] === 0x64 && g[1] === 0xff9b) return false; // NAT64
    if (g[0] === 0x2001 && g[1] === 0xdb8) return false; // documentation
    if (g[0] === 0x100 && zero(1, 4)) return false; // discard
    if ((g[0] & 0xfe00) === 0xfc00) return false; // unique local fc00::/7
    if ((g[0] & 0xffc0) === 0xfe80) return false; // link-local fe80::/10
    if ((g[0] & 0xff00) === 0xff00) return false; // multicast
    return true;
  }
  return false;
}

const loopbackForTests = (ip) => process.env.IMAGE_SCOUT_TEST_LOOPBACK === "1" && ip === "127.0.0.1";
export const allowedIp = (ip) => isPublicIp(ip) || loopbackForTests(ip);

// The address check for a URL as written: http(s), no credentials, no localhost names.
export function urlProblem(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return "not a valid address";
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return `only http and https, not ${u.protocol}`;
  if (u.username || u.password) return "addresses with credentials are not fetched";
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (/^localhost$|\.localhost$|\.local$|\.internal$/i.test(host) && !(process.env.IMAGE_SCOUT_TEST_LOOPBACK === "1" && host === "localhost")) return `${host} is not a public host`;
  if (isIP(host) && !allowedIp(host)) return `${host} is not a public address`;
  return null;
}

// A DNS lookup that fails unless every address the name resolves to is allowed.
export function guardedLookup(hostname, options, callback) {
  dnsLookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    const list = Array.isArray(addresses) ? addresses : [{ address: addresses, family: options?.family || 4 }];
    const bad = list.find((a) => !allowedIp(a.address));
    if (bad) {
      const e = new Error(`${hostname} resolves to ${bad.address}, which is not a public address`);
      e.code = "ENOTPUBLIC";
      return callback(e);
    }
    if (options?.all) return callback(null, list);
    callback(null, list[0].address, list[0].family);
  });
}

// GET with the guard, following up to 5 redirects (each checked), stopping at maxBytes, after
// `timeout` ms of silence, or at `deadline` (a time, by default 45 s from now) however the
// bytes trickle in. Resolves { status, headers, body, url } or rejects with why.
export function get(url, { headers = {}, timeout = 20000, maxBytes = 30 * 1024 * 1024, redirects = 5, deadline = Date.now() + 45000 } = {}) {
  return new Promise((resolveIt, rejectIt) => {
    let timer;
    const resolve = (v) => (clearTimeout(timer), resolveIt(v));
    const reject = (e) => (clearTimeout(timer), rejectIt(e));
    const problem = urlProblem(url);
    if (problem) return reject(new Error(problem));
    const left = deadline - Date.now();
    if (left <= 0) return reject(new Error("out of time"));
    const u = new URL(url);
    const mod = u.protocol === "https:" ? https : http;
    const req = mod.request(u, { method: "GET", headers, lookup: guardedLookup, timeout }, (res) => {
      const status = res.statusCode || 0;
      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume();
        if (redirects <= 0) return reject(new Error("too many redirects"));
        let next;
        try {
          next = new URL(res.headers.location, u).href;
        } catch {
          return reject(new Error("a redirect to an invalid address"));
        }
        return get(next, { headers, timeout, maxBytes, redirects: redirects - 1, deadline }).then(resolve, reject);
      }
      const len = Number(res.headers["content-length"] || 0);
      if (len > maxBytes) {
        res.destroy();
        return reject(new Error(`larger than ${Math.round(maxBytes / 1048576)} MB`));
      }
      const chunks = [];
      let size = 0;
      res.on("data", (c) => {
        size += c.length;
        if (size > maxBytes) {
          res.destroy();
          reject(new Error(`larger than ${Math.round(maxBytes / 1048576)} MB`));
        } else chunks.push(c);
      });
      res.on("end", () => resolve({ status, headers: res.headers, body: Buffer.concat(chunks), url: u.href }));
      res.on("error", reject);
      res.on("close", () => {
        if (!res.complete) reject(new Error("the connection closed early"));
      });
    });
    timer = setTimeout(() => req.destroy(new Error("took too long")), left);
    req.on("timeout", () => req.destroy(new Error(`no answer in ${Math.round(timeout / 1000)} s`)));
    req.on("error", reject);
    req.end();
  });
}
