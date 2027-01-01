#!/usr/bin/env bash
# ends when 850 has merged, closed, or its ci has failed (Port #20 owns it: only looked at)
r=repos/believeinoakland/civicsmith-next
while :; do
 read -r s m h < <(gh api $r/pulls/850 --jq '"\(.state) \(.merged) \(.head.sha)"' 2>/dev/null)
 [ "$m" = true ] && { echo "850 MERGED"; exit 0; }
 [ "${s:-open}" = closed ] && { echo "850 CLOSED"; exit 1; }
 c=$(gh api "$r/commits/${h:-x}/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
 [ "$c" = failure ] && [ "$h" != "${1:-}" ] && { echo "850 ci FAILED at $h"; exit 1; }
 sleep 60
done
