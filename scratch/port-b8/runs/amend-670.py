# Brings every prepared script not yet started (lst.py's list; the six packages and flaws-d are built anew instead) up to main after pull request 670:
# what is on main and beside it, capture's family merged (667), and the rule on the tests of edge/words. The originals are in prev/item670.
from p16i_common import *
from p16f_common import _cut
import re,shutil,sys
from lst import N
O=f'{S}/runs/prev/item670'; FAST1=' Make slow commands finish sooner'
BASEOLD={'w6-acquisition','w6-family'}
def me(short): 
    w=int(re.match(r'w(\d+)-',short)[1]); return {5:'w5pieces',6:'w6pieces',7:'w7pieces',8:'w8pieces',9:'w9pieces'}.get(w,'w10pieces')
def amend(u):
    n=_cut(u['notes'],'(1) What is on main','(2) No fault',ONMAIN(me(u['short'])))
    i=n.index('(2) No fault'); head,rest=n[:i],n[i:]
    M=lambda t:re.sub(r'(?<!/)claude/w4-capture-family(?!\.md)(?! or claude)','claude/w4-capture-family (on main, 667)',t)
    rest=M(rest)
    if u['short']=='w6-family':
        u['after']=''
        u['task']=sub(u['task'],('claude/w4-capture-family, on which the ground was made, may still be open: then what this unit changes is its diff against that branch, and it lands after it.','claude/w4-capture-family, on which the ground was made, has merged (667).'))
    elif 'task' in u: u['task']=M(u['task'])
    assert u.get('after')!='claude/w4-capture-family',u['short']
    add=''
    if '**Refusals say what they name:**' in rest: add+=WORDSRULE
    else: add+=h.FACT
    if 'Held for Bob' not in rest: add+=HELD
    if u['short'] in BASEOLD: add+='''**This branch rests on one that was made before capture's family landed:** `git merge origin/main` once, before all else; nothing of capture is changed here. '''
    assert rest.count(FAST1)==1,u['short']
    u['notes']=head+rest.replace(FAST1,' '+add.rstrip()+FAST1)
    for k,t in u.items():
        if isinstance(t,str): assert 'w4-capture-pieces and' not in t and 'capture\'s last four' not in t and 'up to 644' not in t and 'up to 591' not in t and 'up to 610' not in t,(u['short'],k)
shorts=set()
for name in N:
    for c in json.load(open((f'{O}/{name}.json') if os.path.exists(f'{O}/{name}.json') else f'{S}/runs/{name}.json'))['chains']:
        for u in c: shorts.add(u['short'])
whole=sorted({re.match(r'wave\d+-pieces',n)[0] for n in N})
for name in whole+N:
    f=f'{S}/runs/{name}.json'
    if not os.path.exists(f'{O}/{name}.json'): shutil.copy(f,f'{O}/{name}.json')
    d=json.load(open(f'{O}/{name}.json')); k=0
    for c in d['chains']:
        for u in c:
            if u['short'] in shorts: amend(u); k+=1
    json.dump(d,open(f,'w'),ensure_ascii=False,indent=1); print(name,k)
    if name in N: script(f,name,'')
