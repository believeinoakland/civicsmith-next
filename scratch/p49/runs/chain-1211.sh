#!/usr/bin/env bash
# waits until 1211 is merged, then lands ours one after another (Arch's order): 1225, 1227, 1229
R=$(dirname "$0"); repo=repos/believeinoakland/civicsmith-next
until [ "$(gh api $repo/pulls/1211 --jq .merged 2>/dev/null)" = true ]; do sleep 60; done; echo "1211 is in $(date -u +%H:%M)"
bash "$R/merge26.sh" 1225 nbdcscfsc,n6fgz3wrx; bash "$R/merge26.sh" 1227; bash "$R/merge26.sh" 1229 nxm6pafvn
