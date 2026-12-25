import re,sys,glob,os
R='/home/user/w9-import-contracts/'
own={'slice-import.ts','slice-import-arrivals.ts','slice-import-lens.ts'}
idx={}
fs=[f for f in glob.glob(R+'packages/*/*/contract.ts') if '/slice/import' not in f]+[f for f in glob.glob(R+'docs/engineering/slices/splits/contracts/*.ts') if os.path.basename(f) not in own]
for f in fs:
    t=open(f).read()
    for m in re.finditer(r'^export (?:declare )?(?:const|type) (\w+)',t,re.M): idx.setdefault(m.group(1),set()).add(f.replace(R,''))
    for m in re.finditer(r'^export (?:type )?\{([^}]*)\}',t,re.M):
        for n in m.group(1).split(','):
            n=n.strip().split(' as ')[-1].replace('type ','').strip()
            if n: idx.setdefault(n,set()).add(f.replace(R,''))
draw={}
for f in glob.glob(R+'docs/engineering/slices/splits/*.md'):
    if f.endswith('/import.md'): continue
    for m in re.finditer(r'`(\w+)[`(]',open(f).read()): draw.setdefault(m.group(1),set()).add(os.path.basename(f))
if __name__=='__main__':
    for n in sys.argv[1:]:
        a=sorted(idx.get(n,[])); b=sorted(draw.get(n,[]))
        print(n,'OK' if not a and not b else (a,b))
