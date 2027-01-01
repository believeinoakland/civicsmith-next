import json,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
run=lambda *a: subprocess.run(['node','tools/canon/cli/canon.mjs',*a],capture_output=True,text=True).stdout
pk=[x['package'] for x in json.loads(run('notices','--json'))]
seen={}
def w(x):
    if isinstance(x,dict):
        if str(x.get('id','')).startswith('n') and 'state' in x and 'kind' in x: seen[x['id']]=x
        for v in x.values(): w(v)
    elif isinstance(x,list):
        for v in x: w(v)
def g(p):
    for _ in range(3):
        try: return json.loads(run('notices',p,'--json'))
        except Exception: pass
    print('failed',p); return []
with ThreadPoolExecutor(4) as e:
    for r in e.map(g,pk): w(r)
json.dump(seen,open(sys.argv[1],'w'),ensure_ascii=False); print(len(seen))
