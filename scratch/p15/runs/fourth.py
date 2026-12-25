import json
exec(open('second.py').read().split("r,R=L(")[0])
t,T=L('wave3-2-time')
B='origin/claude/w3-time-acts'
c=[u(T,x) for x in('w3-calendar-users','w3-calendar-move','w3-calendar')]
for v in c: v['notes']+=" This family must also meet the notices ncq3q58xk and npxntfkp0 (substrate/norms no longer registers its in-force read) and nm473151q (substrate/obligations takes calendar's handle): read each, take it in the unit of the three whose work it belongs to (users, move, calendar, in that order), and say in the account which are met and which are left to the next."
c[0].update(make=True,base=B,after='claude/w2-members, claude/w2-authority and claude/w3-time-acts')
c[0]['notes']+=f" This chain starts from {B}, finished and not on main yet. Once the worktree is made, merge origin/claude/w2-authority into it, which holds kernel/members and kernel/authority as they will land; keep what both sides promise. Read this unit's own change against that merge, not against origin/main."
json.dump(dict(t,chains=[c]),open('p15-calendar.json','w'),indent=1,ensure_ascii=False)
v=clean(u(T,'w3-time-acts')) if 'clean' in globals() else u(T,'w3-time-acts')
v['from']='land'; json.dump(dict(t,chains=[[v]]),open('land-w3-time-acts.json','w'),indent=1,ensure_ascii=False)
