#!/bin/sh
# Refuses a commit whose first line is not  type(scope): subject  where the scope is a folder
# under plugins/ or "repo", and a folder-scoped commit changes nothing outside its folder.
# This file is the one home for that rule; the commit-msg hook and CI both run it.
# Run from the repo root: $1 is the message file, and the commit's changed paths come on stdin,
# both ends of a move included (git's --no-renames).
paths=$(cat)
subject=$(sed -n '1p' "$1")
types='feat|fix|docs|refactor|test|perf|build|ci|chore|style|revert'
# A revert or a reapply passes when the subject it quotes does, and git's own merge subjects pass.
checked=$subject
case $checked in
  'Revert "'*'"') checked=${checked#'Revert "'}; checked=${checked%'"'} ;;
  'Reapply "'*'"') checked=${checked#'Reapply "'}; checked=${checked%'"'} ;;
esac
case $checked in
  "Merge branch '"* | "Merge branches '"* | "Merge remote-tracking branch '"* | "Merge remote-tracking branches '"* | \
  "Merge tag '"* | "Merge tags '"* | "Merge commit '"* | "Merge commits '"*) exit 0 ;;
esac

refuse() {
  printf 'commit-msg: %s\n  the first line must read  type(scope): subject\n  types: %s\n  scope: a folder under plugins/, or repo for anything else\n  got:   %s\n' \
    "$1" "$(printf '%s' "$types" | tr '|' ' ')" "$subject" >&2
  exit 1
}

scope=$(printf '%s\n' "$checked" | sed -nE "s/^($types)\(([a-z0-9-]+)\)!?: [^ ].*/\2/p")
[ -n "$scope" ] || refuse 'not a Conventional Commit with a scope.'
[ "$scope" = repo ] && exit 0
if [ ! -d "plugins/$scope" ] && ! printf '%s\n' "$paths" | grep -q "^plugins/$scope/"; then
  refuse "\"$scope\" is not a folder under plugins/."
fi
outside=$(printf '%s\n' "$paths" | grep -v -e '^$' -e "^plugins/$scope/")
if [ -n "$outside" ]; then
  refuse "a ($scope) commit changes files outside plugins/$scope/: $(printf '%s' "$outside" | tr '\n' ' ')
  Split it, one plugin per commit, or use the repo scope for a change across the repo."
fi
exit 0
