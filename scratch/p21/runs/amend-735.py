# Brings the prepared, not yet started run scripts of waves 8 to 14 and of the six packages into step with 25 December 2026: items 713 to 735,
# pull requests up to 721. The originals are in prev/item735, and each run starts from them, so it can be run again. Every replacement is
# asserted to match. Left alone: wave9-pieces-2 to -5 (a question to Bob), wave9-pieces-8 (merged, 652), the whole runs waveNN-pieces.json.
import json,glob,re,os,shutil
R='/tmp/claude-0/s/053059964164/scratchpad/p18/runs'; O=f'{R}/prev/item735'; SC='/tmp/claude-0/s/053059964164/scratchpad/p18'
def mine(n):
    m=re.match(r'wave(\d+)-pieces-(\d+)-',n)
    if m:
        w,k=int(m[1]),int(m[2])
        return (w==8 and k>=6) or (w==9 and k in (6,7,9,10,11)) or (w in (10,11) and k>=2) or w in (12,13,14)
    return bool(re.match(r'six-pieces-(2b|2c|2d|3b?|4|5b?|6|7|8|9b?|10)-',n))
N=sorted(n for n in (os.path.basename(f)[:-5] for f in glob.glob(f'{R}/*.json')) if mine(n))
assert len(N)==53,len(N)
D={}
for n in N:
    if not os.path.exists(f'{O}/{n}.json'): shutil.copy(f'{R}/{n}.json',f'{O}/{n}.json')
    D[n]=json.load(open(f'{O}/{n}.json'))
U={u['short']:u for d in D.values() for c in d['chains'] for u in c}
done=[]
def sub(s,k,*prs):
    u=U[s]
    for a,b in prs:
        i=None
        if '#' in k: kk,i=k.split('#'); i=int(i); t=u[kk][i]
        else: t=u[k]
        assert t.count(a)==1,(s,k,t.count(a),a[:90])
        t=t.replace(a,b)
        if i is None: u[k]=t
        else: u[kk][i]=t
        done.append((s,k))
def cut(s,k,a,z,b):
    t=U[s][k]; assert t.count(a)==1,(s,k,t.count(a),a[:80]); i=t.index(a); j=t.index(z,i+len(a)); U[s][k]=t[:i]+b+t[j:]; done.append((s,k))
FAST=' Make slow commands finish sooner'
def add(s,t): sub(s,'notes',(FAST,' '+t+FAST))
W='docs/engineering/slices/port/owed/'

# ---- for all ----
ON='''(1) What is on main: every pull request up to 721 but the two held ones (407 and 410): waves 1 to 6 whole, with the packages cut in them, their users and the tests' worlds of their families (tools/world-capture, -norms, -sources, -analysis, -published, -acquisition); of wave 7 what the users of slice/operations needed (661, tools/world-standing-acts); of wave 8 found/row-changes, what slice/find tells of a flag, the starts of inquiry's pieces, the users of both its families (649, 663: tools/world-questions, tools/world-following) and slice/question-keeping (710); of wave 9 the users of slice/contradiction (652, tools/world-contradiction) and slice/case-drafts with slice/review-copies (707); of wave 10 the docket's users (682, 684: tools/world-docket); of wave 11 what it asks of money, obligations and calendar (660); of the six packages what they need of those beneath them (651, 698); `cutEdgeNotes` of kernel/record (664); `newRequestId` of kernel/work (695); what falls due before its trigger is recorded, in substrate/obligations (666); what a refusal tells beyond its code (`facts` of kernel/ops); the class `leaves_locked` (kernel/store, substrate/people); tools/clock, the tests' one clock; of Bob's rule on figures found/civil-time's periods (714) and the order of two tables (718); the papers of all 14 waves and those of the six packages that stand in none, with court orders taken out of them (721). What runs beside this unit, much of it perhaps merged by the time you read this (`git log --oneline origin/main` tells): what wave 6 left for after it (claude/w6-after); the pieces of waves 7 to 14 with their users (the branches claude/w7-* to claude/w14-* that aren't on main); the six packages (claude/six-*); Bob's rule on figures (claude/fg-*); a team's complete copy (claude/tc-*); the mends of open flaws (claude/fd-*, claude/fe-*). Change nothing there that your task doesn't name; what of it you need and isn't on main yet, you do without, or say so. '''
OLDCLOCK="**The tests' clock:** a unit that opens the tests' world of a package with a test/workers/time.ts of its own takes tools/clock in its place, if that package is on main (claude/fb-clock, flaw `nfbztdag1`): the file goes, and its imports name `@civicsmith/clock`. If it isn't there yet, leave the file as it is. "
CLOCK="**The tests' clock is tools/clock** (`@civicsmith/clock`; docs/engineering/slices/port/owed/fb-clock.md says how a package takes it): no package gets a test/workers/time.ts, and a unit that opens the tests' world of one that still has it takes the file away. "
HELD="**Held for Bob's own answer:** no address is taken out of the log of looks when what looked at it is expunged (items 624 and 558 (c); `qm0f8pp6d`, `qny0exanm`): nothing calls `forgetLookWords` for it, and no sentence says that the address goes."
SETTLED="**Settled by Bob** (`qny0exanm`, `qm0f8pp6d`; items 716 and 558 (c); "+W+"rulings-716-718.md): no act removes a whole follow, watch, request or sweep, and no address is taken out of the log of looks: nothing calls `forgetLookWords` for it, and no sentence says that the address goes."
MERGED={'w4-capture-family':667,'w4-norms':585,'w5-sources':680,'w5-publication':676,'w5-document-deletion':686,'w5-removed-shown':687,'w5-analysis':648,'w5-source-parts':692,'w6-family':719,'w8-row-changes':622,'w8-find-marks':636,'w8-following-users':663,'w8-question-users':649,'w8-question-keeping':710,'w9-contradiction-users':652,'w9-case-drafts':707,'w10-docket-users':684,'w11-beneath':660,'six-beneath':651,'six-owed':698}
BUILT="What isn't on main yet and is pushed is built on, as said above."
def standing(u):
    n=u['notes']; i=n.index('**What this unit starts from:**'); j=n.index(' See it first',i)
    b=[]
    for x in re.findall(r'claude/([a-z0-9-]+)',n[i:j]):
        if x not in b and x not in ('w8-','w9-'): b.append(x)
    y=[x for x in b if x in MERGED]; z=[x for x in b if x not in MERGED]
    t=' On 25 December, 17:30 UTC, '
    if y: t+='on main: '+', '.join('claude/'+x+(f' ({MERGED[x]})' if MERGED[x] else '') for x in y)+('; not yet: ' if z else '.')
    elif z: t+='not on main yet: '
    if z: t+=', '.join('claude/'+x for x in z)+'.'
    return t
def common(s):
    u=U[s]
    cut(s,'notes','(1) What is on main','(2) No fault',ON)
    if OLDCLOCK in u['notes']: sub(s,'notes',(OLDCLOCK,CLOCK))
    else: assert "**The tests' clock is tools/clock**" in u['notes'],s
    sub(s,'notes',(HELD,SETTLED))
    a='396, 400, 401, 403, 405, 406, 407 and 410 are open on purpose'
    if a in u['land']: sub(s,'land',(a,'407 and 410 are open on purpose'))
CLOSED={'w10-docket-signing':['n6qvcnjc7','nc11kfe82','ngn8kckds','nk6kedcxf','ntsgh90b4'],'w10-docket-family':['nvctm8q8h'],
 'w8-question-family':['n967ph92p','ne355a6s9','ne3wdazfm','nmrthqe10','nnc7r9c5w'],'w8-citing':['nmrthqe10'],'w8-following-family':['nexvyh6m7','nxqb1nv5f'],
 'w9-contradiction':['nftb6qz2c'],'w9-contradiction-acts':['nftb6qz2c']}
for s in list(U):
    common(s)
for s,l in CLOSED.items(): add(s,'**Closed since the lists here were written** (looked up on 25 December): '+', '.join(f'`{x}`' for x in l)+'. What the contract promises of them is built all the same; nothing is to be closed for them.')

# ---- court orders: items 727, 731, 734 ----
CO=W+'court-orders.md'
# wave 8: the questions
for s in ('w8-question-pieces','w8-inquiry','w8-question-reading','w8-citing','w8-question-family'):
    add(s,'**Court orders are out** (Bob, items 727, 731 and 734; '+CO+' on main governs): no edition is withheld by an order or deleted whole, so `edition_withheld` and `edition_deleted` are no conditions of a leg, `q990ap` is cited nowhere, and the paper of slice/question-reading has neither. slice/public-docket and slice/publication on main still have the stamps `ordered` and `deleted` until wave 10\'s ground takes them out: where a type asks for an arm, it does nothing, and says that it goes with that unit. One document destroyed in an edition is no condition of a leg either, as the paper has it.')
sub('w8-question-pieces','task',('the stamps of slice/public-docket and `removedFrom` of slice/publication;','the stamps of slice/public-docket and `removedFrom` of slice/publication (but for what they still say of a court\'s order and of an edition deleted whole, which nothing here asks for: the notes);'))
sub('w8-question-reading','read',('556.md and 606.md','556.md, 606.md and 734.md'))
# wave 9: imports
OLD="Two answers of Bob's are awaited, and meanwhile it is as the papers have it: `qd8st048v` (members whose work rests on an edition are told that a document was deleted from it) and `qb8436jb9` (and not of one that an order only withholds). "
NEW="**Settled by Bob** (`qd8st048v`, `qb8436jb9`; items 727, 731 and 734; "+CO+" on main governs), and the papers are changed by it: members whose work rests on an edition aren't told of a document deleted from it: that raises nothing, isn't in `importChangesAfter`, and is told where the edition is shown and to whoever watches the docket. A publisher's edition is neither withheld by an order nor deleted whole: what main's slice/import has of either (`withheld_there`, an edition deleted by its publisher) isn't moved but goes, with its tests and words. slice/public-docket on main still has the entry of an order and the deletion of a whole edition until wave 10's ground takes them out: where a type asks for an arm, it does nothing, and says that it goes with that unit. `nwyam7e8z` and `nz2svs4qt` are met, as far as they are about an order, by leaving it out. "
for s in ('w9-import-keeping','w9-import-lens','w9-import-arrivals'): sub(s,'notes',(OLD,NEW))
sub('w9-import-keeping','read',('595.md and 606.md','595.md, 606.md and 734.md; '+CO))
sub('w9-import-keeping','probes',("what of today's slice/import is lost, weakened or told twice by the move, file by file against main;","what of today's slice/import is lost, weakened or told twice by the move, file by file against main, but for what it says of a court's order and of an edition deleted whole, which goes;"),
 ('an edition deleted whole, one document of it deleted, or an order placed over it, before, during and after its check, and after an acceptance;','one document of an edition deleted before, during and after its check, and after an acceptance;'))
sub('w9-import-arrivals','probes',('an edition deleted whole while it is being brought in;','a document deleted from an edition while it is being brought in;'))
# wave 10
FOUR="Four answers of Bob's are awaited, and meanwhile it is as the papers have it: `qvhv3ar27` (somebody takes back what they sent by its receipt), `q7tgj9am9` (a response taken back after it was listed stays), `q9v5vr4zg` (words of an edition's own that must be destroyed are withheld) and `qpbfggyy6` (a published case whose team's copy is older). "
UNLAW="`qr37stc50`, whether one document that is unlawful to possess may still be destroyed in a published case, is awaited: look for his answer first; until he gives it all of that is as the papers and main have it, and if he has said no it goes too, and the page says so."
OUT="**Court orders are out** (Bob, items 727, 731 and 734; "+CO+" on main governs over every page, design and earlier ruling): Civicsmith has no act that carries out a court's demand to take something published away, no edition is deleted whole, and an edition's own signed words are never hidden or destroyed. The papers are changed by it, so nothing that enters an order, withholds by one or tells of one is written, tested or worded. A court's order stays a ground for removing something from the team's own record. "+UNLAW+" "
NOW="One answer of Bob's is awaited, and meanwhile it is as the papers have it: `qvhv3ar27` (somebody takes back what they sent by its receipt). Three are settled, as the papers have them: `q7tgj9am9` (a response taken back after it was listed stays), `q9v5vr4zg` (words in an edition's own text stay) and `qpbfggyy6` (an owner settles the numbers of a published case whose team's copy is older). "+OUT
for s in ('w10-docket-pieces','w10-docket','w10-docket-inbox','w10-docket-signing','w10-docket-family'): sub(s,'notes',(FOUR,NOW))
ROOM="**No room is left in two contracts:** slice/docket and slice/docket-signing stand within 600 and 150 bytes of 90,000, as bound. Nothing is added to either; a mend of words takes as much away. "
ROOM2="**Room in the contracts:** with court orders taken out, slice/docket stands at some 87,200 bytes and slice/docket-signing at some 78,400, as bound (item 734). Nothing is added to either but what the task names. "
for s in ('w10-docket-pieces','w10-docket','w10-docket-inbox','w10-docket-signing'): sub(s,'notes',(ROOM,ROOM2))
sub('w10-docket','read',('606.md and 661.md','606.md, 661.md and 734.md'))
sub('w10-docket-signing','read',('606.md and 661.md','606.md, 661.md and 734.md'))
LIKE='and see whether this code has the like.'
for s in ('w10-docket','w10-docket-inbox','w10-docket-signing'): sub(s,'probes',(LIKE,LIKE+" What they say of a court's order or of an edition deleted whole falls (item 734)."))
sub('w10-docket','probes',('purged, withheld by an order, deleted as unlawful,','purged, deleted as unlawful,'))
sub('w10-docket-signing','parts#1',('each kind of entry placed, a court order obeyed openly;','each kind of entry placed;'))
sub('w10-docket-signing','parts#3',('one document of an edition or an edition whole, letting in again,',"one document of an edition, or the copy an entry carries, letting in again,"))
sub('w10-docket-signing','probes',('whose filing was withdrawn, held, ordered, restated or expunged','whose filing was withdrawn, held, restated or expunged'),
 ("an order that names a document in one form and it lies here in another, in an archive, as a register's part;","a document deleted as unlawful in one form that lies here in another, in an archive, as a register's part;"),
 ('an edition deleted for anything but an order that names it whole; ','any way by which an edition could be deleted whole; '))
# the ground of wave 10, and before it, in the same chain, the code on main
g=U['w10-docket-pieces']; nt=g['notes']; i=nt.index('**The papers**'); base=nt[:i]
assert base.count('(8) **Nobody opens the old slice/docket**')==1
TAIL=' Make slow commands finish sooner'+nt.split(FAST)[1]
KEYS="Before the unit lands, run `canon package-keys <folder>` for each package it changes whose key list is out of date with the canon (`canon package-keys --check <folder>...` tells), and commit it. "
assert base.count(KEYS)==1
rest='''**The page** is '''+CO+''': its list "What goes", its list "What must stay" and its lines on notices are this unit's promise; line numbers and names there are of main at 48348aae, so look each up as it now stands. **One removal in two units:** what goes stands in more than five packages, so claude/w10-orders-beneath takes it out of the packages that hold the format and the published record, claude/w10-orders-above out of those that read them, and claude/w10-docket-family out of app/plane, edge/words and ui/published, which it opens anyway; between the two and the family claude/w10-docket-pieces makes the docket's ground. All of it lands as one pull request, by claude/w10-docket-family: today's slice/docket, app/plane, edge/words and ui/published don't type-check from here on until then, and nobody mends them here or reads the errors of slice/docket. **It is a removal, and no more.** What goes leaves with its types, tables, moves, refusals, words, comments and tests, and nothing stays in its place: no code kept for later, no arm that throws, no comment that says what was there. A test goes only with the promise it proved; one that used an order to reach something else reaches it by a document unlawful to hold, a withdrawal or a later edition. Nothing is installed and no case is signed yet (say so and stop if you find otherwise), so formats, tables and migrations change in place. What else stands beside it keeps its words. '''+OUT+'''**The canon:** the rules that this code carried out (`0dzqr5`, `t5w5rx`, `h8z6wy`, `7g44pt`, `mtb4xp`, `q990ap`) are retired by a fold that waits, fold-734-court-orders-code-WAITS.json, and is applied right before the family lands. No comment or test here cites one of them any longer; the key lists still name them until then, and the family writes them anew. '''
def unit(short,**k):
    u={x:json.loads(json.dumps(g[x])) for x in g if x not in ('task','read','title','name','owed','mode','old','land','check','dir')}
    u.update(short=short,wt=f'/home/user/{short}',branch=f'claude/{short}',**k)
    b=base.replace(KEYS,'').rstrip(); x=b.index('The branch this unit rests on has deleted that code'); y=b.index('Nobody opens the held branches',x)
    b=b[:x]+"On this unit's branch the old code still stands, until claude/w10-docket-pieces deletes it: leave it out of every search, diff and type check. If you opened some of it by accident, say so in your account. "+b[y:]
    u['notes']=b+' '+k['notes']+TAIL.lstrip(' ')
    return u
def lands(short,what): return f'''**This unit lands nothing by itself, and that governs over steps b to g above.** Do step a, but change no package other than this unit's own: what another needs goes on the unit's page. Open no pull request, merge no origin/main in, turn nothing on, close no notice. A question decided for Bob by the recommendation is raised in the viewer by you, as the notes say. Commit what is left, push claude/{short} (never force), and write {SC}/wave10-pieces/{short}/description.md, under 120 lines, from which claude/w10-docket-family makes its pull request's description: what step c asks of one, with the notices this piece meets (each id, read first) and those it leaves with why. Then return "WAITS TO LAND: {what}, by w10-docket-family", with how many lines of source and of tests went, the size of each contract.ts in bytes, and anything the coordinator must decide.'''
ST="**What this unit starts from:** origin/main as it is, with claude/w5-publication, claude/w5-document-deletion and claude/w5-removed-shown (676, 686, 687), claude/w9-case-drafts (707) and claude/w8-question-keeping (710) in it; its branch is built on by claude/w10-orders-above, then claude/w10-docket-pieces. "
OLDC='not needed: nothing is taken from the old repository, so step 2 and the triage of old tests in step 4 don\'t apply'
beneath=unit('w10-orders-beneath',name='court orders out of the published record',dir='packages/slice/public-docket',owed='slice/(case-facts|case-document|case-judging|public-docket|publication)`',
 mode='a removal from finished packages',old=OLDC,title='Court orders are taken out of the published record and its format (never opened)',check='halves',
 read=CO+' whole; '+W+'w5-publication-contracts.md, "Owes", on deleting one document and on a copy put back; '+W+'ruling-606.md; docs/harvest/rulings/727.md, 731.md and 734.md; of the canon `a74mwp`, `693q64`, `xxcn1b`, `9gnsh8`, `wp95fe`, `krb8v7` and the six rules that go (the notes)',
 task='''take what carries out a court's order, and the deletion of a whole edition, out of the packages that hold a case's format and the published record ('''+CO+''', "What goes", its points on them; item 734). What stays must stay whole: that is as much of this unit as what goes.
(a) slice/case-facts (`OrderRef`) and slice/case-document (`WithheldByOrder`, `orderedWords`, the earlier edition stated as deleted, and their words): the format changes in place, so what reads and what writes it agree at once. slice/case-judging: the lines of its tests that state an edition deleted by an order.
(b) slice/public-docket: the entry `court_order` and the entry `deletion` of a whole edition, an order as a `DeletionGround`, the stamps `ordered` and `deleted` with their moves, every item the page names, src/orders.ts and src/reach.ts, and the tables `holds`, `ends` and `reach`, but for what a document unlawful to hold needs of them. `barsOver` stays, for what is unlawful alone, and so does the refusal of such a document in either form.
(c) slice/publication: src/reach.ts but for what a destroyed document needs, the deletion of a whole edition in src/deletion.ts, an order in `removedFrom` and `RemovingStamp`, `{ shown: "deleted" }`, test/workers/orders.cases.ts.
(d) What must stay is walked once at the end, by the page's list, and said in the account with where each stands: `placesCarrying`, `sameDocuments`, `keepBytes`, `dropCarried`; the numbers of a case and a finding in a copy put back; withdrawals and `response_withdrawn`; `document_deletion`; and `court_order` of `ExpungeGround`, by which something is removed from the team's own record, with `ordered_still_published`.
(e) tools/world-published and tools/world-docket: the lines that place an order. `deletePublishedFile` of kernel/store and the comments of kernel/record stay: neither contract is opened for this.
(f) Each contract is read whole against what is left (BUILDERS.md, rule 11): no row of a table, code or sentence speaks of what nothing reaches. Run whole, each once: the five by `pnpm check`, two at a time at most; no other package is type-checked here.
"Must act" on this unit's page, docs/engineering/slices/port/owed/w10-orders-beneath.md: for each item that went, exactly who still uses it on this branch, for the two units after this one. Packages changed: slice/case-facts, slice/case-document, slice/case-judging (its tests), slice/public-docket, slice/publication, with a few lines of the two worlds.''',
 parts=['slice/case-facts, slice/case-document, slice/case-judging and slice/public-docket: points (a) and (b) of the task, with what (f) asks of them (the parts are of the task, not of a contract)','slice/publication and the two worlds: points (c) and (e); then (d) and what (f) asks of all'],
 halves=['slice/public-docket whole, packages/slice/public-docket/contract.ts with its src/ and test/, against what the page says goes and stays; and what crosses the packages','slice/publication, slice/case-document and slice/case-facts, each contract.ts with its src/ and test/, and the few lines of slice/case-judging, tools/world-published and tools/world-docket'],
 probes='only what this unit took out, and what stands beside it. An entry of an order, or a deletion of a whole edition, given in every way an entry can come in: signed, sent again, pulled from another team, in a copy put back; one document unlawful to hold destroyed in one edition and in two, in a file, an archive, another form, brought again in a new edition and in an entry, let in again: that each is told, refused and shown as before; a table, column, code, type or arm that nothing writes or reads any longer; the numbers of a case and of a finding in a copy put back; a publishing that came to nothing, and its files; `placesCarrying` for a thing removed from the team\'s own record by a court\'s order; a withdrawal, a correction, standing given and ended; a case document written and read again, with an earlier edition, a withdrawn one and one from which a document was taken; a comment, test or key that still speaks of what went',
 notes=rest+ST,land=lands('w10-orders-beneath','court orders come out with the docket'))
above=unit('w10-orders-above',name='court orders out of what reads the published record',dir='packages/slice/public-read',owed='(slice/(public-read|case-drafts|review-copies|question-keeping)|tool/case-checker)`',
 mode='a removal from finished packages',old=OLDC,title='Court orders are taken out of what reads the published record (never opened)',check='blind',
 read=CO+' whole; '+W+'w10-orders-beneath.md, "Must act"; docs/harvest/rulings/727.md, 731.md and 734.md; of the canon `a74mwp`, `693q64`, `9gnsh8` and the six rules that go (the notes)',
 task='''take what a court's order did, and an edition deleted whole, out of the packages that read the published record ('''+CO+''', "What goes", its points on them; item 734). This branch starts from claude/w10-orders-beneath, checked by itself: this unit's own change is `git diff claude/w10-orders-beneath...HEAD`. What stays must stay whole.
(a) slice/public-read: what an order withholds, on pages, files, seals, the feed and `readPulledPage` (src/shown.ts mostly); an edition shown as deleted; test/workers/orders.cases.ts. What was destroyed as unlawful to hold, a withdrawal and a later edition are shown as before.
(b) slice/case-drafts and slice/review-copies: covering a sentence because an order withholds it (`by_order`), and the stamp of an edition deleted whole. Covering for a source's withdrawal, for a limit and for what was destroyed stays, and so does `court_order` as a ground of expunging.
(c) slice/question-keeping: the arm of src/consumer.ts for the move `ordered`, with its case. tool/case-checker: the specification's lines on orders and deleted editions, held to slice/case-document as it now is.
(d) What waves 8 and 9 write anew without it (slice/question-reading, slice/inquiry; slice/import-keeping, slice/import and its two): where this branch has their new code, the arms they left for a type that is gone go; where it still has the old code, look whether that unit is under way or lies ready: then nothing is taken out there, and the page says so; if neither, take out what is left there too, a line each.
(e) Each contract is read whole against what is left (BUILDERS.md, rule 11). Run whole, each once: the packages changed by `pnpm check`, two at a time at most. Then `git grep`, once over the whole branch, but for slice/docket and its two, for every name on the page's list: what is left is app/plane's, edge/words' and ui/published's, and goes on the page, line by line, for claude/w10-docket-family.
"Must act" on this unit's page, docs/engineering/slices/port/owed/w10-orders-above.md: exactly who must still act, or `none`. Packages changed: slice/public-read, slice/case-drafts, slice/review-copies, slice/question-keeping, tool/case-checker, and by (d) a line or two of others.''',
 probes='only what this unit took out, and what stands beside it. Every page, file, seal, feed line and pulled page of a case with an edition withdrawn, one replaced, one from which a document was destroyed, and one whose document was let in again: the same as before, word for word, but for what an order did; a pulled page or entry from a publisher whose Civicsmith still has orders: refused, passed over or shown, and never half read; a draft and a review copy that cite something destroyed, limited, or of a withdrawn source: covered as before, for the right reason; a question that rests on a finding of an edition withdrawn or replaced; the checker over a case with an earlier edition; a code, type or arm that nothing gives any longer; a comment, test or key that still speaks of what went',
 notes=rest+ST.replace("; its branch is built on by claude/w10-orders-above, then claude/w10-docket-pieces.",". This branch is made from claude/w10-orders-beneath, and claude/w10-docket-pieces from this one."),land=lands('w10-orders-above','court orders come out with the docket'))
beneath['make']=True; beneath['base']='origin/main'; above['make']=True; above['base']='claude/w10-orders-beneath'
D['wave10-pieces-2-docket-ground']['chains']=[[beneath,above,g]]
g['base']='claude/w10-orders-above'
sub('w10-docket-pieces','task',('(a) The branch starts from origin/main. `pnpm install`.',"(a) The branch starts from claude/w10-orders-above, which starts from claude/w10-orders-beneath and so from origin/main: court orders are out of all that the papers rest on. Those two units were checked by themselves; nothing of theirs is opened again. `pnpm install`."),
 ('By script, look up on main every item of another package','By script, look up on this branch every item of another package'),
 ('Where one says otherwise than the paper rests on,',"Where a paper still names something of a court's order or of an edition deleted whole, that goes. Where one says otherwise than the paper rests on,"),
 ('slice/docket was drawn at 89,427 and slice/docket-signing at 89,859 bound:','slice/docket should stand at some 87,200 and slice/docket-signing at some 78,400 bound:'))
sub('w10-docket-pieces','read',('docs/engineering/slices/port/owed/p16-refusal-facts.md;','docs/engineering/slices/port/owed/p16-refusal-facts.md; '+CO+', and w10-orders-beneath.md and w10-orders-above.md beside it;'))
f='w10-docket-family'
sub(f,'read',("the pages w10-docket-pieces.md,","docs/engineering/slices/port/owed/court-orders.md whole; the pages w10-orders-beneath.md, w10-orders-above.md, w10-docket-pieces.md,"))
sub(f,'task',("so that they land as one pull request (\"In what order\", 2).","so that they land as one pull request (\"In what order\", 2); with them lands what this branch already has: court orders taken out of ten packages (item 734, claude/w10-orders-beneath and claude/w10-orders-above), which this unit finishes in app/plane, edge/words and ui/published."),
 ('w10-docket and w10-docket-pieces for what is newer there.','w10-docket and w10-docket-pieces for what is newer there, then w10-orders-above and w10-orders-beneath likewise.'),
 ('`whole` to signing. Slots','`whole` to signing; what it hands on for court orders goes, with its comments. Slots'),
 ('what the old docket had and nobody says any more goes. `covered`',"what the old docket had and nobody says any more goes; and by court-orders.md and the page w10-orders-above.md every word of an order over something published and of an edition deleted whole, `enter_court_order`, `order_to_enter` and `ordered_still_held` among them. The sentences that a court can require what isn't public to be shown stay (`6skcb0`). `covered`"),
 ('(`takeBackSubmission`). It passes',"(`takeBackSubmission`). Out of it goes what an order did, and an edition deleted whole: on the case, its docket, the list of cases and a review copy; what was destroyed as unlawful to hold is told as before. It passes"),
 ('Packages changed: slice/docket, slice/docket-inbox, slice/docket-signing, app/plane, edge/words, ui/published.','Packages changed: slice/docket, slice/docket-inbox, slice/docket-signing, app/plane, edge/words, ui/published, and by the two units on orders those that their pages name.'))
sub(f,'task',('takes in the pages of the three pieces and of the ground, which then go;','takes in the pages of the three pieces, of the ground and of the two units on orders, which then go;'))
assert len(U[f]['parts'])==2
U[f]['parts']=[U[f]['parts'][0],'the words and the screen: points (d) and (e) of the task, court orders out of both','the rest: points (f) and (g) of the task, and the last checks']
sub(f,'probes',('any citation of `7j5xwa`',"any citation of `7j5xwa`; any type, code, word or sentence left that speaks of a court's order over something published or of an edition deleted whole, and anything of a document unlawful to hold that went with it and shouldn't have"))
FOLDS=(("which another session applies only when the coordinator asks it, right before this pull request, since until then main has one docket.","which another session applies only when the coordinator asks it, right before this pull request, since until then main has one docket. **A second fold waits with it,** fold-734-court-orders-code-WAITS.json in the same folder, which retires the six rules that court orders went by (`canon show t5w5rx` then says so): both are applied in the one moment, and what is said here of the first holds of both."),
 ('return "WAITS TO LAND: the canon fold (fold-529-w10-docket-2-pieces-WAITS.json)", with nothing before it.','return "WAITS TO LAND: the canon folds (fold-529-w10-docket-2-pieces-WAITS.json and fold-734-court-orders-code-WAITS.json)", with nothing before it.'),
 ('Once it is applied, whoever lands writes the three key lists by it (`canon package-keys <folder>`),',"Once both are applied, whoever lands writes the three key lists, and those of every package that the two units on orders changed, by them (`canon package-keys <folder>`), closes at once, naming this pull request, the notices that the second raises where nothing is owed ("+CO+', "Notices"),'))
sub(f,'notes',*FOLDS)
sub(f,'land',*FOLDS)
sub(f,'notes',("':!packages/slice/docket-signing'`, and no other diff against main is run.","':!packages/slice/docket-signing'`, less what the two units on orders changed, whose packages their pages name: those were checked blind on their branches too, and nobody goes through them again. No other diff against main is run."))
sub(f,'land',("The description is made of the three description.md and this unit's account;","The description is made of the three description.md, those of claude/w10-orders-beneath and claude/w10-orders-above, and this unit's account;"))
sub(f,'task',('Run whole, each once: app/plane and ui/published by `pnpm check`;',"What court orders leave in edge/words and ui/published is (d)'s and (e)'s, so the last of the typecheck comes after them. Run whole, each once, when (e) is done: app/plane and ui/published by `pnpm check`;"))
# wave 11
T="That members are told of one document destroyed in an edition that stays is built as recommended to Bob in `qd8st048v` and `qb8436jb9`; if he has answered otherwise, that one cause goes and nothing else. "
T2="**Settled by Bob** (`qd8st048v`, `qb8436jb9`; items 727, 731 and 734; "+CO+" on main), and the papers are changed by it: members aren't told of a document deleted from an edition, and no edition is deleted whole or withheld by an order, so none of `edition_deleted`, `edition_withheld` and `document_destroyed` is a cause, a code or a word here; `nczwdz661` is met by that. "
for s in ('w11-names','w11-understanding','w11-aspirations','w11-reevaluation'): sub(s,'notes',(T,T2))
sub('w11-reevaluation','task',("(c) edge/words by the contracts' page, `document_destroyed` among the new; the list","(c) edge/words by the contracts' page; the list"))
sub('w11-reevaluation','probes',("an edition deleted whole, and one document of an edition that stays, the team's own and another's;","a document deleted from an edition that is cited, the team's own and another's: that no cause stands for it and nobody is told;"))
sub('w11-reevaluation','read',('606.md and 660.md','606.md, 660.md and 734.md'))
# wave 13
sub('w13-case-checks','parts#1',('what an owner is told before anyone signs of an order or of unlawful material','what an owner is told before anyone signs of unlawful material'))
sub('w13-case-checks','probes',('an order, a deletion or a withdrawal on the original,','a deletion as unlawful to hold or a withdrawal on the original,'))
sub('w13-case-checks','read',('595.md and 606.md','595.md, 606.md and 734.md'))
sub('w13-case-evidence','read',('596.md and 606.md','596.md, 606.md and 734.md'))
C13="**Court orders are out** (Bob, items 727, 731 and 734; "+CO+" on main), and the papers are changed by it: no order bars, withholds or is told of, and no edition is deleted whole. A document deleted as unlawful to hold bars as the papers have it, until Bob answers `qr37stc50`."
for s in ('w13-names','w13-case-evidence','w13-case-checks','w13-case-preparation','six-case-signing'): add(s,C13)
sub('w13-case-checks','notes',('The contract has 440 bytes to spare under 90,000 as bound:','The contract had 440 bytes to spare under 90,000 as bound, before item 734 took some 770 out (measure it):'))
sub('w13-names','task',('slice/case-checks has some 160 bytes to spare under 90,000 as bound (','slice/case-checks had some 160 bytes to spare under 90,000 as bound, before item 734 took some 770 out: measure it ('))
sub('w13-case-evidence','notes',('The contract stands at 74,982 bytes as bound,','The contract stood at 74,982 bytes as bound, before item 734 took some 280 out,'))
sub('w13-marks','notes',('slice/question-reading at some 75,000 as bound','slice/question-reading at some 73,400 as bound'))
sub('six-case-signing','probes',('two editions that withhold different sources, the first deleted;','two editions that withhold different sources, the first withdrawn;'))

# ---- no whole follow is removed: item 716 ----
R16=W+'rulings-716-718.md'
F5=('w8-follow-pieces','w8-follow-readings','w8-following','w8-watches','w8-following-family')
LOG="**The log of looks stays as it is** (items 624 and 558 (c); Bob is asked by `qm0f8pp6d` and `qny0exanm`): an address that was asked stays in it when a follow is expunged whole, and nothing calls `forgetLookWords` for one. following-build.md says otherwise in (A) and in its sixth test; the papers and this hold. "
LOG2="**No act removes a whole follow, and the log of looks stays as it is** (Bob, item 716, on `qny0exanm` and `qm0f8pp6d`; "+R16+' on main, "To take out", governs over every paper, page and design): a follow is stopped or ended, and its address stays. So `{ whole }` of `expungeFollowWords`, the state `expunged` of a follow, `forgetReadings` and `FollowReliers.forget` are taken out of the papers by claude/w8-follow-pieces, and nobody writes them; `forgetRequestsUnder` of intake/gathering is called by nobody. What stays: removing for good the older words, reasons, proposals, pauses and notes on flags, with their tombstones, the ground and the hold\'s check, and `expungeSecondLookNotes`. following-build.md says otherwise in (A) and in its sixth test, and the contracts\' page on `n115fsra4`, which is closed. '
TWO="Two answers of Bob's are awaited, and meanwhile it is as the papers have it: `qny0exanm` (one member may expunge all of a follow) and `qe65e259h` (whether somebody is told that a project they can't see relies on a watch). "
TWO2="One answer of Bob's is awaited, and meanwhile it is as the papers have it: `qe65e259h` (whether somebody is told that a project they can't see relies on a watch). "
for s in F5: sub(s,'notes',(LOG,LOG2),(TWO,TWO2))
sub('w8-follow-pieces','read',('docs/engineering/slices/port/owed/p16-refusal-facts.md;','docs/engineering/slices/port/owed/p16-refusal-facts.md; '+R16+', "To take out";'))
sub('w8-follow-pieces','task',('`forgetRequestsUnder`, `requestsEnded` and `armCapture`','`requestsEnded` and `armCapture`'),
 ("slice/standing-acts' pause, closed addresses and `{ whole }`,","slice/standing-acts' pause and closed addresses,"),
 ('What contradicts a promise and can\'t be settled so, you decide by the canon, and name it in your last lines.','''What contradicts a promise and can't be settled so, you decide by the canon, and name it in your last lines.
**Taken out of the three papers here** (item 716; '''+R16+''', "To take out", gives the lines): in slice/following `{ whole }` of `FollowWordsItem` with its paragraph at `expungeFollowWords`, the state `expunged`, `what` of `words_expunged`, what `followHistory` and `followSeen` say of one expunged whole, and `FollowReliers.forget` with the rule that the act throws until the slot is filled; in slice/follow-readings `forgetReadings`, its mention, and "expunged whole" in the slot; in slice/watches what is said of a whole follow, and its filling of `forget`. Each table, head and comment that spoke of it is read again, so that no row, state, reason or section title is left for what nothing reaches. What forgets an expunged document stays.'''))
sub('w8-follow-readings','parts#3',('the feed, `followMoved` and `forgetReadings`, the turns','the feed and `followMoved`, the turns'))
sub('w8-follow-readings','probes',("an expunged follow's words in any table, but for the log of looks","the words expunged from a follow in any table here"))
sub('w8-follow-readings','read',('docs/engineering/slices/port/owed/w8-follow-pieces.md and w8-row-changes.md;','docs/engineering/slices/port/owed/w8-follow-pieces.md and w8-row-changes.md; '+R16+', "To take out";'))
sub('w8-following','notes',('`n115fsra4` (A), `n78qx3m7p`','`n78qx3m7p`'))
sub('w8-following','read',('T1, T2 and T8, A, B, D, I,','T1, T2 and T8, B, D, I,'),(' by the items used, and for how `{ whole }` was built there;',' by the items used;'),('406.md, 521.md and 624.md;','406.md, 521.md, 624.md and 716.md; '+R16+', "To take out";'))
sub('w8-following','parts#1',('expunging, `{ whole }` among it, policies','expunging the older words, policies'))
cut('w8-following','probes','`{ whole }` over a follow with','starting again under the same address;','an older word, a reason or a note expunged of a follow with readings, requests, notes, proposals, a watch and a hold, on each ground, and what its history, a search, an export and every other table then say; the log of looks, where every row stays; any way by which a whole follow could be removed; ')
sub('w8-following','probes',('set going again or expunged whole while','set going again, or its words expunged, while'))
sub('w8-watches','probes',('a follow expunged whole under a link;','a follow stopped or ended under a link;'))
s='w8-following-family'
sub(s,'notes',('`n115fsra4`, `n78qx3m7p`','`n78qx3m7p`'))
sub(s,'task',('`other_project`, `whole` of `words_expunged`;','`other_project`;'),('the follow then expunged whole;','the follow then stopped, and a reason given on it expunged;'))
sub(s,'probes',('relied on, stopped and expunged whole, followed','relied on, its older words expunged, and stopped, followed'),('The log of looks after `{ whole }`, where every row stays with its address, and any sentence that says otherwise.','The log of looks, where every row stays with its address, and any act, code or sentence left by which a whole follow is removed.'))
sub(s,'land',('the five flaws, `nm7bt8c7x`','the four flaws, `nm7bt8c7x`'))

# ---- answered: how a phase starts (718), a rule that turns out not to have applied (717) ----
sub('six-names-3','task',('(c) See first whether Bob has answered `qc5c2wp2h` (how a phase starts): the page says under "For Bob" what goes from the paper if he decided otherwise than recommended.','(c) `qc5c2wp2h` (how a phase starts) is answered as the paper has it (item 718, `ztvdcy`): by what happens, and by no act. Nothing goes from the paper for it, and no act that starts a scenario or a phase is added.'))
sub('six-plans','task',('(d) See first whether Bob has answered `qc5c2wp2h` (how a phase starts): the page says under "For Bob" what goes if he decided otherwise than recommended.','(d) `qc5c2wp2h` (how a phase starts) is answered as the paper has it (item 718, `ztvdcy`): by what happens, and by no act.'))
E17="**Answered:** `q6nvarze9`, as the paper has it (item 717, `e2accy`): a judgment that an act broke a rule which turns out not to have applied reads \"undetermined\" until a member looks again. `qngg4eeww`, whether one that the office complied reads so too, is awaited, and meanwhile it is as the paper has it: look for his answer first."
for s in ('six-names','six-determinations'): add(s,E17)

# ---- figures: items 713 to 715 ----
FG=W+'rulings-figures.md'
sub('six-names','notes',("and with it the contracts of waves 8, 9, 11 and 12, whose items the papers take.","and with it the contracts of waves 8, 9, 11 and 12, whose items the papers take; and claude/fg-determinations-papers on main, which writes Bob's rule on figures (item 714, "+FG+") into the two papers and their page: without it this unit doesn't start."))
sub('six-names','task',('slice/determinations stands at 89,970 bytes as bound, the line at which a package is cut again: nothing is added to it, and what must be said more is said in fewer words elsewhere in it.','slice/determinations stood at 89,970 bytes as bound before items 734 and 714 changed its paper: measure it, and past 90,000 nothing is added to it, and what must be said more is said in fewer words elsewhere in it. If claude/fg-determinations-papers cut it once more, each piece gets its package here as the page says.'))
sub('six-names','land',('claude/w13-names is on main before this lands.','claude/w13-names and claude/fg-determinations-papers are on main before this lands.'))
u=U['six-determinations']; assert u['after']=='claude/six-names, claude/six-owed and claude/w12-project-stances'; u['after']='claude/six-names, claude/w12-project-stances and claude/fg-analysis'
sub('six-determinations','notes',("claude/w12-project-stances (tools/world-stances,","claude/fg-analysis (substrate/analysis with the resolution, the way of combining and the standing of a figure, item 714); claude/w12-project-stances (tools/world-stances,"))
FIG="**Figures** (Bob, item 714; "+FG+", its lines on this package, and the page "+W+"fg-determinations-papers.md): each figure shown says its resolution, its way of combining and its standing, read from substrate/analysis and substrate/money and never kept or worked out here. An earlier state of a figure isn't wrong: a later one is a move to look at, and never a correction. If the papers were cut once more by that page, its sections and packages hold over the parts and halves given here."
for s in ('six-determinations','six-success-records'): add(s,FIG)
# contradiction, by claude/fg-contradiction-papers' own page
PG=W+'fg-contradiction-papers.md'
c='w9-contradiction'
DEC="**Decided by the coordinator** (25 December), and it governs where that page says that this code waits for money: it doesn't. Which two amounts for one payment make a pair (`same_payment`) goes by today's test, as slice/contradiction on main has it, with `reconcile` from wherever main has it when you build; the standing of an amount shows `not_read`. Where the paper promises more of the two (`statesOf`, a money fact's standing, the dimension `standing` of `reconcile`), the contract keeps main's words, since it promises only what the code does, and the unit's page names each such place, with the paper's words for it, for claude/fg-money-sums and the job after it, which switch it."
FC="**Figures** (Bob, item 714; "+FG+", and "+PG+", which says what the two papers have for it and, under \"For the scripts\", what each unit builds): two states of one figure are no contradiction, and an earlier state is never the wrong side. `standing` is one of the respects, and a fact told of each side; `superseded` is no kind of error any more. "+DEC
for s in ('w9-contradiction','w9-contradiction-acts'): add(s,FC)
sub(c,'notes',("**What this unit starts from:** on main claude/w9-contradiction-users,","**What this unit starts from:** on main claude/fg-contradiction-papers (both papers and their page as Bob's rule on figures has them) and claude/fg-calc (`FigureStanding`), without which this unit doesn't start; claude/w9-contradiction-users,"),
 ('`n8r6sp0a0` and `nvjy63jwf` are met here,','`n8r6sp0a0` and `nvjy63jwf` are met here, with `n0fcppb25` and `nqn2wz9ev` (figures),'))
sub('w9-contradiction-acts','notes',("**What this unit starts from:** on main claude/w9-contradiction-users,","**What this unit starts from:** on main claude/fg-contradiction-papers and claude/fg-calc (`FigureStanding`); claude/w9-contradiction-users,"),
 ('`nvjy63jwf` and `nftb6qz2c` are closed by this pull request;','`nvjy63jwf` and `nftb6qz2c` are closed by this pull request, with `n0fcppb25`, `nqn2wz9ev`, `n0e5zrm71` and `n7vyqv7ex` (figures); `nc85fdcgd` (`08rvry`, what `reconcile` says) is left to claude/fg-money-sums;'))
sub(c,'read',('docs/engineering/slices/port/owed/w9-contradiction-users.md;','docs/engineering/slices/port/owed/w9-contradiction-users.md; '+PG+' and '+FG+', "figures (714)";'))
sub('w9-contradiction-acts','read',('docs/engineering/slices/port/owed/w9-contradiction-users.md and w9-contradiction.md;','docs/engineering/slices/port/owed/w9-contradiction-users.md and w9-contradiction.md; '+PG+' and '+FG+', "figures (714)";'))
sub(c,'task',('(g) The contract stood 210 bytes under 90,000 as bound: measure it after every change, and add no promise to it.','''(g) Figures, by the notes: `standing` in `Respect`, `RESPECTS` and `RespectFact` and on a side (`SideShown`), which reads `not_read` until intake/interpretation and substrate/money tell it, that being one place in code, named on the page; `superseded` goes from `Resolution`; the package takes the type `FigureStanding` of found/calc.
(h) The contract stood 140 bytes under 90,000 as bound, on paper, with its figures in it: measure it after every change, and add no promise to it.'''))
sub(c,'probes',('a side read in part or not at all in each list,','two amounts for one payment, by today\'s test and no other; a standing that isn\'t known, told as unknown and never as final; a side read in part or not at all in each list,'))
a='w9-contradiction-acts'
sub(a,'task',('(f) What crosses the two,',"""(f) Figures, by the notes: `superseded` goes from `TurnedOut`, and a member who means a newer figure says how the two differ, in `standing` or in time, both sides staying; whoever judges is told both standings, and the machine's instructions name `standing` and say that one fact in two states is `precision`. Pairing keeps today's test for the same payment. ui/document, src/settling.ts and its test alone, follows here, since its types change: `standing` among the respects, no `superseded`; edge/words with it.
(g) What crosses the two,"""),
 ('Packages changed: slice/contradiction, slice/contradiction-acts, app/plane, edge/words, tools/world-contradiction.','Packages changed: slice/contradiction, slice/contradiction-acts, app/plane, edge/words, tools/world-contradiction, and one file of ui/document with its test, which passes the limit of five packages by a few lines.'))
sub(a,'probes',('a respect explored for a question since purged;',"a respect explored for a question since purged; a newer figure beside an earlier one, by every act: neither said to be wrong;"))
assert U[a]['after']=='claude/w9-contradiction-users, claude/w7-content and claude/w8-question-family'; U[a]['after']='claude/fg-contradiction-papers, claude/fg-calc, claude/w7-content and claude/w8-question-family'
add('w9-contradiction-screen',"**Figures** (item 714; "+PG+"): the respect `standing` and the end of `superseded` in src/settling.ts of ui/document came with claude/w9-contradiction-acts, so they aren't for this unit to bring; no sentence here says that a newer figure makes the other side wrong.")

# where each unit's beginnings stand, last, over the texts as they now are
none=[s for s in U if '**What this unit starts from:**' not in U[s]['notes']]
print('no beginnings named, each resting on the branch of its family:',none)
for s in U:
    if s not in none: sub(s,'notes',(BUILT,BUILT+standing(U[s])))

# what holds a landing back: no branch that has merged
for s,u in U.items():
    if not u.get('after'): continue
    b=re.findall(r'claude/([a-z0-9-]+)',u['after']); assert re.sub(r'claude/[a-z0-9-]+','',u['after']).replace(' and ','').replace(', ','')=='',u['after']
    z=['claude/'+x for x in b if x not in MERGED]
    if len(z)<len(b): u['after']=' and '.join([', '.join(z[:-1])]*(len(z)>1)+z[-1:]); print(s,'waits for:',u['after'] or 'none'); done.append((s,'after'))

for n in N: json.dump(D[n],open(f'{R}/{n}.json','w'),ensure_ascii=False,indent=1)
print(len(N),'scripts',len(done),'places')
