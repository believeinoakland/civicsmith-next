import sys,re; sys.path.insert(0,'/tmp/claude-0/s/952222146101/scratchpad/wave9-contracts/w9-import-contracts/check')
from cmp import items,D,P
s,so,_=items(D+'src.ts')
F=['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']
ps={f:items(P+f+'.ts') for f in F}
imp=open(P+'slice-import.ts').read()
passed=set()
for m in re.finditer(r'export (?:type )?\{([^}]*)\} from',imp): passed|=set(re.findall(r'\w+',m.group(1)))
print('source items in keeping not passed on by import:',[x for x in so if x in ps[F[0]][0] and x not in passed])
print('passed new:',[x for x in passed if x not in s])
# canon lines
for f in F:
  for x,(t,_,ln) in ps[f][0].items():
    if x in s:
      a=set(re.findall(r'canon:(\w+)',s[x][0]));b=set(re.findall(r'canon:(\w+)',t))
      if a!=b: print(f,x,'-',a-b,'+',b-a)
allc={}
for f in F:
  for k,t in re.findall(r'canon:(\w+) — (.*)',open(P+f+'.ts').read()): allc.setdefault(k,set()).add(t.strip())
for k,t in re.findall(r'canon:(\w+) — (.*)',open(D+'src.ts').read()):
  if k not in allc: print('key lost',k)
  else:
    if t.strip() not in allc[k]: print('title changed',k,t,allc[k])
print([k for k in allc if len(allc[k])>1]); open(D+'keys.txt','w').write('\n'.join(f'{k}\t{list(v)[0]}' for k,v in allc.items()))
for f in F:
  src=open(P+f+'.ts').read(); print(f,len(src.encode())/1000, max(len(l) for l in src.split('\n') if 'canon:' not in l))
