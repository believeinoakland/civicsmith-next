# python3 ret.py <unit>: the first 700 characters of what its landing last returned
import json,glob,sys
b=''
for f in glob.glob('/root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/wf_*/journal.jsonl'):
  lab={}
  for l in open(f):
    j=json.loads(l); k=j.get('agentId') or j.get('key')
    if j['type']=='started': lab[k]=j.get('label') or ''
    elif j['type']=='result' and lab.get(k,'').split(' ')[0] in('land','build') and sys.argv[1] in lab[k]: b=str(j.get('result'))
print(b[:700])
