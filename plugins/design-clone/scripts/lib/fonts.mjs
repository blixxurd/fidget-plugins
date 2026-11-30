// Font licensing, as far as it can be told from outside: a family is kept when it is a
// system font, on Google Fonts or openly licensed; a paid one is swapped for the nearest
// free family of the same class (an unknown one too), and the run names every swap to the
// user in chat at the review, never in a file.

export const SYSTEM = new Set([
  "-apple-system", "blinkmacsystemfont", "system-ui", "ui-sans-serif", "ui-serif", "ui-monospace", "ui-rounded",
  "segoe ui", "helvetica", "helvetica neue", "arial", "arial black", "verdana", "tahoma", "trebuchet ms",
  "georgia", "times", "times new roman", "courier", "courier new", "menlo", "monaco", "consolas", "sf mono",
  "sf pro", "sf pro text", "sf pro display", "san francisco", "lucida grande", "lucida console", "garamond",
  "palatino", "palatino linotype", "book antiqua", "impact", "apple color emoji", "segoe ui emoji",
  "segoe ui symbol", "noto color emoji", "sans-serif", "serif", "monospace", "cursive", "fantasy", "emoji",
  "math", "fangsong", "liberation sans", "dejavu sans", "ubuntu", "cantarell", "oxygen", "oxygen-sans",
]);

// Open-licensed families that aren't on Google Fonts, or are commonly self-hosted.
export const OPEN = new Set(["inter var", "geist", "geist mono", "jetbrains mono", "fira code", "ibm plex sans", "ibm plex mono", "ibm plex serif", "source sans pro", "source serif pro", "source code pro", "atkinson hyperlegible", "hack", "iosevka", "cascadia code", "mona sans", "hubot sans", "manrope", "public sans", "work sans", "general sans"]);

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

// Icon fonts draw pictures with letters: not type, so never a token or a swap.
// Matched from the start of a word, so a text face such as "Lexicon" is not taken for one.
const ICON_FONT = /\bicon|awesome|material symbols|glyph|dashicons|ionicons|feather|fontello|icomoon|remixicon|phosphor|lucide|tabler|boxicons|typicons|entypo|linearicons|simple-line|themify|et-line|socicon|^fa[srbl]?$|^fa-|^fa \d/i;
export const isIconFont = (family) => ICON_FONT.test(familyKey(family));

// The kind of type a family is, so a swap stays within it: a slab is replaced by a slab.
const KNOWN_CLASS = {
  mono: ["courier", "courier new", "consolas", "menlo", "monaco", "sf mono", "jetbrains mono", "fira code", "fira mono", "ibm plex mono", "source code pro", "roboto mono", "space mono", "dm mono", "ubuntu mono", "inconsolata", "operator mono", "dank mono", "input mono", "hack", "iosevka", "cascadia code", "geist mono", "berkeley mono", "pt mono", "anonymous pro", "courier prime"],
  slab: ["roboto slab", "zilla slab", "arvo", "rockwell", "museo slab", "clarendon", "bitter", "josefin slab", "aleo", "patua one", "crete round", "kameron", "slabo 27px", "slabo 13px", "glypha", "archer", "sentinel", "egyptienne"],
  serif: ["georgia", "times", "times new roman", "garamond", "eb garamond", "palatino", "palatino linotype", "book antiqua", "merriweather", "lora", "playfair display", "source serif 4", "source serif pro", "pt serif", "libre baskerville", "baskerville", "caslon", "libre caslon text", "libre caslon display", "crimson pro", "crimson text", "cormorant garamond", "cormorant", "dm serif display", "dm serif text", "noto serif", "ibm plex serif", "spectral", "fraunces", "newsreader", "literata", "tiempos", "tiempos text", "tiempos headline", "freight text", "freight display", "canela", "chronicle display", "mercury", "minion pro", "didot", "bodoni", "bodoni moda", "domine", "cardo", "vollkorn", "alegreya", "gelasio", "charter", "iowan old style", "sabon", "utopia", "publico", "lyon", "georgia pro", "noe display"],
  display: ["druk", "anton", "oswald", "bebas neue", "knockout", "league gothic", "impact", "archivo black", "alfa slab one", "abril fatface", "staatliches", "teko", "big shoulders display", "fjalla one", "six caps", "passion one", "bungee", "monoton", "titan one", "ultra", "black ops one", "dela gothic one", "rubik mono one", "racing sans one"],
  script: ["dancing script", "pacifico", "great vibes", "lobster", "satisfy", "sacramento", "caveat", "kaushan script", "allura", "parisienne", "homemade apple", "shadows into light", "indie flower", "permanent marker", "amatic sc", "brush script mt", "lucida handwriting", "snell roundhand", "zapfino", "comic sans ms"],
};
export function fontClass(family, stack = "") {
  const key = familyKey(family);
  if (/\bmono|code\b|typewriter/.test(key) || KNOWN_CLASS.mono.includes(key)) return "mono";
  if (/\bsans\b/.test(key)) return "sans";
  for (const [cls, list] of Object.entries(KNOWN_CLASS)) if (list.some((n) => key === n || key.startsWith(n + " "))) return cls;
  if (/\bslab\b|egyptian/.test(key)) return "slab";
  if (/script|hand|brush|marker|signature|callig/.test(key)) return "script";
  if (/\b(display|poster|condensed|compressed|headline|black|ultra)\b/.test(key) && !/serif/.test(key)) return /sans/.test(key) ? "sans" : "display";
  if (/\bsans\b|grotesk|grotesque|gothic|helvetica|arial|inter\b/.test(key)) return "sans";
  if (/serif|roman|garamond|caslon|antiqua|didone|bodoni|baskerville/.test(key)) return "serif";
  const tail = String(stack).toLowerCase();
  if (/\bmonospace\b/.test(tail)) return "mono";
  if (/\bcursive\b/.test(tail)) return "script";
  if (/(^|,)\s*serif\b/.test(tail)) return "serif";
  return "sans";
}

// classify(family, { srcs, onGoogle }) -> { status, use, reason }
//   srcs      the URLs its @font-face rules load from
//   onGoogle  true or false when Google Fonts was asked, undefined when it wasn't
export function classify(family, { srcs = [], onGoogle, generic = "sans-serif" } = {}) {
  const key = familyKey(family);
  if (SYSTEM.has(key)) return { family, status: "system", use: family, reason: "a system font; named as it is, nothing to download" };
  if (srcs.some((s) => GOOGLE_HOSTS.test(s)) || onGoogle === true) return { family, status: "google", use: family, reason: "on Google Fonts, openly licensed" };
  if (OPEN.has(key)) return { family, status: "open", use: family, reason: "openly licensed; self-host it or use its Google Fonts twin if there is one" };
  // "DIN Next LT Pro" is a DIN; "Dinosaur" is not: a known name only as whole words.
  const alt = PAID_ALTERNATIVES[key] ?? Object.entries(PAID_ALTERNATIVES).find(([k]) => key.startsWith(k + " "))?.[1];
  if (srcs.some((s) => PAID_HOSTS.test(s)) || alt) {
    return { family, status: "paid", use: alt ?? genericAlternative(generic, family), reason: `a commercial font${srcs.some((s) => PAID_HOSTS.test(s)) ? " served by a paid font service" : ""}; swap it for a free one` };
  }
  // Not known to be free: swapped, whether Google said no or couldn't be asked (offline, a
  // timeout). A family kept on a guess could be a paid one, and its name would reach the
  // deliverables.
  return {
    family,
    status: "unknown",
    use: genericAlternative(generic, family),
    reason: onGoogle === false ? "not on Google Fonts and its license is unknown; treated as paid and swapped" : "its license couldn't be checked (Google Fonts didn't answer); treated as paid and swapped",
  };
}

// Whether a family may be named in a deliverable as it is, without asking anyone: a system
// font or a known open family. Used for the fallbacks of a family stack, which are never
// looked up.
export const freeToName = (family) => SYSTEM.has(familyKey(family)) || OPEN.has(familyKey(family)) || Object.values(CLASS_ALTERNATIVE).some((f) => familyKey(f) === familyKey(family));

// A free family of the same class: a slab for a slab, a display face for a display face.
export const CLASS_ALTERNATIVE = { sans: "Inter", serif: "Source Serif 4", slab: "Roboto Slab", mono: "JetBrains Mono", display: "Oswald", script: "Dancing Script" };
export function genericAlternative(generic, family = "") {
  return CLASS_ALTERNATIVE[fontClass(family, generic)] ?? "Inter";
}

// The Google Fonts stylesheet for the families, each with the weights it is set in.
// families: [name] or [{ family, weights }]
export function googleCssUrl(families) {
  const q = families.map((f) => {
    const name = typeof f === "string" ? f : f.family;
    const weights = [...new Set((typeof f === "string" ? [] : f.weights || []).map((w) => Math.min(900, Math.max(100, Math.round(w / 100) * 100))))].sort((a, b) => a - b);
    return `family=${encodeURIComponent(name).replace(/%20/g, "+")}:wght@${(weights.length ? weights : [400, 700]).join(";")}`;
  }).join("&");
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
