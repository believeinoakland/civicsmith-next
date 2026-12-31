#!/usr/bin/env bash
# after6.sh <pr that goes first> <pr> [<ids>]: waits until the first is merged or closed, then lands the second by land6.sh
r=repos/believeinoakland/civicsmith-next/pulls
until [ "$(gh api $r/$1 --jq '.merged or (.state=="closed")' 2>/dev/null)" = true ]; do sleep 60; done
shift; exec bash "$(dirname "$0")/land6.sh" "$@"
