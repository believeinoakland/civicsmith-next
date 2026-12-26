#!/usr/bin/env bash
# cifail.sh <pr>: what failed in its last run
R=repos/believeinoakland/civicsmith-next; sha=$(gh api $R/pulls/$1 --jq .head.sha); echo "$(gh api $R/pulls/$1 --jq '[.merged,.mergeable_state]|@tsv') ${sha:0:9}"
gh api "$R/commits/$sha/check-runs?per_page=100" --jq '.check_runs[]|select(.conclusion=="failure" and .name!="ci")|[.id,.name]|@tsv' | while read -r id name; do echo "== $name"; gh api $R/actions/jobs/$id/logs 2>/dev/null | sed 's/^[^ ]* //' | grep -E '✖|error TS|##\[error\]|FIXABLE| format ━|not what the canon|exceeded|AssertionError|Failed:|ERR_' | grep -v '36;1m' | sort -u | cut -c1-260 | head -30; done
