#!/usr/bin/env bash
# on-main.sh <pr>[,<branch>]...: waits until each pull request, or some merged pull request of each branch, is merged; says MERGED for the first of them and ends
R=repos/believeinoakland/civicsmith-next
while :; do for x in "$@"; do
  case $x in claude/*) n=$(gh api "$R/pulls?state=closed&head=believeinoakland:$x" --jq '[.[]|select(.merged_at)]|.[0].number // ""' 2>/dev/null);; *) n=$(gh api "$R/pulls/$x" --jq 'if .merged then .number else "" end' 2>/dev/null);; esac
  [ -n "$n" ] && { echo "MERGED $x ($n)"; exit 0; }
done; sleep 180; done
