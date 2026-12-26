# After amend-735.py: puts "A home left visible" (harvest map §6 item 756; docs/engineering/slices/port/owed/bob-25-dec-late.md, on main) into
# wave10-pieces-2 (w10-orders-beneath and w10-orders-above) and wave10-pieces-6 (w10-docket-family: the words and the screen).
# It works on the two files as amend-735.py leaves them, keeps those in prev/item756, and stops if it has been applied; if amend-735.py is run again,
# run this after it. Every replacement is asserted to match. Then, for each: python3 start.py <run>, node dry.mjs <run>.js.
import json,os,shutil
R='/tmp/claude-0/s/095118760139/scratchpad/p18/runs'; O=f'{R}/prev/item756'; os.makedirs(O,exist_ok=True)
N=('wave10-pieces-2-docket-ground','wave10-pieces-6-docket-family')
D={n:json.load(open(f'{R}/{n}.json')) for n in N}
assert not any('item 756' in json.dumps(d,ensure_ascii=False) for d in D.values()),'applied already'
U={u['short']:u for d in D.values() for c in d['chains'] for u in c}
def sub(s,k,*prs):
    u=U[s]
    for a,b in prs:
        kk,i=(k.split('#')+[None])[:2]; t=u[kk] if i is None else u[kk][int(i)]
        assert t.count(a)==1,(s,k,t.count(a),a[:90]); t=t.replace(a,b)
        if i is None: u[kk]=t
        else: u[kk][int(i)]=t
W='docs/engineering/slices/port/owed/'; PG=W+'bob-25-dec-late.md'; FAST=' Make slow commands finish sooner'
HOME="""**A home left visible goes too** (Bob, item 756, docs/harvest/rulings/756.md: "The home address or phone number of a person must never be published. However any other phone and address can be."): no member leaves a person's home address visible in what is published, with a reason or without. """+PG+""", "A home left visible (756)", has the list, package by package, and it rides with court orders because it changes the same format in the same packages before a first case is signed. It too is a removal and no more: `LeftVisible` and `leftVisible` leave as said above of what goes, and nothing takes their place. What stays whole: covering itself, a covered copy that says what it covers, that nobody looked (`home_details_unchecked`), and that something found is no person's (`not_personal`). The two are one unit's change, and are told apart in its account and its page. A canon line that cites `vkn739` takes the entry's new title where one of these packages has it. slice/case-preparation and today's slice/docket, which still have the act, are written anew by their papers: nobody mends them. """
for s in ('w10-orders-beneath','w10-orders-above'):
    sub(s,'notes',('**What this unit starts from:**',HOME+'**What this unit starts from:**'))
    sub(s,'read',('docs/engineering/slices/port/owed/court-orders.md whole;',f'docs/engineering/slices/port/owed/court-orders.md whole; {PG}, "A home left visible (756)", and docs/harvest/rulings/756.md;'))
# beneath: the format, its writer, its judge and the published record
s='w10-orders-beneath'
sub(s,'name',('court orders out of the published record','court orders, and a home left visible, out of the published record'))
sub(s,'title',('Court orders are taken out of','Court orders, and a home left visible, are taken out of'))
sub(s,'read',('`krb8v7` and the six rules','`krb8v7`, `vkn739`, `vdyj3p`, `rjqgja` and `k8jkfx`, and the six rules'))
sub(s,'task',('\n"Must act" on this unit\'s page','''
(g) **A home left visible** (item 756; the notes; '''+PG+'''): slice/case-facts, `LeftVisible` and the field `leftVisible` of both kinds of material, with the comments that speak of them; slice/case-document, the field in src/document-shape.ts, src/content.ts and src/evidence.ts, and `copy.left_visible.home_address` in src/words.ts and in the contract's list of words; slice/case-judging, src/checks.ts, where `cover_unexplained` keeps its first half alone, src/hour.ts, and the sentences of the contract that name what was left visible; slice/publication, src/words.ts; their tests, and `leftVisible: []` in tools/world-published and tools/world-docket. A test that used it to reach something else reaches that by a reason of another kind.
"Must act" on this unit's page'''),
 ('slice/case-judging (its tests), slice/public-docket','slice/case-judging, slice/public-docket'))
sub(s,'parts#0',('points (a) and (b) of the task, with what (f) asks of them','points (a) and (b) of the task, (g) for the first three, with what (f) asks of them'))
sub(s,'parts#1',('points (c) and (e);','points (c), (e) and the rest of (g);'))
sub(s,'halves#1',('and the few lines of slice/case-judging, tools/world-published and tools/world-docket','tools/world-published and tools/world-docket, a few lines each, and what changed in slice/case-judging, with all of point (g) of the task, a home left visible'))
sub(s,'probes',('; a comment, test or key that still speaks of what went','; a case document that still has `leftVisible`, given to be read: refused as any unknown field; a covered copy that covers nothing, or lists a thing twice: judged as before; a reason that tells the hour, in each field left that holds one; the words of `vkn739` and `vdyj3p` against each sentence that says what a case may show of a person; a comment, test or key that still speaks of what went'))
# above: who reads the format
s='w10-orders-above'
sub(s,'name',('court orders out of what reads','court orders, and a home left visible, out of what reads'))
sub(s,'title',('Court orders are taken out of','Court orders, and a home left visible, are taken out of'))
sub(s,'read',('`9gnsh8` and the six rules','`9gnsh8`, `vkn739` and `vdyj3p`, and the six rules'))
sub(s,'task',('\n"Must act" on this unit\'s page','''
(f) **A home left visible** (item 756; the notes; '''+PG+'''): tool/case-checker, the three lines of its specification (`leftVisible` in the two lists and the second half of `cover_unexplained`), held to slice/case-document as it now is, and test/support.ts; slice/review-copies, the comment of `compose` in what `slice/case-checks` gives, in the page's words, its own rule on a draft's words standing as built; `leftVisible: []` in the tests of slice/public-read, and in slice/import's test/workers/case.ts, a line of another package's test. The `git grep` of (e) looks for `leftVisible`, `LeftVisible` and `left_visible` too.
"Must act" on this unit's page'''),
 ("edge/words' and ui/published's, and goes on the page","edge/words' and ui/published's (or slice/case-preparation's, which stays), and goes on the page"))
sub(s,'probes',('; a comment, test or key that still speaks of what went',"; the specification's every sentence on what a copy covers against slice/case-document and slice/case-judging; a comment, test or key that still speaks of what went"))
# the family: the words and the screen; and what else item 756 and 759 change in its landing
f='w10-docket-family'
AW='One answer of Bob\'s is awaited, and meanwhile it is as the papers have it: `qvhv3ar27` (somebody takes back what they sent by its receipt). Three are settled, as the papers have them:'
NEW='**None of Bob\'s answers is awaited for the docket but one, below:** '+PG+' governs, and the papers are changed by it: `qvhv3ar27` (item 759: somebody takes a response back by writing to the team, by no receipt and no act of the door) and `qemvg2wn7` (item 756: no home address or phone number of a person is published, the sender\'s own among them). Settled before, as the papers have them:'
for x in ('w10-docket-pieces',f): sub(x,'notes',(AW,NEW))
sub(f,'read',('docs/engineering/slices/port/owed/court-orders.md whole;',f'docs/engineering/slices/port/owed/court-orders.md whole; {PG}, "A home left visible (756)" and "A response taken back (759)";'))
sub(f,'task',('which this unit finishes in app/plane, edge/words and ui/published.','which this unit finishes in app/plane, edge/words and ui/published; and a home left visible (item 756), which the same two took out of the format, and this unit out of edge/words and ui/published.'),
 (' `covered` no longer reads as if',' **By items 756 and 759** ('+PG+'): `cover_unexplained` in codes/slice-case-judging.ts and in programs.ts says its first half alone, and `screen.published.left-visible` goes; the docket\'s codes have no `own_agreed`, `own_unasked`, `sender_not_asked`, and none for a taking back by receipt; the notice to a sender on home details, and `tell_us_to_take_back`, in the page\'s words. `covered` no longer reads as if'),
 ('the new things a sender is told, and the second form by which a sender takes back what they sent, by the receipt (`takeBackSubmission`). Out of it goes what an order did,','the new things a sender is told, how to take back what they sent among them, by writing to the team (item 759: no second form, and no `takeBackSubmission`). Out of it goes a home left visible (src/evidence.ts and its line in the test), what an order did,'))
sub(f,'parts#1',('court orders out of both','court orders and a home left visible out of both'))
sub(f,'probes',("The two forms of ui/published against the door's promises: a wrong receipt, one used, one of another case.","The form of ui/published against the door's promises, and what a sender is told before they send and after: of home details, their own too, and of how to take it back; anything left of a second form."),
 ('or of an edition deleted whole, and anything of','or of an edition deleted whole, or of an address left visible, and anything of'))
IDS='`nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0` and `nwygsmhfd` on slice/case-facts, `n2c034cax` and `nypdmexcm` on slice/case-document, `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w` and `nhvjbqsyj` on slice/case-judging, `nh4r66rgp`, `nmygrn1cj` and `nn0bvdwv0` on slice/publication, `nc4b9vc1x` and `nht6agymd` on tool/case-checker, `nh6h7r14v` on slice/public-read, `nzp6r9we3` on slice/review-copies, `nssb445m6` on ui/published'
sub(f,'land',("those on slice/public-docket, slice/publication and ui/published are other jobs'","Those of item 756 are closed here too, each read once, since the two units on orders and this one meet them: "+IDS+". The others on slice/public-docket, slice/publication and ui/published are other jobs'"))
d=D[N[0]]; d['plan']=d['plan'].rstrip('.')+'; with it item 756 (Bob, 25 December 2026: a person\'s home address or phone number is never published), by '+PG+'.'
for n in N: shutil.copy(f'{R}/{n}.json',f'{O}/{n}.json')
for n in N: json.dump(D[n],open(f'{R}/{n}.json','w'),ensure_ascii=False,indent=1); print(n,[u['short'] for c in D[n]['chains'] for u in c])
