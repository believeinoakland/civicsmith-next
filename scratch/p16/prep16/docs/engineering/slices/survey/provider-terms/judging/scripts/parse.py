"""Reads the provider forms into one list of quotations: section, account label, quote, source line, note, url."""
import re,glob,os,json,sys
T=os.environ.get("TERMS","WORK/terms")
SEC=re.compile(r'^## ([A-L])\.\s*(.*)')
def parse(f):
    L=open(f,encoding="utf8").read().split("\n"); out=[];prose=[];sec=None;label="";i=0
    while i<len(L):
        s=L[i]; m=SEC.match(s)
        if m: sec=m[1];label="";i+=1;continue
        if s.startswith("### "): label=s[4:].strip();i+=1;continue
        m=re.match(r'^\s*[-*]?\s*\*\*(?:Applies to:\*\*\s*(.*)|(.+?)\*\*\s*)$',s)
        if m: label=(m[1] or m[2] or "").strip(" *:");i+=1;continue
        q=re.match(r'^(\s*)> ?(.*)$',s)
        if q and sec and not re.match(r'^\s*> ?— ',s):
            buf=[q[2]];i+=1
            while i<len(L) and re.match(r'^\s*>',L[i]) and not re.match(r'^\s*> ?— ',L[i]):
                buf.append(re.sub(r'^\s*> ?','',L[i]));i+=1
            j=i
            while j<len(L) and not L[j].strip(): j+=1
            src=""
            if j<len(L) and ("http" in L[j]) and not re.match(r'^\s*> ?[“"]',L[j]):
                src=re.sub(r'^\s*(> ?)?(— )?','',L[j]).strip(); i=j+1
            t="\n".join(buf).strip(); t=re.sub(r'^[“"](.*)[”"]$',r'\1',t,flags=re.S)
            u=re.search(r'https?://[^\s>,;)]+',src)
            out.append(dict(sec=sec,label=label,quote=t,source=src,url=u[0] if u else None)); continue
        if s.strip() and sec: prose.append((sec,label,s.strip(),len(out)))
        i+=1
    return out,prose
if __name__=="__main__":
    n=0
    for f in sorted(glob.glob(T+"/*.md")):
        b=os.path.basename(f)[:-3]
        if b in("FORM","STATUS"):continue
        q,_=parse(f); n+=len(q)
        print(f"{b:18}{len(q):4} nourl={sum(1 for x in q if not x['url'])} secs={''.join(sorted(set(x['sec'] for x in q)))}")
    print("total",n)
