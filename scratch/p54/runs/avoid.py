import re,subprocess,sys
pats=[r"!|\b(oops|submit|something went wrong|are you sure|users?|ledger|diverted|misused|corrupt|illegal|fraud|suspicious)\b",r"\b(content|data|instance|plane|ops?|token|network|conflicts?|most connected|practice|signals?)\b",r"\bknows\b|\bnot know\b|n't know\b",r"^(The|Not the) same person\b|\bis (not )?the same person\b",r"\b(read|typed|written|drafted|made|found|suggested|translated)\b[^.]* by (an |the )?AI\b",r"organis|recognis|labell|cancell|travell|modell|colour|favour|centre\b|defence|licence|judgement|behaviour|programme\b|catalogue|cheque|enquir|whilst|amongst|learnt|spelt|number plate|car park|post ?code|council tax|pavement|fortnight"]
for d in sys.argv[1:]:
  o=subprocess.run(["git","-C",d,"diff","-U0","origin/main...HEAD","--","packages/edge/words/src"],capture_output=True,text=True).stdout
  for l in o.split("\n"):
    if not l.startswith("+") or l.startswith("+++"): continue
    l=re.sub(r'^\+\s*"[^"]*":','',l)
    for t in re.findall(r'"((?:[^"\\]|\\.)*)"',l):
      for i,p in enumerate(pats):
        m=re.search(p,t,0 if i==3 else re.I)
        if m: print(d.split("/")[-1],"|",m.group(0),"|",t[:160])
