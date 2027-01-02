#!/usr/bin/env bash
# list.sh <worktree> <name> <file of packages>...: the one list, a group to a file, each suite once (pnpm check keeps the machine's turn). Each failure is told, and the next group goes on.
# Where main has moved by nothing but documents and tools/canon, the gate's false stop is passed by its own --behind-main (Arch #45, 1 January 2027, 18:54 UTC); by anything else it stops.
S=/tmp/claude-0/s/003111130468/scratchpad; cd "$1" || exit 1; n=$2; shift 2
for f in "$@"; do g=$(basename "$f" .txt); mapfile -t P < <(grep . "$f"); flag=()
  git fetch -q origin main; moved=$(git diff --name-only HEAD...origin/main); other=$(grep -vE '^(docs/|tools/canon/)' <<<"$moved" | grep .)
  [ -z "$other" ] || { echo "main has other changes:"; echo "$other" | head; }
  [ -n "$moved" ] && [ -z "$other" ] && { flag=(--behind-main); echo "$g: main moved by documents and tools/canon alone ($(wc -l <<<"$moved") files)"; }
  pnpm check "${flag[@]}" "${P[@]}" > $S/list-$n-$g.log 2>&1; echo "$g exit $? $(date -u +%H:%M)"; grep -E '✖|ran, |had passed|failed:|not ok|main.*has changed' $S/list-$n-$g.log | head -40; done
