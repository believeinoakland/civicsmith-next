import re
def fill(f,starts):
    L=open(f).read().split("\n")
    for s in starts:
        i=[k for k,l in enumerate(L) if s in l]; assert len(i)==1,(f,s,len(i)); i=i[0]
        a=i
        while not L[a].lstrip().startswith("/**") and L[a-1].strip()!="*": a-=1
        b=i
        while "*/" not in L[b] and L[b+1].strip()!="*": b+=1
        ind=re.match(r"\s*",L[a]).group(0).rstrip(" ") if L[a].startswith("  ")==False else L[a][:len(L[a])-len(L[a].lstrip())]
        lead="" 
        first=L[a].lstrip().startswith("/**")
        if not first: ind=L[a][:L[a].index("*")-1]
        words=" ".join(re.sub(r"^\s*(/\*\*|\*(?!/))\s*","",l) for l in L[a:b+1]).split()
        if words[-1]=="*/": words=words[:-2]+[words[-2]+" */"]
        p1=ind+("/** " if first else " *  "); p=ind+" *  "
        out=[];cur=p1
        for w in words:
            t=cur+("" if cur in(p1,p) and cur.endswith((" ",)) and len(cur)==len(p1) else " ")+w
            if len(t)>120: out.append(cur);cur=p+w
            else: cur=t
        out.append(cur); L[a:b+1]=out
    open(f,"w").write("\n".join(L))
fill("slice-understanding.ts",["as once it was opened to the team","but for a project the call may not learn of","read from then on what was proposed","`takeUpForTeam`, which opens it","as why something was judged to bear","or else the id of something purged","By something purged go the words"])
fill("slice-reevaluation.ts",["or else the id of something purged"])
fill("slice-aspirations.ts",["While a project's aspiration has a contact judged"])
