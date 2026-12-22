import json,os,re,sys,collections
sys.path.insert(0,"."); from agree import load,K
B="WORK/blind"
# for each canonical kind (reader A's list), which of reader B's kinds matches
M={"P06":[1,0],"P08":[0,0,1,2],"P10":[0,0,1],"P16":[0,0,1,2,3,4],"P17":[0,1,1],"P18":[0,1,1],"P21":[1,2],"P23":[0,1,1],"P29":[0,1,None],"P05":[0,1,2]}
XB={"P05":[3],"P21":[0]}
def pairs(p,a="out-A",b="out-B"):
    A,Bb=load(f"{B}/{a}",p),load(f"{B}/{b}",p); ka,kb=list(A),list(Bb); m=M.get(p,list(range(len(ka))))
    out=[(k,A[k],Bb[kb[m[i]]] if m[i] is not None and m[i]<len(kb) else {}) for i,k in enumerate(ka)]
    out+=[(kb[i],{},Bb[kb[i]]) for i in XB.get(p,[])]
    return out
def merged(a,b):
    """question/route -> (x,y); an answer without a route answers every route of the other reader's"""
    R=[]; qs=sorted({q for q,_ in a}|{q for q,_ in b})
    for q in qs:
        ra={r:x for (z,r),x in a.items() if z==q}; rb={r:x for (z,r),x in b.items() if z==q}
        rs=sorted(set(ra)|set(rb)); 
        if len(rs)>1 and "" in rs: rs=[r for r in rs if r]
        for r in rs: R.append((q,r,ra.get(r) or ra.get(""),rb.get(r) or rb.get("")))
    return R
if __name__=="__main__":
    t=collections.Counter(); per={}
    for p in sorted(K):
        if not os.path.exists(f"{B}/out-A/{p}.json"): continue
        s=d=0
        for k,a,b in pairs(p):
            for q,r,x,y in merged(a,b):
                if x and y:
                    e=x["verdict"]==y["verdict"]; s+=e; d+=not e; t[q,e]+=1
                    pos={"allowed","conditions-met"}
                    if not e and {x["verdict"],y["verdict"]}<=pos: t[q,"near"]+=1
        per[p]=(s,d)
    for q in "Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8".split(): print(q,"same",t[q,True],"differ",t[q,False],"of which allowed vs conditions-met",t[q,"near"])
    print({K[p]:v for p,v in per.items()})
