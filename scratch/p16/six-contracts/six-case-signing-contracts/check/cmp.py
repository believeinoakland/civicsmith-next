import re
def items(p):
    t=open(p).read(); out={}
    for m in re.finditer(r'^export (?:declare )?(?:const|type) (\w+)',t,re.M):
        # preceding comment block
        pre=t[:m.start()].split('\n')[:-1]; c=[]
        while pre and (pre[-1].startswith('//') or pre[-1].startswith(' *') or pre[-1].startswith('/**')) and not pre[-1].startswith('// ----'): c.insert(0,pre.pop())
        out[m[1]]=c
    return t,out
st,s=items('packages/slice/case-signing/contract.ts'); pt,p=items('docs/engineering/slices/splits/contracts/slice-case-signing.ts')
print('gone',[k for k in s if k not in p]);print('new',[k for k in p if k not in s])
for k in s:
    if k in p:
        a={x for x in s[k] if 'canon:' in x};b={x for x in p[k] if 'canon:' in x}
        if a!=b: print(k,'\n  -',a-b,'\n  +',b-a)
print(set(re.findall('canon:(\w+)',st))-set(re.findall('canon:(\w+)',pt)), set(re.findall('canon:(\w+)',pt))-set(re.findall('canon:(\w+)',st)))
