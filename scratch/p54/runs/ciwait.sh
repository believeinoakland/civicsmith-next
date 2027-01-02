#!/usr/bin/env bash
# ciwait.sh <pr>: ends when ci of the pull request's present head has a conclusion; merges nothing
r=repos/believeinoakland/civicsmith-next
while :; do s=$(gh api $r/pulls/$1 --jq .head.sha 2>/dev/null); c=$(gh api "$r/commits/$s/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null); [ -n "$c" ] && { echo "$1 ${s:0:9} ci: $c"; exit 0; }; sleep 60; done
