// Turns the style statistics measured on the chosen pages into design tokens: near-duplicate
// values merged, anything visibly different kept, each token given a neutral name for its
// role, and each marked global (seen across most of the sampled pages) or per page. Values come
// only from the pages being built; the other sampled pages only say how widely each is used.
import { chroma, contrast, deltaE, formatColor, parseColor } from "./color.mjs";
import { fontClass, isIconFont } from "./fonts.mjs";

export const COLOR_MERGE_DELTA_E = 2.5; // CIEDE2000; about 1 is the smallest visible step
export const MAX_SPACING = 12;
// How many colors of each use get a name; the rest are listed as left out.
export const MAX_COLORS = { text: 4, accent: 4, surface: 4, border: 3 };

// Within max(1px, 5%): 12px and 13px merge, 14px and 16px stay apart.
export const lengthTolerance = (a, b, rel = 0.05) => Math.max(1, rel * Math.max(Math.abs(a), Math.abs(b)));

// Greedy clustering: the heaviest value founds a cluster, and each lighter one joins the
// first cluster whose founder is close enough. Joining compares with the founder, never with
// another member, so a run 12, 13, 14, 15, 16 cannot chain into one cluster.
export function cluster(entries, close, weight = (e) => e.weight) {
  const sorted = [...entries].sort((x, y) => weight(y) - weight(x) || String(x.key).localeCompare(String(y.key)));
  const clusters = [];
  for (const e of sorted) {
    const home = clusters.find((c) => close(c.rep, e));
    if (home) home.members.push(e);
    else clusters.push({ rep: e, members: [e] });
  }
  return clusters;
}

export function mergeColors(entries, threshold = COLOR_MERGE_DELTA_E) {
  const parsed = entries
    .map((e) => ({ ...e, color: e.color ?? parseColor(e.key) }))
    .filter((e) => e.color && e.color.a > 0);
  return cluster(parsed, (rep, e) => Math.abs(rep.color.a - e.color.a) <= 0.05 && deltaE(rep.color, e.color) <= threshold);
}

export function mergeLengths(entries, rel = 0.05) {
  return cluster(entries, (rep, e) => Math.abs(rep.value - e.value) <= lengthTolerance(rep.value, e.value, rel));
}

// ---- combining the pages' statistics -----------------------------------------------------

function sumInto(target, key, fields, page) {
  const t = (target[key] ??= { key, pages: new Set() });
  for (const [k, v] of Object.entries(fields)) if (typeof v === "number") t[k] = (t[k] || 0) + v;
  t.pages.add(page);
  return t;
}

export function combine(pages) {
  const out = { colors: {}, pairs: {}, fontSizes: {}, lineHeights: {}, families: {}, weights: {}, spacing: {}, radii: {}, shadows: {}, borderWidths: {}, letterSpacing: {}, roots: [] };
  for (const { id, stats } of pages) {
    if (!stats) continue;
    for (const kind of Object.keys(out)) {
      if (kind === "roots") continue;
      for (const [key, v] of Object.entries(stats[kind] || {})) sumInto(out[kind], key, typeof v === "number" ? { count: v } : v, id);
    }
    out.roots.push({ page: id, bg: stats.rootBg, color: stats.bodyColor, family: stats.bodyFamily, size: stats.bodySize });
  }
  return out;
}

// ---- naming ---------------------------------------------------------------------------------

const scopeOf = (pages, total) => {
  const n = pages.size ?? pages.length;
  return total <= 1 || n >= Math.max(2, Math.ceil(total / 2)) ? "global" : "page";
};

const listPages = (members) => [...new Set(members.flatMap((m) => [...m.pages]))].sort();
// How often a cluster's values are used, and clusters most used first.
const usedBy = (c) => c.members.reduce((s, m) => s + (m.weight || 0), 0);
const byUse = (clusters) => [...clusters].sort((a, b) => usedBy(b) - usedBy(a) || a.rep.value - b.rep.value);

const WEIGHT_NAMES = { 100: "thin", 200: "extralight", 300: "light", 400: "regular", 500: "medium", 600: "semibold", 700: "bold", 800: "extrabold", 900: "black" };

const SIZES_BELOW = 4;
const SIZES_ABOVE = 7;
function sizeNames(values, baseIndex) {
  const below = ["sm", "xs", "2xs", "3xs"];
  return values.map((_, i) => {
    if (i === baseIndex) return "base";
    if (i < baseIndex) return below[baseIndex - i - 1] ?? `${baseIndex - i - 1}xs`;
    const k = i - baseIndex;
    return k === 1 ? "lg" : k === 2 ? "xl" : `${k - 1}xl`;
  });
}

function firstFamily(stack) {
  return String(stack).split(",")[0].trim().replace(/^["']|["']$/g, "");
}

const isMonoStack = (stack) => /monospace|mono\b|courier|consolas|menlo|monaco|code/i.test(stack);

// buildTokens(pages, { scopePages }) -> the tokens, each { name, value, scope, pages, ... },
// plus what was merged into each and what was left out.
//   pages       [{ id, stats }] of the pages being built: where values come from
//   scopePages  [{ id, stats }] of every sampled page: only decides global or per page
export function buildTokens(pages, { scopePages } = {}) {
  const all = combine(pages);
  const tokens = { colors: [], fontSizes: [], lineHeights: [], weights: [], families: [], spacing: [], radii: [], shadows: [], borderWidths: [], dropped: [] };
  const scopeList = (scopePages?.length ? scopePages : pages).filter((p) => p.stats);
  const total = new Set(scopeList.map((p) => p.id)).size;
  // The sampled pages that use a value: a key of stats[kind] that passes the test.
  const presence = (kind, test, own = []) => {
    const ids = new Set(own);
    for (const p of scopeList) if (Object.keys(p.stats[kind] || {}).some(test)) ids.add(p.id);
    return [...ids].sort();
  };
  const colorPages = (c) => presence("colors", (k) => {
    const x = parseColor(k);
    return Boolean(x && Math.abs(x.a - c.color.a) <= 0.05 && deltaE(x, c.color) <= COLOR_MERGE_DELTA_E);
  }, c.pages);
  const lengthPages = (kind, v, members, rel = 0.05) => presence(kind, (k) => {
    const n = parseFloat(k);
    return Number.isFinite(n) && Math.abs(n - v) <= lengthTolerance(n, v, rel);
  }, listPages(members));

  // Colors.
  const colorEntries = Object.values(all.colors).map((e) => ({
    ...e,
    weight: (e.text || 0) + (e.bg || 0) + (e.border || 0),
  }));
  const clusters = mergeColors(colorEntries).map((c) => {
    const sum = (f) => c.members.reduce((s, m) => s + (m[f] || 0), 0);
    return {
      value: formatColor(c.rep.color),
      color: c.rep.color,
      merged: c.members.filter((m) => m !== c.rep).map((m) => formatColor(m.color)),
      text: sum("text"), bg: sum("bg"), border: sum("border"), bgArea: sum("bgArea"),
      link: sum("link"), button: sum("button"), heading: sum("heading"), bgLum: sum("bgLum"),
      // Whether the background under its text was measured at all: a sum of 0 is black.
      bgMeasured: c.members.some((m) => typeof m.bgLum === "number"),
      pages: listPages(c.members),
    };
  });
  for (const c of clusters) c.pages = colorPages(c);
  const clusterOf = (raw) => {
    const c = parseColor(raw);
    if (!c) return null;
    return clusters.find((k) => Math.abs(k.color.a - c.a) <= 0.05 && deltaE(k.color, c) <= COLOR_MERGE_DELTA_E) || null;
  };
  const named = new Map();
  const give = (name, c, role) => {
    if (!c || tokens.colors.some((t) => t.name === name)) return;
    tokens.colors.push({ name, value: c.value, role, scope: scopeOf(c.pages, total), pages: c.pages, merged: c.merged, uses: { text: c.text, bg: c.bg, border: c.border } });
    named.set(c, (named.get(c) || []).concat(name));
  };
  const rootVotes = {};
  for (const r of all.roots) {
    const c = clusterOf(r.bg && parseColor(r.bg)?.a > 0 ? r.bg : "#ffffff");
    if (c) rootVotes[c.value] = (rootVotes[c.value] || 0) + 1;
  }
  const bg = clusters.find((c) => c.value === Object.entries(rootVotes).sort((a, b) => b[1] - a[1])[0]?.[0])
    || [...clusters].sort((a, b) => b.bgArea - a.bgArea)[0];
  give("--color-bg", bg ?? { value: "#ffffff", pages: [], merged: [] }, "page background");
  // Text: the color most text is set in, whatever its hue (navy body text is still body text),
  // unless it is mostly on links and buttons; the headings' color when it differs; a muted one
  // with less contrast against the background than the main text; text set on bands of the
  // other lightness (white on a dark band of a light page) is inverse, never muted; then the
  // rest. Saturated colors that are neither the text nor the headings' are the accents.
  const vivid = (c) => chroma(c.color) >= 20 && c.color.a > 0.5;
  // Links and buttons are counted as elements and text as characters: a link is taken as about
  // 15 characters, a button as 10.
  const linky = (c) => (c.link || 0) * 15 + (c.button || 0) * 10 >= (c.text || 0) * 0.5;
  const bgColor = bg ? bg.color ?? parseColor(bg.value) : null;
  const pageLum = bgColor ? luminance(bgColor) : 1;
  // How light the background under a color's text is on average (0 is black); null when the
  // color sets no text or it wasn't measured.
  const sitsOn = (c) => (c.text > 0 && c.bgMeasured ? c.bgLum / c.text : null);
  const onOtherBands = (c) => sitsOn(c) !== null && Math.abs(sitsOn(c) - pageLum) > 0.35;
  const byText = [...clusters].filter((c) => c.text > 0 && !(vivid(c) && linky(c))).sort((a, b) => b.text - a.text);
  const text = byText.find((c) => !onOtherBands(c)) ?? byText[0];
  const onBg = (c) => (bgColor ? contrast(c.color, bgColor) : 0);
  const headingColor = [...clusters].filter((c) => c.heading > 0 && !(vivid(c) && linky(c)) && !onOtherBands(c)).sort((a, b) => b.heading - a.heading)[0];
  const accents = clusters.filter((c) => vivid(c) && c !== text && c !== headingColor);
  give("--color-text", text, "body text");
  if (headingColor && headingColor !== text) give("--color-heading", headingColor, "headings");
  const others = byText.filter((c) => c !== text && c !== headingColor && !accents.includes(c));
  const inverse = others.filter(onOtherBands);
  const onPage = others.filter((c) => !onOtherBands(c));
  const muted = text && onPage.find((c) => onBg(c) < onBg(text));
  give("--color-text-muted", muted, "secondary text");
  inverse.slice(0, 2).forEach((c, i) => give(i ? `--color-text-inverse-${i + 1}` : "--color-text-inverse", c, pageLum > 0.5 ? "text on dark bands" : "text on light bands"));
  onPage.filter((c) => c !== muted).slice(0, MAX_COLORS.text - 2).forEach((c, i) => give(`--color-text-${i + 2}`, c, "other text"));
  const accentRank = [...accents].sort((a, b) => b.link + b.button * 2 + b.bg + b.text - (a.link + a.button * 2 + a.bg + a.text));
  accentRank.slice(0, MAX_COLORS.accent).forEach((c, i) => give(i ? `--color-accent-${i + 1}` : "--color-accent", c, i ? "accent" : "main accent: links, buttons"));
  if (accentRank[0]) {
    const pairs = Object.values(all.pairs)
      .map((p) => {
        const [b, f] = p.key.split("|");
        return { bg: clusterOf(b), fg: clusterOf(f), count: p.count || 0 };
      })
      .filter((p) => p.bg === accentRank[0] && p.fg && p.fg !== p.bg)
      .sort((a, b) => b.count - a.count);
    if (pairs[0]) give("--color-on-accent", pairs[0].fg, "text on the main accent");
  }
  const surfaces = clusters.filter((c) => c !== bg && !accents.includes(c) && c.bg > 0 && !named.has(c)).sort((a, b) => b.bgArea - a.bgArea || b.bg - a.bg);
  surfaces.slice(0, MAX_COLORS.surface).forEach((c, i) => give(i ? `--color-surface-${i + 1}` : "--color-surface", c, "panel and section backgrounds"));
  const borders = clusters.filter((c) => c.border > 0 && !named.has(c)).sort((a, b) => b.border - a.border);
  borders.slice(0, MAX_COLORS.border).forEach((c, i) => give(i ? `--color-border-${i + 1}` : "--color-border", c, "borders and dividers"));
  // Every other color is left out of the tokens and listed, with what it was used for, so the
  // builder can still reach for one where a section needs it.
  for (const c of clusters.filter((k) => !named.has(k)).sort((a, b) => b.text + b.bg + b.border - (a.text + a.bg + a.border))) {
    const use = c.text >= c.bg && c.text >= c.border ? "text" : c.bg >= c.border ? "background" : "border";
    tokens.dropped.push({ kind: "color", value: c.value, use, uses: c.text + c.bg + c.border, pages: c.pages });
  }

  // Font sizes.
  // Text set below 4px is hidden, not type.
  const sizeEntries = Object.values(all.fontSizes).map((e) => ({ ...e, value: parseFloat(e.key), weight: (e.chars || 0) + (e.count || 0) })).filter((e) => e.value >= 4 && e.weight > 0);
  let sizeClusters = mergeLengths(sizeEntries).sort((a, b) => a.rep.value - b.rep.value);
  if (sizeClusters.length) {
    const bodyChars = (c) => c.members.reduce((s, m) => s + (m.body || 0), 0);
    const used = (c) => c.members.reduce((s, m) => s + m.weight, 0);
    let baseIndex = 0;
    sizeClusters.forEach((c, i) => { if (bodyChars(c) > bodyChars(sizeClusters[baseIndex])) baseIndex = i; });
    // At most four sizes below the body size (sm to 3xs) and seven above (lg to 6xl), the most
    // used of each; a scale finer than that is noise, and the rest are listed as left out.
    const below = sizeClusters.slice(0, baseIndex), above = sizeClusters.slice(baseIndex + 1);
    const keep = new Set([sizeClusters[baseIndex], ...[...below].sort((a, b) => used(b) - used(a)).slice(0, SIZES_BELOW), ...[...above].sort((a, b) => used(b) - used(a)).slice(0, SIZES_ABOVE)]);
    for (const c of sizeClusters.filter((k) => !keep.has(k))) tokens.dropped.push({ kind: "font-size", value: `${round(c.rep.value)}px`, uses: used(c) });
    const base = sizeClusters[baseIndex];
    sizeClusters = sizeClusters.filter((k) => keep.has(k));
    baseIndex = sizeClusters.indexOf(base);
    const names = sizeNames(sizeClusters, baseIndex);
    sizeClusters.forEach((c, i) => {
      const pg = lengthPages("fontSizes", c.rep.value, c.members);
      tokens.fontSizes.push({
        name: `--font-size-${names[i]}`, value: `${round(c.rep.value)}px`, px: c.rep.value,
        merged: c.members.filter((m) => m !== c.rep).map((m) => `${round(m.value)}px`),
        scope: scopeOf(pg, total), pages: pg,
      });
    });
  }

  // Line heights, as ratios of the font size.
  // The most used six, in order of size; the rest are listed as left out.
  const lhEntries = Object.values(all.lineHeights).filter((e) => e.key !== "normal").map((e) => ({ ...e, value: parseFloat(e.key), weight: e.count || e.chars || 0 }));
  const lhClusters = byUse(cluster(lhEntries, (rep, e) => Math.abs(rep.value - e.value) <= 0.05));
  for (const c of lhClusters.slice(6)) tokens.dropped.push({ kind: "line-height", value: String(round(c.rep.value, 2)), uses: usedBy(c) });
  lhClusters.slice(0, 6)
    .sort((a, b) => a.rep.value - b.rep.value)
    .forEach((c, i) => {
      const pg = presence("lineHeights", (k) => Math.abs(parseFloat(k) - c.rep.value) <= 0.05, listPages(c.members));
      tokens.lineHeights.push({ name: `--leading-${i + 1}`, value: String(round(c.rep.value, 2)), scope: scopeOf(pg, total), pages: pg });
    });

  // Weights.
  Object.values(all.weights)
    .map((e) => ({ value: parseInt(e.key, 10), pages: [...e.pages] }))
    .filter((e) => e.value > 0)
    .sort((a, b) => a.value - b.value)
    .forEach((e) => {
      const pg = presence("weights", (k) => parseInt(k, 10) === e.value, e.pages);
      // 500 and 550 would both round to "medium": the second is named by its number.
      let name = `--weight-${WEIGHT_NAMES[Math.round(e.value / 100) * 100] ?? e.value}`;
      if (tokens.weights.some((t) => t.name === name)) name = `--weight-${e.value}`;
      tokens.weights.push({ name, value: String(e.value), scope: scopeOf(pg, total), pages: pg });
    });

  // Font families: icon fonts are pictures, not type, and are left out. Each family carries
  // its class (sans, serif, slab, mono, display, script) and the weights it is set in.
  const fams = Object.values(all.families).map((e) => ({ ...e, family: firstFamily(e.key) })).filter((f) => !isIconFont(f.family) && (f.chars || 0) > 0);
  const famPages = (f) => presence("families", (k) => firstFamily(k).toLowerCase() === f.family.toLowerCase(), [...f.pages]);
  const famWeights = (f) => Object.keys(f).filter((k) => /^w\d+$/.test(k) && f[k] > 0).map((k) => Number(k.slice(1))).sort((a, b) => a - b);
  const body = [...fams].sort((a, b) => (b.body || 0) - (a.body || 0))[0];
  const heading = [...fams].filter((f) => f !== body).sort((a, b) => (b.heading || 0) - (a.heading || 0))[0];
  const mono = fams.find((f) => isMonoStack(f.key) && f !== body);
  const famToken = (name, f, role) => {
    if (!f || tokens.families.some((t) => t.name === name)) return false;
    const pg = famPages(f);
    tokens.families.push({ name, value: f.key, family: f.family, class: fontClass(f.family, f.key), weights: famWeights(f), role, scope: scopeOf(pg, total), pages: pg });
    return true;
  };
  famToken("--font-body", body, "body text");
  if (heading && (heading.heading || 0) > 0) famToken("--font-heading", heading, "headings");
  famToken("--font-mono", mono, "code");
  // Others are named by their class: --font-display, --font-serif, then --font-serif-2.
  // (A family that isn't the headings' is still named, by its class.)
  for (const f of fams.filter((x) => !tokens.families.some((t) => t.value === x.key)).sort((a, b) => (b.chars || 0) - (a.chars || 0))) {
    if (tokens.families.length >= 6) {
      tokens.dropped.push({ kind: "family", value: f.family, uses: f.chars || 0 });
      continue;
    }
    const cls = fontClass(f.family, f.key);
    let name = `--font-${cls}`;
    for (let n = 2; tokens.families.some((t) => t.name === name); n++) name = `--font-${cls}-${n}`;
    famToken(name, f, `${cls} type, used less often`);
  }

  // Spacing.
  const spaceEntries = Object.values(all.spacing).map((e) => ({ ...e, value: parseFloat(e.key), weight: e.count || 0 })).filter((e) => e.value > 0 && e.value <= 400);
  const spaceClusters = mergeLengths(spaceEntries, 0.06).sort((a, b) => b.rep.weight - a.rep.weight || a.rep.value - b.rep.value);
  spaceClusters.slice(0, MAX_SPACING).sort((a, b) => a.rep.value - b.rep.value)
    .forEach((c, i) => {
      const pg = lengthPages("spacing", c.rep.value, c.members, 0.06);
      tokens.spacing.push({ name: `--space-${i + 1}`, value: `${round(c.rep.value)}px`, merged: c.members.filter((m) => m !== c.rep).map((m) => `${round(m.value)}px`), scope: scopeOf(pg, total), pages: pg });
    });
  for (const c of spaceClusters.slice(MAX_SPACING)) tokens.dropped.push({ kind: "space", value: `${round(c.rep.value)}px`, uses: c.rep.weight });

  // Radii.
  const radEntries = Object.values(all.radii).map((e) => ({ ...e, value: parseFloat(e.key), weight: e.count || 0, full: /%$/.test(e.key) ? parseFloat(e.key) >= 50 : parseFloat(e.key) >= 999 })).filter((e) => e.value > 0);
  const fullRadius = radEntries.filter((e) => e.full);
  const radClusters = byUse(mergeLengths(radEntries.filter((e) => !e.full), 0.1));
  for (const c of radClusters.slice(6)) tokens.dropped.push({ kind: "radius", value: `${round(c.rep.value)}px`, uses: usedBy(c) });
  radClusters.slice(0, 6).sort((a, b) => a.rep.value - b.rep.value)
    .forEach((c, i) => {
      const pg = lengthPages("radii", c.rep.value, c.members, 0.1);
      tokens.radii.push({ name: `--radius-${i + 1}`, value: `${round(c.rep.value)}px`, scope: scopeOf(pg, total), pages: pg });
    });
  if (fullRadius.length) tokens.radii.push({ name: "--radius-full", value: "9999px", scope: scopeOf(new Set(listPages(fullRadius)), total), pages: listPages(fullRadius) });

  // Shadows, most used first, then named in order of size.
  const shadowEntries = Object.values(all.shadows).map((e) => ({ ...e, value: normalizeShadow(e.key), weight: e.count || 0 })).filter((e) => e.value && e.value !== "none");
  const shadowClusters = cluster(shadowEntries, (rep, e) => rep.value === e.value);
  shadowClusters.slice(0, 6).sort((a, b) => shadowSize(a.rep.value) - shadowSize(b.rep.value))
    .forEach((c, i) => {
      const pg = presence("shadows", (k) => normalizeShadow(k) === c.rep.value, listPages(c.members));
      tokens.shadows.push({ name: `--shadow-${i + 1}`, value: c.rep.value, scope: scopeOf(pg, total), pages: pg });
    });

  // Border widths.
  // 1px and 2px are different lines: widths merge only within half a pixel (0.8px and 1px).
  const sameBorder = (a, b) => Math.abs(a - b) < 0.5;
  const borderClusters = byUse(cluster(Object.values(all.borderWidths).map((e) => ({ ...e, value: parseFloat(e.key), weight: e.count || 0 })).filter((e) => e.value > 0), (rep, e) => sameBorder(rep.value, e.value)));
  for (const c of borderClusters.slice(4)) tokens.dropped.push({ kind: "border", value: `${round(c.rep.value)}px`, uses: usedBy(c) });
  borderClusters.slice(0, 4).sort((a, b) => a.rep.value - b.rep.value)
    .forEach((c, i) => {
      const pg = presence("borderWidths", (k) => sameBorder(parseFloat(k), c.rep.value), listPages(c.members));
      tokens.borderWidths.push({ name: `--border-${i + 1}`, value: `${round(c.rep.value)}px`, scope: scopeOf(pg, total), pages: pg });
    });

  return tokens;
}

function luminance(c) {
  const f = (v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

function round(v, places = 1) {
  const f = 10 ** places;
  return Math.round(v * f) / f;
}

// "rgba(0, 0, 0, 0.1) 0px 1px 2px 0px" -> "0px 1px 2px 0px rgb(0 0 0 / 0.1)", one shadow per comma.
export function normalizeShadow(s) {
  if (!s || s === "none") return "none";
  const parts = [];
  let depth = 0, cur = "";
  for (const ch of s) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  parts.push(cur);
  return parts.map((p) => {
    const colorMatch = p.match(/(rgba?\([^)]*\)|#[0-9a-f]{3,8}|oklch\([^)]*\)|color\([^)]*\))/i);
    const color = colorMatch ? formatColor(parseColor(colorMatch[1])) : null;
    const rest = (colorMatch ? p.replace(colorMatch[1], "") : p).trim().split(/\s+/).filter(Boolean)
      .map((t) => (/^-?[\d.]+px$/.test(t) ? `${round(parseFloat(t))}px` : t));
    return [...rest, color].filter(Boolean).join(" ");
  }).join(", ");
}

function shadowSize(s) {
  return (s.match(/-?[\d.]+px/g) || []).reduce((sum, t) => sum + Math.abs(parseFloat(t)), 0);
}

export const ALL_KINDS = ["colors", "families", "fontSizes", "weights", "lineHeights", "spacing", "radii", "shadows", "borderWidths"];

// The tokens as a stylesheet: one :root block, grouped by kind.
export function toCss(tokens) {
  const label = { colors: "Color", families: "Font families", fontSizes: "Type scale", weights: "Font weights", lineHeights: "Line heights", spacing: "Spacing", radii: "Radii", shadows: "Shadows", borderWidths: "Border widths" };
  const lines = ["/* Design tokens. Values were measured; names describe roles. */", ":root {"];
  for (const kind of ALL_KINDS) {
    if (!tokens[kind]?.length) continue;
    lines.push(`  /* ${label[kind]} */`);
    for (const t of tokens[kind]) lines.push(`  ${t.name}: ${t.value};`);
  }
  lines.push("}", "");
  return lines.join("\n");
}

// A table of the tokens for the review and the log, one row per token.
export function toTable(tokens) {
  const rows = ["| Token | Value | Where | Merged in |", "|---|---|---|---|"];
  for (const kind of ALL_KINDS) {
    for (const t of tokens[kind] || []) {
      rows.push(`| \`${t.name}\` | \`${t.value}\` | ${t.scope === "global" ? "every page" : (t.pages || []).join(", ")} | ${(t.merged || []).join(", ")} |`);
    }
  }
  return rows.join("\n");
}

// Contrast of the text tokens against the background, as a sanity line for the summary.
export function textContrast(tokens) {
  const v = (n) => parseColor(tokens.colors.find((t) => t.name === n)?.value);
  const bg = v("--color-bg"), text = v("--color-text");
  return bg && text ? Math.round(contrast(bg, text) * 10) / 10 : null;
}
