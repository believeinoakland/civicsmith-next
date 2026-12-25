import re,os,json,collections
R='/home/user/p16-split-file-safety/'
L=open(R+'packages/intake/file-safety/contract.ts').read().split('\n')
b=lambda s:len(s.encode())
secs=[];items=[];sec=None;i=0
exp=re.compile(r'^export (?:type|const) (\w+)')
starts=[]
for n,l in enumerate(L):
    m=re.match(r'// ---- (.*) ----',l)
    if m: starts.append((n,'S',m[1])); continue
    m=exp.match(l)
    if m:
        k=n
        while L[k-1].startswith(('//','/**',' *')) and not L[k-1].startswith('// ----'): k-=1
        starts.append((k,'I',m[1]))
starts.append((len(L),'E',''))
sec=None;res=[]
for (a,k,nm),(z,_,_) in zip(starts,starts[1:]):
    t='\n'.join(L[a:z])+('\n' if z<len(L) else '')
    if k=='S': sec=nm; 
    else: res.append(dict(name=nm,sec=sec,bytes=b(t),text=t,line=a+1))
names=[r['name'] for r in res]
def code(t): return re.sub(r'/\*\*.*?\*/|//[^\n]*','',t,flags=re.S)
for r in res:
    r['uses']=[n for n in names if n!=r['name'] and re.search(r'\b'+n+r'\b',code(r['text']))]
users=collections.defaultdict(lambda:collections.defaultdict(set))
for d,ds,fs in os.walk(R):
    ds[:]=[x for x in ds if x not in('node_modules','.git','dist-out')]
    if '/packages/intake/file-safety' in d: continue
    for f in fs:
        if not f.endswith(('.ts','.tsx')): continue
        s=open(os.path.join(d,f),errors='replace').read()
        rel=os.path.relpath(os.path.join(d,f),R)
        for m in re.finditer(r'(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s*"@civicsmith/intake-file-safety"',s):
            p='/'.join(rel.split('/')[1:3]) if rel.startswith('packages') else '/'.join(rel.split('/')[:2])
            kind='test' if '/test/' in rel else ('contract' if rel.endswith('/contract.ts') else 'src')
            for x in m[1].split(','):
                x=re.sub(r'^\s*type\s+','',x.strip()).split(' as ')[0].strip()
                if x: users[p][x].add(kind)
        if 'import(' in s and 'intake-file-safety"' in s and re.search(r'import\("@civicsmith/intake-file-safety"\)|\* as \w+ from "@civicsmith/intake-file-safety"',s): print('dyn',rel)
json.dump(dict(items=res,users={p:{x:sorted(k) for x,k in v.items()} for p,v in users.items()}),open('/tmp/claude-0/s/952222146101/scratchpad/m.json','w'))
if __name__=='__main__':
    print('head',b('\n'.join(L[:17])+'\n'),'imports',b('\n'.join(L[17:starts[0][0]])+'\n'),'n',len(res),'sum',sum(r['bytes'] for r in res))
    cs=None
    for r in res:
        if r['sec']!=cs: cs=r['sec'];print('##',cs,sum(x['bytes'] for x in res if x['sec']==cs))
        print(' ',r['name'],r['bytes'],'<-',','.join(r['uses']))
    for p,v in sorted(users.items()): print(p,'|',', '.join(f"{x}[{'/'.join(sorted(k))}]" for x,k in sorted(v.items())))
