# python3 start.py <run>: brings runs/<run>.json up to later.md, and writes runs/<run>.js for Workflow
import json,sys,subprocess
S='/tmp/claude-0/s/095118760139/scratchpad/p18/runs'; R='/home/user/civicsmith-next/docs/engineering/substrate/workflows'
run=sys.argv[1]
if run.startswith(('wave9-pieces-2-','wave9-pieces-3-','wave9-pieces-4-','wave9-pieces-5-')): sys.exit('HELD: Bob on registers (todo-p17.md)')
d=json.load(open(f'{S}/{run}.json')); L=open(f'{S}/later.md').read()
us=[u for c in d['chains'] for u in c]
import os
if os.environ.get('BASE'): d['chains'][0][0]['base']=os.environ['BASE']
if os.environ.get('SAY'):
  for u in us: u['task']=u.get('task','')+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']; u['land']=(u.get('land') or '')+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']
for u in us: u['notes']=L+u.get('notes','')
j=f'{S}/go-{run}.json'; json.dump(d,open(j,'w'),indent=1)
subprocess.check_call(['python3',f'{R}/mk.py',f'{R}/units.js',j,f'{S}/{run}.js',run,'; '.join(u['title'] for u in us)[:300]])
print(f'{S}/{run}.js',[u['short'] for u in us])
