import re,glob
H={'gathering':'gathering','review':'reviewing','withholding':'withholding'}
for p in ['intake/file-safety','intake/sources','intake/acquisition','slice/content','slice/registers']:
    b='packages/'+p; print('==',p)
    for f in [b+'/contract.ts']+sorted(glob.glob(b+'/src/**/*.ts',recursive=True)+glob.glob(b+'/test/**/*.ts',recursive=True)):
        if 'node_modules' in f: continue
        t=o=open(f).read()
        names={}
        for m in re.finditer(r'import (type )?\{([^}]*)\} from "@civicsmith/intake-(gathering|review|withholding)";',t):
            if m.group(1): continue
            for n in m.group(2).split(','):
                n=n.strip()
                if n and not n.startswith('type '): names[n.split(' as ')[-1].strip()]=H[m.group(3)]
        done=set()
        for n,h in names.items():
            t,k=re.subn(r'(\b'+n+r'\(\s*(?:[\w.]+\.)?)capturing\b',lambda m:m.group(1)+h,t)
            left=[l.strip() for l in t.split('\n') if re.search(r'\b'+n+r'\b',l) and not re.search(r'\b'+n+r'\(\s*(?:[\w.]+\.)?'+h,l) and 'import' not in l and l.strip() not in (n+',',)]
            print(f[len(b)+1:],n,h,k,'OTHER:' if left else '',left)
        if t!=o: open(f,'w').write(t)
