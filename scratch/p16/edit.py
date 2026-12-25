import re
B='/home/user/p16-records/docs/engineering/slices/'
class F:
    def __init__(s,p): s.p=B+p; s.t=open(s.p,encoding='utf8').read()
    def r(s,a,b,n=1):
        c=s.t.count(a); assert c==n,(s.p,c,a[:80]); s.t=s.t.replace(a,b)
    def line(s,start,new):
        L=s.t.split('\n'); i=[k for k,x in enumerate(L) if x.startswith(start)]; assert len(i)==1,(start,len(i))
        if new is None: del L[i[0]]
        else: L[i[0]]=new(L[i[0]]) if callable(new) else new
        s.t='\n'.join(L)
    def save(s): open(s.p,'w',encoding='utf8').write(s.t)

o=F('splits/ORDER.md')
o.r("**In short: 72 pieces, 14 waves, 134 jobs:** 26 for contracts, 72 for pieces, 36 for users and landings. 32 pieces are written, 40 moved.",
"**In short: 74 pieces, 14 waves, 147 jobs:** 26 for contracts, 74 for pieces, 47 for users and landings. 33 pieces are written, 41 moved.")
o.r("wave 3's two jobs for users, and one for the users of `people`.)",
"""wave 3's two jobs for users, and one for the users of `people`. Since 25 December also `patterns` and `source-parts`, three jobs more for the users of capture, and eight for wave 5's.)

**Where it stands** (25 December 2026, `main` at pull request 552):

- **Waves 1 to 3 are complete.** The last to land were `slice/ai-use` (547) and what stays in `intake/fetch` (544).
- **Wave 4:** the contracts of all three families are written and folded. On `main` are `captured-files` (542), which nobody starts yet; `people` as a name, with its users (537); and the starts of capture's pieces (546) and of `norm-binding` (550), each with one starter for tests. What is left: the other users of capture and of norms, then the pieces.
- **Wave 5:** the contracts of all three families are on paper (548, 549, 552). Those of `analysis` are folded (551); those of `publication` and `sources` aren't yet. No code has begun.""")
o.r("The size is measured then: **over 100 KB no code is written; over 90 it is cut again.**","The size is measured then: **over 100 KB no code is written; over 90 it is cut again.** So the drawings' two pieces became three for `analysis` and for `sources`.")
o.r("then the other four together. Where the code is moved","then the other four together. In that of `sources`, `source-parts` lands by itself, after the other two. Where the code is moved")
o.r("3 + 10 + 6 (users of capture 2 and of people 1, all before their family lands; of norms 2; 403)","3 + 10 + 9 (users of capture 5, of people 1 and of norms 2, all before their family lands; 403)")
o.r("| 5 | **M** (406) `inbox`, `sources`; **M** (396) `datasets`, `analysis`; **M** (401) `public-docket`, `publication` |","| 5 | **M** (406) `inbox`, `sources`, then **W** `source-parts`; **M** (396) `datasets`, `analysis`, `patterns`; **M** (401) `public-docket`, `publication` |")
o.r("written out in full | 3 + 6 + 2 (publication 2) |","written out in full; the two classes of a table that travels locked, in `kernel/store` | 3 + 8 + 10 (sources 5, analysis 2, publication 3; below) |")
o.r("after `publication` those of #401 (","before `analysis` the tests' worlds of `case-drafts`, `contradiction`, `docket`, `import`, `inquiry` and `steps`, which start it by hand, before `sources` the same six, after `publication` those of #401 (")
o.r("Then each user takes the handles, and each test's world starts the pieces through one starter in `tools/world`. The landing then changes the pieces, `app/plane` and `tools/world` alone.",
"Then each user takes the handles, and each test's world starts the pieces through one starter, `startCaptureFamily` of `tools/world-capture`: five jobs, the starts (546) and four for the 15 packages that were left. The landing then changes the pieces, `app/plane`, `edge/words` and the starter. The archive worker is bound ahead of it, with the first of the four.")
o.r("- **Added to wave 3 by item 534:**","""- **In wave 5 ten jobs stand beside the contracts and the pieces.** Each is on `main` before what it is named with, and `main` is whole after each. Two packages that `main` lacks carry the starters for tests, as in wave 4: `tools/world-sources` and `tools/world-analysis`; a third, `tools/world-published`, is publication's.
  - *Sources, five.* (1) `kernel/store` gets the two classes of a table, `complete_copy_only` and `leaves_locked`, with `slice/export` and `edge/words`; checked blind. (2) `inbox` gets its own start while it still passes its items on, with `tools/world-sources`. (3) `docket` and `case-drafts` take the handle `inbox`, and their worlds and that of `contradiction` the starter. (4) The worlds of `import`, `inquiry` and `steps` take it. Then `inbox` and `sources` land in one pull request. (5) `found/part-locks`, a new foundation for the cryptography, with the comment of `kernel/credentials`, at any time after that; last `source-parts`, by itself. Nobody uses it before `slice/export` makes a complete copy.
  - *Analysis, two.* (1) `tools/world-analysis`, with `patterns` as a name. (2) The six worlds, after the users of norms, whose job opens the same files. Then the three pieces land in one pull request, after the job on `kernel/ops` by which a refusal passes on what its detail names (`nhn74j751`), which isn't counted.
  - *Publication, three.* (1) `public-docket` gets its own start, `docket` and `public-read` take its handle, and `tools/world-published` stands. (2) The nine tests' worlds. Then the two pieces land in one pull request. (3) A second landing: one document deleted from an edition that stays (item 606), and the note that tells of it.
  - In full, with who takes what: [`w5-sources-contracts.md`](../port/owed/w5-sources-contracts.md), [`w5-analysis-contracts.md`](../port/owed/w5-analysis-contracts.md) and [`w5-publication-contracts.md`](../port/owed/w5-publication-contracts.md), "Owes".
- **Added to wave 3 by item 534:**""")
o.r("the canon's entries for 46 new packages and their keys","the canon's entries for 49 new packages and their keys")
o.r("whose key lists come with their folders.","whose key lists come with their folders. `patterns` has one too (`7gn8qh`). `source-parts` and `part-locks` have none yet: their words stand in `w5-sources-contracts.md`.")
o.r("wave 4: the plane with capture's landing, the bundler with its users |","wave 4, both brought forward: with the first job of capture's users, ahead of its landing. `largeArchives`, by which gathering uses it, comes with the landing |")
o.r("into `inbox` and `sources` (wave 5): it changes a package on `main` and rebuilds none.","into `inbox` and `sources` (wave 5): it changes a package on `main` and rebuilds none. `source-parts`, which it has nothing of, is written.")
o.r("**Contract kept, code moved** into `datasets` and `analysis`;","**Contract kept, code moved** into `datasets`, `analysis` and `patterns`;")
o.r("wave 5, 2 jobs for users |","wave 5, 2 jobs for users and a second landing |")
o.save()

r=F('splits/README.md')
r.r("`inbox` 55, `sources` 76 |","`inbox` 67 (69 bound), `sources` 87 (90 bound), `source-parts` 22 (23 bound), measured on the contracts |")
r.r("(`sources` alone is moved, from pull request 406)","(`inbox` and `sources` alone are moved, from pull request 406)")
r.r("| [publication](publication.md) | 126, with 401 (114 without) | `public-docket` 65 (72), `publication` 76 |","| [publication](publication.md) | 126, with 401 (114 without) | `public-docket` 87 (90 bound), `publication` 82 (85 bound), measured on the contracts |")
r.r("| `datasets` 42, `analysis` 74 (77, with 396) |","| `datasets` 55 (56 bound), `analysis` 69 (71 bound), `patterns` 13 (14 bound), measured on the contracts |")
r.r("`action` comes nearest, with `organisations` at 90 and `capture` at 88, as measured on their contracts.","`action` comes nearest, with `organisations`, `sources` and `public-docket` at 90 and `capture` at 88, as measured on their contracts. `sources` stands at the line where it would be cut again: nothing is added to it without a cut first.")
r.r("- **The slot between `public-docket` and `publication`** must be written out in full, and read, before either is built.","- **The slot between `public-docket` and `publication`** is written out in full, and was read, in their contracts (549): 9.3 KB with its types.")
r.save()

p=F('splits/publication.md')
p.r("> **Mended on reading all","""> **The contracts are in [`contracts/`](contracts/)**, and they hold where this drawing says otherwise: `public-docket` is 87 KB (90 bound to its code) and `publication` 82 (85), so each takes two checkers. `CaptureReader` and `anyFindingWithheld` stand in `public-docket`, whose facts they are; `publication` passes nothing on; which deletions wait is `publication`'s own, told by the slot. Two jobs for the users go before the code, and a second landing follows it: see [`w5-publication-contracts.md`](../port/owed/w5-publication-contracts.md).

> **Mended on reading all""")
p.save()
a=F('splits/analysis.md')
a.r("> **Mended on reading all","""> **Three pieces, not two.** The contracts are in [`contracts/`](contracts/), and they hold where this drawing says otherwise: `datasets` 55 KB, `analysis` 69, `patterns` 13. The machine's patterns became `substrate/patterns`, and six tests' worlds change, in two jobs before the code: see [`w5-analysis-contracts.md`](../port/owed/w5-analysis-contracts.md).

> **Mended on reading all""")
a.save()
s=F('splits/sources.md')
s.r("> **Moved, not written anew**","""> **Three pieces, not two:** the locking of a copy's source part stands above both in `intake/source-parts`, which is written, not moved. The contracts are in [`contracts/`](contracts/), and they hold where this drawing says otherwise: `inbox` 67 KB, `sources` 87 (90 bound to its code), `source-parts` 22. What each promises beyond this drawing, and the jobs that go before the code: [`w5-sources-contracts.md`](../port/owed/w5-sources-contracts.md).

> **Moved, not written anew**""")
s.r("> **To be taken in by the contract job** (item 556, 25 December 2026, Bob)","> **Taken in by the contract job** (item 556, 25 December 2026, Bob)")
s.r("It adds promises to `intake/sources`, which stands at 76 KB: measure it.","It added some 22 KB, and so the third piece.")
s.save()

f=F('port/faults-now.md')
f.r("By reading alone: no test or build was run","""**Held against `main` at pull request 552, and against the canon's notices, the same day.** Every flaw notice that is open has a row here, and no row that is said to hold has a closed one. Of section 1, 33 hold and 12 are mended (row 32 by 544). All 60 of section 2 hold. Section 7 has five rows more; of its 37, 18 are mended and 19 hold. Where a contract on paper already has the mend, the fault holds until the code has landed: rows 4, 5, 28 to 30 and 33 to 36, and in section 7 those of `organisations`, `norms`, `analysis` and `publication`.

By reading alone: no test or build was run""")
f.r("Holds, seen in the code: a cut of one address reaches both arrivals. `nt24c0r7d` on `recordReceipt` |","**Mended** by 544: no two receipts of a document have one instant. `nt24c0r7d` is closed. |")
f.r("**34 of the 47 hold","**34 of the 47 held that evening") if "**34 of the 47 hold" in f.t else None
f.line("| `substrate/obligations` `DueBasis`","| `substrate/obligations` `DueBasis` | A day that an order states itself can be held only as the body's own commitment, with `lawSet` false (`f1g411`). It rests on the next row. | F | seen in the code | `n1f8brdc2` | **Mended** by 543. `ui/subjects` offers \"Hold an order as an obligation\" again at its next job ([`owed/p16-order-day.md`](owed/p16-order-day.md)) |")
f.line("| `found/civil-time` `DueAnswer`",lambda l:l.replace("| Holds |","| **Mended** by 543 |"))
f.line("| `kernel/instance` `placesToTurnTo` | No op lists the deadline",lambda l:l.replace("**Mended** by 540","**Mended** by 540, and on the screens by 545"))
f.line("| `found/calc` `Step`",lambda l:l.replace("| Holds |","| Holds; with the next change to `found/calc`, one sentence |"))
f.line("| `intake/file-safety`, a test",lambda l:l.replace("| Holds |","| Holds; no job yet: with the next that opens these tests |"))
f.line("| `slice/restore`, a test",lambda l:l.replace("| Holds |","| Holds; no job yet: with the next that opens these tests |"))
f.line("| `slice/publication` `DeletionGround`",lambda l:l.replace("Holds; wave 5, with the division;","Holds; wave 5, by the second landing of the family, on paper in 549;"))
f.t=f.t.rstrip('\n')+"""
| `kernel/ops` `RefusedWhy` | What a refusal names beyond its code (a size and its bound, a field, a role, which result differs) is dropped before it reaches the caller, though dozens of contracts promise it (`h1yv81`, `dd3db8`). | F | seen in the code and the contract | `nhn74j751` | Holds; a job of its own on `kernel/ops` and `edge/words`, before the code of `substrate/datasets` and `substrate/analysis` (wave 5) |
| `kernel/instance` `placesToTurnTo` | No op lists the statuses in which an office may report on a duty, as the places chosen give them, so a member can't quote what an office says it has done, and a status held can't be worded (`w3rmsn`, `hyr2sg`). | R | seen in the code | `n7em6gq3s` | Holds; no job yet: a look of `kernel/instance`, then `ui/subjects` |
| `substrate/norms` `binds` | Whether a rule binds a body can come out wrong where a law is taken in by two others, by the order in which they are read; and it is undetermined where the rule wasn't in force at all (`m2h4y2`, `ajxk3v`). | F | seen in the code | `nh928y9xq` | Holds; wave 4, with `substrate/norm-binding` |
| `substrate/norms` `acceptNormsProposal` | Taking up a proposed relation is refused without naming the document, why it is held, or the figure (`5fyehr`); and that a proposal was taken up is told, against the contract's words, to somebody who may not see the rule. | F | seen in the code | `nz7s7ft7h` | Holds; wave 4, with the division of `substrate/norms` |
| `substrate/time` `mergeEvents` | As two events are merged, only the kept one's statement of whom it concerns stays. Where that rests on a limited document and the other's was open, those outside read that it concerns nothing (`p80hn5`). | F | seen by running it | `n43kgk34e` | Holds; no job yet: with the next change to `substrate/time` |
"""
f.save()
sec=f.t[f.t.index('## 7.'):]
rows=[l for l in sec.split('\n') if l.startswith('| `')]
print('sec7',len(rows),'mended',sum('**Mended**' in l for l in rows),'holds',sum('Holds' in l for l in rows))
s1=f.t[f.t.index('## 1.'):f.t.index('## 2.')]
rows=[l for l in s1.split('\n') if re.match(r'\| \d+ \|',l)]
print('sec1',len(rows),'mended',sum('**Mended**' in l for l in rows),'none',sum('**None.**' in l for l in rows))

w=F('port/OWED.md')
for st in ["| `intake/fetch` | `Mandate.covers` is told","| `intake/fetch` | A mandate that refuses","| `intake/fetch` | An op that answers the name","| `intake/fetch`, then `intake/member-sign-ins`","| `intake/member-sign-ins`, whoever moves its code","| `intake/fetch`, whoever moves its code","| `substrate/time` | The stages a document","| `substrate/calendar`, whoever moves its code | From `contract.ts`","| `substrate/calendar`, whoever moves its code | From `packages","| `substrate/calendar`, whoever moves its code | What one","| `substrate/time`, as `substrate/calendar`","| `substrate/calendar` | In its code","| `slice/ai-accounts` | Connecting an AI account","| `slice/ai-use` | In its code"]:
    w.line(st,None)
w.r("keep `Chosen.falseAlarms` with the run, for `measuredFalseAlarms` | s-ai-accounts4 | nothing: `slice/ai-accounts` gives each |","keep `Chosen.falseAlarms` with the run, for `measuredFalseAlarms`; and take the seam `accountsForWork` from `slice/ai-use`, made of `AiUseRoot` | s-ai-accounts4, w3-ai-use | nothing: `slice/ai-use` gives each |")
w.r("| `slice/assistant` | In its code: `runMandate` answers `Mandate.variedFrom`","| `slice/assistant` | In its code: `runMandate` answers `Mandate.covers` by what the fetch is for (`Order.purpose`): an address its member alone showed it is covered to be read and not captured, one the assistant composed for neither, and what a redirect leads to while the run is open, unless only a confidential document shows it; it may answer `whyNot`, by the codes it has already. `readWebPage` states `purpose: \"read\"`. The comment on `AddressUndirected`, that fetch is not told of it, is mended, and those that name `openSourceSignIn` of `intake/fetch` name `intake/member-sign-ins` | w3-fetch-rest | reading an address named by the record or a member | no: contract alone |\n| `slice/assistant` | In its code: `runMandate` answers `Mandate.variedFrom`")
w.r("| `slice/projects` | In its code, find's slot `registerFocus`","| `slice/projects`, `slice/action`, `slice/filings`, `slice/plans`, `slice/understanding` | In their code: each that calls a function of `substrate/calendar` by a handle takes `calendar: Calendar` in its start. `InstanceRead.weakest` of `slice/projects` is `Instance.weakest` | w3-time-contracts, w3-calendar | nothing | no: contracts alone |\n| `slice/projects` | In its code, find's slot `registerFocus`")
w.r("| `ui/intake` | Choose a source's readers from","| `ui/intake` | Take the name of a member's own browser from `own_browser_name` of `intake/member-sign-ins`, which is there with its words, so that their page can make their secret (`memberSecret` of `fleet/browser`). Until then no sign-in at a source begins from Add, no refused capture is tried again signed in, and none is mended after a changed password: Add tells the member to sign in at the site and bring the file in | p11-ui-intake, w3-member-sign-ins |\n| `ui/document` | \"Steps it is threaded to\", by `placings_of` of `substrate/calendar`, and taking the document out of a step, by `take_out_of_stage`: both are there | p11-ui-document, w3-calendar |\n| `ui/entry`, `ui/intake` | Ask for the words of how a copy was handed over, what that costs and how a member is known to a source by `member-sign-ins` in place of `fetch` (`codeWord`), when next changed. Nothing is wrong till then: `fetch`'s vocabularies lead to the same words | w3-member-sign-ins |\n| `ui/intake` | Choose a source's readers from")
w.r("| `dist/installer` | The last page's link to the team's `/setup`","| `dist/installer`, `dist/bundler` | Ask for the keyholder's `KEY_STORE_TOKEN` with `AI Gateway Write` over the account or, where the team declines that, `Individual AI Gateway Write` for the one gateway, and tell whoever is asked of both (`7n78m9`) | w3-ai-contracts |\n| `dist/installer` | The last page's link to the team's `/setup`")
w.r("and `ui/subjects` in part; what is left of (3) is `ui/question`, `ui/ai` and the rest of `ui/subjects`.","and `ui/subjects`; what is left of (3) is `ui/question` and `ui/ai`.")
w.r("up to pull request 519 were taken in, but for those that a running or coming unit still reads, which stand in `owed/`:","up to pull request 519 were taken in, and then those of wave 3's families of `time` and `ai-accounts`, of what stays in `intake/fetch`, and of 531, 540 and 545, but for those that a running or coming unit still reads, which stand in `owed/`:")
w.save()
