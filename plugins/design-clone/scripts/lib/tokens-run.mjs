// The tokens step: every sampled page's styles (desktop, plus mobile for the chosen pages),
// merged and named by tokens.mjs; hover and focus colors from the link and button states;
// the source's own custom properties for comparison; and each font's license status with a
// free swap for any paid one. Writes reference/tokens.json and a draft tokens.css.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { deltaE, formatColor, parseColor } from "./color.mjs";
import { classify, familyKey, googleCssUrl, onGoogleFonts } from "./fonts.mjs";
import { normalizeUrl } from "./templates.mjs";
import { buildTokens, textContrast, toCss, toTable } from "./tokens.mjs";
import { loadSession, paths, readJson, writeJson } from "./session.mjs";

const KEYWORD = /^(sans-serif|serif|monospace|system-ui|cursive|fantasy|emoji|math|ui-sans-serif|ui-serif|ui-monospace|ui-rounded|-apple-system|BlinkMacSystemFont)$/i;

const same = (a, b) => {
  const x = parseColor(a), y = parseColor(b);
  return Boolean(x && y && Math.abs(x.a - y.a) <= 0.05 && deltaE(x, y) <= 2.5);
};

function stateTokens(tokens, states) {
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
    const ring = focus.outlineColor && focus.outlineStyle !== "none" ? focus.outlineColor : focus.boxShadow && focus.boxShadow !== "none" ? (focus.boxShadow.match(/rgba?\([^)]*\)/) || [])[0] : null;
    if (ring) add("--color-focus", ring, "focus ring");
  }
  return extra;
}

export async function runTokens(out, { offline = false } = {}) {
  const s = loadSession(out);
  const P = paths(out);
  const discovery = readJson(P.discovery);
  if (!discovery?.pages?.length) throw new Error("no discovery yet; run discover first");
  const list = discovery.pages.map((p) => ({ id: p.id, stats: readJson(P.sampled(p.id), {}).stats }));
  const states = [];
  const faces = [];
  const sourceProps = {};
  for (const pg of s.pages || []) {
    const ext = readJson(P.extract(pg.id));
    if (!ext || ext.problem) continue;
    const sampled = discovery.pages.find((p) => normalizeUrl(p.url) === normalizeUrl(pg.url));
    if (ext.widths?.[390]?.stats) list.push({ id: sampled?.id ?? pg.id, stats: ext.widths[390].stats });
    states.push(...(ext.states || []));
    faces.push(...(ext.css?.fontFaces || []));
    for (const [name, defs] of Object.entries(ext.css?.props || {})) sourceProps[name] = ext.css.computed?.[name] || defs[0]?.value;
  }
  const tokens = buildTokens(list);
  tokens.colors.push(...stateTokens(tokens, states));

  // Fonts: keep a system, Google or open family; swap a paid one, for the user to approve.
  const fonts = [];
  for (const t of tokens.families) {
    const stack = t.value.split(",").map((x) => x.trim().replace(/^["']|["']$/g, ""));
    const generic = stack.find((x) => /^(sans-serif|serif|monospace|system-ui|cursive)$/i.test(x)) || "sans-serif";
    const srcs = faces.filter((f) => familyKey(f.family) === familyKey(stack[0])).map((f) => f.src + " " + (f.sheet || ""));
    const sys = classify(stack[0], { srcs });
    const onGoogle = sys.status === "system" || offline ? undefined : await onGoogleFonts(stack[0]);
    const c = classify(stack[0], { srcs, onGoogle, generic });
    fonts.push({ token: t.name, source: stack[0], generic, ...c });
    const use = c.use === stack[0] ? stack : [c.use, generic];
    t.value = use.map((f) => (KEYWORD.test(f) ? f : `"${f}"`)).join(", ");
    t.family = c.use;
  }
  const webFonts = [...new Set(fonts.filter((f) => f.status === "google" || (f.status === "paid" || f.status === "unknown") && f.use !== f.source).map((f) => f.use))];

  // The source's own custom properties: color values on none of the tokens are listed, so a
  // color used only off-screen (a hover, a dark section further on) isn't lost.
  const unusedColors = [...new Set(Object.values(sourceProps).map((v) => formatColor(parseColor(v))).filter(Boolean))]
    .filter((v) => !tokens.colors.some((t) => same(t.value, v)));

  writeJson(P.tokens, { at: new Date().toISOString(), tokens, fonts, webFonts, sourceProps, unusedColors });
  writeJson(P.fonts, fonts);
  writeFileSync(join(P.root, "tokens.css"), (webFonts.length ? `/* Fonts: ${googleCssUrl(webFonts)} */\n` : "") + toCss(tokens));
  return { tokens, fonts, webFonts, unusedColors, contrast: textContrast(tokens) };
}

export function summarize(r) {
  const lines = ["Tokens (draft, written to tokens.css; the user approves before building):", "", toTable(r.tokens), ""];
  lines.push("Fonts:");
  for (const f of r.fonts) {
    lines.push(`  ${f.token}: ${f.source} -> ${f.use} [${f.status}] ${f.reason}${f.use !== f.source ? "  (a swap: needs the user's approval)" : ""}`);
  }
  if (r.webFonts.length) lines.push(`  load with: <link rel="stylesheet" href="${googleCssUrl(r.webFonts)}">`);
  if (r.unusedColors.length) lines.push("", `Colors in the source's custom properties but not on screen: ${r.unusedColors.join(", ")}`);
  if (r.contrast) lines.push("", `Body text on the background: contrast ${r.contrast}:1`);
  if (r.tokens.dropped.length) lines.push("", `Left out as rarely used: ${r.tokens.dropped.map((d) => `${d.kind} ${d.value}`).join(", ")}`);
  return lines.join("\n");
}
