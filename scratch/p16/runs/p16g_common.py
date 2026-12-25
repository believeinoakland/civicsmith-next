# What wave10-contracts-build.py, wave11-14-contracts-build.py and wave9-pieces-build.py share: p16f_common.py's words, brought to main after 610.
import json,os
import p16f_common as f, p16b_common as b
from p16f_common import *
from p16f_common import _cut
MAIN='''every pull request up to 610 but the held ones and 608: all of waves 2 and 3; of wave 4 intake/captured-files, substrate/interest-checks and people, substrate/norms and norm-binding with their own code, the starts of capture's pieces and all of their users; of wave 5 the starts of its pieces, all three jobs for its users and found/part-locks; of wave 6 what intake/file-safety gives it; what a refusal tells beyond its code (`facts`, kernel/ops, 568), and the facts of money, obligations, ties, judgments, interest-checks and the norms' family; tools/clock, the tests' one clock; and all the papers of waves 5 to 9'''
RUNS={k:f.RUNS[k] for k in ('org','pieces','copies','w5pieces','flaws','w6pieces','looks','w7pieces','flaws-b','w8pieces')}
RUNS['w9pieces']='the pieces of wave 9 with their users (the branches claude/w9-* that aren\'t of its contracts)'
RUNS['papers']='the contracts of waves 10 to 14 on paper (the branches claude/w10-*-contracts to claude/w14-*-contracts, documents alone)'
BESIDE=lambda me:'; '.join(v for k,v in RUNS.items() if k!=me)
def rules(me,flaws,extra='',main='',onward=True):
    s=b.rules('@@',flaws,extra)
    s=_cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: {MAIN}. {main}What Port #16 runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): {BESIDE(me)}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
    return s.rstrip()+' '+AWAY+CLOCK+(ONWARD if onward else '')
# ---- contracts on paper: wave5-contracts-build.py's function, in wave9-contracts-build.py's form, for any wave
_s=open(f'{S}/runs/wave5-contracts-build.py').read(); _n={}; exec(_s[:_s.index('\nU=[')],_n)
C,DES=_n['C'],_n['DES']
COMMON=lambda w:_n['COMMON'].replace('the row of wave 5',f'the row of wave {w}').replace(', and under "The held pull requests" what it says of','')
FACTS=f'{OW}/p16-refusal-facts.md'
def pg(n): return f'{OW}/{n}-contracts.md'
PAPERS_ON='''**Papers not yet on main.** {0} See first which have merged ({1}). One that has is read on main. One that hasn't is read from its branch, by `git show <branch>:<path>`, never merged into yours: all worktrees of this machine share one repository, so what its unit has committed is there though it isn't pushed (`origin/<branch>` if this machine lacks it). It is documents alone, and its unit may still change a word. Take from it the names, the types and the promises as they stand on the branch, say on this unit's page under "Owes" which commit of it you wrote to, and look once more before you commit last: what has changed since in an item you use, you follow. Where such a paper lacks what you need of it, or the unit hasn't pushed one, write to the drawing and the design in its place, and say on the page, under "Owed by others", exactly which item with which promise you count on. That stops nothing: only a paper that contradicts what this family must promise is a reason to end with "WAITS: ". '''
def contracts(w,n,*a,rests='',beside='',canonwords='',**k):
    """wave, family, then the arguments of wave 5's function; rests: which papers that aren't on main yet it reads."""
    u=_n['contracts'](n,*a,**k)
    old,new=f'w5-{n}-contracts',f'w{w}-{n}-contracts'
    for q,v in list(u.items()):
        if isinstance(v,str): u[q]=v.replace(old,new)
    t=u['notes']; i=t.index('(1) What is on main'); z=t.index('This unit changes documents alone and meets none',i)
    t=t[:i]+f'''(1) What is on main: {MAIN}. What Port #16, which runs this unit, has beside it, much of it perhaps merged by the time you read this: {BESIDE('papers')}; and the contracts of the other families of waves 10 to 14. '''+t[z:]
    t=sub(t,('w4-norms-contracts.md and w4-organisations-contracts.md show','w8-inquiry-contracts.md and w9-case-drafts-contracts.md show'))
    u['notes']=t.replace(FAST,'').rstrip()+' '+AWAY+(PAPERS_ON.format(rests,SEE) if rests else '')
    u['task']=sub(u['task'],('with the papers of waves 3 and 4 whose code hasn\'t landed','with every paper on main, and those this unit rests on, whose code hasn\'t landed'),('in the form of w4-norms-contracts.md','in the form of w8-inquiry-contracts.md'))
    i=u['land'].index('What holds this unit back (step b)'); z=u['land'].index('These are documents alone'); u['land']=u['land'][:i]+HOLDS+u['land'][z:]
    for q in ('task','notes','read','probes','land'): assert f'w5-{n}-c' not in u[q] and ' and and ' not in u[q] and '{' not in u[q].replace('{ ','').replace('${',''),(q,[u[q][max(0,m-60):m+60] for m in range(len(u[q])) if u[q][m]=='{' and u[q][m+1]!=' '][:3])
    return u
EACH=f'''- Every refusal that names something tells it as a fact (`RefusalFact`, `outside`; {FACTS}) and passes on what the one beneath told; nothing in it tells of a thing hidden from the caller.
- Item 556 (`j69h1r`): each piece says by its own readings which tables travel; none is a source's, unless you find one, and none is sorted into the class of a complete copy alone (`qs50tj6m6`).
- Every expunging asks for the password, is `terminal` and never `irreversible` (`21ce86`, items 462, 463 and 539), and what was removed under a hold is told with whose hold it was (`over`), as {C}/slice-standing-acts.ts has it.'''
# What the drawings of waves 10 to 14 couldn't know: waves 8 and 9 measured it.
MEASURED='''The drawings guessed the new promises too low: of slice/inquiry 12 KB became 40, of slice/import 9 became 30. Both were then cut by the same line, the thing as it is held with the one way to write it as a package beneath (slice/question-keeping, slice/import-keeping), the acts above, so that no user moved. So write the promises that ORDER.md names "Contract first" and measure before all else, and look at that line first if a cut is needed. '''
USERS=lambda h,q='List the users again from main (`canon uses`, and `git grep`), src and tests apart, the drawing\'s table beside it':f'''{h} {q}, and give for each package only what still changes: who takes a second handle in its start, which import still names the old package, which worlds of tests must start the new pieces, and what app/plane gives to packages beneath. Say how many jobs that takes, before or after the code, whether a starter for tests in a package beside tools/world is worth it, and what each pull request holds, five packages at most, main whole after each.'''
