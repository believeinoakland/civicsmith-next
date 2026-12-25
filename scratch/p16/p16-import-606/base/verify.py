import re,json
from items import parse
import items
src,order=parse('source.ts'); ch=json.load(open('changes.json'))
OLD='A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why'
NEW='A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why'
def norm(t):
    t=re.sub(r'\s=\s+\w+Impl;$',';',t.replace(OLD,NEW)); t=t.replace('export declare const','export const')
    return re.sub(r'[\s,|]+','',re.sub(r'\n *\* ',' ',t))
where={};papers={}
for p in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']:
    t=open(f'out/{p}.ts').read(); t=re.sub(r'(?ms)^export (type )?\{.*?;\n','',t); open('tmp.ts','w').write(t)
    it,o=parse('tmp.ts')
    for n in o:
        assert n not in where,(n,where.get(n),p); where[n]=p; papers[n]=it[n]['text']
miss=[n for n in order if n not in where]; print('missing',miss,'of',len(order))
diff=[n for n in order if norm(src[n]['text'])!=norm(papers[n])]
said=set(n for n,_ in ch)
print('differ',len(diff),'not said',set(diff)-said,'said but same',said-set(diff))
from collections import Counter
print(Counter(where[n] for n in order)); new=[n for n in where if n not in src]; print('new',len(new)); 
for p in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']: print(p,[n for n in new if where[n]==p])
print(sorted(diff)); json.dump({'where':where,'diff':diff,'new':new},open('verify.json','w'))
