import re,subprocess,json,os
S=os.path.dirname(os.path.abspath(__file__))+'/'
W='/home/user/six-filings-contracts'
def parse(txt):
    L=txt.split('\n'); out=[]; i=0
    r=re.compile(r'^(?:export\s+(?:declare\s+)?)?(const|type)\s+([A-Za-z0-9_$]+)')
    while i<len(L):
        m=r.match(L[i])
        if m:
            s=i
            while s>0 and re.match(r'^(/\*\*| \*|// canon:)',L[s-1]): s-=1
            d=0;e=i
            while True:
                l=re.sub(r'"(?:[^"\\]|\\.)*"','',L[e]); l=l.replace('=>',''); l=re.sub(r'//.*$','',l)
                for c in l:
                    if c in '({[<': d+=1
                    if c in ')}]>': d-=1
                if d<=0 and L[e].rstrip().endswith(';'): break
                e+=1
            out.append((m[2],'\n'.join(L[s:e+1]),s)); i=e+1
        else: i+=1
    return out
TIT={}
for f in ['source.ts']+['overlay/'+x for x in os.listdir(S+'overlay')]+[W+'/docs/engineering/slices/splits/contracts/'+x for x in os.listdir(W+'/docs/engineering/slices/splits/contracts')]:
    for m in re.finditer(r'// canon:([a-z0-9]{6}) — (.*)',open(f if f.startswith('/') else S+f).read()): TIT.setdefault(m[1],m[2])
for l in open(S+'canon.txt'):
    m=re.match(r'^([a-z0-9]{6})  \w+ · \w+   (.*)$',l)
    if m: TIT[m[1]]=m[2]
def wrap(prefix_first,prefix,text,suffix=''):
    words=text.split(' '); lines=[]; cur=prefix_first
    first=True
    for w in words:
        if not w: continue
        add=w if first else ' '+w
        if len(cur)+len(add)>120 and not first:
            lines.append(cur); cur=prefix+w
        else: cur+=add
        first=False
    if suffix:
        if len(cur)+len(suffix)>120:
            # pull last word down
            k=cur.rfind(' '); lines.append(cur[:k]); cur=prefix+cur[k+1:]
        cur+=suffix
    lines.append(cur); return lines
def unwrap(comment):
    b=re.sub(r'^/\*\*\s?|\s?\*/$','',comment.strip())
    ls=[re.sub(r'^ \*  ?| \*$','',l) for l in b.split('\n')]
    paras=[[]]
    for l in ls:
        if l.strip()=='' : paras.append([])
        else: paras[-1].append(l.strip())
    return ' ¶ '.join(' '.join(p) for p in paras if p)
def doc(text):
    ps=[p.strip() for p in text.split('¶')]
    out=[]
    for i,p in enumerate(ps):
        out+=wrap('/** ' if i==0 else ' *  ',' *  ',p,' */' if i==len(ps)-1 else '')
        if i<len(ps)-1: out.append(' *')
    return '\n'.join(out)
def head(text):
    out=[]
    for p in text.strip('\n').split('\n'):
        if p.strip()=='': out.append('//')
        elif p.startswith('|'): out.append('// '+p)
        else: out+=wrap('// ','// ',p)
    return '\n'.join(out)
def make(raw):
    """raw: lines: '= doc text', '@key ...', then code"""
    ls=raw.strip('\n').split('\n'); d=''; cites=[]; code=[]
    i=0
    while i<len(ls) and ls[i].startswith('= '): d+=(' ' if d else '')+ls[i][2:]; i+=1
    while i<len(ls) and ls[i].startswith('@'): cites+=ls[i][1:].split(); i+=1
    code=ls[i:]
    out=[]
    if d: out.append(doc(d))
    for c in cites: out.append(f'// canon:{c} — {TIT[c]}')
    return '\n'.join(out+code)
def split_item(t):
    m=re.match(r'(/\*\*.*?\*/\n)?((?:// canon:[^\n]*\n)*)(.*)$',t,re.S)
    return m[1] or '',m[2],m[3]
def edit(t,subs=(),code=(),cites=None,addc=(),dropc=()):
    d,c,b=split_item(t)
    u=unwrap(d)
    for a,z in subs:
        assert a in u,(a,u); u=u.replace(a,z,1)
    for a,z in code:
        assert a in b,(a,b); b=b.replace(a,z)
    ks=re.findall(r'canon:([a-z0-9]{6})',c)
    ks=[k for k in ks if k not in dropc]+list(addc)
    if cites is not None: ks=cites
    return '\n'.join([doc(u)]+[f'// canon:{k} — {TIT[k]}' for k in ks]+[b])
