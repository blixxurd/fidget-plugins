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
    const s = ip.toLowerCase();
    const mapped = s.match(/^(?:0*:)*:?ffff:(\d+\.\d+\.\d+\.\d+)$/) || s.match(/^::(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPublicIp(mapped[1]);
    if (s === "::" || s === "::1") return false;
    const first = parseInt(s.split(":")[0] || "0", 16);
    if ((first & 0xfe00) === 0xfc00) return false; // unique local fc00::/7
    if ((first & 0xffc0) === 0xfe80) return false; // link-local fe80::/10
    if ((first & 0xff00) === 0xff00) return false; // multicast
    if (s.startsWith("64:ff9b:") || s.startsWith("2001:db8:") || s.startsWith("100::")) return false;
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

// GET with the guard, following up to 5 redirects (each checked), stopping at maxBytes or
// after timeout ms. Resolves { status, headers, body, url } or rejects with why.
export function get(url, { headers = {}, timeout = 20000, maxBytes = 30 * 1024 * 1024, redirects = 5 } = {}) {
  return new Promise((resolve, reject) => {
    const problem = urlProblem(url);
    if (problem) return reject(new Error(problem));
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
        return get(next, { headers, timeout, maxBytes, redirects: redirects - 1 }).then(resolve, reject);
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
    });
    req.on("timeout", () => req.destroy(new Error(`no answer in ${Math.round(timeout / 1000)} s`)));
    req.on("error", reject);
    req.end();
  });
}
