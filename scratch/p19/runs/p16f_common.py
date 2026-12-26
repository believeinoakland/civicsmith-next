# What wave8-contracts-build.py, facts-build.py, looks-403-build.py and wave7-pieces-build.py share: p16e_common.py's words, brought to main after 591.
import json,os,subprocess
import p16e_common as e, p16b_common as b
from p16e_common import S,PAP,OW,CANON,TRAILER,SESSION,FAST,_cut,unit,out,script,R,D,P,HOLDS,AWAY,land,sub
MAIN='''every pull request up to 591 but the held ones: all of waves 2 and 3; of wave 4 intake/captured-files, substrate/interest-checks and people, substrate/norms and norm-binding with their own code, the starts of capture's pieces, and most users of capture; of wave 5 the starts of its pieces, its first two jobs for users and found/part-locks; what a refusal tells beyond its code (`facts`, kernel/ops, 568); and all the papers of waves 5, 6 and 7, and of wave 8'''
RUNS={k:e.RUNS[k] for k in ('org','users','pieces','copies','w5pieces','flaws','w6pieces')}
RUNS['facts']='the facts that refusals of substrate/money, obligations, ties, judgments and interest-checks promise, and names a roster prints surname first (claude/facts-1, facts-2, claude/roster-names)'
RUNS['looks']='pull request 403 joined to main (claude/looks-403: slice/looks, slice/registers, app/plane, edge/words, ui/find, ui/intake, a comment of slice/steps)'
RUNS['w7pieces']='the pieces of wave 7 with their users (the branches claude/w7-*, but for the two of its contracts)'
RUNS['flaws-b']='small mends of open flaws (the branches claude/fb-*)'
RUNS['wave9']='the contracts of wave 9 on paper (the branches claude/w9-*-contracts, documents alone)'
RUNS['w8pieces']='the pieces of wave 8 with their users (claude/w8-row-changes and the other branches claude/w8-* that aren\'t of its contracts)'
ONWARD='''**A builder that can't go on because a branch it builds on hasn't merged does not stop:** it merges that branch in (`git merge origin/<branch>`), builds on it, and says so in its account and its last lines, with the branch's name; only the landing then waits for it. It stops with "WAITS: " alone where that branch isn't pushed, or lacks what this task needs of it, or where a decision is lacking that nothing here gives. '''
CLOCK='''**The tests' clock:** a unit that opens the tests' world of a package with a test/workers/time.ts of its own takes tools/clock in its place, if that package is on main (claude/fb-clock, flaw `nfbztdag1`): the file goes, and its imports name `@civicsmith/clock`. If it isn't there yet, leave the file as it is. '''
def rules(me,flaws,extra='',main='',onward=True):
    s=b.rules('@@',flaws,extra)
    beside='; '.join(v for k,v in RUNS.items() if k!=me)
    s=_cut(s,'(1) What is on main','(2) No fault',f'''(1) What is on main: {MAIN}. {main}What Port #16 runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): {beside}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. ''')
    return s.rstrip()+' '+AWAY+(CLOCK if me!='flaws-b' else '')+(ONWARD if onward else '')
SEE='''`git fetch origin`, `gh api "repos/believeinoakland/civicsmith-next/pulls?head=believeinoakland:<branch>&state=all" --jq '.[] | [.number, .merged_at]'`'''
WAITF=lambda s:f'''**What this unit starts from:** {s} See it first ({SEE}). What isn't on main yet and is pushed is built on, as said above. '''
