---
name: revise
description: Continues a design-clone run in a later turn, when the user gives feedback on a clone the clone skill built in this conversation, so the run's commands and edits in the output folder are pre-approved again for that turn.
when_to_use: Only inside a design-clone run, at the start of a turn where the user answers the clone's review with changes they want, or asks to finish. Not for starting a clone; that is the clone skill.
argument-hint: "[output folder] [what to change]"
allowed-tools:
  - Edit(clone-*/**)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" help)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" help *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" guide)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" guide *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" suggest-out *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" init *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" discover *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" choose *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" extract *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" tokens *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" styleguide *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" dev *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" serve *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" check *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" scan *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" where *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" info *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" pixel *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" measure *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" shot *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" filler *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" skip *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" next *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" review *)
  - Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" finish *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs help)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs help *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs guide)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs guide *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs suggest-out *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs init *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs discover *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs choose *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs extract *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs tokens *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs styleguide *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs dev *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs serve *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs check *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs scan *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs where *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs info *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs pixel *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs measure *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs shot *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs filler *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs skip *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs next *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs review *)
  - Bash(node ${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs finish *)
---

# Revise a clone

The feedback: $ARGUMENTS

Carry on the design-clone run in the output folder named above, under the clone skill's rules,
which are still in this conversation: all of its hard rules hold, and you ask nothing more
unless the feedback leaves something open. `dc <command> …` is the same full command line,
run as its own Bash call:

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/dc.mjs" <command> <out> [options] --data "${CLAUDE_PLUGIN_DATA}"
```

1. If you have lost track of the run, `dc next <out>` says where it stands, with the latest
   stops, errors and failed commands; never look for them under `~/.claude`. If the compare
   page is down, `dc serve <out> --detach`; for the react stack, `dc dev <out>`.
2. Make the changes the user asked for. Self-check every section you touched with
   `dc check <out> --page <id> --section <name>`, at both widths, until it passes or says to
   move on. A page the user wants left out: `dc skip <out> --page <id> --reason "<why>"`.
3. Report the new scores at both widths and what still differs. If the user is happy, run
   `dc finish <out>` and follow the clone skill's last step.

If the user asks to waive a scanner finding, they run or approve `dc allow` themselves; it is
not pre-approved.
