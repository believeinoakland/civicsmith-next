#!/usr/bin/env bash
# after.sh <pr waited for> <pr> [<ids>]: once the first is merged, merge26 of the second
until [ "$(gh api repos/believeinoakland/civicsmith-next/pulls/$1 --jq .merged 2>/dev/null)" = true ]; do sleep 60; done
exec bash "$(dirname "$0")/merge26.sh" "$2" "${3:-}"
