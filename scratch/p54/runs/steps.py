# ends, and prints it, when one of the steps named in steps.wait has returned: lines "<wf id> <label>"
import json,glob,time,os
D='/tmp/claude-0/s/176718746820/scratchpad/p18/runs/steps.wait'
while True:
  out=[]
  for line in open(D).read().splitlines():
    if not line.strip(): continue
    wf,lab=line.split(' ',1); f=glob.glob(f'/root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/{wf}*/journal.jsonl')[0]; k={}; 
    for l in open(f):
      j=json.loads(l); i=j.get('agentId') or j.get('key')
      if j['type']=='started': k[i]=j.get('label')
      elif j['type']=='result' and k.get(i)==lab: out.append((line,str(j.get('result'))[:700]))
  if out:
    left=[l for l in open(D).read().splitlines() if l not in [o[0] for o in out]]; open(D,'w').write('\n'.join(left))
    for o in out: print('RETURNED',o[0],'\n',o[1])
    break
  time.sleep(20)
