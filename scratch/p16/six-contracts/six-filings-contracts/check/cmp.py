import re,sys
def items(p):
    s=open(p).read(); L=s.split('\n'); out={}; pend=[]; sec=''
    i=0
    while i<len(L):
        l=L[i]
        if l.startswith('// ----'): sec=l; pend=[]; i+=1; continue
        m=re.match(r'(?:export )?(?:declare )?(?:const|type|function|async function) (\w+)',l)
        if m:
            b=[l]; i+=1
            while i<len(L) and not re.match(r'(/\*\*|// |export |type |import )',L[i]): b.append(L[i]); i+=1
            out.setdefault(m[1],['',''])
            out[m[1]]=('\n'.join(pend),'\n'.join(b).rstrip(),sec); pend=[]; continue
        if l.startswith('import'): 
            while not L[i].rstrip().endswith(';'): i+=1
            i+=1; pend=[]; continue
        if l.strip(): pend.append(l)
        i+=1
    return out
a=items('packages/slice/filings/contract.ts');b=items('docs/engineering/slices/splits/contracts/slice-filings.ts');c=items('docs/engineering/slices/splits/contracts/slice-counsel-packets.ts')
n=lambda t:re.sub(r'\s+',' ',re.sub(r'\n \*  ?',' ',t))
import difflib
ren={'PrepareRefused':'TextPrepareRefused','TextShown':'OutgoingShown','readText':'readOutgoing','setFilingsProposalAside':'setTheoryAside'}
print(len(a),len(b),len(c))
for k,v in a.items():
    for nm,o in(('F',b),('P',c)):
        w=o.get(ren.get(k,k))
        if not w: continue
        if n(v[0])==n(w[0]) and n(v[1])==n(w[1]): continue
        print('=====',nm,k)
        x=n(v[0]+' @@ '+v[1]).split(' ');y=n(w[0]+' @@ '+w[1]).split(' ')
        for t,i,j,p,q in difflib.SequenceMatcher(None,x,y,autojunk=False).get_opcodes():
            if t!='equal': print('  -',' '.join(x[max(0,i-2):j]),'\n  +',' '.join(y[max(0,p-2):q]))
    if ren.get(k,k) not in b and ren.get(k,k) not in c: print('===== GONE',k,v[0][:300])
print('NEW F',[k for k in b if k not in a]);print('NEW P',[k for k in c if k not in a])
