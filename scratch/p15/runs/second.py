import json
def L(f):
    d=json.load(open(f+'.json')); return d,{u['short']:u for c in d['chains'] for u in c}
KEYS=" Before the pull request is opened, and again after main is merged in, run `canon package-keys --check --since origin/main`: `ci` compares the key list of every package the branch touches, a test file or a manifest included, and fails on one that is out of date. Write each it names with `canon package-keys <folder>` and commit it."
def u(U,s,**x):
    v=dict(U[s]); v['land']=v.get('land','')+KEYS; v.update(x); return v
r,R=L('wave2-2-record'); a,A=L('wave2-3-authority'); c,C=L('wave2-4-case'); f,F=L('wave3-3-fetch'); s,S=L('args')
def clean(v):
    for k in('make','base'): v.pop(k,None)
    return v
def out(n,d,ch): json.dump(dict(d,chains=ch),open(n+'.json','w'),indent=1,ensure_ascii=False)
B='origin/claude/w2-authority'
note=f" This chain starts from {B}, which holds kernel/members and kernel/authority as they will land and isn't on main yet: read this unit's own change against the branch it was made from, not against origin/main. An older branch claude/w3-fetch-users holds an unfinished commit of a stopped worker: don't open it."
fu=u(F,'w3-fetch-users',branch='claude/w3-fetch-users-2',wt='/home/user/w3-fetch-users-2',make=True,base=B,after='claude/w2-members and claude/w2-authority'); fu['notes']+=note
rest=[u(F,x) for x in('w3-attestations','w3-member-sign-ins','w3-fetch-rest')]
out('p15-fetch',f,[[fu]+rest])
s2=u(S,'p14-subjects-2',make=True,base='origin/main'); s3=u(S,'p14-subjects-3')
out('p15-subjects',s,[[s2,s3]])
for x,d,U in(('w2-passages',r,R),('w2-members',a,A),('w2-authority',a,A),('w2-case-facts',c,C),('w2-case-document',c,C),('w2-case-judging',c,C)):
    v=clean(u(U,x)); v['from']='land'; out('land-'+x,d,[[v]])
