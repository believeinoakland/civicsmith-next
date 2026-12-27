#!/usr/bin/env bash
# yield6.sh <main chain's pr> <pr> [<ids>]: lets a pull request of the main chain that is on its way in go first:
# waits until it is merged or closed, or its ci has failed or it conflicts, then lands ours by land6.sh
r=repos/believeinoakland/civicsmith-next
while :; do
  read -r done sha m < <(gh api $r/pulls/$1 --jq '"\(.merged or (.state=="closed") or .draft) \(.head.sha) \(.mergeable_state)"' 2>/dev/null)
  [ "${done:-}" = true ] || [ "${m:-}" = dirty ] && break
  c=$(gh api "$r/commits/${sha:-none}/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
  case $c in failure|cancelled|timed_out) break;; esac
  sleep 60
done
shift; exec bash "$(dirname "$0")/land6.sh" "$@"
