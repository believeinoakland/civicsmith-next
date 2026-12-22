import json,sys,os,collections,re
K=json.load(open("WORK/judge/KEY.json"))
def load(d,p):
    out={}
    for a in json.load(open(f"{d}/{p}.json"))["accounts"]:
        for x in a["answers"]: out.setdefault(a["kind"],{})[(x["q"],x.get("route") or "")]=x
    return out
if __name__=="__main__":
    tot=collections.Counter()
    for f in sorted(os.listdir(A)):
        p=f[:-5]
        if not os.path.exists(f"{B}/{f}"): continue
        a,b=load(A,p),load(B,p); print(f"{p} {K[p]}\n  A: {list(a)}\n  B: {list(b)}")
