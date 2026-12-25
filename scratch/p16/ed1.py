import re
B='/home/user/p16-records-3/docs/engineering/slices/'
def ed(f,reps):
    p=B+f; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(p,'w').write(s)
o=open(B+'splits/ORDER.md').read()
i=o.index('**Where it stands**'); j=o.index('## How a split goes')
o=o[:i]+'''**Where it stands** (25 December 2026, `main` at pull request 606):

- **Waves 1 to 3 are complete.**
- **Wave 4:** `captured-files` (542), `interest-checks` (562), `people` (575) and the two pieces of norms (585) are on `main` with their code, and so are all jobs for the users of capture (546, 569, 577, 583, 592), of people and of norms. What is left: `organisations`, whose code is written and being landed; capture's other four pieces, written, which land together once three mends beneath them are in (`intake/fetch` twice, `kernel/provenance`); then 403.
- **Wave 5:** the contracts are folded, and the three jobs for the users are in (566, 579, 590), with `found/part-locks` (567). Of the two classes of a table `leaves_locked` alone is built (565): `complete_copy_only` waits for Bob's answer to `qs50tj6m6`. `datasets` and `analysis` are being moved; `sources` and `publication` wait for the landing of capture.
- **Wave 6:** the contracts are folded (563), and `file-safety` is in (599). The starts and the first of the two jobs for users are written and not landed; the second is under way. No piece yet.
- **Wave 7:** the contracts are folded (574, 578), but for one sentence on the log of looks that waits for Bob ([`w7-operations-contracts.md`](../port/owed/w7-operations-contracts.md), "Held"). No code has moved.
- **Wave 8:** the contracts of both families are written (586, 591) and folded (587, 593). `found/row-changes` is written and being mended after its check.
- **Wave 9:** the contracts of all four families are written (602 to 605) and not yet folded.

'''+o[j:]
open(B+'splits/ORDER.md','w').write(o)
ed('splits/ORDER.md',[
('**In short: 74 pieces, 14 waves, 150 jobs:** 26 for contracts, 74 for pieces, 50 for users and landings. 33 pieces are written, 41 moved.','**In short: 77 pieces, 14 waves, 159 jobs:** 26 for contracts, 77 for pieces, 56 for users and landings. 35 pieces are written, 42 moved.'),
('and by the contracts of waves 6 and 7 five and two more.)','by the contracts of waves 6 and 7 five and two more; and by those of waves 8 and 9 the pieces `row-changes`, `question-keeping` and `import-keeping`, with four jobs for users in wave 8 and two in wave 9.)'),
('In that of `sources`, `source-parts` lands by itself, after the other two. Where','''In that of `sources`, `source-parts` lands by itself, after the other two. In that of `inquiry`, `question-keeping` lands first, by itself, then the other three together; in that of `following`, `found/row-changes` first, then the three together; in that of `registers`, `found/register-files` first, with `found/row-changes`, which asks it from then on, then the two slices together. In that of `import`, `import-keeping` lands first, in one pull request with what `slice/import` then no longer keeps, and `import-lens` and `import-arrivals` each by itself. The families of `case-drafts` and of `contradiction` each land as one pull request, though their code is moved: what goes up can't be passed on from beneath. Otherwise, where'''),
('| 8 | **W** `inquiry`, `question-reading`, `citing`; **W** `follow-readings`, `following`, `watches` | `HeldQuestion`, `writeHeld`; `registerFollowed`, and who gives the order of what is due | 2 + 6 + 0 |',
 '| 8 | **W** `question-keeping`, `inquiry`, `question-reading`, `citing`; **W** `found/row-changes`, `follow-readings`, `following`, `watches` | all of `question-keeping`; `registerFollowed` (`follow-readings` gives the order of what is due) | 2 + 8 + 4 (users of inquiry 2, the starts and the users; of following 2; all before their family lands) |'),
('**M** `import`, then `import-arrivals` and `import-lens`; **M** `contradiction`','**M** `import-keeping` with `import`, then `import-lens` and `import-arrivals`; **M** `contradiction`'),
('| the five promises of comparing and filing rows; `keepEdition`; `raiseCandidate`, `keepAct`; the slot of a draft\'s copy | 4 + 10 + 0 |','| the five promises of comparing and filing rows; all of `import-keeping`; `CandidatesHold` and its items; the slot of a draft\'s copy (`CopyKeeper`) | 4 + 11 + 2 (contradiction alone: its users 1 before the code, `ui/document` 1 after it) |'),
('and after it `ui/document` and `ui/find`, after the docket','and after it `ui/document` and `ui/find`, before the family of `inquiry` the starts of `contradiction` and `import` and the worlds of `case-drafts`, `contradiction`, `docket`, `import` and `steps`, with `tools/world`, before that of `following` the world of `registers`, and `find` with `ui/find`, before that of `contradiction` the worlds of `docket` and `tools/world`, and after it `ui/document`, after the docket'),
('''- **Added to wave 3 by item 534:**''','''- **In waves 8 and 9 six jobs stand beside the contracts and the pieces.** Each family's order, with who takes what, stands under "Owes" of its page.
  - *Inquiry, two:* the starts of `question-reading` and `citing`, with `tools/world-questions`; then the users. After waves 4 to 7. [`w8-inquiry-contracts.md`](../port/owed/w8-inquiry-contracts.md)
  - *Following, two,* which may go side by side: `tools/world-following`, with the world of `slice/registers`; and `Marks` of `slice/find`, with `ui/find`. The landing comes after those of capture, norms, acquisition and standing acts, and doesn't wait for 403. [`w8-following-contracts.md`](../port/owed/w8-following-contracts.md)
  - *Contradiction, two:* the start of `contradiction-acts`, with `tools/world-contradiction` and the two worlds; and `ui/document` once the pieces have landed. [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md)
  - *Registers, import and case-drafts, none.* Registers come after 403; import and case-drafts after publication's second landing or family. [`w9-registers-contracts.md`](../port/owed/w9-registers-contracts.md), [`w9-import-contracts.md`](../port/owed/w9-import-contracts.md), [`w9-case-drafts-contracts.md`](../port/owed/w9-case-drafts-contracts.md)
- **Added to wave 3 by item 534:**'''),
("the canon's entries for 49 new packages","the canon's entries for 52 new packages"),
('| `follow-readings` | 275 | 66 | reading and comparing rows, as a package of `found/` (about 80) |\n| `registers` | 230, `register-files` being out | 74 | no further cut is drawn |',
 '| `registers` | 230, `register-files` being out | 90, measured | the registers there are and those a member names, as a package beneath (contract about 27); its writing parts in two |\n| `follow-readings` | about 195, `row-changes` being out | 81, measured | none is drawn |'),
('`docket-inbox` (about 40, a guess) are small.','`docket-inbox` (about 40, a guess) are small, and `row-changes` has about 80.'),
('So have `source-parts` (`p3j3mz`) and `part-locks` (`7y9861`), whose key lists come with their folders.','So have `source-parts` (`p3j3mz`), `part-locks` (`7y9861`), `row-changes` (`k4j3ry`) and `question-keeping` (`hsvq7f`), whose key lists come with their folders. `register-files` and `import-keeping` get theirs as the contracts of wave 9 are folded.'),
])
ed('splits/README.md',[
('Drawn on paper, 24 December 2026, by harvest map §6 item 528. Nothing here is built. One','Drawn on paper, 24 December 2026, by harvest map §6 item 528. What has been built since stands in `ORDER.md`. One'),
('| 170 | `inquiry` 73, `question-reading` 66, `citing` 66 |','| 170 | `question-keeping` 68 (69 bound), `inquiry` 43 (45 bound), `question-reading` 73 (75 bound), `citing` 75 (78 bound, two checkers), measured on the contracts |'),
('| 115 | `registers` 74, `register-imports` 61, and `found/register-files` about 15 |','| 115 | `registers` 87 (90 bound, two checkers), `register-imports` 72 (75 bound), and `found/register-files` 21 (22 bound), measured on the contracts |'),
('| 124 | `follow-readings` 66, `following` 61, `watches` 39 |','| 124 | `follow-readings` 80 (81 bound, two checkers), `following` 62 (64 bound), `watches` 41 (43 bound), and `found/row-changes` 7, measured on the contracts |'),
('| 127 | `import` 81, `import-arrivals` 48, `import-lens` 26 |','| 127 | `import-keeping` 78 (81 bound, two checkers), `import` 54 (56 bound), `import-arrivals` 47 (49 bound), `import-lens` 26 (27 bound), measured on the contracts |'),
('| 118 | `contradiction` 78, `contradiction-acts` 54 |','| 118 | `contradiction` 87 (90 bound, two checkers), `contradiction-acts` 56 (58 bound), measured on the contracts |'),
('| 113 | `case-drafts` 65, `review-copies` 62 |','| 113 | `case-drafts` 73 (75 bound), `review-copies` 72 (74 bound), measured on the contracts |'),
('with `organisations`, `sources`, `public-docket` and `text` at 90 and','with `organisations`, `sources`, `public-docket`, `text`, `registers` and `contradiction` at 90 and'),
('`sources` stands at the line where it would be cut again: nothing is added to it without a cut first.','`sources`, `registers` (89,605 bytes bound) and `contradiction` (89,790) stand at the line where they would be cut again: nothing is added to them without a cut first. Where: [`w9-registers-contracts.md`](../port/owed/w9-registers-contracts.md) for the second, [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md) for the third (the conflicts with an unseen record).'),
('- **`follows` in the order of what is due** (`following.md`): *recommended,* `follow-readings` gives the order and `following` filters it.','- **`follows` in the order of what is due** (`following.md`): settled as recommended (586), `follow-readings` gives the order and `following` filters it.'),
('- **`intake/file-safety`** (96,925 bytes) and **`slice/assistant`** (95,324) are close to the limit, and both are asked for more. With what wave 6 adds the first comes to 98,984: nothing more goes in without a cut. Measure the second before anything is added.','- **`intake/file-safety`** stands at 99,472 of 100,000 bytes since 599. **Its split must be drawn before its next change;** none is drawn yet. **`slice/assistant`** (95,479) is close too and is asked for more: measure it before anything is added. **`kernel/record`** has 92,094.'),
])
def head(f,t):
    p=B+'splits/'+f; s=open(p).read(); k=s.index('\n\n')+2
    assert s.startswith('# '); open(p,'w').write(s[:k]+'> '+t+'\n\n'+s[k:])
O='../port/owed/'
C='**The contracts are in [`contracts/`](contracts/)**'
head('following.md',C+' (586), and they hold where this drawing says otherwise. Reading and comparing rows is a package of its own, `found/row-changes`; `readingCut` is part of `followMoved`; each consumer stands in the package that does its work: see [`w8-following-contracts.md`]('+O+'w8-following-contracts.md).')
head('inquiry.md',C+" (591), and they hold where this drawing says otherwise. The question as it is held is a fourth piece beneath, `slice/question-keeping`, since `slice/inquiry` came to 99.6 KB: what this page gives to the keeper is there, and `slice/inquiry` keeps asking, setting aside, waits and drawings. The cascades and the flag are the keeper's, not `question-reading`'s; `standingNow` and `strengthOfHeld` are `citableStill` and `basisRead`: see [`w8-inquiry-contracts.md`]("+O+'w8-inquiry-contracts.md).')
head('registers.md',C+" (604), and they hold where this drawing says otherwise. `registers` came to 90 KB: see [`w9-registers-contracts.md`]("+O+"w9-registers-contracts.md) for where it would be cut next. `filterFault` is `filterFor`; the files' forms and what is left out of a cell stand in `found/register-files`.")
head('import.md',C+' (605), and they hold where this drawing says otherwise. The edition as it is held is a fourth piece beneath, `slice/import-keeping`, since `slice/import` came to 109 KB: what this page gives to `slice/import` of files, keeping, checking, keys and moves is there, and `slice/import` keeps acceptances, flags, the history, the feeds, and the reads that show them: see [`w9-import-contracts.md`]('+O+'w9-import-contracts.md).')
head('contradiction.md',C+" (603), and they hold where this drawing says otherwise. Eleven items stand elsewhere than below, and the kind of item for an unseen conflict is the lower's: see [`w9-contradiction-contracts.md`]("+O+"w9-contradiction-contracts.md). `questionsOnSide` is no promise, but the lower package's own: it asks the record and `basesHeld`, not `restingOn`.")
head('case-drafts.md',C+" (602), and they hold where this drawing says otherwise. `NothingThere` and `ChangedFirst` are `slice/case-drafts`'; `case-drafts` and `review-copies` land together: see [`w9-case-drafts-contracts.md`]("+O+'w9-case-drafts-contracts.md).')
ed('port/owed/w7-operations-contracts.md',[
('It waits for his answers to `qnasf4bwr` (a watch, a request, a sweep) and `qny0exanm` (a follow).','It waits for his answer to `qm0f8pp6d`, which asks it for a watch, a request, a sweep, a follow and a register alike.'),
('- **Asked of Bob:** `qnasf4bwr` on `1hmeec`,','- **Asked of Bob:** `qm0f8pp6d` on `1hmeec`,'),
])
# faults
p=B+'port/faults-now.md'; s=open(p).read(); L=s.split('\n')
m={'n23gykytp':589,'negpjgnty':589,'n2hg4t53r':597,'nbkrbrtgg':597,'ne9r878gq':597,'n43kgk34e':582,'n5n2924qc':600,'nexvyh6m7':598,'nxqb1nv5f':598,'nh928y9xq':585,'njvk2213z':585,'nz7s7ft7h':585,'nppthsxwd':594,'nsara9n7a':594,'nzb7vvby1':584}
def last(i,new):
    k=[n for n,l in enumerate(L) if l.startswith('|') and '`%s`'%i in l]; assert len(k)==1,(i,k)
    c=L[k[0]].rsplit('|',2); assert 'Holds' in c[1],i; L[k[0]]=c[0]+'| '+new+' |'
for i,n in m.items(): last(i,'**Mended** by %d'%n)
last('nq7rqpe67','**Mended** by 585. `nq7rqpe67` is closed.')
last('ns9wy9tqn','Holds; the unit `fb-notices-told`, running')
last('nbh0zp46d','Holds; the unit `fb-notices-told`, running')
last('n4spg3m3e','Holds; the unit `fb-notices-told`, running')
last('nv3n4x2k5','Holds; wave 4, `w4-organisations`, being landed')
s='\n'.join(L)
s=s.replace('waits for Bob (`qnasf4bwr`, `qny0exanm`)','waits for Bob (`qm0f8pp6d`)')
a='By reading alone: no test or build was run, and no fault was reproduced.'
assert s.count(a)==1
s=s.replace(a,'''**Held against `main` at pull request 606, and against the canon's notices, the same day** (09:36 UTC, 136 flaw notices open). Every one of them has a row here, and no row said to hold has a closed one. In section 1 row 36 is mended (585), so 32 hold and 13 are mended. All 60 of section 2 hold. Section 7 has 17 rows more; of its 82, 39 are mended and 43 hold. **Two have no job yet:** `nckq250j3` (`fleet/browser`) and `n64q7711z` (`kernel/provenance`). One is mended while its notice still stands open: `nrphkxtmn`, by 596.

'''+a)
rows=[
('`intake/fetch` `archiveFolder`',"An archive's list of a folder can't be read for a document that a member captured there and then, so the frontier lacks what lies beside it (`0jk819`).",'R','shown by running it','nsw2rrypj','Holds; the unit `p16-fetch-folder`, running'),
('`intake/fetch` `RenderLoad`',"It doesn't say when an archive took what an archived page loaded, so the receipt of such a part states the page's instant as its own (`tkead5`, `hq1y65`).",'F','seen in the code','nbcbp264x','Holds; written on `claude/p16-fetch-archived`, which waits to land'),
('`intake/fetch` `Mandate`',"The comment says that a redirect is judged under a member's own request as any other address, which such a request can't keep.",'minor','seen in the contract','n72edy8ab','Holds; written on `claude/p16-fetch-archived`, which waits to land'),
('`fleet/browser` `Load`',"What an archive says beside each thing that a page loaded (the instant of its copy) isn't given, so most such instants stay unknown (`hq1y65`).",'F','seen in the code','nckq250j3','Holds; **no job yet**'),
('`kernel/provenance` `ServedWithPage`',"It can't say that an archive served a part at an instant that isn't known.",'F','seen in the contract','n64q7711z','Holds; **no job yet**. `intake/gathering` needs it before it states such a part'),
('`kernel/provenance` `cutReceiptAddress`',"Where the reason of a removal is a paid result's address alone, the receipt of the redacted copy keeps it after the cut (`pv4be6`).",'P','seen by running it','nem7tjwxb','Holds; the unit `p16-reason-cut`, running'),
('`intake/capture` `cutArrivals`','The same, in the arrival by which the redacted copy was filed.','P','seen by running it','n8psfhbz8',"Holds; wave 4, the landing of capture's pieces"),
('`intake/capture` `setDocumentEdge`',"A link from a page that the caller doesn't see can't be withdrawn, so a document is retired while it stands, or can't be limited (`gse9ge`, `72kdx3`).",'R','seen on the branches of wave 4, not on `main`','nk12mkxt0',"Holds; wave 4, the landing of capture's pieces"),
('`intake/review` `forgetReviewed`',"Called from another package's transaction it throws, so no document could be expunged (`2tmbhk`, `pv4be6`).",'P','seen by running it on `claude/w4-review`, not on `main`','n3e0y2cwa',"Holds until the landing of capture's pieces; mended on `claude/w4-review`"),
('`kernel/store` `closeRestoration`',"Closing a restoration is one call and one commit whatever its size, so a large team's copy could be written whole and never completed (`r1vgyv`).",'R','read in the contract','n1stn6078','Holds; the unit `fb-closing`, running'),
("`intake/capture`, the clock of many packages' tests",'It can end a wait while real work goes on, so a case fails on a loaded machine and passes alone (`56px7a`).','minor','seen in the code','nfbztdag1','Holds in part: 589 and 606 brought `tools/clock`. Each package that still has a copy takes it with its own wave, 4 to 10 ([`owed/fb-clock.md`](owed/fb-clock.md))'),
('`tool/browser-capture`, a test','It can wait without end for a browser page that has crashed (`56px7a`).','minor','shown on the like code of `ui/shell`','nrphkxtmn','**Mended** by 596; its notice is still to be closed'),
('`slice/following` `Follow`',"It doesn't say why the last reading of a running follow reached nothing, so the lists can't either (`mz962p`).",'F','stated in the contract','nm7bt8c7x','Holds; wave 8, with `slice/following`, whose paper is to say it first'),
('`slice/case-drafts` `grants`',"In a team's copy put back each link to a draft is shown as live, and opens nothing.",'F','seen in the code','n4wt9zenx','Holds; wave 9, with `slice/review-copies`; on paper in 602'),
('`slice/case-drafts` `draftsWorkedAfter`',"Recording a reader's acknowledgment of an earlier statement isn't told as work on the draft (`mdtadz`).",'F','seen in the code','nk27zmq85','Holds; wave 9, with `slice/case-drafts`; on paper in 602'),
('`slice/contradiction` `pairsToJudge`','A side whose words can\'t be given goes to the judge as an empty text, so "no conflict" may be said on no ground.','F','seen in the code','nvjy63jwf','Holds; wave 9, with `slice/contradiction-acts`; on paper in 603'),
('`slice/contradiction` `RecommendationShown`',"Taking a respect from what a hidden project's run recommended opens it to everybody who sees both sides, unsaid (`jzwjqt`, `3b8zze`). Can't happen until the assistant recommends.",'P','seen in the code','n8r6sp0a0','Holds; wave 9, with `slice/contradiction`, and the screen after it; on paper in 603'),
]
s=s.rstrip('\n')+'\n'+'\n'.join('| %s | %s | %s | %s | `%s` | %s |'%r for r in rows)+'\n'
open(p,'w').write(s)
sec=s[s.index('## 7. Found'):]
R=[l for l in sec.split('\n') if l.startswith('| `')]
print(len(R),sum('**Mended**' in l for l in R))
