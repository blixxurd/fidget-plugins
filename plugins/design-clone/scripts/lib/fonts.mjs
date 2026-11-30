// Font licensing, as far as it can be told from outside: a family is kept when it is a
// system font, on Google Fonts or openly licensed; a paid one is swapped for the nearest
// free family, and every swap goes to the user for approval.

const SYSTEM = new Set([
  "-apple-system", "blinkmacsystemfont", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "ui-rounded",
  "segoe ui", "helvetica", "helvetica neue", "arial", "arial black", "verdana", "tahoma", "trebuchet ms",
  "georgia", "times", "times new roman", "courier", "courier new", "menlo", "monaco", "consolas", "sf mono",
  "sf pro", "sf pro text", "sf pro display", "san francisco", "lucida grande", "lucida console", "garamond",
  "palatino", "palatino linotype", "book antiqua", "impact", "apple color emoji", "segoe ui emoji",
  "segoe ui symbol", "noto color emoji", "sans-serif", "serif", "monospace", "cursive", "fantasy", "emoji",
  "math", "fangsong", "liberation sans", "dejavu sans", "ubuntu", "cantarell", "oxygen", "oxygen-sans",
]);

// Open-licensed families that aren't on Google Fonts, or are commonly self-hosted.
const OPEN = new Set(["inter var", "geist", "geist mono", "jetbrains mono", "fira code", "ibm plex sans", "ibm plex mono", "ibm plex serif", "source sans pro", "source serif pro", "source code pro", "atkinson hyperlegible", "hack", "iosevka", "cascadia code", "mona sans", "hubot sans", "manrope", "public sans", "work sans", "general sans"]);

// Commercial families seen often, with a free family close in shape. A starting point only:
// the choice is the user's.
export const PAID_ALTERNATIVES = {
  "proxima nova": "Montserrat", "gotham": "Montserrat", "avenir": "Nunito Sans", "avenir next": "Nunito Sans",
  "futura": "Jost", "futura pt": "Jost", "brandon grotesque": "Josefin Sans", "gilroy": "Plus Jakarta Sans",
  "circular": "DM Sans", "circular std": "DM Sans", "gt walsheim": "DM Sans", "gt america": "Inter",
  "graphik": "Inter", "neue haas grotesk": "Inter", "neue haas unica": "Inter", "helvetica now": "Inter",
  "sf pro display": "Inter", "aktiv grotesk": "Inter", "founders grotesk": "Inter Tight", "neue montreal": "Inter",
  "basis grotesque": "Inter", "apercu": "Work Sans", "sofia pro": "Mulish", "museo sans": "Mulish",
  "freight text": "Source Serif 4", "freight display": "Playfair Display", "tiempos": "Source Serif 4",
  "tiempos text": "Source Serif 4", "tiempos headline": "Playfair Display", "canela": "Cormorant Garamond",
  "chronicle display": "Libre Caslon Display", "caslon": "Libre Caslon Text", "mercury": "Merriweather",
  "operator mono": "JetBrains Mono", "dank mono": "Fira Code", "input mono": "IBM Plex Mono",
  "styrene a": "Space Grotesk", "styrene b": "Space Grotesk", "druk": "Anton", "knockout": "Oswald",
  "trade gothic": "Archivo Narrow", "din": "Barlow", "din pro": "Barlow", "din next": "Barlow",
  "univers": "Roboto", "frutiger": "Hind", "myriad pro": "PT Sans", "minion pro": "Crimson Pro",
  "acumin pro": "Archivo", "benton sans": "Libre Franklin", "franklin gothic": "Libre Franklin",
};

const PAID_HOSTS = /use\.typekit\.net|p\.typekit\.net|fonts\.adobe\.com|cloud\.typography\.com|fast\.fonts\.net|fonts\.com|myfonts\.net|typenetwork\.com|fontstand\.com/i;
const GOOGLE_HOSTS = /fonts\.googleapis\.com|fonts\.gstatic\.com/i;

export const familyKey = (name) => String(name).trim().replace(/^["']|["']$/g, "").toLowerCase();

// classify(family, { srcs, onGoogle }) -> { status, use, reason }
//   srcs      the URLs its @font-face rules load from
//   onGoogle  true or false when Google Fonts was asked, undefined when it wasn't
export function classify(family, { srcs = [], onGoogle, generic = "sans-serif" } = {}) {
  const key = familyKey(family);
  if (SYSTEM.has(key)) return { family, status: "system", use: family, reason: "a system font; named as it is, nothing to download" };
  if (srcs.some((s) => GOOGLE_HOSTS.test(s)) || onGoogle === true) return { family, status: "google", use: family, reason: "on Google Fonts, openly licensed" };
  if (OPEN.has(key)) return { family, status: "open", use: family, reason: "openly licensed; self-host it or use its Google Fonts twin if there is one" };
  const alt = PAID_ALTERNATIVES[key] ?? Object.entries(PAID_ALTERNATIVES).find(([k]) => key.startsWith(k))?.[1];
  if (srcs.some((s) => PAID_HOSTS.test(s)) || alt) {
    return { family, status: "paid", use: alt ?? genericAlternative(generic), reason: `a commercial font${srcs.some((s) => PAID_HOSTS.test(s)) ? " served by a paid font service" : ""}; swap it for a free one` };
  }
  return {
    family,
    status: "unknown",
    use: onGoogle === false ? genericAlternative(generic) : family,
    reason: onGoogle === false ? "not on Google Fonts and its license is unknown; treat it as paid and swap it" : "license unknown; check Google Fonts or the foundry before using it",
  };
}

export function genericAlternative(generic) {
  if (/mono/i.test(generic)) return "JetBrains Mono";
  if (/serif/i.test(generic) && !/sans/i.test(generic)) return "Source Serif 4";
  return "Inter";
}

export function googleCssUrl(families) {
  const q = families.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;700`).join("&");
  return `https://fonts.googleapis.com/css2?${q}&display=swap`;
}

// Whether Google Fonts serves a family. Needs the network; answers undefined without it.
export async function onGoogleFonts(family, { timeoutMs = 8000 } = {}) {
  try {
    const res = await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, "+")}`, { signal: AbortSignal.timeout(timeoutMs) });
    return res.ok;
  } catch {
    return undefined;
  }
}
