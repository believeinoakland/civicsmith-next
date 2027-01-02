#!/usr/bin/env bash
# after-1434.sh: once Port's joint (1434) has merged, lands sm-b23-unfound
R=/tmp/claude-0/s/003111130468/scratchpad/p18/runs; cd /home/user/civicsmith-next
for i in $(seq 1 100); do r=$(gh api repos/believeinoakland/civicsmith-next/pulls/1434 --jq '"\(.merged) \(.state)"' 2>/dev/null)
case $r in "true "*) exec bash $R/land-unfound.sh;; "false closed") echo "1434 closed unmerged"; exit 1;; esac; sleep 60; done; echo "1434 not merged in 100 minutes"; exit 1
