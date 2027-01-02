# python3 start.py <run>: brings runs/<run>.json up to later.md, and writes runs/<run>.js for Workflow
import json,sys,subprocess
S='/tmp/claude-0/s/176718746820/scratchpad/p18/runs'; R='/home/user/civicsmith-next/docs/engineering/substrate/workflows'
run=sys.argv[1]
d=json.load(open(f'{S}/{run}.json')); L=open(f'{S}/later.md').read()
us=[u for c in d['chains'] for u in c]
import os
if os.environ.get('BASE'): d['chains'][0][0]['base']=os.environ['BASE']
if os.environ.get('SAY'):
  for u in us:
    # without a task units.js gives its own default sentence, which a SAY alone would push out
    if not u.get('task'): u['task']=f"write {u['name']}'s implementation to its contract, as docs/engineering/substrate/workflows/BUILDERS.md and the building and porting skills say."
    # the blind checker sees notes and probes, never the task
    if u.get('check')!='none': u['probes']=(u.get('probes') or '')+'. The coordinator, later than all said above, and it governs where it touches what you check: '+os.environ['SAY']
  for u in us: u['task']=u['task']+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']; u['land']=(u.get('land') or '')+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']
for u in us: u['land']=(u.get('land') or '')+open(f'{S}/rule-land.txt').read().rstrip()
for u in us: u['notes']=L+u.get('notes','')
j=f'{S}/go-{run}.json'; json.dump(d,open(j,'w'),indent=1)
subprocess.check_call(['python3',f'{R}/mk.py',f'{R}/units.js',j,f'{S}/{run}.js',run,'; '.join(u['title'] for u in us)[:300]])
print(f'{S}/{run}.js',[u['short'] for u in us])
