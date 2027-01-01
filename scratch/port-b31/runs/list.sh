#!/usr/bin/env bash
# list.sh <worktree> <name> <file of packages>...: the one list, a group to a file, each suite once (pnpm check keeps the machine's turn). Stops for nothing: each failure is told.
S=/tmp/claude-0/s/533151957361/scratchpad; cd "$1" || exit 1; n=$2; shift 2
for f in "$@"; do g=$(basename "$f" .txt); mapfile -t P < <(grep . "$f"); pnpm check "${P[@]}" > $S/list-$n-$g.log 2>&1; echo "$g exit $? $(date -u +%H:%M)"; grep -E '✖|ran, |had passed|failed:|not ok' $S/list-$n-$g.log | head -40; done
