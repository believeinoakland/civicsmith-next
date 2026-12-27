#!/usr/bin/env bash
# passon.sh <wf id> <label> <branch without claude/> <unit folder under S>: writes the step's whole return beside left.md, pushes the branch, saves, and lists it as handed over
S=/tmp/claude-0/s/536702997812/scratchpad; f=$(ls /root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/$1*/journal.jsonl)
mkdir -p $S/$4; python3 -I - "$f" "$2" > $S/$4/account.md <<'P'
import json,sys
k={}
for l in open(sys.argv[1]):
  j=json.loads(l); i=j.get('agentId') or j.get('key')
  if j['type']=='started': k[i]=j.get('label')
  elif j['type']=='result' and k.get(i)==sys.argv[2]: print(j['result'] if isinstance(j['result'],str) else json.dumps(j['result'],indent=1))
P
cd /home/user/$3; [ -n "$(git status --short)" ] && { echo "UNCOMMITTED in $3:"; git status --short | head; }
git push -q origin claude/$3:claude/$3 2>&1 | grep -v remote; h=$(git rev-parse --short HEAD); [ "$(git ls-remote origin refs/heads/claude/$3 | cut -c1-9)" = "${h:0:9}" ] && echo "pushed $h"
echo "- ($(date -u +%H:%M) UTC) HANDED OVER: claude/$3 ($h); the last step's account: account.md in ${4#p19/}. How it goes on stands in the 02:05 line." >> $S/p18/runs/todo-p24.md
bash $S/p18/runs/save.sh | tail -1; wc -c $S/$4/account.md
