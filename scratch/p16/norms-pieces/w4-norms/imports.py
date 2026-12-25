import re,glob
bc=open('contract.ts').read(); nc=open('../norms/contract.ts').read(); sp=open('test/workers/support.ts').read()
ex=lambda t:set(re.findall(r'^export (?:const|type|function|async function) (\w+)',t,re.M))
B,N,S=ex(bc),ex(nc),ex(sp)
strip=lambda t: re.sub(r'^\s*//.*$','',re.sub(r'"(?:[^"\\\n]|\\.)*"','""',re.sub(r'`[^`]*`','``',t)),flags=re.M)
for f in glob.glob('test/workers/*.cases.ts'):
    s=open(f).read()
    k=s.index('import ')
    ms=[m for m in re.finditer(r'^import .*?;\n',s,re.M|re.S)]
    end=ms[-1].end(); head=s[k:end]; body=s[end:]; code=strip(body)
    code2=code+' '+' '.join(re.findall(r'\$\{[^}]*\}',body))
    used=lambda n: re.search(r'(?<!\w)(?<!(?<!\.\.)\.)'+n+r'\b(?!:)',code2) is not None
    others=[]
    for imp in re.findall(r'^import .*?;\n',head,re.M|re.S):
        mm=re.match(r'import (type )?\{(.*?)\} from "(.*?)";',imp,re.S)
        if not mm: others.append(imp); continue
        src=mm.group(3)
        if src in('../../contract.ts','./support.ts','@civicsmith/substrate-norms','../../src/tables.ts'): continue
        items=[x.strip() for x in mm.group(2).split(',') if x.strip()]
        keep=[x for x in items if used(x.replace('type ','').split(' as ')[-1])]
        if keep: others.append(f'import {mm.group(1) or ""}{{ {", ".join(keep)} }} from "{src}";\n')
    typ=lambda t,n: 'type '+n if re.search(r'^export type '+n+r'\b',t,re.M) else n
    loc=set(re.findall(r'^(?:async )?(?:function|const|type) (\w+)',body,re.M))
    pick=lambda t,X:[typ(t,n) for n in sorted(X) if used(n) and n not in loc]
    if 'recordedAtIn' in body and 'recordedAtIn' not in head: others=[o.replace('{ findIn }','{ findIn, recordedAtIn }') for o in others]
    for l,src in ((pick(nc,N-B),'@civicsmith/substrate-norms'),(pick(bc,B),'../../contract.ts'),(pick(sp,S),'./support.ts')):
        if l: others.append('import { '+', '.join(l)+f' }} from "{src}";\n')
    open(f,'w').write(s[:k]+''.join(others)+body)
