import re,os,sys,json,hashlib,html
sys.path.insert(0,".")
from parse import parse,T
from verify_norm import norm
from verify_raw import text
N=json.load(open("names.json")); os.makedirs("../cand",exist_ok=True)
MOD=re.compile(r"\b(may|must|can(?:not|'t|’t)?|shall|should|won't|don['’]t|do not|does not|not|never|only|unless|except|without|permit\w*|allow\w*|prohibit\w*|restrict\w*|require\w*|need\w*|eligible|available|support\w*|intended|designed|recommend\w*|agree\w*|bar(?:red|s)|grant\w*|join|contact)\b",re.I)
TOP=re.compile(r"(third[- ]part|on behalf|behalf of|resell|resale|sublicens|redistribut|commercial|non-?commercial|hosted|self-host|remote|server|cloud environment|virtual machine|container|automat|unattended|headless|non-interactive|programmatic|scripts?\b|bots?\b|proxy|prox(?:y|ies)|gateway|wrapper|personal use|individual use|internal (?:use|business)|volunteer|nonprofit|non-profit|open[- ]source|journalis|news|research|public official|public figure|government|lobby|political|campaign|advoca|elections?|legal advice|legal document|professional advice|profil|surveil|biometric|sensitive|personal (?:data|information)|share (?:your|an|the|account)|shar(?:e|ing) (?:account|credential|key)|credential|api key|access token|sign[- ]?in|log ?in with|oauth|single user|one user|each user|another user|end users?|multi-tenant|SaaS|your (?:own )?(?:app|application|product|service)|integrat|embed|waitlist|approval|approved|verif|store the|stored|human review|disclos|label|other (?:tools|apps|software|clients))",re.I)
tot={}
for p in (sys.argv[1:] or sorted(N)):
    q,_=parse(f"{T}/{p}.md"); have=norm(open(f"{T}/{p}.md").read()); out=[];n=0
    for u in dict.fromkeys(x["url"].rstrip(".") for x in q):
        t=text(u); 
        if not t: continue
        S=[]; 
        for s in re.split(r'(?<=[.!?。；])\s+|\n+',t):
            s=re.sub(r'\s+',' ',s).strip()
            if 40<len(s)<900 and MOD.search(s) and TOP.search(s):
                k=norm(s)
                if len(k)>30 and k not in have and not any(norm(z["quote"]) and norm(z["quote"]) in k for z in q if z["url"].rstrip(".")==u) and k not in S: S.append(k); out.append((u,s))
    d=f"../pages/{p}"
    for fn in (sorted(os.listdir(d)) if os.path.isdir(d) else []):
        t=open(f"{d}/{fn}",errors="replace").read(); u=t.split("\n",1)[0].strip()[:300]
        if u.rstrip("./") in {z["url"].rstrip("./") for z in q} and text(u.rstrip(".")): continue
        for s in re.split(r'(?<=[.!?。；])\s*|\n+',t):
            s=re.sub(r'\s+',' ',s).strip(); cn=bool(re.search('[\u4e00-\u9fff]',s))
            if (15 if cn else 40)<len(s)<900 and ((cn and re.search('不得|不可|禁止|仅|只能|应当|可以|授权|允许|须|需|未经|除非',s) and re.search('第三方|他人|转让|转售|共享|代理|自动|脚本|接口|服务器|商用|商业|个人|企业|密钥|凭证|政治|新闻|政府|法律|标识|个人信息|敏感|应用|集成|工具',s)) or (MOD.search(s) and TOP.search(s))) and norm(s) not in have: out.append((u,s))
    seen=set(); L=[];last=None
    for u,s in out:
        k=norm(s)
        if k in seen: continue
        seen.add(k)
        if u!=last: L.append(f"\n## {u}"); last=u
        L.append("- "+s); n+=1
    open(f"../cand/{p}.md","w").write("\n".join(L)); tot[p]=(n,len(" ".join(L).split()))
print(tot, sum(a for a,_ in tot.values()), sum(b for _,b in tot.values()))
