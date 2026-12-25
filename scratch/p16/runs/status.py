import json,glob,os,time
for f in sorted(glob.glob('/root/.claude/projects/-home-user-civicsmith-next/*/subagents/workflows/wf_*/journal.jsonl'),key=os.path.getctime):
  o={};last=''
  for l in open(f):
    j=json.loads(l); k=j.get('agentId') or j.get('key')
    if j['type']=='started': o[k]=j.get('label')
    elif j['type']=='result': o.pop(k,None)
  a=(time.time()-os.path.getmtime(f))/60
  if o and 'wf_1a77892a' not in f: print(f.split('/')[-2][:11], sorted(set(o.values())), f'{a:.0f} min since last step')
