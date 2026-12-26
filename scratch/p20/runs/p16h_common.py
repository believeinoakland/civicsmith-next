# What amend-644.py and wave10-pieces-build.py to wave14-pieces-build.py share: p16g_common.py's words, brought to main after 644.
import json,os
import p16g_common as g, p16b_common as b
from p16g_common import *
from p16f_common import _cut
MAIN='''every pull request up to 644 but the held ones: all of waves 2 and 3; of wave 4 the families of organisations and of norms, intake/captured-files, the starts of capture's other pieces and all of their users; of wave 5 the starts of its pieces, all three jobs for its users and found/part-locks; of wave 6 what intake/file-safety gives it, the starts of its pieces and all of their users; of wave 8 found/row-changes, what slice/find tells of a flag, and the starts of inquiry's pieces; what a refusal tells beyond its code (`facts` of kernel/ops) in the eight packages of the substrate that promised it; the class `leaves_locked` (kernel/store, substrate/people); tools/clock, the tests' one clock; and the papers of all 14 waves'''
RUNS={
 'pieces':'the landing of capture\'s last four pieces (claude/w4-capture-family: intake/capture, gathering, review and withholding with their code, app/plane, edge/words, tools/world-capture, and lines in some twelve users)',
 'w5pieces':'the pieces of wave 5 (claude/w5-analysis, w5-publication and the other branches claude/w5-* that aren\'t on main)',
 'w6pieces':'the pieces of wave 6 (claude/w6-pieces and the branches claude/w6-* after it)',
 'looks':g.RUNS['looks'],'w7pieces':g.RUNS['w7pieces'],
 'w8pieces':'the pieces of wave 8 with their users (the branches claude/w8-* that aren\'t on main)',
 'w9pieces':g.RUNS['w9pieces'],
 'w10pieces':'the pieces of waves 10 to 14 (the branches claude/w10-* to claude/w14-* that aren\'t of their contracts)'}
BESIDE=lambda me:'; '.join(v for k,v in RUNS.items() if k!=me)
ONMAIN=lambda me,main='':f'''(1) What is on main: {MAIN}. {main}What Port #16 runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): {BESIDE(me)}. Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. '''
CLOCK=f'''**The tests' clock is tools/clock** (`@civicsmith/clock`; {OW}/fb-clock.md says how a package takes it): no package gets a test/workers/time.ts, and a unit that opens the tests' world of one that still has it takes the file away. '''
FACT=f'''**Refusals say what they name:** each refusal that names something, or whose contract promises a detail (a size and its bound, a field, which of several), fills `facts` and `outside` of kernel/ops ({OW}/p16-refusal-facts.md) and passes on what the one beneath told; nothing in it tells of a thing the caller may not know, and each fact has its words in edge/words. '''
HELD='''**Held for Bob's own answer:** no address is taken out of the log of looks when what looked at it is expunged (items 624 and 558 (c); `qm0f8pp6d`, `qny0exanm`): nothing calls `forgetLookWords` for it, and no sentence says that the address goes. '''
S606='''**A document that must be destroyed leaves a published edition alone, and the edition stays** (Bob, item 606): where a page or a paper still says that the whole edition goes for one document's sake, this holds. '''
def rules(me,flaws,extra='',main='',onward=True,clock=True):
    s=_cut(b.rules('@@',flaws,extra),'(1) What is on main','(2) No fault',ONMAIN(me,main))
    return s.rstrip()+' '+AWAY+(CLOCK if clock else '')+FACT+HELD+(ONWARD if onward else '')
def land(known,first=''): return g.land(known,first)
# ---- wave 8's and wave 7's functions, for a family written anew and for whatever starts, moves or names, turned to another wave
SEEFOLD='''`canon show <key>`, `canon find <package>`'''
def take(f,z,*prs):
    s=open(f'{S}/runs/{f}').read(); s=s[:s.index(z)]
    for a,b_ in (('from p16f_common import *','from p16h_common import *'),)+prs: assert a in s,a; s=s.replace(a,b_)
    n={}; exec(s,n); return n
def wave8(w): return take('wave8-pieces-build.py','\n# ---- 3. beneath the two families',("'w8pieces'","'w10pieces'"),("/wave8-pieces'",f"/wave{w}-pieces'"),('ORDER.md, wave 8, **W**',f'ORDER.md, wave {w}, **W**'))
def wave7(): return take('wave7-pieces-build.py','\n# ---- 2. the users of operations')
SIZE='''**No worker passes 500,000 tokens.** Read a file once and in its part, look up items of other packages by `canon item`, and never print a whole contract, diff or test file twice. A part that proves too large is left at a section line, as said above. '''
STARTS='''**The tests' worlds** take, for each family beneath, its starter where there is one (the folders tools/world-*), as their own pages say; a family with none is started by hand, by its packages' starts. '''
CIYML='''It goes in pnpm-workspace.yaml, biome.json and the pattern of .github/workflows/ci.yml that lists the folders of tools/, where the starters before it stand (if the permission check or GitHub refuses that last change, leave it out and say so).'''
# ---- waves 11 to 14: packages that have a contract and no code
OLDN='none: no package of this family had code in this repository, the papers were made from its contract, which was itself brought in line with the old repository, and nothing there is needed. Step 2 and the triage of old tests in step 4 don\'t apply; the tests are new'
def HOWN(extra=''): return f'''**How this piece is written.** contract.ts stands in the package already, as a contract alone, brought there by the names' job: it is the paper, each item declared. You put the code under src/ and bind each item to it, with nothing left declared when the last writer ends. Its comments are its promises, and the contract stands (BUILDERS.md, rule 9): a slip of form you mend and list; where a promise has a gap or seems wrong, leave that point and report it with the canon entry and your recommendation. CLAUDE.md, package.json, tsconfig.json and turbo.json by tools/template; the sentence that the contract has no code goes.
Tables first: before any code, the first writer writes, in the head of src/state.ts or in CLAUDE.md, the table of each thing that goes through states (those the contract gives, taken over as they are, and what else has any), and which one place answers each fact (rule 12), for all the parts. The code follows it, each table standing as data once; one test walks every transition. No count, end or state is kept in two places.
Each function that joins an open transaction waits for nothing in it: every wait, every reader and every digest comes before.
What this piece needs of a package beneath is that package's promise: where its code does otherwise, that is a flaw there and gets its notice, and no way round it is built here.
The piece's tests run over its own small world (test/workers/world.ts, by tools/template's pattern and tools/workers-test), with the real packages beneath it: by the starters of their families where there is one, the others by their starts. {extra}Neither tools/world nor any starter that rests on this package can be used here: Turborepo refuses the circle. Divide the test files by turbo.json (tools/build-cache's README) where one run of them would pass five minutes. The design's page has a list of the tests worth writing first: take of it what this piece can show, and no more.
**No worker passes 500,000 tokens.** Read of the other packages the items you call, by `canon item`, never a contract whole; of this package's contract your sections and the head; the entries your part cites. A part that proves too large is left at a section line, as said below. '''
def JOINS(pkg): return f'''What joins the piece to the rest comes last, in its last part (BUILDERS.md, rule 4): app/plane (its start, its package, readings, rebuild, bundles, work and items in the lists of src/own.ts, the slots it fills beneath), edge/words (each act, item, code and fact under {pkg}, by {P}/e-words-port.md, "How a slice still to be built adds its own"), and what else the task names. Before it, no writer changes another package. '''
def FOLDED(ks,when=''): return f'''The canon's entries of the family are folded ({ks}){when}: see them ({SEEFOLD}), write each package's key list by them (`canon package-keys`), and if a fold isn't there yet, build all the same and name it as what the landing waits for. '''
MUSTACT='''"Must act": say for each contract changed exactly who must still act, or `none` (`canon merged --dry-run`): an item that stands as its paper had it is no news to anybody. '''
def LASTRUN(ps): return f'The last writer runs, each once: {ps} by `pnpm check`, two at a time at most; what else rests on them is `ci`\'s.'
OWNH='those on {} are other jobs\': this branch doesn\'t touch what they speak of.'
def check_all(chains,words=()):
    for c in chains:
        for u in c:
            for k in ('task','notes','read','land','probes','title','mode'):
                if u.get(k): u[k]=u[k].replace('  ',' ')
                t=u.get(k) or ''
                for w in ('{W','{P','{D','{O','{S','{R','None','w8pieces','wave8-pieces','  ')+tuple(words): assert w not in t,(u['short'],k,w,t[max(0,t.index(w)-80):t.index(w)+80])
def piece(papers,folded,short,n,name,title,flaws,read,parts,halves,probes,what,changed,waits,after,world='',extra='',place=None,limit='',known='app/plane, edge/words and the packages beneath'):
    """a package of waves 11 to 14 that has a contract and no code: written to it, checked blind, landed by itself."""
    u=unit(short,name,f'packages/slice/{n}',npm=f'@civicsmith/slice-{n}',owed=f'slice/{n}`',mode='a package with a contract and no code, written from its contract',check='halves' if halves else 'blind',old=OLDN,
     read=read,title=title,after=after,
     notes=rules('w10pieces',flaws)+papers+HOWN(world)+JOINS(f'slice/{n}')+folded+WAITF(waits)+extra,
     task=f'''write slice/{n} to its contract, and land it by itself ("In what order" of the contracts' page{', '+place if place else ''}). "Owes" there says for each piece what holds what, which function answers which fact, and what an act must say of itself: follow it point by point, and where you do otherwise say why.
{what}
{MUSTACT}{LASTRUN(changed)}
Packages changed: {changed}.{limit}''',
     probes=probes,land=land('those that the notes name as met here are closed by this pull request, each read once. '+OWNH.format(known)))
    if parts: u['parts']=parts
    if halves: u['halves']=halves
    return u
KEPT='the list of what is kept in the test of slice/restore'
NOCODE='''The packages that have a contract alone stay so: package.json, tsconfig.json, the root's lists, CLAUDE.md with its key list by `canon package-keys` and the sentence that the contract has no code yet, and a test of types where the old one's cases move to'''
LOOKUP='''What has changed since the papers were written, by script: every item of another package that a paper imports or names in a comment is looked up on main, as its code landed. Where main says otherwise than the paper rests on, word it anew by as little as holds, read against the whole contract (BUILDERS.md, rule 11), and list it on the page; what contradicts a promise and can't be settled so, you decide by the canon, and name it in your last lines'''
NAMECHECK='`pnpm exec tsc -b` in the changed folders, then `pnpm typecheck` once, and Biome. Nothing here has code, so no suite is run but the tests of types'
