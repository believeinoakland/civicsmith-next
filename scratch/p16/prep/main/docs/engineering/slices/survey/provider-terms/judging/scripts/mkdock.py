import json,os,sys,random
sys.path.insert(0,"."); from dock import pairs,merged; from agree import K
B="WORK/blind"; os.makedirs(B+"/dockets",exist_ok=True); os.makedirs(B+"/out-C",exist_ok=True)
r=random.Random(5); idx={}; n0=0
def one(p,suffix=("out-A","out-B")):
    global n0
    L=[f"# Docket {p}",""]; n=0; I=[]
    for k,a,b in pairs(p,*suffix):
        for q,rt,x,y in merged(a,b):
            opn = not(x and y) and False
            if x and y: opn = x["verdict"]!=y["verdict"] or x["verdict"] in("conditions-unmet","conflict")
            else: opn=True
            if not opn: continue
            n+=1; I.append(dict(n=n,kind=k,q=q,route=rt)); L.append(f"## {n}. {k} — {q}{' by route '+rt if rt else ''}")
            z=[v for v in(x,y) if v]; r.shuffle(z)
            for v in z: L.append(f"- `{v['verdict']}` {v.get('quotes') or ''}: {v['why']}")
            if len(z)==1: L.append("- (one reader only)")
            L.append("")
    open(f"{B}/dockets/{p}.md","w").write("\n".join(L)); idx[p]=I; n0+=n; return n
if __name__=="__main__":
    P=[p for p in sorted(K) if os.path.exists(f"{B}/out-A/{p}.json")]
    c={p:one(p) for p in P}; json.dump(idx,open("DOCK.json","w"),indent=0); print(n0,c)
