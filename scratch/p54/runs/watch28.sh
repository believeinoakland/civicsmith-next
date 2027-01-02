#!/usr/bin/env bash
# watch28.sh: ends, and prints it, when Port #27's list gains a line about its branches, or main merges something of ours
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch28.seen
while :; do
  git fetch -q origin main claude/p27-scratch 2>/dev/null
  { git log --since='2026-12-27T10:14Z' --merges --first-parent --format='%s' origin/main | grep -E '#(1014|1060|1065) |breach|norm-|case-' | sed 's/ from believeinoakland//'
    git show origin/claude/p27-scratch:scratch/p27/runs/todo-p27.md 2>/dev/null | tail -n +80 | cut -c1-1200; } | sort -u > $R/watch28.now
  n=$(grep -vxFf $R/watch28.seen $R/watch28.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch28.seen; exit 0; }
  sleep 60
done
