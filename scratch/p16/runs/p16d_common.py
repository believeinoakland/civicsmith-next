# What store-copies-build.py, wave6-contracts-build.py and wave5-pieces-build.py share: p16c_common.py's words, brought to main after 546.
import json,os,subprocess
import p16c_common as c
from p16c_common import S,PAP,OW,CANON,TRAILER,SESSION,FAST,_cut,unit
import p16b_common as b
W='/home/user/civicsmith-next/docs/engineering/substrate/workflows'
RUNS={
 'ai':'the use of AI accounts (claude/w3-ai-use, pull request 547)',
 'org':c.RUNS['org'],'norms':c.RUNS['norms'],'users':c.RUNS['users'],'pieces':c.RUNS['pieces'],'order':c.RUNS['order'],
 'wave5':'the contracts of wave 5 on paper (claude/w5-publication-contracts, w5-analysis-contracts, w5-sources-contracts: documents alone)',
 'copies':'the two kinds of a team\'s copy (claude/p16-store-copies, p16-copy-kinds, p16-copies-declared: kernel/store, slice/export, slice/restore, app/plane, edge/words, tool/team-copy, ui/settings; then kernel/provenance, substrate/people, intake/capture, intake/review)',
 'wave6':'the contracts of wave 6 on paper (claude/w6-acquisition-contracts, documents alone)',
 'w5pieces':'the pieces of wave 5 with their users (the branches claude/w5-*)'}
def rules(me,flaws,extra='',main=''):
    s=b.rules('@@',flaws,extra)
    beside='; '.join(v for k,v in RUNS.items() if k!=me)
    return _cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: every pull request up to 546 but the held ones, and all of waves 2 and 3 (slice/ai-use by 547, which may still be landing); of wave 4 intake/captured-files, the name substrate/people and the starts of capture's pieces. {main}What Port #16 runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): {beside}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
def land(known,first=''): return b.land(known,first)
def out(run,plan,chains,stages=None):
    """chains: the whole run; stages: {name: [shorts]} -> a script each, whose chains keep what is named."""
    for ch in chains:
        ch[0].update(make=True); ch[0].setdefault('base','origin/main')
        for u in ch: u['notes']=u['notes'].rstrip()+FAST; os.makedirs(f'{S}/{run}/{u["short"]}',exist_ok=True)
    full=dict(plan=plan,scratch=f'{S}/{run}',trailer=TRAILER,session=SESSION,chains=chains)
    j=f'{S}/runs/{run}.json'; json.dump(full,open(j,'w'),ensure_ascii=False,indent=1); script(j,run,plan[:150])
    for name,shorts in (stages or {}).items():
        d=dict(full); d['chains']=[]
        for ch in chains:
            k=[dict(u) for u in ch if u['short'] in shorts]
            if not k: continue
            k[0].update(make=True); k[0].setdefault('base','origin/main'); d['chains'].append(k)
        assert sum(map(len,d['chains']))==len(shorts),(name,shorts)
        j=f'{S}/runs/{run}-{name}.json'; json.dump(d,open(j,'w'),ensure_ascii=False,indent=1); script(j,f'{run}-{name}',plan[:150])
def script(j,name,desc):
    o=j[:-2-2]+'js'; subprocess.check_call(['python3',f'{W}/mk.py',f'{W}/units.js',j,o,name,'Units of '+name+', each landed by its own pull request'])
    r=subprocess.run(['node',f'{S}/runs/dry.mjs',o],capture_output=True,text=True); print('##',os.path.basename(o),r.stderr[-1500:]); print('\n'.join(l for l in r.stdout.split('\n')[1:] if l))
    assert not r.returncode and ' UNDEFINED' not in r.stdout,r.stdout
