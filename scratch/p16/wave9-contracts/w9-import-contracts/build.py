import re,sys,json,subprocess,textwrap
from items import parse
from edits import EDIT
W=120
R='/home/user/w9-import-contracts'
it,order=parse('source.ts'); asg=json.load(open('assign.json'))
ts={}
for l in open('canon.txt'):
    m=re.match(r'([0-9a-z]{6})  \S+ · \S+\s+(.*)',l)
    if m: ts[m.group(1)]=m.group(2).strip()
def reflow_block(block):
    """a /** */ comment, its lines joined and filled; table and list lines keep their breaks"""
    ind=re.match(r' *',block).group(0)
    b=block.strip(); body=b[3:-2]
    lines=[re.sub(r'^ *\* ?','',l) if i else l.strip() for i,l in enumerate(body.split('\n'))]
    paras=[];cur=None
    for l in lines:
        l=l.rstrip()
        if l.strip()=='' : cur=None; paras.append(('blank','')) ; continue
        if l.strip().startswith('|'): paras.append(('raw',l.strip())); cur=None; continue
        if re.match(r'(- |  \w)',l) and not l.startswith('   '): cur=['li',l.strip()]; paras.append(cur); continue
        if cur is None: cur=['p',l.strip()]; paras.append(cur)
        else: cur[1]+=' '+l.strip()
    while paras and paras[-1][0]=='blank': paras.pop()
    while paras and paras[0][0]=='blank': paras.pop(0)
    whole=' '.join(p[1] for p in paras)
    if len(paras)==1 and len(ind)+4+len(whole)+3<=W: return f'{ind}/** {whole} */'
    out=[]
    for k,t in paras:
        if k=='blank': out.append(''); continue
        if k=='raw': out.append(t); continue
        out+=textwrap.wrap(t,W-len(ind)-4,subsequent_indent='  ' if k=='li' else '',break_long_words=False,break_on_hyphens=False)
    r=[f'{ind}/** {out[0]}']+[(f'{ind} *  {l}' if l else f'{ind} *') for l in out[1:]]
    if out[-1].startswith('|') or len(r[-1])+3<=W: r[-1]+=' */'
    else:
        # carry the last word down, so that the end stands within the width
        h,_,t=r[-1].rpartition(' '); r[-1]=h; r.append(f'{ind} *  {t} */')
    return '\n'.join(r)
def reflow(text): return re.sub(r'^ */\*\*.*?\*/',lambda m:reflow_block(m.group(0)),text,flags=re.S|re.M)
def canon(text):
    def f(m):
        return '\n'.join(f'{m.group(1)}// canon:{k} — {ts[k]}' for k in m.group(2).split())
    return re.sub(r'^( *)//c ([a-z0-9 ]+)$',f,text,flags=re.M)
def declare(t): return re.sub(r'\s=\s+\w+Impl;$',';',re.sub(r'^export const ','export declare const ',t,flags=re.M))
used={};changes=[]
def item(name,paper):
    assert name in it,name
    assert name not in used,(name,'twice'); used[name]=paper
    t=it[name]['text']
    t=t.replace('mtb4xp — A published edition is deleted where a court orders it or its material is unlawful to hold, and a later edition can say why','mtb4xp — '+ts['mtb4xp'])
    t=declare(t)
    if name=='BringingFailure':
        t=t.replace(_bf[_a:_z],'  | EditionUnplaced\n'); changes.append((name,'the seven codes by which an edition goes nowhere are `EditionUnplaced` of `slice/import`, which judges it; their comments went with them'))
    if name in EDIT:
        for old,new,why in EDIT[name]:
            if old is None: t=new.strip('\n')
            else:
                flat=re.sub(r'(?<![|*])\n *\*  (?!\|)',' ',t)
                assert flat.count(old)==1,(name,old,flat.count(old)); t=flat.replace(old,new)
            changes.append((name,why))
        t=canon(reflow(t))
    return t
def head(txt):
    out=[];para=[]
    def flush():
        if para: out.extend(textwrap.wrap(' '.join(para),W-3,break_long_words=False,break_on_hyphens=False)); para.clear()
    for l in txt.strip('\n').split('\n'):
        if l.strip()=='//': flush(); out.append('')
        else: para.append(l[2:].strip())
    flush(); return '\n'.join(('// '+l).rstrip() for l in out)
_bf=it['BringingFailure']['text']
_a=_bf.index('  /** An edition of the same number is held'); _z=_bf.index('  | FileOverLimit')
CUT=_bf[_a:_z].rstrip()+';'
_es=it['EditionShown']['text']
CHK='export type CheckInHand = '+_es[_es.index('Pick<CaseCheck'):_es.index('      })\n    | null;')]+'};'
def REEX(paper):
    k=[n for n in order if used.get(n)=='slice-import-keeping']+['CheckInHand','EditionUnplaced','TakenFromEdition']
    const=[n for n in k if n in it and re.search(r'^export const',it[n]['text'],re.M)]
    ty=sorted(set(k)-set(const),key=str.lower)
    return 'export type { '+', '.join(ty)+' } from "@civicsmith/slice-import-keeping";\nexport { '+', '.join(sorted(const,key=str.lower))+' } from "@civicsmith/slice-import-keeping";'
def make(paper):
    src=open(f'tmpl/{paper}.ts').read()
    h,rest=src.split('\n\n',1)
    out=[head(h),'']
    chunk=[]
    def flush():
        if chunk: out.append(canon(reflow('\n'.join(chunk)))); chunk.clear()
    for l in rest.split('\n'):
        if l.startswith('@@ '):
            flush()
            for n in l[3:].split(): out.append(item(n,paper))
        elif l=='@@cut unplaced': chunk.append(CUT)
        elif l=='@@reexport':
            flush(); out.append(REEX(paper))
        elif l=='@@cut check': chunk.append(CHK)
        else: chunk.append(l)
    flush()
    open(f'out/{paper}.raw.ts','w').write('\n'.join(out)+'\n')
    p=subprocess.run(['pnpm','exec','biome','format','--stdin-file-path=packages/x/contract.ts'],cwd=R,stdin=open(f'out/{paper}.raw.ts'),capture_output=True,text=True)
    if p.returncode or not p.stdout.strip(): print('BIOME',p.stderr[-1500:]); return
    f=p.stdout
    open(f'out/{paper}.ts','w').write(f)
    n=len(f.encode()); names=re.findall(r'^export declare const (\w+)',f,re.M)
    add=sum(-8+len(x)+7+2*len(x)+11 for x in names)+40*8
    over=[i+1 for i,l in enumerate(f.split('\n')) if len(l)>120 and 'canon:' not in l]
    items=len(re.findall(r'^export (?:declare )?(?:const|type) \w+',f,re.M))
    print(f'{paper}: formatted {n}, bound about {n+add}, items {items}, long lines {over}')
    return f
if __name__=='__main__':
    P=[p for p in ['slice-import-keeping','slice-import','slice-import-arrivals','slice-import-lens'] if __import__('os').path.exists(f'tmpl/{p}.ts')]
    F={p:make(p) for p in P}
    print('not placed:',[n for n in order if n not in used])
    print('moved from the drawing:',[(n,used[n]) for n in used if asg[n].replace('/','-')!=used[n]])
    print('edits unused:',[n for n in EDIT if n not in used])
    json.dump(changes,open('changes.json','w'))
    decl={}
    for p,f in F.items():
        if not f: continue
        for n in re.findall(r'^export (?:declare )?(?:const|type) (\w+)',f,re.M):
            if n in decl and n!='RegistrationRefused': print('DOUBLE',n,decl[n],p)
            decl[n]=p
    for p,f in F.items():
        if not f: continue
        local=set(re.findall(r'\b(\w+)\b',re.sub(r'/\*.*?\*/|//.*','',f,flags=re.S)))
        for m in re.finditer(r'`(\w+)(?:\.\w+)?`(.{0,45})',re.sub(r'\n *(\*|//) *',' ',f)):
            n=m.group(1)
            if n in decl and decl[n]!=p and n not in local: print('  names above/beside:',p,n,'|',m.group(2))
            if n in it and n not in decl: print('  gone',n)
