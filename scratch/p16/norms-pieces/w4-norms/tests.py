import re,os
N='norms/test/workers/';B='norm-binding/test/workers/'
def split(p):
    s=open(p).read(); L=s.split('\n')
    st=next(i for i,l in enumerate(L) if l.startswith('export const Cases'))
    end=max(i for i,l in enumerate(L) if l=='});')
    head=L[:st+1]; cases=[];cur=[]
    for l in L[st+1:end]:
        cur.append(l)
        if l in('  },','    },'):
            # end of a case: 2-space or 4-space closing for `:\n    async`
            txt='\n'.join(cur)
            if l=='  },' or re.search(r'":\n    async ',txt): cases.append(cur);cur=[]
    if cur and ''.join(cur).strip(): raise Exception(p,cur[:3])
    return head,cases,L[end:]
def name(c): return next(l for l in c if l.startswith('  "'))
def join(h,c,t): return '\n'.join(h+[l for i,x in enumerate(c) for l in ((x[1:] if i==0 and x[0]=='' else x))]+t)
moves={'cited':['of two members taking a','of two members taking up','a proposal is taken up only'],
'facts':['an adoption by','an adoption is refused','a held law imposes','a member declares a norm a benchmark'],
'named':['a proposed norm or force taken'],
'named-relations':['a relation proposed is'],
'file':['a norm adopted from'],
'reads':['readNorm answers'],
'start':['the commitments slot','a call served closes'],
}
for f,pre in moves.items():
    h,c,t=split(N+f+'.cases.ts')
    m=[x for x in c if any(name(x).startswith('  "'+p) for p in pre)]
    k=[x for x in c if x not in m]
    print(f,len(c),len(m),len(k))
    open(B+f+'.cases.ts','w').write(join(h,m,t)); open(N+f+'.cases.ts','w').write(join(h,k,t))
# reads through the core
for f in os.listdir(N):
    p=N+f
    if not f.endswith('.cases.ts'): continue
    s=open(p).read(); o=s
    s=re.sub(r'value\(await act\(w, readNorm, \{ norm: ([\w.]+) \}, ([\w.]+)\)\)(\.\w)?',lambda m:(f'(await readOf(w, {m[1]}, {m[2]})){m[3]}' if m[3] else f'await readOf(w, {m[1]}, {m[2]})'),s)
    s=re.sub(r'value\(await act\(w, readNorm, \{ norm: ([\w.]+) \}\)\)(\.\w)?',lambda m:(f'(await readOf(w, {m[1]})){m[2]}' if m[2] else f'await readOf(w, {m[1]})'),s)
    s=s.replace('refusedWith(await act(w, readNorm, { norm: "STD-2025-0412-another-code" }), "norm_unknown");','refusedWith(normOf(w.norms, w.ctx.ann, "STD-2025-0412-another-code" as never), "norm_unknown");')
    if s!=o:
        s=s.replace('  readNorm,\n','',1)
        s=s.replace('  portion,\n','  portion,\n  readOf,\n',1) if '  portion,\n' in s else s.replace('  refusedWith,\n','  readOf,\n  refusedWith,\n',1)
        open(p,'w').write(s)
    if 'readNorm' in s: print('left',f,[l for l in s.split('\n') if 'readNorm' in l])
