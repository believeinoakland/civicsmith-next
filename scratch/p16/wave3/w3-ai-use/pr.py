import re,sys
S="/tmp/claude-0/s/952222146101/scratchpad/wave3/w3-ai-use/"
t=open(S+"below2.txt").read()
g={}
import collections
G=collections.OrderedDict([
("The two kinds of a team's copy (item 556), a job of its own; the tables here go into the whole record as every declared table does, and how an export carries them isn't changed",{"j69h1r","v0y95w","xvmk0h","m99y27","j3d8gp","rv86d1","pg8wrt","5871np","r8305x","cvdzrd"}),
("What becomes of a published edition when a document in it must be destroyed (item 606), not built yet; no AI account or count of use is in an edition, and `slice/restore` changes here only by its test of the whole record",{"mtb4xp","7jqj2r","693q64","399deg"}),
("What a court order or an unlawful document reaches (item 559)",{"t5w5rx","xxcn1b","7g44pt","wp95fe"}),
("Home addresses and phone numbers in imports, agendas and minutes (item 596)",{"vkn739"}),
("What a litigation hold covers (item 598)",{"zvg7vw","8tgk19"}),
])
met=[];out=collections.OrderedDict((k,[]) for k in G);cap=[];org=[];rest=[]
for line in t.splitlines():
    m=re.match(r"  [0-9a-z]{6}  ([\w/-]+)(?:, which the unit changes)?: (.*)",line)
    if not m: continue
    for i,k in re.findall(r"(n[0-9a-z]{8}) \(([^)]*)\)",m[2]):
        if i=="n686j81az": met.append(i);continue
        for h,ks in G.items():
            if k in ks: out[h].append(i);break
        else:
            if i=="nhn74j751": pass
            elif i=="n23gykytp": load=i
            elif re.fullmatch("[0-9a-z]{6}",k) and (any(c.isdigit() for c in k) or k=="pkvndx"):
                (org if m[1]=="substrate/organisations" else cap if m[1]=="intake/capture" else rest).append((i,k,m[1]) if m[1] not in("substrate/organisations","intake/capture") else i)
            else: rest.append((i,k,m[1]))
f=lambda l:", ".join(f"`{x}`" for x in sorted(l))
r=[]
for h,l in out.items():
    if l:r.append(f"- {h}: {f(l)}.")
if cap:r.append(f"- What `intake/capture`'s pieces hold and how a link's version is shown (items 593, 558), for wave 4: {f(cap)}.")
if org:r.append(f"- The entries divided for organisations' family (#521): {f(org)}.")
r.append(f"- A test of `slice/restore` that fails on a loaded machine; it passed here, and only the starting of one more package is added to those tests: `{load}`.")
r.append("- What a refusal says beyond its code doesn't get past `kernel/ops`; no op of the AI accounts promises such a thing (`ChooseDetail` is the seam's, which no op carries): `nhn74j751`.")
bp=collections.OrderedDict()
for i,k,p in rest: bp.setdefault(p,[]).append(i)
r.append("- Known flaws of code this branch doesn't change, in packages that `app/plane` or `edge/words` only use, each with who mends it in the notice: "+"; ".join(f"`{p}` {f(l)}" for p,l in bp.items())+".")
n=len(met)+sum(map(len,out.values()))+len(cap)+len(org)+2+len(rest)
print(n,[x for x in rest if re.fullmatch("[0-9a-z]{6}",x[1])],file=sys.stderr)
body=open(S+"body.md").read().replace("@@N@@","\n".join(r))
open(S+"pr.md","w").write(body)
