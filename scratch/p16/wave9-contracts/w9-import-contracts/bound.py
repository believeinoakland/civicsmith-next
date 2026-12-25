import re,subprocess
R='/home/user/w9-import-contracts'
for p in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens']:
    t=open(f'out/{p}.ts').read()
    names=[];sec={}
    cur=None;out=[]
    # bind each declared const
    parts=re.split(r'(?m)^(// ---- .* ----)$',t)
    imps=''
    body=parts[0]
    for h,b in zip(parts[1::2],parts[2::2]):
        ns=re.findall(r'^export declare const (\w+)',b,re.M)
        f=re.sub(r'\W+','-',h.strip('/- '))[:9]
        if ns: imps+='import { '+', '.join(f'{n} as {n}Impl' for n in ns)+f' }} from "./src/{f}.ts";\n'
        def bind(m):
            return m.group(0)
        chunks=re.split(r'(?m)^(?=export declare const )',b)
        nb=chunks[0]
        for c in chunks[1:]:
            n=re.match(r'export declare const (\w+)',c).group(1)
            m=re.search(r';\n(?=\n|/\*\*|//|export|$)',c)
            c=c[:m.start()]+f' = {n}Impl'+c[m.start():]
            nb+=c.replace('export declare const','export const',1)
        body+=h+nb
    body=body.replace('\n\n// ---- ','\n'+imps+'\n// ---- ',1)
    r=subprocess.run(['pnpm','exec','biome','format','--stdin-file-path=packages/x/contract.ts'],cwd=R,input=body,capture_output=True,text=True)
    print(p,'formatted',len(t.encode()),'bound',len(r.stdout.encode()),r.returncode, r.stderr[-200:] if r.returncode else '')
    open(f'out/{p}.bound.ts','w').write(r.stdout)
