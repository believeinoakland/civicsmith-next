#!/usr/bin/env bash
# list.sh <worktree> <name> <file of packages>: the one list, in three parts, each suite once (pnpm check keeps the machine's turn, so the parts wait for one another)
S=/tmp/claude-0/s/533151957361/scratchpad; cd "$1" || exit 1; mapfile -t P < <(grep . "$3"); n=$(( (${#P[@]} + 2) / 3 ))
for i in 0 1 2; do pnpm check "${P[@]:i*n:n}" > $S/list-$2-$i.log 2>&1; echo "part $i exit $?"; grep -E '✖|ran, |had passed|failed:|not ok' $S/list-$2-$i.log | head -40; done
