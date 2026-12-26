#!/usr/bin/env bash
# One line for each new merge on main, FINISHED line of Port #18's list, or answer of Bob's; state in watch.state
S=/tmp/claude-0/s/622983753133/scratchpad/p18/runs/watch.state; touch $S; cd /home/user/civicsmith-next || exit 1
while :; do
  { git fetch -q origin +main:refs/remotes/origin/main +claude/p18-scratch:refs/remotes/origin/claude/p18-scratch 2>/dev/null
    git log --first-parent -12 --format='MERGED %s' origin/main | sed 's/Merge pull request //; s#from believeinoakland/##'
    git show origin/claude/p18-scratch:scratch/p18/runs/todo-p17.md 2>/dev/null | grep -E '^FINISHED' | cut -c1-900
    NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy node tools/canon/cli/canon.mjs questions --json 2>/dev/null | python3 -I -c "import json,sys;[print('OPEN QUESTION',q.get('id')) for q in json.load(sys.stdin)]" 2>/dev/null
  } | while IFS= read -r l; do grep -qxF -- "$l" $S || { echo "$l" >>$S; echo "$l"; }; done
  python3 /tmp/claude-0/s/622983753133/scratchpad/p18/runs/status.py | awk '{for(i=1;i<=NF;i++) if($(i+1)=="min" && $i>75) print "STILL FOR LONG",$0}' | while IFS= read -r l; do k="$(cut -c1-60 <<<"$l")$(date +%d%H)"; grep -qxF -- "$k" $S || { echo "$k" >>$S; echo "$l"; }; done
  sleep 120
done
