import re
p='/tmp/claude-0/s/952222146101/scratchpad/wave11-14-contracts/w13-case-preparation-contracts/fix.py'
s=open(p).read()
s=re.sub(r"rx=r'.*?'\.join", lambda m:"rx=r'(?:\\\\s*\\\\n\\\\s*(?:\\\\*|//)?\\\\s*|\\\\s)'.join".replace('\\\\','\\'), s, count=1)
s+='''
def reflow(f):
    L=open(P+f).read().split("\\n"); out=[]; k=0
    lead=re.compile(r"^(\\s*)(/\\*\\*|\\*|//)( ?)(\\s*)(.*)$")
    while k<len(L):
        if len(L[k])<=120 or not lead.match(L[k]) or "canon:" in L[k] or "| " in L[k][:9]: out.append(L[k]); k+=1; continue
        ind,mk,_,sp,txt=lead.match(L[k]).groups()
        bullet=txt.startswith(("- ","* "))
        # following lines of the paragraph
        acc=[txt]; k+=1
        def ended(x): return x.rstrip().endswith("*/")
        while not ended(acc[-1]) and k<len(L):
            m=lead.match(L[k])
            if not m or m.group(2)=="/**" or not m.group(5) or m.group(5).startswith("- ") or m.group(5)=="/" or m.group(5).startswith("canon:"): break
            acc.append(m.group(5)); k+=1
        words=" ".join(acc).split()
        cont_mk="//" if mk=="//" else "*"
        base=ind if mk=="//" else (ind+" " if mk=="/**" else ind)
        extra=sp+("  " if bullet else "")
        if mk=="/**": first=ind+"/** "; rest=ind+" *  "
        elif mk=="//": first=ind+"// "+sp; rest=ind+"// "+extra
        else: first=ind+"* "+sp; rest=ind+"* "+extra
        cur=first; new=True
        for w in words:
            add=w if new else " "+w
            if len(cur+add)>120: out.append(cur); cur=rest+w
            else: cur+=add
            new=False
        out.append(cur)
    open(P+f,"w").write("\\n".join(out))
for f in ["slice-case-evidence.ts","slice-case-checks.ts","slice-case-preparation.ts"]: reflow(f)
'''
open(p,'w').write(s)
