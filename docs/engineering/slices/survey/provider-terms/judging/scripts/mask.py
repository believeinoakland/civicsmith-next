"""Makes the packets with names removed. Usage: mask.py OUT provider..."""
import json,re,sys,os,random
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parse import parse,T
N=json.load(open("names.json")); OUT=sys.argv[1]; P=sys.argv[2:] or sorted(N)
os.makedirs(OUT,exist_ok=True)
case=lambda s: re.IGNORECASE if len(s)>5 and s.isascii() and s not in("Factory","Fireworks","Cognition","Augment","Tabnine") else 0
def pat(s):
    a=re.escape(s); 
    return (r'(?<![A-Za-z])' if s[0].isascii() and s[0].isalnum() else '')+a+(r'(?![a-z])' if s[-1].isascii() and s[-1].isalnum() and not s.isupper() else '')
def masker(p):
    own=sorted(N[p],key=len,reverse=True); brand=N[p]
    rules=[]
    tag={}
    for s in own: tag[s]="[Provider]"
    prods=[s for s in own if s not in roots[p]]
    for k,s in enumerate(prods,1): tag[s]=f"[Product {k}]"
    allr=[(s,tag[s]) for s in own]+[(s,"[Other company]") for q in N if q!=p for s in N[q] if s not in own and s not in GENERIC]
    allr.sort(key=lambda t:-len(t[0]))
    c=[(re.compile(pat(s),case(s)),t) for s,t in allr]
    def f(t):
        t=re.sub(r'https?://\S+|(?:[\w-]+\.)+(?:com|ai|dev|io|cn|co|org|net|google|chat)\b(?:/\S*)?','[address]',t)
        t=re.sub(r'[\w.+-]+@\S+','[mail address]',t)
        for r,g in c: t=r.sub(g,t)
        return t
    return f
# words that are ordinary English: hidden only in their own provider's packet
GENERIC={"trae","dsh","Jules","HF_","qwen","vibe",".vibe","mimo","kiro","CS-3","stepcode","Amp","Factory","droid","Command R","North","Nexus","Nova","Zen","Step","Warp","Oz","Meta","Muse","Vibe","Cursor","cursor","Max plan","Opus","Comet","Sonar","Anomaly","Ark","Fireworks","Cognition","Augment","Go","HF","Entra","SST","Poe","Volcano","hermes","Nous","Vertex","nexus","sonar","nous","warp","Heavy","factory README","factory repository",".augment","fireworks"}
roots={p:N[p] for p in N}
prodwords={"alibaba":["Model Studio","Qwen Code","Qwen","百炼"],"amazon":["Bedrock","Amazon Bedrock","Kiro CLI","Kiro","Amazon Q","Amazon Q Developer","Amazon Nova","Nova"],"anthropic":["Claude Code","Claude Agent SDK","Claude Console","Claude Platform","Claude.ai","claude.ai","Claude","Cowork","Max plan"],"openai":["ChatGPT","Codex","Sora","DALL·E","chatgpt","codex"],"google":["Google Cloud","Google AI Studio","AI Studio","Google One","Google AI Pro","Google AI Ultra","Google AI Plus","Gemini Code Assist","Gemini Enterprise","Gemini CLI","Gemini","Antigravity","Vertex AI"],"github-microsoft":["GitHub","GitHub Copilot","Copilot","Copilot Studio","Azure","Microsoft Azure","Azure OpenAI","Microsoft Foundry","Microsoft 365"],"xai-cursor":["Grok Build","Grok","grok","Cursor","cursor","X Premium"],"meta":["Llama","Muse Code","Muse","Meta AI","Facebook","Instagram","WhatsApp"],"nous":["Nous Portal","Hermes Agent","Hermes","hermes"],"moonshot":["Kimi Code","Kimi"],"minimax":["MiniMax Code","mcode","mmx","Hailuo"],"zai":["GLM Coding","GLM","ZCode"],"stepfun":["Step Plan","Step Code"],"tencent":["CodeBuddy Code","CodeBuddy","codebuddy"],"xiaomi":["MiMo Code","MiMo"],"bytedance":["TRAE","Trae","Ark CLI","arkcli","方舟"],"cognition":["Devin","Windsurf"],"mistral":["Le Chat","Vibe","La Plateforme"],"opencode":["OpenCode Zen","OpenCode Go","Zen"],"factory":["droid","Droid"],"fireworks":["Fire Pass","FirePass","Nexus"],"jetbrains":["Junie"],"augment":["auggie","Auggie"],"cohere":["Command R+","Command R","Model Vault","North","Cohere Labs"],"deepseek":["DeepSeek Harness"],"warp":["Oz"],"tabnine":[],"poe":["Poe"],"perplexity":["Sonar","Comet"],"kilo":["KiloClaw","Kilo Gateway"],"amp":["Amp Free"]}
for p,l in prodwords.items(): roots[p]=[s for s in N[p] if s not in l]
rnd=random.Random(336); order=sorted(N); rnd.shuffle(order); ids={p:f"P{i+1:02d}" for i,p in enumerate(order)}
title={"A":"Which documents govern","B":"Credential","C":"Use through other software","D":"Who may use it","E":"Serving others","F":"Automation","G":"Output and subject matter","H":"Data","I":"Registration or approval","J":"Enforcement","K":"Openings"}
key={}
for p in P:
    q,prose=parse(f"{T}/{p}.md"); f=masker(p); out=[f"# Packet {ids[p]}","","Quotations are numbered. The line after each names the document and what it covers. Other lines are the collector's notes. Names are hidden.",""]
    by={}
    for k,x in enumerate(q,1): by.setdefault(x["sec"],[]).append(("q",k-1,k,x))
    prose=[z for z in prose if not re.fullmatch(r"\**(Allows?|Limits?|Words that (allow|limit))\.?:?\**",z[2].strip("- "),re.I)]
    for s,l,t,pos in prose:
        if s in title and s!="A": by.setdefault(s,[]).append(("p",pos,0,(l,t)))
        elif s=="A" and re.search(r'conflict|preced|prevail|not read|not opened',t,re.I): by.setdefault(s,[]).append(("p",pos,0,(l,t)))
        elif s=="L": by.setdefault("L",[]).append(("p",pos,0,(l,t)))
    for s in os.environ.get("SECS","ABCDEFGHIJKL"):
        if s not in by: continue
        out.append(f"## {s}. {title.get(s,'Documents not read, and why')}"); last=None
        for typ,pos,k,x in sorted(by[s],key=lambda t:(t[1],0 if t[0]=='p' else 1)):
            lab=x["label"] if typ=="q" else x[0]
            if lab!=last and lab: out.append(f"\n**{f(lab)}**")
            last=lab
            if typ=="q": out.append(f"\n[{k}] “{f(x['quote'])}”\n    — {f(x['source'])}")
            else: out.append("\nNote: "+f(x[1]))
        out.append("")
    open(f"{OUT}/{ids[p]}.md","w").write("\n".join(out)); key[ids[p]]=p
json.dump({ids[p]:p for p in order},open("KEY.json","w"),indent=1)
# leaks: any name still standing in its own packet, or a distinctive one in any
for i,p in key.items():
    t=open(f"{OUT}/{i}.md").read(); leak=set()
    for q in N:
        for s in N[q]:
            if q==p or s not in GENERIC:
                for m in re.finditer(re.escape(s),t,re.I if len(s)>4 else 0): 
                    if q!=p and len(s)<5: continue
                    leak.add(t[max(0,m.start()-12):m.end()+12].replace("\n"," "))
    if leak: print(i,p,len(leak),list(leak)[:6])
