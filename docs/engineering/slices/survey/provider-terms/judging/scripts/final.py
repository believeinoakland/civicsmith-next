import json,os,sys
sys.path.insert(0,"."); from dock import pairs,merged; from agree import K
B="WORK/blind"
def final():
    D=json.load(open("DOCK.json")); F={}
    for p,I in D.items():
        S={s["n"]:s for s in json.load(open(f"{B}/out-C/{p}.json"))["settled"]}; ix={(i["kind"],i["q"],i["route"]):S[i["n"]] for i in I}
        o=[]
        for k,a,b in pairs(p):
            for q,r,x,y in merged(a,b):
                s=ix.get((k,q,r))
                if s: v=dict(verdict=s["verdict"],by=s.get("by"),quotes=s["quotes"],why=s["why"],note=s.get("note"),how="settled",two=[z["verdict"] for z in(x,y) if z])
                else: v=dict(verdict=x["verdict"],by=None,quotes=sorted(set((x.get("quotes") or [])[:3]+(y.get("quotes") or [])[:1]))[:4],why=x["why"],note=None,how="agreed",two=[x["verdict"]])
                v.update(kind=k,q=q,route=r); o.append(v)
        F[p]=o
    return F
if __name__=="__main__":
    F=final(); ab={"allowed":"A","conditions-met":"M","conditions-unmet":"u","conflict":"?","not-addressed":"-","barred":"X","not-read":"n","no-route":" ","approval":"apr","registration":"reg","none-needed":"ok"}
    for p,o in sorted(F.items(),key=lambda t:K[t[0]]):
        print("==",K[p])
        for k in dict.fromkeys(v["kind"] for v in o):
            print("  ",k[:52].ljust(52)," ".join(q+":"+",".join((v["route"]+"=" if v["route"] else "")+ab[v["verdict"]]+({"application":"a","group":"g","status":"s"}.get(v["by"],"")) for v in o if v["kind"]==k and v["q"]==q and v["verdict"]!="no-route") for q in "Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8".split()))
