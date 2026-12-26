#!/usr/bin/env bash
# ends when one of the named branches has merged into main, or says after about 115 minutes that none has
cd /home/user/civicsmith-next; end=$((SECONDS+6900))
while [ $SECONDS -lt $end ]; do
  git fetch -q origin +main:refs/remotes/origin/main 2>/dev/null
  for b in "$@"; do git log origin/main --first-parent --since=2026-12-25T17:55Z --format=%s | grep -E "from believeinoakland/$b\$" && { echo "MERGED $b"; exit 0; }; done
  sleep 120
done
echo "none merged yet: $*"
