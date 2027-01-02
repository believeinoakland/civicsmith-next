#!/usr/bin/env bash
# watch22.sh: ends, and prints it, when Port #22's list says a branch is HANDED OVER, or main merges a pull request, that watch22.seen lacks
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch22.seen
while :; do
  git fetch -q origin main +claude/p22-scratch:refs/remotes/origin/claude/p22-scratch 2>/dev/null
  { git show origin/claude/p22-scratch:scratch/p22/runs/todo-p22.md | grep -i 'HANDED OVER' ; git log --since='2026-12-26T17:20Z' --merges --first-parent --format='%s' origin/main | sed 's/ from believeinoakland//' | grep -E 'claude/(w1|six|dt|sm-22-[klm]|sm-b2-foia)'; } | sort -u > $R/watch22.now
  n=$(grep -vxFf $R/watch22.seen $R/watch22.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch22.seen; exit 0; }
  sleep 120
done
