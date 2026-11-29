#!/bin/sh
# Proves the repo's own scripts. Silent when every case passes; each failure names its case.
set -u
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fails=0
fail() { echo "test-repo: FAIL: $1" >&2; fails=$((fails + 1)); }

# --- check-convention.mjs ---------------------------------------------------------------
# good <parent> <folder> <plugin.json name>: makes a folder that meets the contract.
good() {
  d=$1/$2
  mkdir -p "$d/.claude-plugin"
  printf '# x\n/plugin marketplace add https://fidget.io/marketplace.json\n' > "$d/README.md"
  : > "$d/AGENTS.md"
  : > "$d/LICENSE"
  printf 'check:\n\ttrue\n' > "$d/Makefile"
  printf '{"name":"%s","version":"1.0.0","author":{"name":"x"},"license":"MIT","homepage":"https://github.com/blixxurd/fidget-plugins/tree/main/plugins/%s","repository":"https://github.com/blixxurd/fidget-plugins"}\n' \
    "$3" "$2" > "$d/.claude-plugin/plugin.json"
}
conv() { node "$here/scripts/check-convention.mjs" "$@" 2>/dev/null; }
good "$tmp/c" ok ok
conv "$tmp/c/ok" || fail "a folder that meets the contract is refused"
good "$tmp/c" autonomous-developer dev
conv "$tmp/c/autonomous-developer" || fail "autonomous-developer with plugin name dev is refused"
# refused <case> <change>: a good folder, changed as given, must be refused.
refused() {
  rm -rf "$tmp/r"
  good "$tmp/r" p p
  (cd "$tmp/r/p" && eval "$2")
  if conv "$tmp/r/p"; then fail "not refused: $1"; fi
}
refused "a CLAUDE.md" ': > CLAUDE.md'
refused "a .github folder" 'mkdir .github'
refused "a marketplace.json" ': > .claude-plugin/marketplace.json'
refused "no AGENTS.md" 'rm AGENTS.md'
refused "no LICENSE" 'rm LICENSE'
refused "no check target" 'printf "test:\n\ttrue\n" > Makefile'
refused "no install lines" 'echo "# x" > README.md'
refused "a homepage for another folder" 'sed -i.bak "s#plugins/p#plugins/q#" .claude-plugin/plugin.json'
refused "a version that is not semver" 'sed -i.bak "s#1.0.0#1.0#" .claude-plugin/plugin.json'
refused "a name unlike the folder" 'sed -i.bak "s#\"name\":\"p\"#\"name\":\"q\"#" .claude-plugin/plugin.json'
refused "a manifest that is not JSON" 'echo "{" > .claude-plugin/plugin.json'
mkdir -p "$tmp/c/Bad_Name"
if conv "$tmp/c/Bad_Name"; then fail "not refused: a folder name that is not kebab-case"; fi

# --- plugins-touched.sh -----------------------------------------------------------------
mkdir -p "$tmp/t/plugins/a" "$tmp/t/plugins/b"
touched() { (cd "$tmp/t" && printf "$1" | sh "$here/scripts/plugins-touched.sh"); }
[ "$(touched 'plugins/b/z\nplugins/a/x\nplugins/a/y\n')" = "a b" ] || fail "two touched folders, each once"
[ "$(touched 'plugins/a/x\nREADME.md\n')" = all ] || fail "a path outside plugins/ means all"
[ "$(touched 'plugins/gone/x\n')" = "" ] || fail "a deleted folder is not checked"
[ "$(touched '')" = "" ] || fail "nothing staged checks nothing"

# --- scripts/check-commit.sh ------------------------------------------------------------
# rule <subject> <paths, \n-separated>: the commit rule on a message and the commit's paths.
rule() { (cd "$tmp/t" && printf '%s\n' "$1" > "$tmp/m" && printf "$2" | sh "$here/scripts/check-commit.sh" "$tmp/m" 2>/dev/null); }
rule 'feat(a): add a thing' 'plugins/a/x\n' || fail "a folder scope on its own folder"
rule 'chore(repo): tidy' 'README.md\n' || fail "the repo scope"
rule 'chore(repo): across' 'README.md\nplugins/a/x\nplugins/b/y\n' || fail "the repo scope across folders"
rule "Merge branch 'x'" 'plugins/a/x\nplugins/b/y\n' || fail "a merge subject"
rule 'Revert "fix(a): undo"' 'plugins/a/x\n' || fail "a revert of a good subject"
rule 'feat(new): add it' 'plugins/new/f\n' || fail "a scope named only by the commit's paths"
if rule 'feat: no scope' 'plugins/a/x\n'; then fail "not refused: no scope"; fi
if rule 'feat(zzz): x' ''; then fail "not refused: a scope that is no folder"; fi
if rule 'update stuff' 'plugins/a/x\n'; then fail "not refused: not a Conventional Commit"; fi
if rule 'fix(a): x' 'plugins/a/x\nplugins/b/f\n'; then fail "not refused: a folder scope changing another folder"; fi
if rule 'fix(a): x' 'plugins/a/x\nREADME.md\n'; then fail "not refused: a folder scope changing the root"; fi

# --- .githooks/commit-msg, wired to the staged paths --------------------------------------
# A move between folders must count as touching both; git lists only the new path unless told not to.
(cd "$tmp/t" && git init -q && echo 1 > plugins/a/moved && git add plugins/a/moved \
  && git -c user.name=t -c user.email= commit -q --no-verify -m init && git mv plugins/a/moved plugins/b/moved)
mkdir -p "$tmp/t/scripts" && cp "$here/scripts/check-commit.sh" "$tmp/t/scripts/"
hook() { (cd "$tmp/t" && printf '%s\n' "$1" > "$tmp/m" && sh "$here/.githooks/commit-msg" "$tmp/m" 2>/dev/null); }
if hook 'fix(b): move it here'; then fail "not refused: a move from plugins/a into plugins/b scoped (b)"; fi
hook 'chore(repo): move it' || fail "a move between folders scoped (repo)"

[ "$fails" -eq 0 ] || exit 1
