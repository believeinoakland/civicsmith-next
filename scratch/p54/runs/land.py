# python3 land.py <run> <unit short> [from] [pr]: a run of one unit of $S/runs/<run>.json that goes on
import json,sys,subprocess
S='/tmp/claude-0/s/176718746820/scratchpad/p18/runs'; R='/home/user/civicsmith-next/docs/engineering/substrate/workflows'
run,short=sys.argv[1:3]; fr=sys.argv[3] if len(sys.argv)>3 else 'land'
d=json.load(open(f'{S}/{run}.json')); L=open(f'{S}/later.md').read(); u=[u for c in d['chains'] for u in c if u['short']==short][0]
u['from']=fr
for k in ('make','base','after'): u.pop(k,None)
if len(sys.argv)>4: u['pr']=int(sys.argv[4])
import os
if os.environ.get('SAY') and fr!='land': u['notes']=u.get('notes','')+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']
if os.environ.get('SAY'): u['land']=(u.get('land') or '')+' The coordinator, later than all said above, and it governs: '+os.environ['SAY']
u['land']=(u.get('land') or '')+open(f'{S}/rule-land.txt').read().rstrip()
u['notes']=L+u.get('notes','')
d['chains']=[[u]]; j=f'{S}/{fr}-{short}.json'; json.dump(d,open(j,'w'),indent=1)
subprocess.check_call(['python3',f'{R}/mk.py',f'{R}/units.js',j,j[:-4]+'js',f'{fr}-{short}',f'{fr}: {u["title"]}']); print(j[:-4]+'js')
