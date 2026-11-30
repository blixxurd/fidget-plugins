// Where a run stands, worked out from what is on disk, so a run that was interrupted or
// compacted picks up exactly where it stopped (dc next), and the one review at the end (dc
// review): every page and section's scores and what still differs, the token and font
// decisions, what was hidden, skipped or left as a placeholder, and the scan.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PASS, pageLine, staleWidths } from "./check.mjs";
import { pagesLeft } from "./extract.mjs";
import { formatFindings } from "./scan.mjs";
import { loadSession, paths, readJson, runLogEntries, updateSession } from "./session.mjs";

// A chosen page the run leaves out, and why: one that stopped at the source, or that the
// scripts couldn't read, during extraction (its extract.json records the problem), or one
// left out with dc skip --page. Null for a page the run builds.
export function leftOut(s, ext, pg) {
  if (ext?.problem) return { kind: ext.problem.kind === "read-error" ? "not read" : "stopped", reason: ext.problem.reason };
  const sk = s.skippedPages?.[pg.id];
  return sk ? { kind: "skipped", reason: sk.reason } : null;
}

// The pages the run builds and checks: the chosen ones not left out.
export function keptPages(out, s) {
  const P = paths(out);
  return (s.pages || []).filter((pg) => !leftOut(s, readJson(P.extract(pg.id)), pg));
}

// Each chosen page's sections and where each one stands: pass, moved on (out of rounds),
// skipped, hidden, unbuilt, or still being worked on.
export function sectionStates(out) {
  const s = loadSession(out);
  const P = paths(out);
  const rows = [];
  for (const pg of s.pages || []) {
    const ext = readJson(P.extract(pg.id));
    if (!ext || leftOut(s, ext, pg)) continue;
    const c = readJson(P.checks(pg.id), {});
    for (const sec of ext.widths?.[1440]?.sections || []) {
      const skipped = s.skipped?.[pg.id]?.[sec.name];
      const rounds = s.rounds?.[pg.id]?.[sec.name] || 0;
      const per = Object.fromEntries(Object.entries(c.widths || {}).map(([w, e]) => [w, e.sections?.[sec.name]]));
      const shown = Object.values(per).filter((x) => x && !x.hidden && !x.skipped);
      // Widths with no check of this section since it last changed (or none at all).
      const behind = staleWidths(c, ext, sec.name);
      let state;
      if (skipped) state = "skipped";
      else if (Object.values(per).length && Object.values(per).every((x) => x?.hidden)) state = "hidden";
      else if (!shown.length || shown.some((x) => x.unbuilt)) state = rounds >= PASS.rounds ? "moved on" : rounds ? "in progress" : "unbuilt";
      else if (behind.length) state = "in progress";
      else if (shown.every((x) => x.pass)) state = "pass";
      else if (rounds >= PASS.rounds) state = "moved on";
      else state = "in progress";
      rows.push({ page: pg.id, section: sec.name, state, rounds, per, skipped, behind });
    }
  }
  return rows;
}

const cmd = (name, out, rest = "") => `dc ${name} ${out}${rest ? " " + rest : ""}`;

// The steps of a run, each done or not, and the next command.
export function next(out) {
  const s = loadSession(out);
  const P = paths(out);
  const steps = [];
  const step = (name, done, nextCmd, note = "") => steps.push({ name, done, next: nextCmd, note });
  const discovered = existsSync(P.discovery);
  step("discover", discovered, cmd("discover", out));
  step("choose", Boolean(s.pages?.length), cmd("choose", out, `--size ${s.plan?.size || "small"}`));
  const left = s.pages?.length ? pagesLeft(out) : [];
  const gone = (s.pages || []).map((pg) => [pg, leftOut(s, readJson(P.extract(pg.id)), pg)]).filter(([, g]) => g);
  const goneNote = gone.length ? `left out: ${gone.map(([pg, g]) => `${pg.id} (${g.kind})`).join(", ")}; the review says why` : "";
  step("extract", Boolean(s.pages?.length) && !left.length, cmd("extract", out), [left.length ? `${left.length} page${left.length === 1 ? "" : "s"} left: ${left.map((p) => p.id).join(", ")}` : "", goneNote].filter(Boolean).join("; "));
  step("tokens", existsSync(join(P.root, "tokens.css")) && existsSync(P.tokens), cmd("tokens", out));
  step("style guide (token part)", existsSync(join(P.root, "style-guide.html")), cmd("styleguide", out));
  if (/^react/i.test(s.stack || "")) step("dev server", Boolean(s.cloneUrl), cmd("dev", out));
  const rows = s.pages?.length ? sectionStates(out) : [];
  const open = rows.filter((r) => r.state === "unbuilt" || r.state === "in progress");
  const first = open[0];
  step("build and self-check every section", rows.length > 0 && !open.length, first ? cmd("check", out, `--page ${first.page} --section ${first.section}`) : cmd("check", out), first ? `next: ${first.page} ${first.section} (${first.state}${first.rounds ? `, round ${first.rounds} of ${PASS.rounds}` : ""}${first.rounds && first.behind?.length ? `; not checked at ${first.behind.map((w) => `${w}px`).join(" and ")} since it last changed` : ""}); ${open.length} section${open.length === 1 ? "" : "s"} open` : "");
  const kept = s.pages?.length ? keptPages(out, s) : [];
  const unchecked = kept.find((pg) => !readJson(P.checks(pg.id))?.widths || readJson(P.checks(pg.id))?.section);
  step("whole-page checks", rows.length > 0 && !open.length && !unchecked, cmd("check", out, `--page ${(unchecked || kept[0])?.id || "<id>"}`));
  step("review shown to the user", Boolean(s.reviewedAt), cmd("review", out));
  step("finish", Boolean(s.finishedAt), cmd("finish", out), "after the user is happy with the review and any feedback rounds");
  const todo = steps.find((x) => !x.done);
  const lines = [`progress of ${out} (${s.url}, stack ${s.stack})`];
  for (const x of steps) lines.push(`  [${x.done ? "x" : " "}] ${x.name}${x.note ? `: ${x.note}` : ""}`);
  const log = runLogEntries(out);
  if (log.length) {
    lines.push(`run log (${log.length} stop${log.length === 1 ? "" : "s"}, errors and failed commands; the latest ${Math.min(log.length, 6)}, every one in dc review):`);
    for (const e of log.slice(-6)) lines.push(`  ${e.replace(/\n/g, "\n  ")}`);
  }
  lines.push(todo ? `next: ${todo.next}` : "next: nothing; the clone is finished");
  return { steps, next: todo?.next ?? null, text: lines.join("\n") };
}

// The one review at the end of the run.
export async function review(out) {
  const { scan } = await import("./check.mjs");
  const s = loadSession(out);
  const P = paths(out);
  const lines = [`Review of ${out}`];
  const rows = sectionStates(out);
  lines.push("", "Pages and sections (layout score at 1440 / 390; the bar is " + `${PASS.layout}%, height within ${Math.round(PASS.heightPct * 100)}%, at most ${PASS.differences} measured differences):`);
  for (const pg of s.pages || []) {
    const ext = readJson(P.extract(pg.id));
    if (s.skippedPages?.[pg.id] && !ext?.problem) {
      lines.push(`  ${pg.id}: LEFT OUT, ${s.skippedPages[pg.id].reason}; not built`);
      continue;
    }
    if (!ext) {
      lines.push(`  ${pg.id}: not extracted`);
      continue;
    }
    if (ext.problem) {
      lines.push(ext.problem.kind === "read-error" ? `  ${pg.id}: NOT READ, ${ext.problem.reason}; not built. Tell the user: the scripts failed on this page` : `  ${pg.id}: STOPPED at the source, ${ext.problem.reason}; not built`);
      continue;
    }
    const c = readJson(P.checks(pg.id), {});
    const whole = Object.entries(c.widths || {}).map(([w, e]) => `${w}px ${pageLine(e)}`).join("; ");
    lines.push(`  ${pg.id} (${pg.clonePath}): ${whole || "never checked"}`);
    for (const r of rows.filter((x) => x.page === pg.id)) {
      const scores = ["1440", "390"].map((w) => {
        const x = r.per[w];
        return !x ? "-" : x.hidden ? "hidden" : x.skipped ? "skipped" : x.unbuilt ? "unbuilt" : x.missing ? "MISSING" : `${x.layout ?? x.coarse}%`;
      }).join(" / ");
      const label = { pass: "pass", "moved on": Object.values(r.per).some((x) => x?.unbuilt) ? `NOT BUILT after ${r.rounds} rounds` : `below the bar after ${r.rounds} rounds`, skipped: `skipped: ${r.skipped?.reason}`, hidden: "hidden at both widths", unbuilt: "NOT BUILT", "in progress": r.rounds && r.behind?.length ? `not finished: not checked at ${r.behind.map((w) => `${w}px`).join(" and ")} since it last changed` : "not finished" }[r.state];
      lines.push(`    ${r.section}: ${scores}, ${label}`);
      if (r.state !== "pass" && r.state !== "skipped" && r.state !== "hidden") {
        for (const [w, x] of Object.entries(r.per)) for (const d of (x?.differences || []).slice(0, 4)) lines.push(`      ${w}px: ${d}`);
      }
    }
  }
  const t = readJson(P.tokens);
  if (t) {
    lines.push("", `Tokens: ${t.tokens.colors.length} colors, ${t.tokens.fontSizes.length} type sizes, ${t.tokens.spacing.length} spaces, ${t.tokens.radii.length} radii, in tokens.css.`);
    const swaps = (t.fonts || []).filter((f) => f.use !== f.source);
    for (const f of t.fonts || []) lines.push(`  font ${f.token}: ${f.use !== f.source ? `${f.source} → ${f.use}` : f.source} (${f.reason})`);
    if (swaps.length) lines.push("  Say these font swaps in the chat only; the original names never go into a file.");
    if (t.tokens.dropped?.length) lines.push(`  left out of the tokens: ${t.tokens.dropped.length} values used less often`);
  }
  lines.push("", "Hidden, skipped or left as a placeholder:");
  let any = false;
  for (const pg of s.pages || []) {
    const ext = readJson(P.extract(pg.id));
    if (!ext?.widths) continue;
    for (const [w, d] of Object.entries(ext.widths)) {
      const kinds = {};
      for (const h of d.hidden || []) kinds[h.reason] = (kinds[h.reason] || 0) + 1;
      if (Object.keys(kinds).length) {
        any = true;
        lines.push(`  ${pg.id} ${w}px hidden for the screenshots: ${Object.entries(kinds).map(([k, n]) => `${n} ${k}`).join(", ")}`);
      }
      for (const b of d.blanks || []) {
        any = true;
        lines.push(`  ${pg.id} ${w}px: ${b.h}px blank at y ${b.y}${b.section ? ` in ${b.section}` : ""}${b.embed ? " (an embed that didn't load)" : ""}: a plain box of that size`);
      }
      for (const u of d.unseen || []) {
        any = true;
        lines.push(`  ${pg.id} ${w}px: a row of ${u.count} pictures in ${u.section} that the screenshot never showed (a carousel or lazy loading): placeholder boxes`);
      }
      const generic = Object.values(d.social || {}).flat().filter((l) => l.standard === false);
      if (generic.length) {
        any = true;
        lines.push(`  ${pg.id} ${w}px: ${generic.length} social link${generic.length === 1 ? "" : "s"} with no standard icon, given the generic one`);
      }
    }
    for (const [name, x] of Object.entries(s.skipped?.[pg.id] || {})) {
      any = true;
      lines.push(`  ${pg.id} ${name}: skipped, ${x.reason}`);
    }
  }
  if (!any) lines.push("  nothing");
  const findings = scan(out);
  lines.push("", formatFindings(findings));
  if (findings.length) lines.push("  Fix the real ones. List any you think are wrong for the user with the command that would waive each: dc allow <out> --kind <kind> --match \"<match>\" --reason \"<why>\". Only the user decides; a brand name, the domain or a link into reference/ can't be waived.");
  const log = runLogEntries(out);
  lines.push("", log.length ? `Stops, errors and failed commands (${log.length}; tell the user each, the command and its message):` : "Stops, errors and failed commands: none");
  for (const e of log.slice(-40)) lines.push(`  ${e.replace(/\n/g, "\n  ")}`);
  if (log.length > 40) lines.push(`  and ${log.length - 40} earlier ones`);
  const notes = join(P.root, "NOTES.md");
  if (existsSync(notes) && /## Run log/.test(readFileSync(notes, "utf8"))) lines.push("", "NOTES.md has the run log: the decisions made along the way.");
  lines.push("", "Changes: send them as /design-clone:revise <what to change>, which needs no permission. A plain message works too, but Claude Code then asks once to allow the revise skill (\"don't ask again\" remembers it, or add Skill(design-clone:revise) to the allow rules in settings).");
  updateSession(out, (f) => void (f.reviewedAt = new Date().toISOString()));
  return lines.join("\n");
}
