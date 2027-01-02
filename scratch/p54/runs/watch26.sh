#!/usr/bin/env bash
# watch26.sh: ends, and prints it, when Port #25's list gains a line, or main merges something
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch26.seen
while :; do
  git fetch -q origin main claude/p25-scratch 2>/dev/null
  { git log --since='2026-12-27T05:22Z' --merges --first-parent --format='%s' origin/main | grep -E '#(998|1013|1014) |determinations|breach|case-checks|item-995' | sed 's/ from believeinoakland//'
    git show origin/claude/p25-scratch:scratch/p25/runs/todo-p25.md 2>/dev/null | tail -n +81 | grep -E 'MERGED|HANDED|BOB|STOP|ORDER' | cut -c1-900; } | sort -u > $R/watch26.now
  n=$(grep -vxFf $R/watch26.seen $R/watch26.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch26.seen; exit 0; }
  sleep 60
done
