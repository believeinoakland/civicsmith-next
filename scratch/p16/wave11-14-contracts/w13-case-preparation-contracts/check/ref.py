import re,os,json,sys
S=sys.argv[1];p=json.load(open(S+"/check/tc/tsconfig.json"))["compilerOptions"]["paths"]
C="docs/engineering/slices/splits/contracts/slice-case-"
txt={k:open(v[0]).read() for k,v in p.items()}
for f in("evidence","checks","preparation"):
    t=re.sub(r"\n\s*\*?(//)?\s*"," ",open(C+f+".ts").read())
    for m in set(re.findall(r"`(\w+)`(?: and `(\w+)`)? of `([\w-]+)/([\w-]+)`",t))|{(b,"",a,c) for a,c,b in re.findall(r"`([\w-]+)/([\w-]+)`'s `(\w+)`",t)}:
        for n in m[:2]:
            if n and not re.search(r"\b"+n+r"\b",txt.get(f"@civicsmith/{m[2]}-{m[3]}","")): print(f,"NO",n,m[2],m[3])
def item(pk,n):
    t=txt["@civicsmith/"+pk];m=re.search(r"\nexport (declare )?(const|type) "+n+r"\b",t)
    if not m: return n+" ??"
    s=m.start()
    L=t[:s].split("\n");i=len(L)
    while i>0 and re.match(r"(/\*\*| \*|//)",L[i-1]): i-=1
    e=re.search(r"\n(/\*\*|// )",t[s+1:]);
    return "\n".join(l for l in L[i:] if not l.startswith("// canon"))+t[s:s+1+(e.start() if e else 1500)]
for a in sys.argv[2:]:
    pk,ns=a.split(":")
    for n in ns.split(","): print("-----",pk,n);print(item(pk,n))
