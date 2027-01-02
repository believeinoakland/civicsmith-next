#!/usr/bin/env bash
# behind6.sh <main chain's pr> <pr> [<ids>]: once the first is really merged, lands the second by land6.sh. If the first
# fails ci, conflicts, is closed or becomes a draft, it lands NOTHING and says "FIRST NOT READY": the session decides.
r=repos/believeinoakland/civicsmith-next; dir=$(dirname "$0"); first=$1; shift; bad=0
while :; do
  read -r merged state draft m sha < <(gh api $r/pulls/$first --jq '"\(.merged) \(.state) \(.draft) \(.mergeable_state) \(.head.sha)"' 2>/dev/null)
  [ "${merged:-}" = true ] && exec bash "$dir/land6.sh" "$@"
  c=$(gh api "$r/commits/${sha:-none}/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
  if [ "${state:-open}" = closed ] || [ "${draft:-}" = true ] || [ "${m:-}" = dirty ] || [[ $c =~ ^(failure|cancelled|timed_out)$ ]]; then bad=$((bad+1)); else bad=0; fi
  [ $bad -ge 3 ] && { echo "FIRST NOT READY $first (${state:-} draft=${draft:-} ${m:-} ci=$c): $1 not landed"; exit 1; }
  sleep 60
done
