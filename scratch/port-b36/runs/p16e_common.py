# What small-flaws-build.py, wave6-pieces-build.py, wave7-contracts-build.py and amend-complete-copy.py share: p16d_common.py's words, brought to main after 561.
import json,os,subprocess
import p16d_common as d, p16b_common as b
from p16d_common import S,PAP,OW,CANON,TRAILER,SESSION,FAST,_cut,unit,out,script
R='docs/harvest/rulings'; D='docs/engineering/slices/splits'; P='docs/engineering/slices/port'
# (a) and (b): the coordinator's two rules of 25 December 2026, in every unit.
HOLDS='''What holds this unit back (step b, and it governs over what step b says): only an open pull request that changes the same FILES as this branch. One that changes other files of a package this unit changes too, app/plane and edge/words among them, holds nobody: this unit then lands at once, and whoever merges second merges the other in. Documents alone hold nobody, and 396, 400, 401, 403, 405, 406, 407 and 410 are open on purpose. '''
AWAY='''**Bob is away and has given his word** (25 December 2026): "If you face a question that you would normally need my input on, you have my permission to decide based on your recommendation. But when you do, add the issue to the viewer questions list with context, the full set of options considered, and the option you chose. The question for these entries should be "Do you agree, Bob?"" So nothing waits for his answer: a question that would be his is decided by the recommendation and built so; the account carries it with its context, all the options considered, their costs and the option chosen; and whoever lands the unit raises it in the viewer in that form, ending "Do you agree, Bob?", once no open question on the entry asks it already. The one exception is the class `complete_copy_only` (`qs50tj6m6`): not built, and no table is sorted into it. '''
RUNS={k:d.RUNS[k] for k in ('facts','org','norms','users','pieces','copies')}
RUNS['w5pieces']='the pieces of wave 5 with their users (claude/w5-starts, claude/w5-part-locks and the branches claude/w5-* after them)'
RUNS['flaws']='small mends of open flaws (claude/sf-time, sf-subjects, sf-reading, sf-readers, sf-captured, sf-tests: substrate/time, ui/subjects, found/reading, found/readers-civic, intake/captured-files, and the tests of intake/file-safety and slice/restore)'
RUNS['w6pieces']='the code of wave 6 with its users (claude/w6-file-safety, claude/w6-starts and the branches claude/w6-* after them)'
RUNS['wave7']='the contracts of wave 7 on paper (documents alone)'
def rules(me,flaws,extra='',main=''):
    s=b.rules('@@',flaws,extra)
    beside='; '.join(v for k,v in RUNS.items() if k!=me)
    s=_cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: every pull request up to 561 but the held ones, so all of waves 2 and 3; of wave 4 intake/captured-files, the name substrate/people and the starts of capture's pieces and of norm-binding; and all the papers of waves 5 and 6. {main}What Port #16 runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): {beside}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
    return s.rstrip()+' '+AWAY
def land(known,first=''):
    s=b.land(known,first)
    return _cut(s,'What holds this unit back (step b)','In place of step e',HOLDS+(first+' ' if first else ''))
def sub(s,*prs):
    for a,z in prs:
        assert s.count(a)==1,(s.count(a),a[:140]); s=s.replace(a,z)
    return s
