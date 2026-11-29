#!/bin/sh
# Reads changed paths on stdin, one per line, and prints which plugin folders to check:
# "all" when any path is outside plugins/, otherwise the touched folders that still exist,
# space-separated (an empty line when there are none). Run it from the repo root.
# The commit gate and CI both call it, so this is the one home for that rule.
all=no
folders=""
while IFS= read -r path; do
  [ -z "$path" ] && continue
  case $path in
    plugins/*/*) f=${path#plugins/}; folders="$folders ${f%%/*}" ;;
    *) all=yes ;;
  esac
done
if [ "$all" = yes ]; then
  echo all
  exit 0
fi
out=""
# Folder names are lowercase-kebab (check-convention.mjs), so splitting on spaces is safe.
for f in $(printf '%s\n' $folders | sort -u); do
  [ -d "plugins/$f" ] && out="${out:+$out }$f"
done
echo "$out"
