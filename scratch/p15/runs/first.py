import json
def L(f): 
    d=json.load(open(f+'.json')); return d,{u['short']:u for c in d['chains'] for u in c}
r,R=L('wave2-2-record'); a,A=L('wave2-3-authority'); c,C=L('wave2-4-case'); t,T=L('wave3-2-time'); k,K=L('wave3-4-ai')
over=lambda b: f" This branch stands on {b}, whose own changes are another unit's, already checked: read this unit's change against that branch (`git diff {b}...HEAD`), not against origin/main."
def on(u,b,**x): return dict(u,notes=u['notes']+over(b),**x)
pas=dict(R['w2-passages'],make=True,base='origin/main')
mem=dict(A['w2-members'],**{'from':'check'}); mem.pop('make'); mem.pop('base')
mem['land']+=" The flaw negpjgnty (a test of intake/file-safety that fails when the machine is loaded): mend it here at its cause, in that test world alone, if that is small; otherwise land past it, naming it."
tim=dict(T['w3-time-reads'],**{'from':'check'}); tim.pop('make'); tim.pop('base')
b='origin/claude/w2-case-document'
jud=on(C['w2-case-judging'],b,make=True,base=b,after='claude/w2-case-document')
ch=[[pas],[mem,on(A['w2-authority'],'claude/w2-members')],[tim,on(T['w3-time-acts'],'claude/w3-time-reads')],[jud],[dict(K['w3-keyholder'],make=True,base='origin/main')]]
# scratch differs by wave: one run for each
for n,d,chs in(('p15-wave2',r,[ch[0],ch[1],ch[3]]),('p15-wave3',t,[ch[2],ch[4]])):
    json.dump(dict(d,chains=chs),open(n+'.json','w'),indent=1,ensure_ascii=False)
