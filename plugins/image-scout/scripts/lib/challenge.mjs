// Pages that need a person: a CAPTCHA or "unusual traffic" check, or a cookie-consent page
// that stands in front of the results. These are never clicked or solved by the scripts; the
// window comes on screen for the user and the scripts wait.
//
// blocker({ engine, url, title, text, frames }) -> null | { kind, reason, soft }
//   frames: src addresses of iframes on the page
//   soft: found from the title or wording alone, which a results page for a query like
//   "verify" can match too; the caller ignores it when results are showing.

const CAPTCHA_FRAMES = /(google\.com|recaptcha\.net)\/recaptcha\/(api2|enterprise)\/(anchor|bframe)|hcaptcha\.com\/captcha|challenges\.cloudflare\.com\/(cdn-cgi\/challenge-platform|turnstile)|arkoselabs\.com|funcaptcha|captcha-delivery\.com/i;
const WORDS = /unusual traffic|verify (that )?you('| a)re (a )?human|are you a (robot|human)|prove you('| a)re (not a robot|human)|complete the (security )?(check|challenge)|solve the challenge|one more step/i;

export function blocker({ engine, url = "", title = "", text = "", frames = [] } = {}) {
  let u = null;
  try {
    u = new URL(url);
  } catch {}
  const host = u?.hostname || "";
  if (/(^|\.)consent\.(google|youtube)\.[a-z.]+$/.test(host)) return { kind: "consent", reason: "Google's cookie-consent page" };
  if (engine === "google" && u && /^\/sorry\//.test(u.pathname)) return { kind: "captcha", reason: "Google's unusual-traffic check (reCAPTCHA)" };
  if (frames.some((f) => CAPTCHA_FRAMES.test(f) && !/[?&]size=invisible/i.test(f))) return { kind: "captcha", reason: `a CAPTCHA on ${host || "the page"}` };
  if (/^(just a moment|attention required|access denied|verify)/i.test(title.trim())) return { kind: "captcha", reason: `a bot check on ${host || "the page"} ("${title.trim().slice(0, 40)}")`, soft: true };
  if (text.length < 1500 && WORDS.test(text)) return { kind: "captcha", reason: `a human-verification page on ${host || "the page"}`, soft: true };
  return null;
}

// What blocker() needs, read from the page in the isolated world.
export async function readPage(tab) {
  return tab
    .evaluate(() => ({
      url: location.href,
      title: document.title || "",
      text: (document.body?.innerText || "").replace(/\s+/g, " ").trim().slice(0, 3000),
      frames: [...document.querySelectorAll("iframe")].map((f) => f.src || "").filter(Boolean),
    }))
    .catch(() => ({ url: "", title: "", text: "", frames: [] }));
}
