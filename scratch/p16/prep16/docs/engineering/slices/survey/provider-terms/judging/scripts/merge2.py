"""terms2 = the forms + the additions + what the first pass missed, in the forms' sections."""
import re,os,sys,glob
os.chdir("WORK"); sys.path.insert(0,"judge")
from parse import parse
os.makedirs("terms2",exist_ok=True)
for f in sorted(glob.glob("terms/*.md")):
    p=os.path.basename(f)[:-3]
    if p in("FORM","STATUS"): continue
    t=open(f).read(); parts=re.split(r'^(## [A-L]\.[^\n]*)\n',t,flags=re.M); head=parts[0]; sec=[[parts[i],parts[i+1]] for i in range(1,len(parts),2)]
    ix={s[0][3]:s for s in sec}
    def add(s,x): 
        if s in ix: ix[s][1]=ix[s][1].rstrip()+"\n\n"+x+"\n"
        else: sec.append([f"## {s}. (added)",x+"\n"]); ix[s]=sec[-1]
    n=m=0
    if os.path.exists(f"additions/{p}.md"):
        a=re.split(r'^(#+ (?:Section )?[A-L]\b[^\n]*)\n',open(f"additions/{p}.md").read(),flags=re.M)
        for i in range(1,len(a),2):
            L=re.search(r'([A-L])\b',a[i].lstrip("# ").replace("Section ",""))[1]; add(L,a[i+1].strip())
    if os.path.exists(f"omitted/{p}.md"):
        o=open(f"omitted/{p}.md").read()
        for z in re.split(r'^(?=\[n\d+\])',o,flags=re.M):
            h=re.match(r'\[(n\d+)\]\s*section\s*([A-L])[^;]*;\s*account:\s*(.*?);\s*effect:',z,re.S|re.I)
            if not h:
                if z.startswith("[n"): print("bad",p,z[:120].replace("\n"," "))
                continue
            q=[re.sub(r'^\s*> ?','',l) for l in z.split("\n")[1:] if l.lstrip().startswith(">")]; src=[l for l in z.split("\n") if re.match(r'\s*—',l)]
            if not q or not src: print("bad2",p,h[1]); continue
            body=" ".join(x.strip() for x in q if x.strip()); body=re.sub(r'^[“"](.*)[”"]$',r'\1',body)
            add(h[2].upper(),f"**{re.sub(r'\s+',' ',h[3])}**\n\n> “{body}”\n\n{src[0].strip()}"); n+=1
    open(f"terms2/{p}.md","w").write(head+"".join(f"{a}\n{b}" for a,b in sorted(sec,key=lambda s:s[0][3])))
    q0=len(parse(f)[0]); q1=len(parse(f"terms2/{p}.md")[0]); print(f"{p:18}{q0:4} -> {q1:4} omitted {n}",end=" | ")
