import re,sys,glob
def items(f):
  L=open(f).read().split('\n'); out={}; buf=[]; i=0
  while i<len(L):
    l=L[i]
    m=re.match(r'(?:export )?(?:declare )?(?:const|type) (\w+)',l)
    if m:
      a=i
      while a>0 and re.match(r'(// canon|/\*\*| \*)',L[a-1]): a-=1
      b=i
      while not L[b].rstrip().endswith(';') or L[b].startswith(' '): b+=1
      out[m[1]]=(L[a:i],L[i:b+1],a+1); i=b
    i+=1
  return out
s=items('packages/slice/escalation/contract.ts'); p=items('docs/engineering/slices/splits/contracts/slice-escalation.ts')
print(len(s),len(p),'gone',set(s)-set(p),'new',set(p)-set(s))
n=lambda x:re.sub(r'\s+',' ',' '.join(re.sub(r'^\s*(\*|/\*\*)','',y) for y in x))
same=0
for k in s:
  if k in p:
    cs={x for x in s[k][0] if x.startswith('// canon')}; cp={x for x in p[k][0] if x.startswith('// canon')}
    keys=lambda c:{x[9:15] for x in c}
    t=n(s[k][1])!=n(p[k][1]); c=n([x for x in s[k][0] if x not in cs])!=n([x for x in p[k][0] if x not in cp])
    if t or c or cs!=cp: print(k,'type' if t else '','comment' if c else '','lostcanon',keys(cs)-keys(cp),'new',keys(cp)-keys(cs))
    else: same+=1
print('same',same)
T={}
for l in open(sys.argv[1]):
  m=re.match(r'([a-z0-9]{6})  \w+ · \w+\s+(.*)',l)
  if m:T[m[1]]=m[2].strip()
for i,l in enumerate(open('docs/engineering/slices/splits/contracts/slice-escalation.ts'),1):
  if len(l.rstrip('\n'))>120 and not l.startswith('// canon'): print('long',i,len(l))
  m=re.match(r'// canon:(\w{6}) — (.*)',l)
  if m and T.get(m[1])!=m[2].strip(): print('title',i,m[1],T.get(m[1]))
# name clashes
oth={}
for f in glob.glob('docs/engineering/slices/splits/contracts/*.ts')+glob.glob('packages/*/*/contract.ts'):
  if 'escalation' in f: continue
  for m in re.finditer(r'^export (?:declare )?(?:const|type) (\w+)',open(f).read(),re.M): oth.setdefault(m[1],[]).append(f.split('contracts/')[-1])
for k in p:
  if k in oth: print('clash',k,oth[k][:6])
