#!/usr/bin/env bash
# land6.sh <pr> [<notice ids>]: merged.sh with Arch's rule of 27 December 2026: before a merge, where code has come onto
# main that the head lacks, main is taken into the head (GitHub's update-branch) and ci runs again; then it merges.
# Last line: MERGED (exit 0), or CI FAILED, CONFLICT or CLOSED (exit 1).
set -uo pipefail
pr=$1 notices=${2:-} repo=repos/believeinoakland/civicsmith-next
cd /home/user/civicsmith-next || exit 2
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
    success)
      if git fetch -q origin main "$sha"; then
        base=$(git merge-base origin/main "$sha")
        if git diff --quiet "$base" origin/main -- packages tools package.json pnpm-lock.yaml turbo.json .github; then
          gh api -X PUT "$repo/pulls/$pr/merge" -f merge_method=merge -f sha="$sha" >/dev/null 2>&1 && continue
        else
          echo "main has new code: taken into $pr"
          gh api -X PUT "$repo/pulls/$pr/update-branch" -f expected_head_sha="$sha" >/dev/null 2>&1 || echo "update-branch refused"
        fi
      fi ;;
    failure | cancelled | timed_out) echo "CI FAILED $pr"; exit 1 ;;
  esac
  sleep 60
done
