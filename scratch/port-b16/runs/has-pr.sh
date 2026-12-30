#!/usr/bin/env bash
# has-pr.sh <branch>...: ends at the first branch that has a pull request, open or merged
R=repos/believeinoakland/civicsmith-next
while :; do for b in "$@"; do n=$(gh api "$R/pulls?state=all&head=believeinoakland:$b" --jq '.[0]|select(.)|"\(.number) \(.state) auto=\(.auto_merge!=null)"' 2>/dev/null); [ -n "$n" ] && { echo "$b: $n"; exit 0; }; done; sleep 90; done
