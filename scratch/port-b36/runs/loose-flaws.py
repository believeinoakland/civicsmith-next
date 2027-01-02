# Gives the open flaws that had no job one (25 December 2026, Port #18): puts each into the prepared run that next opens its package, and writes
# small-p18-1.json (claude/sp-1) for the one that no run opens. It works on the files as they are, keeps those in prev/loose-flaws, and stops if it
# has been applied. ncfd20abg on slice/registers is in amend-registers.py. Then, for each: python3 start.py <run>, node dry.mjs <run>.js.
from p16i_common import *
from p16b_common import _cut
import json,os,shutil
RR=f'{S}/runs'; O=f'{RR}/prev/loose-flaws'
N=('reason-1-kept','wave8-pieces-13-following','wave8-pieces-15-following-family','wave13-pieces-2-names','six-pieces-2c-names-filings-plans')
DD={n:json.load(open(f'{RR}/{n}.json')) for n in N}
assert not any(x in json.dumps(d) for d in DD.values() for x in ('nxg0s1r7p','nexvbzeb9','n2vew06pb','ny1ws3e3g')),'applied already'
for n in N:
    assert not os.path.exists(f'{RR}/go-{n}.json'),f'{n} has been started'
    shutil.copy(f'{RR}/{n}.json',f'{O}/{n}.json')
U={u['short']:u for d in DD.values() for c in d['chains'] for u in c}
def sub(s,k,a,b):
    u=U[s]; kk,i=(k.split('#')+[None])[:2]; t=u[kk] if i is None else u[kk][int(i)]
    assert t.count(a)==1,(s,k,t.count(a),a[:80]); t=t.replace(a,b)
    if i is None: u[kk]=t
    else: u[kk][int(i)]=t
# intake/review
sub('rs-reason','task','\n"Must act": the act,','''
(h) **The flaw `nxg0s1r7p` on `forgetReviewed`** (read the notice), since this unit opens the package: when a document is expunged, each verdict on another page's link that rests on it goes by a plain DELETE (src/fitting.ts), so that page's numbered verdicts have a gap and no tombstone says why (`d5kpaf`, `59fezs`). Mend it as `MATCH_ACT` is held since claude/bl-match-withdrawn: the verdict stays with its page, which stays; of the expunged document it keeps the bare id in `VERDICT_RESTS` and nothing else, so its capture's id goes; and it is told to nobody, neither by `linkVerdicts` nor as a link's latest verdict, since nobody may see that document any more. The page is judged anew, as now. Purging, an export and a copy put back treat it as the page's own. The words of `VERDICT` and `VERDICT_RESTS` in src/tables.ts, of `forgetReviewed` in the contract and of CLAUDE.md say so. Only if the canon or a contract makes that impossible, leave a mark in the row's place, and say why. One case: a verdict that rested on an expunged document leaves no gap and is told to nobody. "Must act" on `forgetReviewed` -> none: intake/withholding calls it as before. The notice is closed by this pull request.
"Must act": the act,''')
sub('rs-reason','probes','whether expunging, purging,','a verdict of another page that rested on an expunged document: a gap in its numbers, the document or that it was held told by any read, the verdict before it taken for the latest wrongly; whether expunging, purging,')
sub('rs-reason','land','`nw7jrrhye` (`9pvqmf`)','`nxg0s1r7p` on intake/review is closed by this pull request; `nw7jrrhye` (`9pvqmf`)')
# slice/following
F13='`npsqh258p` (K) and `nm7bt8c7x` are met here.'
sub('w8-following','notes',F13,'`npsqh258p` (K), `nm7bt8c7x` and `nexvbzeb9` are met here. `nexvbzeb9`, on `openFollowProposals`: the position `after` is refused `position_malformed` also where it names a proposal that the call may not see, so that it answers as an id that names nothing (`yw3b6b`), as `openStandingProposals` of slice/sweeps does; no word of the contract changes, and one case shows it.')
sub('w8-following','parts#1','uptakes, the slot of reliers','uptakes, with a position that names a proposal the call may not see refused as one that names nothing (`nexvbzeb9`), the slot of reliers')
sub('w8-following-family','notes','`nvxazjeqv` and `npsqh258p` on slice/following are closed','`nvxazjeqv`, `npsqh258p` and `nexvbzeb9` on slice/following are closed')
sub('w8-following-family','land','the four flaws, `nm7bt8c7x`,','the four flaws, `nm7bt8c7x`, `nexvbzeb9`,')
# the comments that name slice/content for what is slice/renditions' since wave 7
sub('w13-names','task','\n(b) slice/case-signing','''
Three flaws of comments go with the old contract: `n2vew06pb` (`readyEvidence`: `originalSeal`), `ng0jzntfn` (`homeDetails`: `photoMarks`) and `n6x14482q` (`readOwedFile`: `coveredText`) name slice/content for items that are slice/renditions' since wave 7. The papers name slice/renditions in all three places: see that they still do as contracts, by one search of the three for these names. This pull request closes the three notices.
(b) slice/case-signing''')
sub('w13-names','land','those on slice/case-preparation stay open for the pieces;','`n2vew06pb`, `ng0jzntfn` and `n6x14482q` on slice/case-preparation are closed by this pull request; the others on it stay open for the pieces;')
sub('w13-names','notes','of these, those on slice/case-preparation are','of these, `n2vew06pb`, `ng0jzntfn` and `n6x14482q` are met here, and the others on slice/case-preparation are')
sub('six-names-3','task','the comments of `replyRuns` and `runInstructions`.','the comments of `replyRuns` and `runInstructions`; and the comment of `translator` names `slice/renditions` in place of `slice/content`, whose item it is since wave 7 (the flaw `ny1ws3e3g`, closed by this pull request).')
sub('six-names-3','land','those on slice/assistant are other jobs\'','`ny1ws3e3g` on slice/assistant is closed by this pull request; the others on slice/assistant are other jobs\'')
sub('six-names-3','notes','of these, those on slice/plans','of these, `ny1ws3e3g` on slice/assistant is met here, and those on slice/plans')
for n in N: json.dump(DD[n],open(f'{RR}/{n}.json','w'),ensure_ascii=False,indent=1)

# ---- found/civil-time: no prepared run opens it
ASK='''**A question that would be Bob's** stops nothing: it is decided meanwhile by your recommendation and built so, and the account carries it with its context, the options, their costs and the one chosen. Whoever lands the unit looks for his newest answers first (`canon questions answered`), and where none settles it and no open question on the entry asks it, raises it in the viewer in that form, ending "Do you agree, Bob?". The question never says whether he was at his computer. '''
def notes(flaws,start):
    t=rules('none',flaws)
    t=_cut(t,'(1) What is on main','(2) No fault',"(1) What is on main: every pull request up to 750, but the held ones, 407 and 410, and what the coordinator names above. What runs beside this unit (`git log --oneline origin/main` tells what has merged): waves 8 to 14, a team's complete copy (claude/tc-*), the division of substrate/money and Bob's rule on figures (claude/fg-*), item 715 (claude/rs-*), the division of intake/file-safety (claude/fs-*). None of them changes found/civil-time. ")
    t=_cut(t,'**Bob is away and has given his word**',"**The tests' clock",ASK)
    return _cut(t,"**Held for Bob's own answer:**",'**A builder that can','')+WAITF(start)
L=land('`nkdyj18w9` is closed by this pull request. ').replace('396, 400, 401, 403, 405, 406, 407 and 410 are open on purpose','407 and 410 are open on purpose')
sp=unit('sp-1','a fiscal year on which the profiles disagree is undetermined','packages/found/civil-time',npm='@civicsmith/found-civil-time',owed='found/civil-time`',
 mode='a mend of a finished package',check='blind',old="none is needed; step 2 and the triage of old tests in step 4 don't apply",
 title="found/civil-time: a body's fiscal year on which the team's profiles disagree is undetermined, and never read as every body's",
 read='the notice `nkdyj18w9` whole; the entries `0qst79`, `8x80j0` and `8ghvb1`; in found/civil-time `fiscalPeriod` with what it calls (src/recurrence.ts), `conflictsAbout` and `missing` (src/calendar.ts) and the cases of a fiscal period in test/recurrence.test.ts; of found/jurisdictions `Conflict` and what `combine` says of a fiscal year withheld',
 notes=notes('`nkdyj18w9` is this unit\'s.','origin/main as it is. Nothing is waited for.').rstrip(),
 task='''mend the flaw `nkdyj18w9`.
(a) `fiscalPeriod` answers undetermined, `fact_withheld` with the reason `fiscal_year_withheld` and the place of the conflict, where the view has no entry for the body asked for and the jurisdiction's conflicts hold that very body (`fiscal_year[<body>]`) or the whole of `fiscal_year`. It goes on taking every body's (`*`) for a body that no profile names. A conflict about another body withholds nothing of this one, and isn't given as its reason either: where `missing` would do that, mend it here too, for the fiscal year alone.
(b) Its contract says so in its one sentence on `*`. The reason has its words in edge/words already, so no other package changes.
(c) What rests on it takes `undetermined` already: look at the uses in found/calc, substrate/analysis, substrate/datasets and slice/case-facts by `canon item`, and say in the account whether a kept calculation could come to another figure by this. If one could, that is a new method version of found/calc and not this unit's: stop, and return "WAITS: " with it.
(d) One case in test/recurrence.test.ts: the notice's own, a body withheld beside `*`; with it a body that no profile names, which still has `*`'s. No more.
"Must act": `fiscalPeriod` -> none, if (c) finds so. This unit's page, docs/engineering/slices/port/owed/sp-1.md, in the README's form, a few lines. Run whole, once: found/civil-time. Packages changed: found/civil-time.''',
 probes="a body named in one profile and not in another, in both with the same year, in both with different years, by an alias; `*` itself withheld, with and without an entry for the body; a conflict about another body, or about another fact whose name begins alike; a jurisdiction with no profile; a week, which already answers so; what a grouping over fiscal years then answers for its rows",
 land=L)
out('small-p18-1',"flaws that a check found and no prepared run mends (ruling 531: nothing is installed while a flaw notice is open).",[[sp]])
