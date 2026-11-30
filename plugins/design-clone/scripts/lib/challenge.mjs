// Tells a CAPTCHA, a bot challenge or a block page apart from a page that can be cloned.
// The rule this serves: on such a page, stop that page and tell the user; never try to get
// past it. This only reads what the server sent and what the browser drew, and never acts.
//
// detect({ status, headers, html, title, text, frames }) -> { challenge, kind, reason, note? }
//   status   HTTP status of the page's response (a number, or undefined)
//   headers  response headers, lowercase names
//   html     the page's HTML as served or as rendered
//   title    document title, when known (otherwise read from html)
//   text     the page's visible text, when known (otherwise taken from html)
//   frames   iframes the browser drew: [{ src, width, height, visible }]

const INTERSTITIALS = [
  // Cloudflare's "Just a moment..." managed and JS challenges, and its block page.
  { kind: "cloudflare", test: (s) => /cf-chl-|cf_chl_opt|_cf_chl|id=["']challenge-(form|running|stage|body)|cf-browser-verification|cf-im-under-attack/i.test(s.html) },
  { kind: "cloudflare", test: (s) => /^(just a moment\.\.\.|attention required! \| cloudflare|please wait\.\.\. \| cloudflare)/i.test(s.title) },
  { kind: "cloudflare", test: (s) => /challenge/i.test(s.headers["cf-mitigated"] || "") },
  { kind: "cloudflare", test: (s) => /cloudflare/i.test(s.headers.server || "") && s.status >= 400 && /sorry, you have been blocked|ray id/i.test(s.text) },
  { kind: "datadome", test: (s) => /captcha-delivery\.com|geo\.captcha-delivery|datadome/i.test(s.html) && (s.status >= 400 || s.short) },
  { kind: "perimeterx", test: (s) => /px-captcha|_pxCaptcha|perimeterx|press (&amp;|&) hold/i.test(s.html) && (s.status >= 400 || s.short) },
  { kind: "imperva", test: (s) => /_Incapsula_Resource|incapsula incident id/i.test(s.html) },
  { kind: "aws-waf", test: (s) => /awswaf|aws-waf-token|captcha\.awswaf/i.test(s.html) && (s.status >= 400 || s.short) },
  { kind: "akamai", test: (s) => s.status >= 400 && /access denied/i.test(s.title + " " + s.text) && /reference #?[0-9a-f.]+/i.test(s.text) },
  { kind: "sucuri", test: (s) => /sucuri website firewall/i.test(s.title + " " + s.text) },
  { kind: "ddos-guard", test: (s) => /ddos-guard/i.test(s.headers.server || "") && s.status >= 400 },
  { kind: "google-sorry", test: (s) => /our systems have detected unusual traffic/i.test(s.text) },
];

// A visible CAPTCHA widget: the reCAPTCHA v2 checkbox, hCaptcha, Turnstile. The invisible
// reCAPTCHA v3 badge and widgets set to invisible are scripts, not something shown to a person.
const WIDGETS = [
  { kind: "recaptcha", frame: /(google\.com|recaptcha\.net)\/recaptcha\/(api2|enterprise)\/(anchor|bframe)/i, cls: "g-recaptcha", hidden: /data-size=["']invisible/i },
  { kind: "hcaptcha", frame: /hcaptcha\.com\/captcha|newassets\.hcaptcha\.com/i, cls: "h-captcha", hidden: /data-size=["']invisible/i },
  { kind: "turnstile", frame: /challenges\.cloudflare\.com\/(cdn-cgi\/challenge-platform|turnstile)/i, cls: "cf-turnstile", hidden: /data-appearance=["']interaction-only|data-size=["']invisible/i },
  { kind: "captcha", frame: /arkoselabs\.com|funcaptcha|geetest/i, cls: "px-captcha", hidden: /$^/ },
];

// The opening tags whose class or id holds name.
function tagsWith(html, name) {
  const re = new RegExp(`<[a-z][^>]*\\b(class|id)=["'][^"']*\\b${name}\\b[^"']*["'][^>]*>`, "gi");
  return html.match(re) || [];
}

const WORDS = /verify (that )?you are (a )?human|are you a (robot|human)|checking (if the site connection is secure|your browser)|security check|ddos protection|enable javascript and cookies to continue|complete the (security )?check|prove you('| a)re (not a robot|human)|captcha/i;

function textOf(html) {
  return html
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&(nbsp|amp|lt|gt|quot);/g, (_, n) => ({ nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"' })[n])
    .replace(/\s+/g, " ")
    .trim();
}

export function detect({ status, headers = {}, html = "", title, text, frames = [] } = {}) {
  const h = Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), String(v)]));
  const t = title ?? (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").replace(/\s+/g, " ").trim();
  const body = text ?? textOf(html);
  const s = { status: Number(status) || 0, headers: h, html, title: t, text: body, short: body.length < 600 };

  for (const rule of INTERSTITIALS) {
    if (rule.test(s)) return { challenge: true, kind: rule.kind, reason: `${rule.kind} challenge or block page` + (s.status ? ` (HTTP ${s.status})` : "") };
  }
  for (const w of WIDGETS) {
    const frame = frames.find(
      (f) => f.visible !== false && !f.badge && (f.width ?? 100) >= 60 && (f.height ?? 60) >= 40 && w.frame.test(f.src || "") && !/[?&]size=invisible/i.test(f.src || "")
    );
    if (frame) return { challenge: true, kind: w.kind, reason: `a visible ${w.kind} CAPTCHA is on the page` };
    if (!frames.length && tagsWith(html, w.cls).some((tag) => !w.hidden.test(tag))) {
      return { challenge: true, kind: w.kind, reason: `a ${w.kind} CAPTCHA widget is on the page` };
    }
  }
  if (s.status === 429) return { challenge: true, kind: "rate-limit", reason: "the site answered HTTP 429, too many requests" };
  if ([401, 403, 503].includes(s.status) && (WORDS.test(t) || WORDS.test(body) || /challenge|captcha/i.test(html.slice(0, 20000)))) {
    return { challenge: true, kind: "generic", reason: `HTTP ${s.status} with a challenge or CAPTCHA` };
  }
  if (s.short && WORDS.test(t)) return { challenge: true, kind: "generic", reason: "the page is a human-verification page" };
  const note = /grecaptcha-badge|recaptcha\/api\.js\?render=/i.test(html) ? "an invisible reCAPTCHA script is on the page; it is left alone" : undefined;
  return { challenge: false, kind: null, reason: null, ...(note ? { note } : {}) };
}

// A page that answered with an error is not a challenge, but it can't be cloned either.
export function pageProblem({ status, ...rest } = {}) {
  const c = detect({ status, ...rest });
  if (c.challenge) return { stop: true, ...c };
  if (Number(status) >= 400) return { stop: true, challenge: false, kind: "http-error", reason: `the page answered HTTP ${status}` };
  return { stop: false, ...c };
}
