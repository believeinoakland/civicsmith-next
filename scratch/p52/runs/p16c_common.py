# What subjects-order-build.py and capture-pieces-build.py share: p16b_common.py's words, brought to main after 542.
import json,os
import p16b_common as b
from p16b_common import S,PAP,OW,CANON,TRAILER,SESSION,FAST,ITEM556,STORE556,_cut,land,out,unit
RUNS={
 'ai':b.RUNS['ai'].replace('claude/w3-ai-use-cut, then claude/w3-ai-use','claude/w3-ai-use'),
 'org':b.RUNS['org'].replace('claude/w4-people-users, claude/w4-interest-checks','claude/w4-interest-checks'),
 'fetch':b.RUNS['fetch'].replace('claude/w3-fetch-rest:','claude/w3-fetch-rest, pull request 544:'),
 'instance':'the choosers of a rule and of a kind of proceeding (claude/p16-subjects-lists: ui/subjects, edge/words)',
 'users':b.RUNS['users'],
 'norms':'the pieces of norms (claude/w4-norms-starts, claude/w4-norms-users, claude/w4-norms, one after another: substrate/norms and norm-binding, tools/world-norms, app/plane, edge/words, ui/subjects where an adoption is taken back, and the packages that use norms)',
 'wave5':'the contracts of wave 5 on paper (documents alone)',
 'order':'an order held as an obligation (claude/p16-subjects-order: ui/subjects, edge/words)',
 'pieces':'the code of intake/capture, gathering, review and withholding, written anew (claude/w4-capture-pieces and the branches beside it)'}
def rules(me,flaws,extra='',main=''):
    s=b.rules('@@',flaws,extra)
    beside='; '.join(v for k,v in RUNS.items() if k!=me)
    return _cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: every pull request up to 543 but the held ones, so the day that an order states (claude/p16-order-day) too: all of waves 2 and 3 but slice/ai-use and what stays in intake/fetch, and of wave 4 intake/captured-files and the name substrate/people. {main}What Port #16 runs beside this unit, some of it perhaps merged by the time you read this: {beside}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
