// The tokens step: the chosen pages' styles at both widths, merged and named by tokens.mjs,
// with every sampled page deciding only whether a value is global or per page; hover and
// focus colors from the measured link and button states; the source's own custom properties
// for comparison; and each font's license status with a free swap of the same class for any
// paid one, loading only the weights in use. Writes reference/tokens.json and a draft
// tokens.css.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deltaE, formatColor, parseColor } from "./color.mjs";
import { classify, familyKey, freeToName, googleCssUrl, onGoogleFonts } from "./fonts.mjs";
import { normalizeUrl } from "./templates.mjs";
import { buildTokens, textContrast, toCss, toTable } from "./tokens.mjs";
import { UsageError, loadSession, paths, readJson, writeJson } from "./session.mjs";

const KEYWORD = /^(sans-serif|serif|monospace|system-ui|cursive|fantasy|emoji|math|ui-sans-serif|ui-serif|ui-monospace|ui-rounded|-apple-system|BlinkMacSystemFont)$/i;

const same = (a, b) => {
  const x = parseColor(a), y = parseColor(b);
  return Boolean(x && y && Math.abs(x.a - y.a) <= 0.05 && deltaE(x, y) <= 2.5);
};

export function stateTokens(tokens, states) {
  const byName = (n) => tokens.colors.find((t) => t.name === n)?.value;
  const extra = [];
  const add = (name, value, role) => {
    const v = formatColor(parseColor(value));
    if (v && !extra.some((e) => e.name === name) && !tokens.colors.some((t) => t.name === name)) extra.push({ name, value: v, role, scope: "global", pages: [] });
  };
  for (const st of states) {
    const hover = st.hover || {};
    const focus = st.focus || {};
    if (st.kind === "button" && hover.backgroundColor && byName("--color-accent") && same(st.base.backgroundColor, byName("--color-accent"))) add("--color-accent-hover", hover.backgroundColor, "main accent on hover");
    if (st.kind === "link" && hover.color) add("--color-link-hover", hover.color, "link text on hover");
    // A focus ring the site styled: an outline of its own (Chrome's default ring is style "auto"
    // and is the browser's, not the site's) or a box shadow that appears on focus.
    const outlineStyle = focus.outlineStyle ?? st.base?.outlineStyle;
    const outlineWidth = parseFloat(focus.outlineWidth ?? st.base?.outlineWidth ?? "0");
    const outlined = focus.outlineColor && outlineStyle && !/^(none|auto)$/.test(outlineStyle) && outlineWidth > 0;
    const ring = outlined ? focus.outlineColor : focus.boxShadow && focus.boxShadow !== "none" ? (focus.boxShadow.match(/rgba?\([^)]*\)/) || [])[0] : null;
    if (ring) add("--color-focus", ring, "focus ring");
  }
  return extra;
}

// The font-family value written to tokens.css. A kept family keeps only the fallbacks that are
// free to name: a paid fallback ("Lato", "Proxima Nova") would put its name in the deliverables.
// A swapped one is the free family and the generic.
export function familyStack(stack, use, generic) {
  const out = use === stack[0] ? [stack[0], ...stack.slice(1).filter((f) => KEYWORD.test(f) || freeToName(f))] : [use, generic];
  if (!out.some((f) => KEYWORD.test(f))) out.push(generic);
  return out.map((f) => (KEYWORD.test(f) ? f : `"${f}"`)).join(", ");
}

const hashOf = (text) => createHash("sha256").update(text).digest("hex");

export async function runTokens(out, { offline = false, force = false } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  // tokens.css is the clone's own once written: a rerun would lose edits made to it since.
  const cssFile = join(P.root, "tokens.css");
  if (!force && existsSync(cssFile) && hashOf(readFileSync(cssFile)) !== readJson(P.tokens)?.cssHash) {
    throw new UsageError("tokens.css has changed since dc tokens wrote it, and running tokens again would overwrite those edits. Keep editing it by hand, or run tokens with --force to replace it (the edits are lost).");
  }
  const discovery = readJson(P.discovery);
  if (!discovery?.pages?.length) throw new Error("no discovery yet; run discover first");
  const scopePages = discovery.pages.map((p) => ({ id: p.id, stats: readJson(P.sampled(p.id), {}).stats }));
  const list = [];
  const states = [];
  const faces = [];
  const sourceProps = {};
  for (const pg of s.pages || []) {
    const ext = readJson(P.extract(pg.id));
    if (!ext || ext.problem) continue;
    const sampled = discovery.pages.find((p) => normalizeUrl(p.url) === normalizeUrl(pg.url));
    for (const w of [1440, 390]) if (ext.widths?.[w]?.stats) list.push({ id: sampled?.id ?? pg.id, stats: ext.widths[w].stats });
    states.push(...(ext.states || []));
    faces.push(...(ext.css?.fontFaces || []));
    for (const [name, defs] of Object.entries(ext.css?.props || {})) sourceProps[name] = ext.css.computed?.[name] || defs[0]?.value;
  }
  // Without an extraction yet, the chosen pages' discovery reading stands in.
  if (!list.length) for (const pg of s.pages || []) {
    const sp = discovery.pages.find((p) => normalizeUrl(p.url) === normalizeUrl(pg.url));
    if (sp) list.push(scopePages.find((x) => x.id === sp.id));
  }
  const tokens = buildTokens(list.length ? list : scopePages, { scopePages });
  tokens.colors.push(...stateTokens(tokens, states));

  // Fonts: keep a system, Google or open family; swap a paid or unknown one, named in the review.
  const fonts = [];
  for (const t of tokens.families) {
    const stack = t.value.split(",").map((x) => x.trim().replace(/^["']|["']$/g, ""));
    const generic = stack.find((x) => /^(sans-serif|serif|monospace|system-ui|cursive)$/i.test(x)) || "sans-serif";
    const srcs = faces.filter((f) => familyKey(f.family) === familyKey(stack[0])).map((f) => f.src + " " + (f.sheet || ""));
    const sys = classify(stack[0], { srcs });
    const onGoogle = sys.status === "system" || offline ? undefined : await onGoogleFonts(stack[0]);
    const c = classify(stack[0], { srcs, onGoogle, generic });
    fonts.push({ token: t.name, source: stack[0], generic, class: t.class, weights: t.weights?.length ? t.weights : tokens.weights.map((w) => Number(w.value)), ...c });
    t.value = familyStack(stack, c.use, generic);
    t.family = c.use;
  }
  // Each web font with the weights its text is set in (all weights of the families it stands for).
  const webFonts = [];
  for (const f of fonts.filter((x) => x.status === "google" || (x.status === "paid" || x.status === "unknown") && x.use !== x.source)) {
    const have = webFonts.find((w) => w.family === f.use);
    if (have) have.weights = [...new Set([...have.weights, ...f.weights])].sort((a, b) => a - b);
    else webFonts.push({ family: f.use, weights: [...f.weights] });
  }
  if (!offline) await checkWeights(webFonts);

  // The source's own custom properties: color values on none of the tokens are listed, so a
  // color used only off-screen (a hover, a dark section further on) isn't lost.
  const unusedColors = [...new Set(Object.values(sourceProps).map((v) => formatColor(parseColor(v))).filter(Boolean))]
    .filter((v) => !tokens.colors.some((t) => same(t.value, v)));

  const css = (webFonts.length ? `/* Fonts: ${googleCssUrl(webFonts)} */\n` : "") + toCss(tokens);
  writeJson(P.tokens, { at: new Date().toISOString(), tokens, fonts, webFonts, sourceProps, unusedColors, cssHash: hashOf(css) });
  writeJson(P.fonts, fonts);
  writeFileSync(cssFile, css);
  return { tokens, fonts, webFonts, unusedColors, contrast: textContrast(tokens) };
}

// Google answers a request for a weight a family doesn't have with an error for the whole
// stylesheet, so each family's weights are tried, and those it lacks are dropped.
async function checkWeights(webFonts) {
  const ok = async (f) => {
    try {
      return (await fetch(googleCssUrl([f]), { signal: AbortSignal.timeout(8000) })).ok;
    } catch {
      return undefined;
    }
  };
  for (const f of webFonts) {
    if (!f.weights.length || (await ok(f)) !== false) continue;
    const keep = [];
    for (const w of f.weights) if ((await ok({ family: f.family, weights: [w] })) !== false) keep.push(w);
    f.weights = keep.length ? keep : [400];
  }
}

export function summarize(r) {
  const lines = ["Tokens (written to tokens.css):", "", toTable(r.tokens), ""];
  lines.push("Fonts:");
  for (const f of r.fonts) {
    const swap = f.use !== f.source;
    lines.push(`  ${f.token}: ${swap ? `${f.source} → ${f.use}` : f.source} [${f.status}, ${f.class || "sans"}; weights ${(f.weights || []).join(", ") || "400"}] ${f.reason}${swap ? `. A swap: name both fonts to the user in chat ("${f.source} → ${f.use}"); never write the original's name into a deliverable` : ""}`);
  }
  if (r.webFonts.length) lines.push(`  load with: <link rel="stylesheet" href="${googleCssUrl(r.webFonts)}">`);
  if (r.unusedColors.length) lines.push("", `Colors in the source's custom properties but not on screen: ${r.unusedColors.join(", ")}`);
  if (r.contrast) lines.push("", `Body text on the background: contrast ${r.contrast}:1`);
  if (r.tokens.dropped.length) lines.push("", `Left out (used less often; write the value in place if a section needs one): ${r.tokens.dropped.map((d) => `${d.kind}${d.use ? ` (${d.use})` : ""} ${d.value}`).join(", ")}`);
  return lines.join("\n");
}
