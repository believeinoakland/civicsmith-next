"""Round 2: the tables of PROVIDERS.md and the whole of VERDICTS.md, with product names put back."""
import json,os,re,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from final2 import final,J
N=json.load(open(J+"/scripts/names.json")); K=json.load(open(J+"/KEY.json"))
src=open(J+"/scripts/mask.py").read(); prod=eval(re.search(r'^prodwords=(\{.*\})\s*$',src,re.M)[1])
NAME={"alibaba":"Alibaba","amazon":"Amazon","amp":"Amp","anthropic":"Anthropic","augment":"Augment","bytedance":"ByteDance","cerebras":"Cerebras","cognition":"Cognition (Devin)","cohere":"Cohere","deepseek":"DeepSeek","factory":"Factory","fireworks":"Fireworks","github-microsoft":"GitHub and Microsoft","google":"Google","huggingface":"Hugging Face","jetbrains":"JetBrains","kilo":"Kilo","meta":"Meta","minimax":"MiniMax","mistral":"Mistral","moonshot":"Moonshot (Kimi)","nous":"Nous Research","ollama":"Ollama","openai":"OpenAI","opencode":"OpenCode","openrouter":"OpenRouter","perplexity":"Perplexity","poe":"Poe","stepfun":"StepFun","tabnine":"Tabnine","tencent":"Tencent (CodeBuddy)","warp":"Warp","xai-cursor":"xAI and Cursor","xiaomi":"Xiaomi (MiMo)","zai":"Z.ai"}
def unmask(p):
    k=K[p]; own=sorted(N[k],key=len,reverse=True); l=prod.get(k,[]); roots=[s for s in N[k] if s not in l]
    T={f"[Product {i}]":s for i,s in enumerate([s for s in own if s not in roots],1)}
    T["[Provider]"]={"xai-cursor":"xAI","github-microsoft":"GitHub or Microsoft"}.get(k,NAME[k].split(" (")[0]); T["The [Bundle] Subscription"]="The X Subscription"; T["[Bundle]"]="X"
    def f(s):
        for a,b in T.items(): s=(s or "").replace(a,b)
        return s
    return f
W={"allowed":"allowed","conditions-met":"allowed, conditions met","conditions-unmet":"condition not met","conflict":"unclear","not-addressed":"not addressed","barred":"barred","not-read":"not read","no-route":"no such route","approval":"approval","registration":"self-service registration","none-needed":"none needed"}
R={"barred":6,"conditions-unmet":5,"conflict":4,"not-read":3}
def route(o,k,r):
    a=[z for z in o if z["kind"]==k and (z["route"]==r or not z["route"])]
    q={z["q"]:z for z in a}
    if "Q1" not in q or q["Q1"]["route"]!=r or q["Q1"]["verdict"]=="no-route": return None
    w=max((q[x] for x in("Q1","Q2","Q3") if x in q),key=lambda z:R.get(z["verdict"],0)); return w,q.get("Q5")
if __name__=="__main__":
    F=final()
    for p in sorted(K,key=lambda p:NAME[K[p]].lower()):
        f=unmask(p); print("##",p,NAME[K[p]])
        for k in dict.fromkeys(z["kind"] for z in F[p]):
            s=[]
            for r in("R1","R2","R3"):
                t=route(F[p],k,r)
                if t: s.append(f"{r}: {t[0]['verdict']}{'/'+t[0]['by'] if t[0]['by'] else ''}({t[0]['q']}) Q5={t[1]['verdict'] if t[1] else '-'}")
            print("   ",f(k),"||"," ; ".join(s))

# ---- tables for PROVIDERS.md and VERDICTS.md ----
SH=[(r'^Qwen account',"Qwen account"),(r'trial key|Free Trial',"Trial key"),(r'Fire Pass',"Fire Pass"),(r'Nexus Enterprise',"Nexus Enterprise"),(r'^Nexus',"Nexus plans"),(r'Google AI Ultra',"Ultra in outside apps"),(r'Gemini Team plan',"Team plan"),(r'Business Edition',"Business Edition"),(r'enterprise subscription \(under',"Cloud and enterprise"),(r'Vertex',"Cloud and enterprise"),(r'API account, unpaid',"Unpaid API"),(r'Computer MCP',"Computer service"),(r'Grok API Service',"Grok API through Cursor"),(r'^Cursor individual',"Cursor plans"),(r'^Cursor',"Cursor team plans"),(r'^X |X Subscription|xAI individual',"Grok plans"),(r'Grok team plan',"Grok team plans"),(r'^Enterprise( Pro| edition| \(SaaS\))?$',"Enterprise"),(r'^Business / Enterprise$',"Business"),(r'^Service account',"Service account")]
def label(k):
    for a,b in SH:
        if re.search(a,k): return b
    if re.search(r'Copilot Business',k): return "Team"
    if re.search(r'API|[Pp]ay-as-you-go|Platform|Console|Bedrock|Vertex',k): return "API"
    if k.startswith("Non-Business"): return "Personal"
    return "Team" if re.search(r'Team|Business|[Ee]nterprise|Service|rganiz|Shared',k) else "Personal"
def cell(vals):
    """vals: [(label,text)] in order -> one cell, naming the kinds only where they differ"""
    t={}
    for l,x in vals:
        t.setdefault(x,[]); 
        if l not in t[x]: t[x].append(l)
    if len(t)==1: return next(iter(t))
    join=lambda l: l[0] if len(l)==1 else ", ".join(l[:-1])+" and "+l[-1]
    return ". ".join(f"{join([y if i==0 or y.startswith(('API','Unpaid API','Business Edition','Cloud','Fire','Nexus','Qwen','Ultra','Grok','Cursor')) else y.lower() for i,y in enumerate(l)])}: {x[0].lower()+x[1:]}" for x,l in t.items())
Q6={("conditions-unmet","application"):"Keep sensitive details out",("conditions-unmet","status"):"Asks consent of the people named",("conditions-unmet","group"):"Condition not met (see note)","conflict":"Unclear","not-addressed":"No limit found","conditions-met":"Conditions met","allowed":"Allowed","barred":"Barred","not-read":"Not read"}
Q7={("conditions-unmet","application"):"Mark them as AI-drafted",("conditions-unmet","group"):"Qualified reviewer for filings","conflict":"Unclear","not-addressed":"No limit found","conditions-met":"Conditions met","allowed":"Allowed","barred":"Barred","not-read":"Not read"}
def say(D,z): return D.get((z["verdict"],z["by"])) or D.get(z["verdict"]) or z["verdict"]
def order(): return sorted(K,key=lambda p:NAME[K[p]].lower())
P={"train":{"no":"No","no-with-exception":"No, with exceptions","off-by-setting":"Until switched off","yes":"Yes","conflict":"Unclear","not-addressed":"Not stated","not-read":"Not read"},
 "people":{"never":"Never","on-cause":"For stated causes","open":"Yes, without a cause","conflict":"Unclear","not-addressed":"Not stated","not-read":"Not read"},
 "kept":{"stated":"Stated","stated-without-figure":"No figure","not-addressed":"Not stated","not-read":"Not read"},
 "passed":{"named":"Named","kinds-only":"By kind only","not-addressed":"Not stated","not-read":"Not read"}}
CN={"alibaba","bytedance","deepseek","minimax","moonshot","stepfun","tencent","xiaomi","zai"}
def privacy(p): return json.load(open(f"{J}/round2/out-P/{p}.json"))
def terms_table():
    F=final(); L=["| Provider | Findings that name people | Letters and filings | Rules to pass on to members |","|---|---|---|---|"]
    for p in order():
        f=unmask(p); row=[]
        for q,D in(("Q6",Q6),("Q7",Q7)): row.append(cell([(label(f(z["kind"])),say(D,z)) for z in F[p] if z["q"]==q and z["verdict"]!="no-route"]) if any(z["q"]==q and z["verdict"]!="no-route" for z in F[p]) else "")
        a=sorted({label(f(z["kind"])) for z in F[p] if z["q"]=="Q4" and z["by"]=="application"}); row.append(("Yes" if a else "None found"))
        L.append(f"| {NAME[K[p]]} | "+" | ".join(row)+" |")
    return "\n".join(L)
def privacy_table():
    L=["| Provider | Trains on what is sent | People there may read it | How long kept | Who it's passed to | Chinese developer |","|---|---|---|---|---|---|"]
    for p in order():
        f=unmask(p); d=privacy(p); row=[]
        for c in("train","people","kept","passed"): row.append(cell([(label(f(k)),P[c][a["checks"][c]["verdict"]]) for a in d["accounts"] for k in a["kinds"]]))
        L.append(f"| {NAME[K[p]]} | "+" | ".join(row)+f" | {'Yes' if K[p] in CN else 'No'} |")
    return "\n".join(L)
def verdicts():
    F=final(); o=["# Every verdict on the AI providers' terms","","Generated by `judging/scripts/report2.py` from `judging/round2/`. The numbers in square brackets count the quotations of the provider's own file beside this one, from its top. Read [`../../PROVIDERS.md`](../../PROVIDERS.md) first: it says how these were reached and how far to trust them. \"By\" says who could meet a condition: the application, the team, or nobody by acting (status).",""]
    QN={"Q1":"May it connect","Q2":"On a team's server","Q3":"Keeping the credential","Q4":"Who may use it","Q5":"Unattended","Q6":"Naming people","Q7":"Letters and filings","Q8":"Registration or approval"}; RN={"R1":"key","R2":"provider's program","R3":"sign-in","":""}
    for p in order():
        f=unmask(p); o+=[f"## {NAME[K[p]]}","",f"Evidence: [`{K[p]}.md`]({K[p]}.md)",""]
        for k in dict.fromkeys(z["kind"] for z in F[p]):
            o+=[f"### {f(k)}","","| Question | Verdict | Reason | Quotations |","|---|---|---|---|"]
            for z in F[p]:
                if z["kind"]!=k or z["verdict"]=="no-route": continue
                n=f(z["note"]) if z["note"] else ""
                o.append(f"| {QN[z['q']]}{' ('+RN[z['route']]+')' if z['route'] else ''} | {W[z['verdict']]}{', by the '+{'application':'application','group':'team','status':'nature of the work'}[z['by']] if z['by'] else ''} | {(f(z['why'])+(' *'+n+'*' if n else '')).replace('|','/')} | {', '.join(map(str,z['quotes']))} |")
            o.append("")
        d=privacy(p); o+=["### Data","","| Account | Check | Answer | Reason | Quotations |","|---|---|---|---|---|"]
        for a in d["accounts"]:
            for c,v in a["checks"].items(): o.append(f"| {f(' / '.join(a['kinds']))} | {dict(train='Trains',people='People read it',kept='How long kept',place='Where',law='Law',passed='Passed to')[c]} | {v['verdict'].replace('-',' ')} | {(f(v['why'])+(' *'+f(v['note'])+'*' if v.get('note') else '')).replace('|','/')} | {', '.join(map(str,v['quotes']))} |")
        o+=["","### Openings",""]+([f"- **{f(x['what'])}** For: {f(x['who'])}. How: {f(x['how'])}. Fits: {x['fits'].replace('-',' ')}. [{', '.join(map(str,x['quotes']))}]" for x in d["openings"]] or ["None found."])+["",f"Left out: {f(d.get('left_out') or 'nothing')}",""]
    return "\n".join(o)
