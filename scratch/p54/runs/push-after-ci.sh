#!/usr/bin/env bash
# push-after-ci.sh <sha> <worktree>: waits until every share of ci on <sha> has ended, prints the failures of each, and pushes nothing
R=repos/believeinoakland/civicsmith-next
until [ "$(gh api "$R/commits/$1/check-runs?per_page=100" --jq '[.check_runs[]|select(.name|startswith("share"))|select(.status!="completed")]|length')" = 0 ]; do sleep 30; done
bash "$(dirname "$0")/cifail.sh" "$2"
