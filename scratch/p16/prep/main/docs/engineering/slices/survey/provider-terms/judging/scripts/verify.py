"""Opens every address and checks each quotation against the page. Usage: verify.py out.json provider..."""
import sys,os,json,re,html,subprocess,hashlib,concurrent.futures as cf
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parse import parse,T
C="cache";os.makedirs(C,exist_ok=True); OUT=sys.argv[1]
P=sys.argv[2:] or sorted(json.load(open("names.json")))
def norm(s):
    s=html.unescape(s); s=re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',s); s=re.sub(r'<[^<>]{1,300}>',' ',s)
    s=s.replace("\u2060","").replace("\u200b","")
    s=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)) if not 0xd800<=int(m[1],16)<0xe000 else ' ',s).replace('\\"','"').replace("\\n"," ")
    s=html.unescape(s); s=re.sub(r'<[^<>]{1,300}>',' ',s)
    return "".join(ch for ch in s.lower() if ch.isalnum())
def raw(u):
    m=re.match(r'https://github\.com/([^/]+/[^/]+)/blob/(.+)$',u)
    if m: return f"https://raw.githubusercontent.com/{m[1]}/{m[2]}"
    m=re.match(r'^https://github\.com/([^/]+/[^/]+)/?$',u)
    return f"https://raw.githubusercontent.com/{m[1]}/HEAD/README.md" if m else u
def get(u):
    h=f"{C}/{hashlib.sha1(u.encode()).hexdigest()}"
    if not os.path.exists(h) or os.path.getsize(h)==0:
        r=subprocess.run(["curl","-sL","--compressed","-m","25","-A","Mozilla/5.0","-w","%{http_code}","-o",h,raw(u)],capture_output=True,text=True); open(h+".s","w").write(r.stdout[-3:])
    b=open(h,"rb").read() if os.path.exists(h) else b""
    if b[:4]==b"%PDF":
        subprocess.run(["pdftotext",h,h+".txt"]); b=open(h+".txt","rb").read() if os.path.exists(h+".txt") else b
    if b[:2]==b"\x1f\x8b" and u.endswith((".tgz",".tar.gz")):
        import tarfile
        with tarfile.open(h) as z: b=b" ".join(z.extractfile(m).read() for m in z if m.isfile() and m.name.lower().endswith((".md",".txt","license",".json",".mdx")) and m.size<3_000_000)
    st=open(h+".s").read() if os.path.exists(h+".s") else "?"
    t=b.decode("utf8","replace"); t=re.sub(r'<(style)[^>]*>.*?</\1>',' ',t,flags=re.S)
    return u,st,norm(t)
items=[]
for p in P:
    for k,x in enumerate(parse(f"{T}/{p}.md")[0],1): items.append((p,k,x))
us=sorted({x["url"].rstrip(".") for _,_,x in items if x["url"]})
pages={}
with cf.ThreadPoolExecutor(16) as ex:
    for u,s,t in ex.map(get,us): pages[u]=(s,t)
saved={}
for p in P:
    d=f"{os.path.dirname(T)}/pages/{p}"; saved[p]=[norm(open(f"{d}/{f}",errors="replace").read()) for f in os.listdir(d)] if os.path.isdir(d) else []
R=[]
for p,k,x in items:
    u=(x["url"] or "").rstrip("."); s,t=pages.get(u,("?","")); parts=[norm(a) for a in re.split(r'\[…\]|\[\.\.\.\]|\n',x["quote"])]; parts=[a for a in parts if len(a)>5]
    ok=bool(parts) and all(a in t for a in parts); sv=bool(parts) and any(all(a in z for a in parts) for z in saved[p])
    R.append(dict(p=p,k=k,url=u,http=s,live=ok,saved=sv,quote=x["quote"][:160]))
json.dump(R,open(OUT,"w"),ensure_ascii=False,indent=0)
for p in P:
    r=[a for a in R if a["p"]==p]; print(f"{p:18}{len(r):4} live={sum(a['live'] for a in r):4} saved-only={sum(a['saved'] and not a['live'] for a in r):3} unmatched={sum(not a['live'] and not a['saved'] for a in r)} bad-http={sorted({a['http'] for a in r}-{'200'})}")
