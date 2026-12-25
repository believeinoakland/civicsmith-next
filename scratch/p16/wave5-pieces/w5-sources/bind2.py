import re,sys
paper,out,binds=sys.argv[1:4]
s=open(paper).read()
# binds: file:name,name;file:...
m={}
for part in binds.split(';'):
    f,names=part.split(':')
    for n in names.split(','): m[n]=f
names=re.findall(r'^export declare const (\w+)',s,re.M)
miss=[n for n in names if n not in m]; extra=[n for n in m if n not in names]
print('missing',miss,'extra',extra,'count',len(names))
def fix(match):
    return match.group(0)
# replace each declare const up to terminating ';' at depth 0
res=[];i=0
for g in [x for x in re.finditer(r'^export declare const (\w+):',s,re.M) if x.group(1) in m]:
    res.append(s[i:g.start()]); 
    j=g.end();d=0
    while True:
        c=s[j]
        if c in '([{': d+=1
        elif c in ')]}': d-=1
        elif c=='<': d+=1
        elif c=='>' and s[j-1]!='=': d-=1
        elif c==';' and d==0: break
        j+=1
    res.append('export const '+s[g.start()+len('export declare const '):j]+f' = {g.group(1)}Impl;'); i=j+1
res.append(s[i:]); s=''.join(res)
files={}
for n,f in m.items(): files.setdefault(f,[]).append(n)
imp=''.join('import { '+', '.join(f'{n} as {n}Impl' for n in sorted(ns,key=str.lower))+f' }} from "./src/{f}.ts";\n' for f,ns in sorted(files.items()))
k=s.index('// ---- binding ----')
s=s[:k].rstrip('\n')+'\n'+imp+'\n'+s[k:]
open(out,'w').write(s)
