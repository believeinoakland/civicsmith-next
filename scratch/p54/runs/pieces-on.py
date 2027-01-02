# python3 pieces-on.py <run> <unit short> build <part>: like land.py, for a unit whose writing is divided and that returned "WAITS: ... (part n)"
import json,sys,subprocess
S='/tmp/claude-0/s/176718746820/scratchpad/p18/runs'; R='/home/user/civicsmith-next/docs/engineering/substrate/workflows'
run,short,fr,part=sys.argv[1:5]
d=json.load(open(f'{S}/{run}.json')); L=open(f'{S}/later.md').read(); u=[u for c in d['chains'] for u in c if u['short']==short][0]
for k in ('make','base'): u.pop(k,None)
u['notes']=L+u.get('notes','')
import os
if os.environ.get('SAY'):
  s=' The coordinator, later than all said above, and it governs: '+os.environ['SAY']
  for k in ('notes','land','probes'): u[k]=(u.get(k) or '')+s
u['land']=(u.get('land') or '')+open(f'{S}/rule-land.txt').read().rstrip()
u.update({'from':fr,'part':int(part)}); d['chains']=[[u]]; j=f'{S}/{fr}{part}-{short}.json'; json.dump(d,open(j,'w'),indent=1)
subprocess.check_call(['python3',f'{R}/mk.py',f'{R}/units.js',j,j[:-4]+'js',f'{fr}{part}-{short}',f'{fr} part {part}: {u["title"]}']); print(j[:-4]+'js')
