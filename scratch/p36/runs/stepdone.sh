#!/usr/bin/env bash
# stepdone.sh <wf id> <label>: ends once that worker of that run has returned
f=$(ls /root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/$1*/journal.jsonl | head -1)
while :; do python3 - "$f" "$2" <<'P' && { echo "$2 has returned"; exit 0; }
import json,sys
ids={};done=set()
for l in open(sys.argv[1]):
  j=json.loads(l);k=j.get('agentId') or j.get('key')
  if j['type']=='started': ids[k]=j.get('label')
  elif j['type']=='result': done.add(k)
sys.exit(0 if any(v==sys.argv[2] and k in done for k,v in ids.items()) else 1)
P
sleep 20; done
