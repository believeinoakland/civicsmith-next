p='docs/engineering/slices/port/owed/w13-case-preparation-contracts.md'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("| `slice-case-evidence.ts` | 73,293 | 74,516 |","| `slice-case-evidence.ts` | 73,759 | 74,982 |")
r("| `slice-case-checks.ts` | 86,230 | 87,114 |","| `slice-case-checks.ts` | 88,611 | 89,557 |")
r("| `slice-case-preparation.ts` | 46,111 | 47,318 |","| `slice-case-preparation.ts` | 47,472 | 48,712 |")
r("and has 2,880 to spare under 90,000: whoever adds more than that cuts it first, at its composing half. It has two checkers, who part before `OnlyAReader` (about 43 KB each). The others have one each; `slice/case-evidence` has 500 to spare before it needs two.",
  "and has 440 to spare under 90,000: whoever adds more than that cuts it first, at its composing half. It has two checkers, who part before `OnlyAReader` (about 45 and 44 KB). The others have one each; `slice/case-evidence` is at the very bound, 75,000, from which it has two.")
r("is asked of that member, and only of one who may see the source, which their own call alone can tell (`chooseCredit` notes it).",
  "is asked of that member. Whether they may see the source their own call alone can tell: `chooseCredit` notes it of every source of the document, named or withheld, and until it has, the word is `unsaid` and the case waits, so that \"does not know them\" is never stated of somebody nobody asked.")
r("`momentOf`, `creditOf`, `evidenceStill`, `evidenceMovedAfter`, `creditsPublished`: as drawn.",
  "`momentOf`, `creditOf`, `evidenceStill`, `evidenceMovedAfter`, `creditsPublished`: as drawn. With no context `evidenceStill` says nothing of what may be told of a source: the feed of `intake/sources` tells that, from the position `whatMoved` keeps, so what was once settled isn't untold again.")
r("The notices are closed by the pull request of the piece named, not by this one.\n",
  "The notices are closed by the pull request of the piece named, not by this one.\n\nIn all three, a litigation hold on any case of a project stops a confidential expunging there as one on the project does, and is recorded on one that goes on, as in `slice/review-copies`; `over` is the project.\n")
r("A check of the record without a row, and a cause or a want in none, doesn't compile (tried both ways).",
  "Its lists are exact. Tried on the types: a check without a row, a cause in none and a want in none don't compile; nor does a value whose line lacks a cause or a want, or has one too many.")
r("told to owners before the first step of signing, with its rows in the table. A next edition is judged by its own documents.",
  "told to owners before the first step of signing, with its rows in the table. An order or a deletion on anything the case reaches is told though something is still wanted; `foreseen` says when the published record couldn't be asked the rest, there being no text yet. `FORESEEN_VOIDS` gives the cause of each of its reasons, and `whatMoved` asks it too. A next edition is judged by its own documents.")
r("that, and a document whose source may be told otherwise though the case shows none, read `undetermined` until the preparer opens the case or signs it.",
  "that, and a document whose source may be told otherwise though the case shows none, read `undetermined` until the preparer settles it by an act of their own, `settlePrepared` (new), or signs. `readPrepared` is a look and changes nothing.")
r("the recorded basis of a person is the draft's own (`DraftPerson`), with its cites, so whatever moves it is told as evidence; the places a case names someone are the document's own fields.",
  "the recorded basis of a person is the draft's own (`DraftPerson`), with its cites, compared at each look with the one the case was prepared with (`draftHeld`), since `4v8k5m` voids by it though it doesn't by the draft's words; the places a case names someone are the document's own fields. Whether whoever prepared still sees all of it is asked at each look too, by `JoinedReader` and `HiddenReader` of the projects that open what isn't open to all.")
r("C12 (a), (b), (c) and (f): `readOwedFile`, `endHold`, `preparedWasPublished`, `preparationsResting`.",
  "C12 (a), (b), (c) and (f): `readOwedFile`, `endHold`, `preparedWasPublished`, `preparationsResting`, the last by `caseStates` of `slice/case-checks` (new), which alone reads the pins.")
r("three feeds of removals in place of one, with `over`,","what it answers `askHold` for a project counts a hold on any case of it, one only prepared included; three feeds of removals in place of one, with `over`,")
r("the acts `expunge_from_evidence` and `expunge_from_checks` |","the acts `expunge_from_evidence`, `expunge_from_checks` and `settle_prepared`; `foreseen` where it is `false` |")
r("The papers of wave 12 as `claude/w12-projects-contracts` had them at `ea48f1691`:","The papers of wave 12 as `claude/w12-projects-contracts` had them at `ea48f1691`, on `main` since by pull request 637, unchanged:")
r("It is given three:","It is given three:") 
r("In `src/own.ts` the three packages, readings and rebuilds.","It gives `slice/case-checks` `JoinedReader` and `HiddenReader`, and it and `slice/case-evidence` the drafts' handle. In `src/own.ts` the three packages, readings and rebuilds.")
r("`case-evidence` 73 (74 bound), `case-checks` 86 (87 bound, two checkers), `case-preparation` 46 (47 bound)","`case-evidence` 74 (75 bound), `case-checks` 89 (90 bound, two checkers), `case-preparation` 47 (49 bound)")
r("`case-checks` 190 of source, 87 of contract.","`case-checks` 190 of source, 90 of contract.")
open(p,'w').write(s)
