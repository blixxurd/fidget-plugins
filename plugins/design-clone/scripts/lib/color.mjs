// Colors as computed styles give them (rgb(), rgba(), color(srgb ...), oklch(), lab() and
// friends) and as stylesheets write them (hex, names), turned into sRGB, plus CIEDE2000, the
// distance used to decide whether two colors look the same.

const NAMED = {
  transparent: [0, 0, 0, 0], black: [0, 0, 0, 1], white: [255, 255, 255, 1], red: [255, 0, 0, 1],
  green: [0, 128, 0, 1], blue: [0, 0, 255, 1], gray: [128, 128, 128, 1], grey: [128, 128, 128, 1],
  silver: [192, 192, 192, 1], navy: [0, 0, 128, 1], orange: [255, 165, 0, 1], yellow: [255, 255, 0, 1],
  purple: [128, 0, 128, 1], teal: [0, 128, 128, 1], maroon: [128, 0, 0, 1], olive: [128, 128, 0, 1],
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// A component as a number. "none" (a missing component) counts as 0, as CSS does outside
// interpolation; anything unreadable is NaN, and the color is then not a color.
const num = (s, scale = 1) => (s === "none" ? 0 : s.endsWith("%") ? (parseFloat(s) / 100) * scale : Number(s.replace(/deg$/, "")));
const hue = (s) => (s === "none" ? 0 : parseFloat(s));

function linearToSrgb(v) {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  return clamp(Math.round(c * 255), 0, 255);
}

function srgbToLinear(c) {
  c /= 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function oklabToRgb(L, a, b) {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

// CIE Lab (D50, as CSS uses) to sRGB.
function labToRgb(L, a, b) {
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const e = 216 / 24389, k = 24389 / 27;
  const xr = fx ** 3 > e ? fx ** 3 : (116 * fx - 16) / k;
  const yr = L > k * e ? fy ** 3 : L / k;
  const zr = fz ** 3 > e ? fz ** 3 : (116 * fz - 16) / k;
  const [X, Y, Z] = [xr * 0.96422, yr, zr * 0.82521];
  // Bradford D50 -> D65, then XYZ -> linear sRGB.
  const x = 0.9554734527 * X - 0.0230985368 * Y + 0.0632593086 * Z;
  const y = -0.0283697093 * X + 1.0099954580 * Y + 0.0210413989 * Z;
  const z = 0.0123140016 * X - 0.0205076964 * Y + 1.3303659366 * Z;
  return [
    linearToSrgb(3.2404542 * x - 1.5371385 * y - 0.4985314 * z),
    linearToSrgb(-0.969266 * x + 1.8760108 * y + 0.041556 * z),
    linearToSrgb(0.0556434 * x - 0.2040259 * y + 1.0572252 * z),
  ];
}

// The RGB spaces color() takes besides sRGB: transfer to linear light, then to XYZ (D65).
const GAMMA_SRGB = (v) => (Math.abs(v) <= 0.04045 ? v / 12.92 : Math.sign(v) * Math.pow((Math.abs(v) + 0.055) / 1.055, 2.4));
const REC2020 = (v) => {
  const a = 1.09929682680944, b = 0.018053968510807;
  return Math.abs(v) < b * 4.5 ? v / 4.5 : Math.sign(v) * Math.pow((Math.abs(v) + a - 1) / a, 1 / 0.45);
};
const RGB_SPACES = {
  "display-p3": [GAMMA_SRGB, [[0.4865709486482162, 0.26566769316909306, 0.1982172852343625], [0.2289745640697488, 0.6917385218365064, 0.079286914093745], [0, 0.04511338185890264, 1.043944368900976]]],
  "a98-rgb": [(v) => Math.sign(v) * Math.pow(Math.abs(v), 563 / 256), [[0.5766690429101305, 0.1855582379065463, 0.1882286462349947], [0.29734497525053605, 0.6273635662554661, 0.07529145849399788], [0.02703136138641234, 0.07068885253582723, 0.9913375368376388]]],
  rec2020: [REC2020, [[0.6369580483012914, 0.14461690358620832, 0.1688809751641721], [0.2627002120112671, 0.6779980715188708, 0.05930171646986196], [0, 0.028072693049087428, 1.060985057710791]]],
};
// XYZ (D65) to sRGB, clipped to the sRGB gamut as a screen shows it.
function xyzToRgb([X, Y, Z]) {
  return [
    linearToSrgb(3.2409699419045226 * X - 1.537383177570094 * Y - 0.4986107602930034 * Z),
    linearToSrgb(-0.9692436362808796 * X + 1.8759675015077202 * Y + 0.04155505740717559 * Z),
    linearToSrgb(0.05563007969699366 * X - 0.20397695888897652 * Y + 1.0569715142428786 * Z),
  ];
}
const d50ToD65 = ([X, Y, Z]) => [
  0.9554734527 * X - 0.0230985368 * Y + 0.0632593086 * Z,
  -0.0283697093 * X + 1.009995458 * Y + 0.0210413989 * Z,
  0.0123140016 * X - 0.0205076964 * Y + 1.3303659366 * Z,
];
const mul = (m, v) => m.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
}

// parseColor("rgb(51, 51, 51)") -> { r, g, b, a }, or null when it isn't a color.
export function parseColor(input) {
  if (input == null) return null;
  const s = String(input).trim().toLowerCase();
  if (NAMED[s]) {
    const [r, g, b, a] = NAMED[s];
    return { r, g, b, a };
  }
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? Math.round((parseInt(h.slice(6, 8), 16) / 255) * 1000) / 1000 : 1,
    };
  }
  m = s.match(/^([a-z]+)\((.*)\)$/);
  if (!m) return null;
  const fn = m[1];
  let body = m[2].replace(/,/g, " ").trim();
  let alpha = 1;
  const slash = body.split("/");
  if (slash.length === 2) {
    alpha = num(slash[1].trim(), 1);
    body = slash[0].trim();
  }
  const parts = body.split(/\s+/).filter(Boolean);
  const done = (r, g, b) => {
    const c = { r, g, b, a: clamp(alpha, 0, 1) };
    return [c.r, c.g, c.b, c.a].every(Number.isFinite) ? c : null;
  };
  if ((fn === "rgb" || fn === "rgba") && parts.length >= 3) {
    if (parts.length === 4) alpha = num(parts[3], 1);
    const [r, g, b] = parts.slice(0, 3).map((p) => clamp(Math.round(num(p, 255)), 0, 255));
    return done(r, g, b);
  }
  if ((fn === "hsl" || fn === "hsla") && parts.length >= 3) {
    if (parts.length === 4) alpha = num(parts[3], 1);
    const [r, g, b] = hslToRgb(hue(parts[0]), num(parts[1], 1) / (parts[1].endsWith("%") ? 1 : 100), num(parts[2], 1) / (parts[2].endsWith("%") ? 1 : 100));
    return done(r, g, b);
  }
  if (fn === "color" && parts[0] === "srgb" && parts.length >= 4) {
    const [r, g, b] = parts.slice(1, 4).map((p) => clamp(Math.round(num(p, 1) * 255), 0, 255));
    return done(r, g, b);
  }
  if (fn === "color" && parts[0] === "srgb-linear" && parts.length >= 4) {
    const [r, g, b] = parts.slice(1, 4).map((p) => linearToSrgb(num(p, 1)));
    return done(r, g, b);
  }
  // Wide-gamut colors (display-p3 and friends): converted, and clipped to what sRGB can show.
  if (fn === "color" && RGB_SPACES[parts[0]] && parts.length >= 4) {
    const [transfer, matrix] = RGB_SPACES[parts[0]];
    return done(...xyzToRgb(mul(matrix, parts.slice(1, 4).map((p) => transfer(num(p, 1))))));
  }
  if (fn === "color" && /^xyz(-d65|-d50)?$/.test(parts[0]) && parts.length >= 4) {
    const xyz = parts.slice(1, 4).map((p) => num(p, 1));
    return done(...xyzToRgb(parts[0] === "xyz-d50" ? d50ToD65(xyz) : xyz));
  }
  if ((fn === "oklab" || fn === "oklch") && parts.length >= 3) {
    const L = num(parts[0], 1);
    let a, b;
    if (fn === "oklab") [a, b] = [num(parts[1], 0.4), num(parts[2], 0.4)];
    else {
      const C = num(parts[1], 0.4);
      const H = ((hue(parts[2]) || 0) * Math.PI) / 180;
      [a, b] = [C * Math.cos(H), C * Math.sin(H)];
    }
    return done(...oklabToRgb(L, a, b));
  }
  if ((fn === "lab" || fn === "lch") && parts.length >= 3) {
    const L = num(parts[0], 100);
    let a, b;
    if (fn === "lab") [a, b] = [num(parts[1], 125), num(parts[2], 125)];
    else {
      const C = num(parts[1], 150);
      const H = ((hue(parts[2]) || 0) * Math.PI) / 180;
      [a, b] = [C * Math.cos(H), C * Math.sin(H)];
    }
    return done(...labToRgb(L, a, b));
  }
  return null;
}

const hex2 = (v) => v.toString(16).padStart(2, "0");

// The shortest exact CSS for a color: #rrggbb when opaque, rgb(r g b / a) otherwise.
export function formatColor(c) {
  if (!c || ![c.r, c.g, c.b, c.a].every(Number.isFinite)) return null;
  if (c.a >= 1) return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  return `rgb(${c.r} ${c.g} ${c.b} / ${Math.round(c.a * 100) / 100})`;
}

// sRGB -> CIE Lab (D65), for distances.
export function toLab({ r, g, b }) {
  const [R, G, B] = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
  const X = (0.4124564 * R + 0.3575761 * G + 0.1804375 * B) / 0.95047;
  const Y = 0.2126729 * R + 0.7151522 * G + 0.072175 * B;
  const Z = (0.0193339 * R + 0.119192 * G + 0.9503041 * B) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
  const [fx, fy, fz] = [f(X), f(Y), f(Z)];
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

// CIEDE2000. About 1 is the smallest difference people notice side by side.
export function deltaE(c1, c2) {
  const p = toLab(c1), q = toLab(c2);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(p.a, p.b), C2 = Math.hypot(q.a, q.b);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1 = p.a * (1 + G), a2 = q.a * (1 + G);
  const C1p = Math.hypot(a1, p.b), C2p = Math.hypot(a2, q.b);
  const h = (b, a) => (b === 0 && a === 0 ? 0 : ((Math.atan2(b, a) / rad) + 360) % 360);
  const h1 = h(p.b, a1), h2 = h(q.b, a2);
  const dL = q.L - p.L;
  const dC = C2p - C1p;
  let dh = 0;
  if (C1p * C2p !== 0) {
    dh = h2 - h1;
    if (dh > 180) dh -= 360;
    else if (dh < -180) dh += 360;
  }
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh * rad) / 2);
  const Lm = (p.L + q.L) / 2;
  const Cmp = (C1p + C2p) / 2;
  let hm = h1 + h2;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1 - h2) > 180) hm = h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
    else hm = (h1 + h2) / 2;
  }
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cmp ** 7 / (Cmp ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const Sc = 1 + 0.045 * Cmp;
  const Sh = 1 + 0.015 * Cmp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt((dL / Sl) ** 2 + (dC / Sc) ** 2 + (dH / Sh) ** 2 + Rt * (dC / Sc) * (dH / Sh));
}

// Chroma in Lab: low for greys, high for saturated colors.
export function chroma(c) {
  const { a, b } = toLab(c);
  return Math.hypot(a, b);
}

export function luminance(c) {
  return 0.2126 * srgbToLinear(c.r) + 0.7152 * srgbToLinear(c.g) + 0.0722 * srgbToLinear(c.b);
}

export function contrast(c1, c2) {
  const [l1, l2] = [luminance(c1), luminance(c2)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

// A measured hover or focus look that would hide its own content: it changes a color, and then
// its text (when it has any) or its icon's glyph has less than 1.5:1 contrast against what is
// behind it (its own background laid over the nearest painted one). Usually half the look was
// read: the link turns white over a circle a pseudo-element draws, which no reading sees. A
// link with no text and no icon color of its own is taken by its color, as a clone's
// currentColor icon would be. Returns why, or null.
export function suspectLook(base, change, { backdrop = null, chars = 0 } = {}) {
  if (!change || !["color", "backgroundColor", "iconColor"].some((k) => k in change)) return null;
  const now = (k) => (k in change ? change[k] : base?.[k]);
  const under = parseColor(backdrop);
  const own = parseColor(now("backgroundColor"));
  let bg = under;
  if (own && own.a > 0.01) {
    if (under) bg = { r: own.r * own.a + under.r * (1 - own.a), g: own.g * own.a + under.g * (1 - own.a), b: own.b * own.a + under.b * (1 - own.a), a: 1 };
    else bg = own.a >= 0.99 ? own : null;
  }
  if (!bg) return null;
  const fgs = [];
  if (chars > 0) fgs.push(now("color"));
  if (base && "iconColor" in base) fgs.push(now("iconColor"));
  else if (!chars) fgs.push(now("color"));
  for (const f of fgs) {
    const c = parseColor(f);
    if (!c || c.a < 0.5) continue;
    const ratio = contrast(c, bg);
    if (ratio < 1.5) return `${f} on ${formatColor({ r: Math.round(bg.r), g: Math.round(bg.g), b: Math.round(bg.b), a: 1 })}, ${ratio.toFixed(2)}:1`;
  }
  return null;
}
