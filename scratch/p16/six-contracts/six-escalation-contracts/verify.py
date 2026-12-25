import re
from lib import blocks
def items(f):
    t=open(f).read(); _,b=blocks(t); d={}
    for n,x in b:
        if n:
            d[n]=x
    return d
a,b=items('source.ts'),items('paper.ts')
T={m.group(1):m.group(2) for m in re.finditer(r'^([0-9a-z]{6})  \S+ · \S+\s+(.*)$',open('canon.txt').read()+"\n"+open('extra.txt').read(),re.M)}
strip=lambda x:re.sub(r'(?m)^(// canon:\w{6}) — .*$',r'\1',x)
n=lambda x:re.sub(r'\s+',' ',strip(x))
code=lambda x:re.sub(r'(?s)/\*\*.*?\*/','',strip(x))
same=[k for k in a if k in b and n(a[k])==n(b[k])]
words=[k for k in a if k in b and n(a[k])!=n(b[k]) and n(code(a[k]))==n(code(b[k]))]
changed=[k for k in a if k in b and n(a[k])!=n(b[k]) and k not in words]
retitled=[k for k in same if a[k]!=b[k]]
print('source',len(a),'same',len(same),'retitled of them',retitled)
print('words or citations alone',len(words),words); print('code too',len(changed),changed)
print('gone',[k for k in a if k not in b],'new',[k for k in b if k not in a])
for m in re.finditer(r'canon:(\w{6}) — (.*)',open('paper.ts').read()): assert T[m.group(1)]==m.group(2),m.group(0)
print('ok titles; keys no longer cited',set(re.findall(r'canon:(\w{6})',open('source.ts').read()))-set(re.findall(r'canon:(\w{6})',open('paper.ts').read())))
