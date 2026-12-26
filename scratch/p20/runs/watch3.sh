#!/usr/bin/env bash
# A line for each question open or newly answered, and each step still for over 75 minutes; state in watch.state
D=/tmp/claude-0/s/095118760139/scratchpad/p18/runs; S=$D/watch.state; cd /home/user/civicsmith-next || exit 1
while :; do X=$(
  { NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions --json 2>/dev/null | python3 -I -c "import json,sys;[print('OPEN QUESTION',q.get('id')) for q in json.load(sys.stdin)]" 2>/dev/null
    NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions answered --json 2>/dev/null | python3 -I -c "import json,sys;[print('ANSWERED',q.get('id')) for q in json.load(sys.stdin)]" 2>/dev/null
    python3 $D/status.py | awk -v h="$(date +%d%H)" '{for(i=1;i<=NF;i++) if($(i+1)=="min" && $i>75) print "STILL FOR LONG",$1,$2,$3,h}'
  } | while IFS= read -r l; do grep -qxF -- "$l" $S || { echo "$l" >>$S; echo "$l"; }; done
); [ -n "$X" ] && { echo "$X"; exit 0; }; sleep 240
done
