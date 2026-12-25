import re,glob,textwrap,subprocess,sys
R='/home/user/six-determinations-contracts'; S='/tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-determinations-contracts'
titles={}
for f in glob.glob(R+'/packages/*/*/contract.ts')+glob.glob(R+'/docs/engineering/slices/splits/contracts/*.ts'):
    for m in re.finditer(r'// canon:(\w{6}) — (.*)',open(f).read()): titles.setdefault(m.group(1),m.group(2))
def fresh(keys):
    out=subprocess.run(['node','tools/canon/cli/canon.mjs','show',','.join(keys)],cwd=R,capture_output=True,text=True,env={**__import__('os').environ,'NODE_USE_ENV_PROXY':'1','CANON_TOKEN':'proxy'}).stdout
    r={}
    for m in re.finditer(r'^(\w{6})  \w+ · [\w ]+?   (.*)$',out,re.M): r[m.group(1)]=m.group(2).strip()
    return r
def c(*ks): return ''.join(f'// canon:{k} — {titles[k]}\n' for k in ks)
def wrap(text,first,rest,width=120):
    out=[];pre=first
    for i,p in enumerate(text.strip().split('\n')):
        if p.strip()=='' : out.append(rest.rstrip());continue
        ind=''
        q=p
        if p.startswith('- '): ind='  '
        lines=textwrap.wrap(q,width=width,initial_indent=pre,subsequent_indent=rest+ind,break_long_words=False,break_on_hyphens=False)
        out+=lines;pre=rest
    return out
def doc(text):
    paras=[' '.join(p.split()) for p in re.split(r'\n\s*\n',text.strip())]
    L=[]
    for n,p in enumerate(paras):
        if n: L.append(' *')
        L+=textwrap.wrap(p,width=120,initial_indent='/** ' if n==0 else ' *  ',subsequent_indent=' *  ',break_long_words=False,break_on_hyphens=False)
    if len(L[-1])+3<=120: L[-1]+=' */'
    else:
        # push the last word down so that the closing mark fits
        w=L[-1].rsplit(' ',1); L[-1]=w[0]; L.append(' *  '+w[1]+' */')
    return '\n'.join(L)+'\n'
def head(text):
    out=[]
    for para in re.split(r'\n\s*\n',text.strip()):
        if out: out.append('//')
        if para.lstrip().startswith('|'): out+=['// '+l.strip() for l in para.strip().split('\n')]
        else: out+=textwrap.wrap(' '.join(para.split()),width=120,initial_indent='// ',subsequent_indent='// ',break_long_words=False,break_on_hyphens=False)
    return '\n'.join(out)+'\n'
class Src:
    def __init__(s,path):
        s.L=open(path).read().split('\n')
        s.items=[];i=0;L=s.L
        rx=re.compile(r'^(?:export (?:declare )?)?(?:const|type) (\w+)')
        while i<len(L):
            m=rx.match(L[i])
            if m:
                a=i
                while a>0 and re.match(r'^(/\*\*| \*|// canon:)',L[a-1]): a-=1
                d=0;e=i
                while True:
                    t=re.sub(r'//.*$','',re.sub(r'"(?:[^"\\]|\\.)*"','',L[e]).replace('=>',''))
                    d+=sum(t.count(x) for x in '({[<')-sum(t.count(x) for x in ')}]>')
                    if d<=0 and L[e].rstrip().endswith(';'): break
                    e+=1
                s.items.append((m.group(1),'\n'.join(L[a:e+1])));i=e+1
            else: i+=1
        s.map=dict(s.items)
    def __getitem__(s,n): return s.map[n]+'\n'
