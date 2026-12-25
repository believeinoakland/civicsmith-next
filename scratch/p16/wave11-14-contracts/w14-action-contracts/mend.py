import re
P="/home/user/w14-action-contracts/docs/engineering/slices/splits/contracts/"
F={k:P+f"slice-{v}.ts" for k,v in dict(K="action-keeping",A="action",H="litigation-holds",D="action-dates").items()}
T={k:open(p).read() for k,p in F.items()}
W=120
def wrap(words,first,rest):
    out=[];cur=first
    for w in words:
        if len(cur)+len(w)+(0 if cur in(first,rest) else 1)>W and cur not in(first,rest): out.append(cur);cur=rest+w
        else: cur+=w if cur in(first,rest) else " "+w
    out.append(cur);return out
def paras(k):
    """every comment paragraph: (start,end,first,rest,text,tail)"""
    t=T[k];r=[]
    for m in re.finditer(r"^([ ]*)/\*\*.*?\*/",t,re.M|re.S):
        ind=m[1];lines=m[0].split("\n");cur=[];pos=m.start();acc=[];off=pos
        for i,l in enumerate(lines):
            body=re.sub(r"^\s*/\*\* ?|^\s*\* ? ?","",l)
            end=body.endswith("*/")
            if end: body=re.sub(r"\s*\*/$","",body)
            sep=body.strip()=="" or body.startswith("|")
            if sep:
                if cur: r.append((cur[0][0],cur[-1][1],cur[0][3],ind+" *  "," ".join(x[2] for x in cur),""));cur=[]
                if body.startswith("|"): r.append((off,off+len(l),None,None,body," */" if end else ""))
            else: cur.append((off,off+len(l),body.strip(),ind+"/** " if i==0 else ind+" *  "))
            if end and cur: r.append((cur[0][0],cur[-1][1],cur[0][3],ind+" *  "," ".join(x[2] for x in cur)," */"));cur=[]
            off+=len(l)+1
    off=0;cur=[]
    for l in t.split("\n"):
        if l.startswith("// ") and not l.startswith("// canon") and not l.startswith("// |") and not l.startswith("// ----"): cur.append((off,off+len(l),l[3:]))
        else:
            if cur: r.append((cur[0][0],cur[-1][1],"// ","// "," ".join(x[2] for x in cur),""));cur=[]
            if l.startswith("// |"): r.append((off,off+len(l),None,"//",l[3:],""))
        off+=len(l)+1
    return r
def doc(k,old,new,n=1):
    hits=[p for p in paras(k) if old in p[4]]
    assert len(hits)==n,(k,len(hits),old)
    for s,e,first,rest,text,tail in sorted(hits,reverse=True):
        assert text.count(old)==1,(old)
        nt=text.replace(old,new)
        if first is None:
            pre=T[k][s:e];line=pre.replace(old,new)
            T[k]=T[k][:s]+line+T[k][e:];continue
        words=nt.split(" ")
        if tail: words=words[:-1]+[words[-1]+" */"] if words[-1] else words
        T[k]=T[k][:s]+"\n".join(wrap(words,first,rest))+T[k][e:]
def code(k,old,new):
    assert T[k].count(old)==1,(k,T[k].count(old),old);T[k]=T[k].replace(old,new)
def after(k,mark,text): code(k,mark,mark+text)
def save():
    for k,p in F.items(): open(p,"w").write(T[k])
