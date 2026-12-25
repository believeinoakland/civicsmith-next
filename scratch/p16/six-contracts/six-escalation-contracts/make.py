import re,sys
sys.path.insert(0,'.')
from lib import blocks
src=open('source.ts').read(); pre,items=blocks(src)
new={}
for part in open('items.txt').read().split('\n@@' if not open('items.txt').read().startswith('@@') else '@@')[1:]:
    n,_,t=part.partition('\n'); new[n.strip()]=t.strip('\n')
titles={}
for m in re.finditer(r'^([0-9a-z]{6})  (?:\S+ · \S+)\s+(.*)$',open('canon.txt').read()+"\n"+open('extra.txt').read(),re.M): titles[m.group(1)]=m.group(2)
out=[open('head.txt').read().rstrip('\n')+'\n\n'+open('imports.txt').read().rstrip('\n')+'\n']
used=set()
for n,t in items:
    if n is None:
        if 'slots of others' in t: t='// ---- for the packages above, and readers the root hands on ----'
        out.append('\n'+t+'\n\n'); continue
    if n in new: used.add(n); t=new[n]
    if t: out.append(t+'\n')
assert used==set(new),set(new)-used
o=''.join(out)
def tit(m):
    assert m.group(1) in titles,m.group(1); return f"// canon:{m.group(1)} — {titles[m.group(1)]}"
o=re.sub(r'^// canon:([0-9a-z]{6}) — .*$',tit,o,flags=re.M)
import textwrap
W=dict(width=120,break_long_words=False,break_on_hyphens=False)
def doc(m):
    t=m.group(0)
    if all(len(l)<=120 for l in t.split('\n')): return t
    body=t[3:-2]; paras=[[]]
    for l in body.split('\n'):
        l=re.sub(r'^ \*','',l).strip()
        if not l: paras.append([])
        else: paras[-1].append(l)
    paras=[' '.join(p) for p in paras if p]; r=[]
    for k,p in enumerate(paras):
        if k==len(paras)-1: p+=' */'
        w=textwrap.wrap(p,initial_indent='/** ' if k==0 else ' *  ',subsequent_indent=' *  ',**W)
        if k: r.append(' *')
        r+=w
    return '\n'.join(r)
o=re.sub(r'^/\*\*.*?\*/',doc,o,flags=re.M|re.S)
h,sep,rest=o.partition('\nimport type')
ps=[]
for p in h.split('\n//\n'):
    L=p.strip('\n').split('\n')
    if any(l.startswith('// |') for l in L) or all(len(l)<=120 for l in L): ps.append('\n'.join(L)); continue
    ps.append('\n'.join(textwrap.wrap(' '.join(l[3:] for l in L),initial_indent='// ',subsequent_indent='// ',**W)))
o='\n//\n'.join(ps)+'\n'+sep+rest
open('paper.raw.ts','w').write(o)
