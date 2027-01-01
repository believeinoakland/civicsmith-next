#!/usr/bin/env bash
# 1236 lands after 1234 and 1233, as agreed with Port #32; before them only if it is green on today's main while 1233 isn't green
D=$(dirname "$0"); R=repos/believeinoakland/civicsmith-next; cd /home/user/civicsmith-next
merged() { [ "$(gh api $R/pulls/$1 --jq '.merged or (.state=="closed")' 2>/dev/null)" = true ]; }
green() { [ "$(gh api "$R/commits/$(gh api $R/pulls/$1 --jq .head.sha)/check-runs?check_name=ci" --jq '.check_runs[0].conclusion // ""' 2>/dev/null)" = success ]; }
sleep 45
while :; do
  if merged 1234 && merged 1233; then echo "after both"; break; fi
  if green 1236 && ! merged 1234 && ! green 1233 && ! green 1234; then echo "first"; break; fi
  sleep 45
done
exec bash $D/land6.sh 1236 "$(cat $D/../../p19/b12-plans-ends/ids.txt)"
