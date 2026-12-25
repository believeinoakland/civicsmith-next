#!/usr/bin/env bash
# ends when 787 has merged or closed; merges nothing
end=$((SECONDS+6900)); while [ $SECONDS -lt $end ]; do
  s=$(gh api repos/believeinoakland/civicsmith-next/pulls/787 --jq '"\(.state) \(.merged)"' 2>/dev/null)
  case $s in "closed true") echo "787 MERGED"; exit 0;; "closed false") echo "787 CLOSED"; exit 0;; esac; sleep 45; done; echo "787 still open"
