// Where a word or phrase comes from in the source: each place it appears in the text, markup
// and CSS extraction kept for the pages read, with a little context. For a scan finding the
// agent thinks is wrong ("Showcase" as a proper name), so it can see how the site uses the
// word without searching reference/ itself.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { paths } from "./session.mjs";

const CONTEXT = 70;
const PER_FILE = 3;
const MAX = 30;

const flat = (s) => s.replace(/\s+/g, " ");

function hitsIn(text, needle) {
  const t = flat(text);
  const low = t.toLowerCase();
  const out = [];
  let at = low.indexOf(needle);
  while (at >= 0 && out.length < PER_FILE) {
    const a = Math.max(0, at - CONTEXT), b = Math.min(t.length, at + needle.length + CONTEXT);
    out.push(`${a > 0 ? "…" : ""}${t.slice(a, at)}[${t.slice(at, at + needle.length)}]${t.slice(at + needle.length, b)}${b < t.length ? "…" : ""}`);
    at = low.indexOf(needle, at + needle.length);
  }
  let count = 0;
  for (let i = low.indexOf(needle); i >= 0; i = low.indexOf(needle, i + needle.length)) count++;
  return { out, count };
}

// where(out, text) -> { lines, found }
export function where(out, text) {
  const needle = flat(String(text || "")).trim().toLowerCase();
  if (needle.length < 2) return { lines: ["give the word or phrase to look for (two characters or more)"], found: 0 };
  const P = paths(out);
  const pagesDir = join(P.ref, "pages");
  const lines = [];
  let found = 0;
  const ids = existsSync(pagesDir) ? readdirSync(pagesDir).filter((d) => existsSync(join(pagesDir, d, "extract.json")) || existsSync(P.sourceText(d))) : [];
  for (const id of ids) {
    const files = [["text", P.sourceText(id)], ["markup", P.sourceHtml(id)]];
    if (existsSync(P.sourceCss(id))) for (const f of readdirSync(P.sourceCss(id)).sort()) files.push([`css ${f}`, join(P.sourceCss(id), f)]);
    for (const [kind, file] of files) {
      if (!existsSync(file) || found >= MAX) continue;
      const { out: hits, count } = hitsIn(readFileSync(file, "utf8"), needle);
      if (!count) continue;
      found += count;
      lines.push(`${id}, ${kind}: ${count} time${count === 1 ? "" : "s"}`);
      for (const h of hits) lines.push(`  ${h}`);
    }
  }
  if (!found) lines.push(`"${text}" is not in the text, markup or CSS kept from the pages read`);
  return { lines, found };
}
