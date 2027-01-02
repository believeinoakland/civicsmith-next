#!/usr/bin/env bash
# watch29.sh: ends, and prints it, when Port #28's list gains a line about its branches, or main merges something of ours
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch29.seen
while :; do
  git fetch -q origin main claude/p28-scratch 2>/dev/null
  { git log --since='2026-12-27T12:55Z' --merges --first-parent --format='%s' origin/main | grep -E '#(1014|1088|1104) |breach|norm-|case-' | sed 's/ from believeinoakland//'
    git show origin/claude/p28-scratch:scratch/p28/runs/todo-p28.md 2>/dev/null | tail -n +54 | cut -c1-1200; } | sort -u > $R/watch29.now
  n=$(grep -vxFf $R/watch29.seen $R/watch29.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch29.seen; exit 0; }
  sleep 60
done
