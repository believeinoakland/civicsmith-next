#!/usr/bin/env bash
# merge26.sh <pr> [<notice ids>]: merged.sh, with Arch's rule of 27 December: if code came onto main since the head took main in,
# main is merged into the branch by GitHub and ci runs once more before the merge. Only one runs at a time (lock).
set -uo pipefail
pr=$1 notices=${2:-}; repo=repos/believeinoakland/civicsmith-next; cd /home/user/civicsmith-next || exit 2
exec 9>/tmp/merge26.lock
while :; do
  read -r state merged mergeable sha ref < <(gh api "$repo/pulls/$pr" --jq '"\(.state) \(.merged) \(.mergeable_state) \(.head.sha) \(.head.ref)"' 2>/dev/null)
  if [ "${merged:-}" = true ]; then
    [ -z "$notices" ] || NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs notices-done "$notices" --by "$pr" 2>&1 | tail -1
    echo "MERGED $pr"; exit 0
  fi
  [ "${state:-open}" = open ] || { echo "CLOSED $pr"; exit 1; }
  [ "${mergeable:-}" != dirty ] || { echo "CONFLICT $pr"; exit 1; }
  ci=$(gh api "$repo/commits/${sha:-none}/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)
  case $ci in
    success)
      if flock -n 9; then
        git fetch -q origin main "$ref" || { flock -u 9; sleep 30; continue; }
        base=$(git merge-base origin/main "$sha")
        if git diff --quiet "$base" origin/main -- packages tools package.json pnpm-lock.yaml .github; then
          gh api -X PUT "$repo/pulls/$pr/merge" -f merge_method=merge -f sha="$sha" >/dev/null 2>&1; sleep 5; flock -u 9; continue
        fi
        flock -u 9
        # a head that only took documents in would have merged above; here code moved
        gh api -X PUT "$repo/pulls/$pr/update-branch" -f expected_head_sha="$sha" >/dev/null 2>&1 && echo "took main in at $(git rev-parse --short origin/main)" || echo "update refused"
        sleep 60
      fi ;;
    failure | cancelled | timed_out) echo "CI FAILED $pr"; exit 1 ;;
  esac
  sleep 60
done
