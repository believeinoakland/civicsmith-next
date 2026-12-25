import sys,re
t=open(sys.argv[1]).read()
for n in sys.argv[2:]:
    m=re.search(r'export (declare const|type) '+n+r'\b',t)
    if not m: print('NONE',n);continue
    s=t.rfind('\n/**',0,m.start()); e=t.find('\n/**',m.start()); e=len(t) if e<0 else e
    print('\n'.join(l for l in t[s:e].split('\n') if not l.strip().startswith('// canon'))[:4500])
