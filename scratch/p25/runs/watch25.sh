#!/usr/bin/env bash
# watch25.sh: ends, and prints it, when main merges a pull request of another session that this one's order waits for
R=/tmp/claude-0/s/434858177031/scratchpad/p18/runs; cd /home/user/civicsmith-next; touch $R/watch25.seen
while :; do
  git fetch -q origin main 2>/dev/null
  git log --since='2026-12-27T01:50Z' --merges --first-parent --format='%s' origin/main | sed 's/ from believeinoakland//' | grep -E 'claude/(sm-23-g|sm-b4-docket|sm-b4-heads|ui-home|ui-case|ui-ai-panel)' | sort -u > $R/watch25.now
  n=$(grep -vxFf $R/watch25.seen $R/watch25.now); [ -n "$n" ] && { echo "$n"; echo "$n" >> $R/watch25.seen; exit 0; }
  sleep 120
done
