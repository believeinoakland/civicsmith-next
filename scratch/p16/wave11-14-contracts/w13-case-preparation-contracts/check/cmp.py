import re,sys
S=sys.argv[1];C="docs/engineering/slices/splits/contracts/slice-case-"
F={"src":S+"/source.ts","E":C+"evidence.ts","K":C+"checks.ts","P":C+"preparation.ts"}
def parse(f):
    L=open(f).read().split("\n");its=[]
    for i,l in enumerate(L):
        m=re.match(r"(export )?(declare )?(type|const|function|interface) (\w+)",l)
        if m:
            j=i
            while j>0 and re.match(r"(/\*\*| \*|//)",L[j-1]): j-=1
            its.append((m[4],j,i))
    d={}
    for k,(n,j,i) in enumerate(its):
        e=its[k+1][1] if k+1<len(its) else len(L)
        x=L[j:e]
        # drop floats after blank
        out=[];seen=False
        for q,l in enumerate(x):
            if q> i-j and l=="": break
            out.append(l)
        d[n]="\n".join(out)
    return d
I={k:parse(f) for k,f in F.items()}
print({k:len(v) for k,v in I.items()})
for n in I["src"]:
    w=[k for k in"EKP" if n in I[k]]
    if len(w)!=1: print("PLACED",n,w)
for k in"EKP": print(k,"new:",*[n for n in I[k] if n not in I["src"]])
def norm(x): return re.sub(r"\s+"," ",re.sub(r"\n\s*\*?\s*"," ",x).replace("export declare const","export const")).strip()
f=lambda x:re.sub(r"([.;:,] )",r"\1\n",re.sub(r"\n \*\s+"," ",x))
a=b="";same=0
for n in I["src"]:
    for k in"EKP":
        if n in I[k]:
            if norm(I[k][n])!=norm(I["src"][n]): a+=f"\n=== {n} [{k}]\n"+f(I["src"][n]);b+=f"\n=== {n} [{k}]\n"+f(I[k][n])
            else: same+=1
print("same",same);open(S+"/check/a.txt","w").write(a);open(S+"/check/b.txt","w").write(b)
