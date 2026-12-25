import sys;sys.path.insert(0,sys.path[0]);from mend import *
o=dict(T)
for k in T:
    n=0
    for p in sorted(paras(k),reverse=True):
        s,e,first,rest,text,tail=p
        if first is None: continue
        w=text.split(" ");w[-1]+=tail
        x="\n".join(wrap(w,first,rest))
        if x!=T[k][s:e]: n+=1; ex=(T[k][s:e],x)
    print(k,n,len(paras(k)));
    if n: print(ex[0]);print(ex[1])
