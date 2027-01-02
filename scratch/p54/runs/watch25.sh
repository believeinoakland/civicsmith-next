#!/usr/bin/env bash
# watch25.sh: ends, and prints it, when Port #24's list gains a line, or main merges what this one's order waits for
R=/tmp/claude-0/s/176718746820/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch25.seen
while :; do
  git fetch -q origin main claude/p24-scratch 2>/dev/null
  { git log --since='2026-12-27T01:40Z' --merges --first-parent --format='%s' origin/main | sed 's/ from believeinoakland//' | grep -E 'claude/(sm-b4-docket|sm-23-g|sm-b4-q2)'
    git show origin/claude/p24-scratch:scratch/p24/runs/todo-p24.md 2>/dev/null | tail -0 | grep -vF 'BOB asked that the rest' | cut -c1-1200; } | sort -u > $R/watch25.now
  n=$(grep -vxFf $R/watch25.seen $R/watch25.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch25.seen; exit 0; }
  sleep 120
done
