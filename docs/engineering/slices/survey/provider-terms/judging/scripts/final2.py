"""Round 2: the verdicts, from F and G where they agree and from the third reader where they don't. Usage: final2.py [-v P11,P32]"""
import json,os,sys,collections
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from dock2 import rows,is_open,J
def final():
    F=collections.defaultdict(list); n=collections.Counter(); T={}
    fixes=json.load(open(J+"/round2/corrections.json")) if os.path.exists(J+"/round2/corrections.json") else {}
    for p,k,q,r,x,y in rows():
        if p not in T:
            t=json.load(open(f"{J}/round2/out-T/{p}.json")); T[p]=({s["n"]:s for s in t["settled"]},{s["a"]:s for s in t.get("changed",[])})
        o=is_open(x,y); n[p,o]+=1; i=n[p,o]; s=T[p][0][i] if o else T[p][1].get(i)
        how="settled" if o else "changed by rule" if s else "agreed"
        s=s or dict(x,quotes=sorted(set((x.get("quotes") or [])+(y.get("quotes") or [])))[:4])
        v=dict(kind=k,q=q,route=r,verdict=s["verdict"],by=s.get("by"),quotes=s.get("quotes") or [],why=s["why"],note=s.get("note"),rule=s.get("rule"),how=how,two=[z["verdict"] for z in(x,y) if z],id=("n" if o else "a")+str(i))
        c=fixes.get(p,{}).get(v["id"])
        if c: v.update(c,how="corrected")
        F[p].append(v)
    return F
AB={"allowed":"A","conditions-met":"M","conditions-unmet":"u","conflict":"?","not-addressed":"-","barred":"X","not-read":"n","no-route":" ","approval":"apr","registration":"reg","none-needed":"ok"}
if __name__=="__main__":
    K=json.load(open(J+"/KEY.json")); F=final(); v=sys.argv[2].split(",") if len(sys.argv)>2 else None
    for p,o in sorted(F.items(),key=lambda t:K[t[0]]):
        if v and p not in v: continue
        print("==",p,K[p])
        for k in dict.fromkeys(z["kind"] for z in o):
            if v:
                print("--",k)
                for z in o:
                    if z["kind"]==k and z["verdict"]!="no-route": print("  ",z["id"],z["q"],z["route"],z["verdict"],z["by"] or "",z["quotes"],z["why"],"|",z["note"] or "","|",z["how"],z["rule"] or "")
            else: print("  ",k[:44].ljust(44)," ".join(q+":"+",".join((z["route"]+"=" if z["route"] else "")+AB[z["verdict"]]+({"application":"a","group":"g","status":"s"}.get(z["by"],"")) for z in o if z["kind"]==k and z["q"]==q and z["verdict"]!="no-route") for q in "Q1 Q2 Q3 Q4 Q5 Q6 Q7 Q8".split()))
