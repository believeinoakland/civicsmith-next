#!/usr/bin/env bash
# watch24.sh: ends, and prints it, when Port #23's list hands something over, or main merges a pull request that touches this session's order
R=/tmp/claude-0/s/536702997812/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch24.seen
while :; do
  git fetch -q origin main +claude/p23-scratch:refs/remotes/origin/claude/p23-scratch 2>/dev/null
  { git show origin/claude/p23-scratch:scratch/p23/runs/todo-p23.md | grep -iE '^- .*(HANDED OVER|MERGED|Port #24)'; git log --since='2026-12-26T21:00Z' --merges --first-parent --format='%s' origin/main | sed 's/ from believeinoakland//' | grep -E 'claude/(six|sm-22-m|sm-23|sm-b3-(y2|k|p1|kept2)|sm-b4)'; } | sort -u > $R/watch24.now
  n=$(grep -vxFf $R/watch24.seen $R/watch24.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch24.seen; exit 0; }
  sleep 120
done
