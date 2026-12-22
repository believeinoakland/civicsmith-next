"""Round 2: compares the readers F and G and writes the third reader's dockets, with the words cited. Usage: dock2.py WORK"""
import json,os,re,sys,random,collections
J=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPEN={"conditions-unmet","conflict","approval"}
def load(o,p):
    r={}
    for a in json.load(open(f"{J}/round2/{o}/{p}.json"))["accounts"]:
        for x in a["answers"]: r.setdefault(a["kind"],{})[(x["q"],x.get("route") or "")]=x
    return r
def merged(a,b):
    """an answer without a route answers every route of the other reader's"""
    R=[]
    for q in sorted({q for q,_ in a}|{q for q,_ in b}):
        ra={r:x for (z,r),x in a.items() if z==q}; rb={r:x for (z,r),x in b.items() if z==q}
        rs=sorted(set(ra)|set(rb))
        if len(rs)>1 and "" in rs: rs=[r for r in rs if r]
        for r in rs: R.append((q,r,ra.get(r) or ra.get(""),rb.get(r) or rb.get("")))
    return R
def rows():
    for p in sorted(json.load(open(J+"/kinds.json"))):
        A,B=load("out-F",p),load("out-G",p)
        for k in dict.fromkeys(list(A)+list(B)):
            for q,r,x,y in merged(A.get(k,{}),B.get(k,{})): yield p,k,q,r,x,y
def is_open(x,y): return not(x and y) or x["verdict"]!=y["verdict"] or x["verdict"] in OPEN
hide=lambda s:s.replace("The X Subscription","The [Bundle] Subscription")
if __name__=="__main__":
    W=sys.argv[1]; r=random.Random(5); idx=collections.defaultdict(lambda:{"open":[],"agreed":[]}); D={}
    for p,k,q,rt,x,y in rows():
        d=D.setdefault(p,{"o":[],"a":[],"c":set()}); z=[v for v in(x,y) if v]
        for v in z: d["c"]|={c for c in v.get("quotes") or [] if isinstance(c,int)}
        rec=dict(kind=k,q=q,route=rt); h=f"{hide(k)} — {q}{' by route '+rt if rt else ''}"
        if is_open(x,y):
            idx[p]["open"].append(rec); n=len(idx[p]["open"]); r.shuffle(z)
            d["o"]+=[f"### {n}. {h}"]+[f"- `{v['verdict']}`{' by '+v['by'] if v.get('by') else ''} {v.get('quotes') or ''}: {v['why']}{' NOTE: '+v['note'] if v.get('note') else ''}" for v in z]+(["- (one reader only)"] if len(z)==1 else [])+[""]
        else:
            idx[p]["agreed"].append(rec); n=len(idx[p]["agreed"])
            d["a"].append(f"- a{n}. {h}: `{x['verdict']}` {sorted(set((x.get('quotes') or [])+(y.get('quotes') or [])))}: {x['why']}")
    for p,d in D.items():
        t=open(f"{J}/packets/{p}.md").read(); Q={int(m[1]):m[0].strip() for m in re.finditer(r'^\[(\d+)\] .*?(?=^\[\d+\] |^Note: |^\*\*|^## |\Z)',t,re.M|re.S)}
        miss=[c for c in d["c"] if c not in Q]
        if miss: print(p,"not found",miss)
        open(f"{W}/dockets/{p}.md","w").write(f"# Docket {p}\n\n## Open\n\n"+"\n".join(d["o"])+"\n## Agreed by both\n\n"+"\n".join(d["a"])+"\n\n## The quotations cited\n\n"+"\n\n".join(Q[c] for c in sorted(d["c"]) if c in Q)+"\n")
    json.dump(idx,open(J+"/round2/dockets.json","w"),indent=0); print(sum(len(v["open"]) for v in idx.values()),sum(len(v["agreed"]) for v in idx.values()))
