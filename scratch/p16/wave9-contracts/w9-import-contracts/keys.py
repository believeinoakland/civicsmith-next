import re
u={}
for l in open('under.txt'):
    p=l.split(); u[p[1]]=set(p[1:])
for f in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']:
    c=set(re.findall(r'canon:(\w{6})',open(f'out/{f}.ts').read()))
    print(f,' '.join(k for k in u if u[k]&c)); print('   not under any key:',' '.join(sorted(x for x in c if not any(x in v for v in u.values()))))
print('nobody',[k for k in u if not any(u[k]&set(re.findall(r'canon:(\w{6})',open(f'out/{f}.ts').read())) for f in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens'])])
