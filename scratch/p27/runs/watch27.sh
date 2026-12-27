#!/usr/bin/env bash
# watch27.sh: ends, and prints it, when Port #26's list gains a line about its branches, or main merges something of ours
R=/tmp/claude-0/s/495645916203/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch27.seen
while :; do
  git fetch -q origin main claude/p26-scratch 2>/dev/null
  { git log --since='2026-12-27T07:18Z' --merges --first-parent --format='%s' origin/main | grep -E '#(1014|1028|1030|1032) |breach|norm-|case-' | sed 's/ from believeinoakland//'
    git show origin/claude/p26-scratch:scratch/p26/runs/todo-p26.md 2>/dev/null | tail -n +51 | cut -c1-1200; } | sort -u > $R/watch27.now
  n=$(grep -vxFf $R/watch27.seen $R/watch27.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch27.seen; exit 0; }
  sleep 60
done
