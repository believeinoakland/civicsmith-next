# prints what each land step returned that isn't printed before (seen.txt)
import json,glob,os
S='/tmp/claude-0/s/622983753133/scratchpad/p18/runs/seen.txt'
seen=set(open(S).read().split()) if os.path.exists(S) else set()
for f in glob.glob('/root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/wf_*/journal.jsonl'):
  lab={}
  for l in open(f):
    j=json.loads(l); k=j.get('agentId') or j.get('key')
    if j['type']=='started': lab[k]=j.get('label') or ''
    elif j['type']=='result' and k not in seen and lab.get(k,'').startswith(('land','build and land','let out','mend')):
      print('##',lab[k],'\n',str(j.get('result'))[:600]); seen.add(k)
open(S,'w').write('\n'.join(seen))
