#!/usr/bin/env bash
# watch24.sh: ends, and prints it, when main merges a pull request of another session that this one's order waits for
R=/tmp/claude-0/s/536702997812/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch24.seen
while :; do
  git fetch -q origin main 2>/dev/null
  git log --since='2026-12-26T21:00Z' --merges --first-parent --format='%s' origin/main | sed 's/ from believeinoakland//' | grep -E 'claude/(sm-23-g|sm-b3-(k|p1|kept2|find|y2)|sm-b4)' | sort -u > $R/watch24.now
  n=$(grep -vxFf $R/watch24.seen $R/watch24.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch24.seen; exit 0; }
  sleep 120
done
