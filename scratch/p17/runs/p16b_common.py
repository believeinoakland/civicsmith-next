# What fetch-rest-build.py, instance-build.py and capture-users-build.py share: pieces_common.py's words, brought to main after 533 and 534.
import json,os
from pieces_common import S,PAP,OW,CANON,TRAILER,SESSION,FAST,STORE556,rules as _rules,land as _land
def _cut(s,a,z,b):
    assert s.count(a)==1,(s.count(a),a); i=s.index(a); j=s.index(z,i); return s[:i]+b+s[j:]
RUNS={
 'norms':'the contracts of norms on paper (claude/w4-norms-contracts, documents alone)',
 'ai':'the use of AI accounts (claude/w3-ai-use-cut, then claude/w3-ai-use: slice/ai-accounts, slice/ai-use, app/plane, edge/words, slice/restore\'s test)',
 'files':'intake/captured-files (claude/w4-captured-files: that new package, edge/words, one test of app/plane)',
 'org':'the family of organisations (claude/w4-people-users, claude/w4-interest-checks, claude/w4-people, claude/w4-organisations, one after another: substrate/organisations, people and interest-checks, app/plane, edge/words, tools/world, slice/export, ui/subjects, ui/find, ui/intake, and one or two lines in several tests\' worlds)',
 'day':'the day that an order states (claude/p16-order-day: found/civil-time, substrate/calendar, substrate/obligations, edge/words, and src/due-date.ts and src/due-working.ts of ui/subjects)',
 'fetch':'what stays in intake/fetch (claude/w3-fetch-rest: intake/fetch, kernel/provenance, edge/words, perhaps a line of app/plane or of a user\'s test)',
 'instance':'the lists that kernel/instance answers (claude/p16-instance-lists, claude/p16-subjects-lists: kernel/instance, ui/subjects, edge/words)',
 'users':'the users of capture (claude/w4-capture-starts and the four units after it: intake/gathering, review and withholding, app/plane, tools/world, and the packages that use capture)'}
def rules(me,flaws,extra=''):
    s=_rules('@@',flaws,extra)
    beside='; '.join(v for k,v in RUNS.items() if k!=me)
    return _cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: every pull request up to 534 but the held ones, so all of wave 2, and of wave 3 all but the code of slice/ai-use and what stays in intake/fetch. Pull requests 533 (ui/subjects' last three screens) and 534 (the code of intake/member-sign-ins) have merged: where a page of what is owed still speaks of them as to come, main holds. What Port #16 runs beside this unit, some of it perhaps merged by the time you read this: {beside}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
def land(known,first=''):
    s=_land('@@',known)
    s=_cut(s,'Whatever step b shows','In place of step e',first+(' ' if first else ''))
    return s
def out(run,plan,chains):
    for ch in chains:
        ch[0].update(make=True); ch[0].setdefault('base','origin/main')
        for u in ch: u['notes']=u['notes'].rstrip()+FAST; os.makedirs(f'{S}/{run}/{u["short"]}',exist_ok=True)
    json.dump(dict(plan=plan,scratch=f'{S}/{run}',trailer=TRAILER,session=SESSION,chains=chains),open(f'{S}/runs/{run}.json','w'),ensure_ascii=False,indent=1)
def unit(short,name,dir_,**k):
    return dict(name=name,short=short,wt=f'/home/user/{short}',branch=f'claude/{short}',dir=dir_,workers=k.pop('workers',True),**k)
ITEM556='item 556\'s (the two kinds of a team\'s copy), a job of its own'
