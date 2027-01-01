#!/usr/bin/env bash
# watch-merged.sh <pr>: says when a pull request is merged or closed or its ci has failed; lands nothing
r=repos/believeinoakland/civicsmith-next
while :; do
 read -r m s sha < <(gh api $r/pulls/$1 --jq '"\(.merged) \(.state) \(.head.sha)"' 2>/dev/null)
 [ "$m" = true ] && { echo "MERGED $1"; exit; }; [ "$s" = closed ] && { echo "CLOSED $1"; exit; }
 c=$(gh api "$r/commits/$sha/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
 [ "$c" = failure ] && { echo "CI FAILED $1 $sha"; exit 1; }
 [ "$c" = success ] && { n=$((${n:-0}+1)); [ $n -ge 10 ] && { echo "GREEN BUT NOT MERGED $1 $sha"; exit 1; }; }
 sleep 60
done
