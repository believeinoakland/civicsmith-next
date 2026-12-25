import json
exec(open('second.py').read().split("r,R=L(")[0])
k,K=L('wave3-4-ai')
B='origin/claude/w2-authority'
c=[u(K,x) for x in('w3-ai-catalog','w3-own-ai-gateway','w3-ai-accounts','w3-ai-use-cut','w3-ai-use')]
c[0].update(make=True,base=B,after='claude/w2-members and claude/w2-authority')
c[0]['notes']+=f" This chain starts from {B}, which holds kernel/members and kernel/authority as they will land and isn't on main yet. Once the worktree is made, merge origin/main into it, which has fleet/keyholder as pull request 499 left it, for the next unit; keep what both sides promise. Read this unit's own change against that merge, not against origin/main."
json.dump(dict(k,chains=[c]),open('p15-ai.json','w'),indent=1,ensure_ascii=False)
