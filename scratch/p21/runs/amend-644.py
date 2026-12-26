# Brings the notes of units written before `tools/clock`, `facts`, items 606 and 624 into step with main after 644, by the coordinator's word:
# wave5-pieces-3b-sources (with -3c-source-parts, of the same run), wave6-pieces-3 to -7, wave8-pieces-13-following (with -15, where its flaw's
# screens are), and the same units in wave5-pieces.json, wave6-pieces.json and wave8-pieces.json, from which land.py takes them up.
# The originals are kept in prev/item644, so this can be run again.
from p16h_common import *
from p16f_common import _cut
import shutil
O=f'{S}/runs/prev/item644'; os.makedirs(O,exist_ok=True)
FAST1=' Make slow commands finish sooner'
def since(u,me,extra=''):
    n=_cut(u['notes'],'(1) What is on main','(2) No fault',ONMAIN(me)); assert n.count(FAST1)==1
    n=n.replace(' If one of them isn\'t on origin/main when you begin, say so by returning "WAITS: " naming it, and write nothing on a guess.',' What isn\'t on main yet and is pushed is built on, as said below.')
    n=n.replace('If one of them isn\'t there when you begin, say so by returning "WAITS: " naming it, and write nothing on a guess.','What isn\'t on main yet and is pushed is built on, as said below.')
    assert 'write nothing on a guess' not in n,u['short']
    u['notes']=n.replace(FAST1,' '+(CLOCK+FACT+HELD+S606+ONWARD+extra).rstrip()+FAST1)
def sources(u):
    since(u,'w5pieces','''Where the notes above speak of claude/p16-refusal-facts or claude/p16-store-copies, both are on main. ''')
    u['notes']=sub(u['notes'],('claude/w5-users-rest, claude/p16-store-copies (the class `leaves_locked`, `OwnerLocked`) and claude/w4-capture-family (the pieces of capture with their own code) on main','claude/w4-capture-family (the pieces of capture with their own code); claude/w5-users-rest and claude/p16-store-copies (the class `leaves_locked`, `OwnerLocked`) are on main'))
    u['after']='claude/w4-capture-family'
    u['read']+=f'; {OW}/p16-copies-declared.md, for how substrate/people made its `OwnerLocked`; {OW}/w5-users-docket.md, its lines on intake/inbox'
    u['task']+=' intake/sources loses its test/workers/time.ts (its part of `nfbztdag1`), and intake/inbox gets none.'
def parts(u):
    since(u,'w5pieces')
def wsix(u):
    since(u,'w6pieces')
def ground(u):
    u['base']='claude/w4-capture-family'; wsix(u)
    n=u['notes']; i=n.index('**What this unit starts from:**'); z=n.index(CLOCK[:24]); n=n[:i]+f'''**What this unit starts from: the branch claude/w4-capture-family, before it lands** (the coordinator's word). It holds the four pieces of capture with their code, their starts in app/plane and tools/world-capture, on main as it was at pull request 634; its last points, the words and the cases that cross the pieces, are still being written, and edge/words, the screens and the bundles may not type-check there: none of that is this unit's. See first whether it has merged ({SEE}): if so, `git merge origin/main` once, before all else, and nothing more; if not, take what is committed on it and pushed, and merge no main. Either way nothing of capture is changed here, and claude/w6-family lands only after it. claude/w6-file-safety, claude/w6-starts with tools/world-acquisition, and `RefusalFact` are in it already. '''+n[z:]; u['notes']=n
    u['task']=sub(u['task'],('(a) The branch starts from origin/main.','(a) The branch starts from claude/w4-capture-family, as the notes say.'),
     ('and found/reading (claude/sf-reading: which code says that a worker failed on a page, and a model\'s letter and calibration in `ReadPart`)',f'found/reading (624, on main: `pdf-worker-failed` beside `worker-failed`, `StepFailed.ended` only of a worker that still says its version, and a model\'s letter, measurer and calibration in `ReadPart`; {OW}/sf-reading.md), an instant that an archive doesn\'t state (627: `AddressServed.at` and a rendering\'s `archivedAt` may be `null`), a reason or a paid address that was cut (615), and what acquisition\'s users took on main (w6-users-content.md, w6-users-find.md and w6-worlds.md: no item they already call by its paper\'s name may change here)'),
     ('tools/world-capture and tools/workers-test among the development dependencies','tools/world-capture, tools/clock and tools/workers-test among the development dependencies'))
    u['task']+=' intake/file-safety\'s contract stands at 99,472 bytes of 100,000, and nothing is added to it: what a piece would want of it, it does itself, or you say it in your last lines.'
def family(u):
    wsix(u); u['after']='claude/w4-capture-family'
    u['task']=sub(u['task'],('On main all of wave 6\'s users must be (the last is claude/w6-worlds); if one isn\'t, return "WAITS: " naming it. ','All of wave 6\'s users are on main; claude/w4-capture-family, on which the ground was made, may still be open: then what this unit changes is its diff against that branch, and it lands after it. '),
     ('line by line; slice/restore\'s list;','line by line, w6-users-find\'s among them (`NothingReads` of slice/find comes from intake/text in this landing, or it doesn\'t compile); slice/restore\'s list;'))
    u['task']+=' The old acquisition\'s copy of the tests\' clock goes with it (`nfbztdag1`).'
def after(u):
    wsix(u)
    u['task']=sub(u['task'],('and what was left out is said and never what it was.',f'and what was left out is said and never what it was. Its case "where a page alone is read again and the index is given its words alone" reads the page again by the op alone ({OW}/w6-users-find.md, "Owed by others").'),
     ('as p16-refusal-facts.md says, if no unit has done it.','as p16-refusal-facts.md says (`nc9mbjwqb`), if no unit has done it: claude/w7-content, which moves that package, may have.'))
WHY='''**One change of the contract is given with this task** (flaw `nm7bt8c7x` on `Follow`; `mz962p`: a follow that is not being read says so, with the reason, wherever follows are listed): `Follow.failing` gets `why: WhyNothingRead` and `leadsTo: string | null`, word for word as `ReadingsTold.failing` of slice/follow-readings has them, from which it takes both and works out neither. claude/w8-follow-pieces may have written it already; if not, the first writer does, read against the whole contract first (BUILDERS.md, rule 11): a list, an item, a history and a hidden project's follow. '''
def following(u):
    u['notes']=sub(u['notes'],('`n78qx3m7p` (B, its first half) and `npsqh258p` (K) are met here.','`n78qx3m7p` (B, its first half), `npsqh258p` (K) and `nm7bt8c7x` are met here.'))
    n=u['notes']; assert n.count(FAST1)==1; u['notes']=n.replace(FAST1,' '+WHY.rstrip()+FAST1)
    u['read']+=f'; {OW}/fb-follows.md'
    u['probes']+='; a follow whose last readings reached nothing, for each reason there is, by a source, by our own bound and by a team\'s stop, in each list and item: whether the reason told is that of the last reading, and whether it goes when one succeeds'
def ffamily(u):
    u['task']=sub(u['task'],('(e) What the pages of the two units for the users leave to this landing, line by line.',f'(e) What the pages of the two units for the users leave to this landing, line by line. And `nm7bt8c7x`: ui/intake (`failingTold`, src/found.ts), ui/find (`failingTold`, src/registers-watch.ts) and ui/subjects (its list of what is followed about somebody) say why a follow\'s last reading reached nothing and what that leads to, beside the count, by `why` and `leadsTo` of `Follow.failing` ({OW}/fb-follows.md); one case in each, the drawing beside it.'))
    u['notes']=sub(u['notes'],(FAST1,' The three screens of (e) are changed in a few lines each, beyond the limit of five packages: open of each only the file named.'+FAST1))
    u['probes']+='; the reason of a follow\'s failing in the three screens, for each reason there is'
    u['land']=sub(u['land'],('the five flaws, and those of the fold','the five flaws, `nm7bt8c7x`, and those of the fold'))
def qground(u):
    u['task']=sub(u['task'],('(e) app/plane,',f'One thing is known already ({OW}/w11-understanding-contracts.md, "Owed by others"): `LegConditionCode` of slice/question-reading and the table before it, and `CitationMovedCode` of slice/citing, lack `text_cleared`, which main\'s slice/inquiry has since pull request 621; both take it, with its words, by `canon item slice/inquiry LegConditionCode`, that item alone. And the comments of slice/inquiry on `Drawing`, `receiveDrawings`, `drawingsWillBeTold` and `drawingsAllTold` name slice/project-stances for slice/projects, and the last says that called again it changes nothing ({OW}/w12-projects-contracts.md, "One job beneath"). (e) app/plane,'))
FN={'w8-question-pieces':qground,'w5-sources':sources,'w5-source-parts':parts,'w6-pieces':ground,'w6-text':wsix,'w6-interpretation':wsix,'w6-acquisition':wsix,'w6-family':family,'w6-after':after,'w8-following':following,'w8-following-family':ffamily}
STAGES={'wave5-pieces':['3b-sources','3c-source-parts'],'wave6-pieces':['3-ground','4-text-interpretation','5-acquisition','6-family','7-after'],'wave8-pieces':['6-question-ground','13-following','15-following-family']}
for run,ns in STAGES.items():
    for name in [run]+[f'{run}-{n}' for n in ns]:
        f=f'{S}/runs/{name}.json'
        if not os.path.exists(f'{O}/{name}.json'): shutil.copy(f,f'{O}/{name}.json')
        d=json.load(open(f'{O}/{name}.json'))
        for c in d['chains']:
            for u in c:
                if u['short'] in FN: FN[u['short']](u)
        json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)
        if name!=run: script(f,name,'')
