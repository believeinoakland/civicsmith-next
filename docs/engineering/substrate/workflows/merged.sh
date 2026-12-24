#!/usr/bin/env bash
# Waits for a pull request in a shell, so that no worker has to: bash merged.sh <pull request> [<notice id>,...]
# Merges it once `ci` has passed, if auto-merge hasn't, then closes the notices named. The last line says what came of it:
# MERGED (exit 0), or CI FAILED, CONFLICT or CLOSED (exit 1), for which README.md, "Waiting", says what to start.
set -uo pipefail
pr=$1 notices=${2:-}
repo=repos/believeinoakland/civicsmith-next
cd "$(dirname "$0")/../../../.." || exit 2
while :; do
  read -r state merged mergeable sha < <(gh api "$repo/pulls/$pr" --jq '"\(.state) \(.merged) \(.mergeable_state) \(.head.sha)"' 2>/dev/null)
  if [ "${merged:-}" = true ]; then
    [ -z "$notices" ] || NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs notices-done "$notices" --by "$pr"
    echo "MERGED $pr"; exit 0
  fi
  [ "${state:-open}" = open ] || { echo "CLOSED $pr"; exit 1; }
  [ "${mergeable:-}" != dirty ] || { echo "CONFLICT $pr"; exit 1; }
  ci=$(gh api "$repo/commits/${sha:-none}/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
  case $ci in
    success) gh api -X PUT "$repo/pulls/$pr/merge" -f merge_method=merge -f sha="$sha" >/dev/null 2>&1 && continue ;;
    failure | cancelled | timed_out) echo "CI FAILED $pr"; exit 1 ;;
  esac
  sleep 60
done
