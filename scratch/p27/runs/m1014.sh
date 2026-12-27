#!/usr/bin/env bash
# m1014.sh: waits for 1014's ci; merges by merge26.sh unless 8a's pull request is open (Arch: that goes first)
R=repos/believeinoakland/civicsmith-next
while :; do
  sha=$(gh api $R/pulls/1014 --jq .head.sha); c=$(gh api "$R/commits/$sha/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""')
  [ "$c" = failure ] && { echo "CI FAILED"; exit 1; }
  if [ "$c" = success ]; then
    o=$(gh api "$R/pulls?state=open&per_page=100" --jq '.[]|select(.draft|not)|select(.head.ref|test("br-8"))|"\(.number) \(.head.ref)"')
    [ -n "$o" ] && { echo "GREEN, but 8a is open: $o"; exit 0; }
    exec bash "$(dirname "$0")/merge26.sh" 1014 nbaa98nsp,nzj77bag1
  fi
  sleep 60
done
