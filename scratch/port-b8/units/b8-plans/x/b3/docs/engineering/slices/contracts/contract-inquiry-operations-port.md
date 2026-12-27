# `slice/inquiry` and `slice/operations`: contracts brought up to date before their code

22 December 2026, branch `claude/contract-inquiry-operations`, from `main`, last merged at pull request 239. Contracts only. What was decided, with every tradeoff, is in `inquiry.md` (51 to 59, structure 17 to 23) and `operations.md` (36 to 39). **What still blocks each one's code is there too, by package.**

**Tests:** none kept, dropped, added or run: neither package has code. The two packages and all that depend on them type-check (74 of 74); Biome is clean on the five packages changed; no citation has an old title. The old code was not opened again: nothing here ports behaviour. Of the entries the contracts cite, those that changed since and those this work touches were read again, not all of them.

## What was done
1. **What understanding asked of inquiry, all four.** A leg's condition says what, since when and which move, with `concluded_anew`. `flagOf` and `settleFlag` read and clear the record's flag. `basesHeld` gives the live basis and accepted versions with their legs, to the scheduler's call too. A leg on a question keeps how that question then read (`LegShown.cited`).
2. **A leg on a deleted edition is undetermined** and nothing newly cites that edition; the deletion flags what rests on it. An edition an order withholds has a condition of its own.
3. **What contradiction asked:** a question opens with legs (`readyLegs`, `OpenedFor.legs`); projects' conclusions without sight, and a feed of their changes; `in_tension_with` is never a leg. **Projects:** the questions asked in a project.
4. **Two promises that couldn't be kept.** `questionOf` and `concludeFor` answer at once, yet promised what became of each leg, and an occurrence is read only by waiting. They answer `ConclusionMade` now. `concludeFor` also gave no `seen`, which contradiction must answer.
5. **Operations.** Any contributing member of its project takes a sweep over, and ratifies nothing by it (Bob, item 357). A redacted copy no longer closes an address. `http` is fetch's to judge. A watch or request outside the projects holds back limiting its document. The order of work is told what an act is over. A search is told the words of requests and sweeps.
6. **A lawful demand no profile lists is refused** in inquiry's expunging too (item 350 (b)).

## Contract changes, and who uses them
| Item | Change | Users |
|---|---|---|
| inquiry `LegCondition` | an object; codes are `LegConditionCode`, with eight new | understanding, projects, by words |
| `LegShown.cited`, `CitedReading`, `LegMove`, `basesHeld`, `BasisHeld`, `flagOf`, `settleFlag` and their types | new | understanding, contradiction, by words |
| `readyLegs`, `LegOpened`, `LegsReady`, `OpenedFor.legs`; `openFor` refuses `LegUncitable` | new | contradiction, understanding (`null` there) |
| `ConclusionMade`; `Question.conclusion`; `concludeFor` answers `{seen, conclusion}` | changed | contradiction: `concludeCandidate`, changed here |
| `projectsDrawing` (each with its drawing); `drawingsMovedAfter`, `DrawingPosition` | changed; new | steps, contradiction, by words |
| `questions` (`project` with `how`); `QuestionShown.publishedIn` gains `deleted` | changed | none |
| `AcceptedFinding.since` | new | import: comment changed here |
| `InquiryStart.demandKinds`, `DemandKindUnlisted`, `restingReader` | new | the root |
| operations `takeOverAct` | `NotAnOwner` gone | projects, by words, which already say it so |
| `WorkOrder` gains `over` | changed | understanding: `workServes`' comment changed here |
| `actsResting`, `OPERATIONS_TEAM_TEXTS` | new | the root |
| `AddressClosed`, `Schedule.degraded`, `FieldFault`, `SweepFields.scope` | words | following, registers use `AddressClosed` or like it; no change needed |

The tables of `understanding.md`, `contradiction.md` and `projects.md` say what is made.

## Notices taken, to close with this pull request
- `slice/inquiry`, all 20 (the last two came with harvest map §6 item 368): `nbrfrqw0s` `neej8xysf` `nwqbzkcr4` `nje0w7n1j` `nswwpt70p` `nwets6ct3` `nyncrdjzg` `nz2btwn22` `naphm266j` `nvj7srpts` `n3tx4b1y7` `nyjryj9et` `nhcc6qcwx` `nc09g64er` `nrzc1kad8` `nqdm8wz15` `nj57qbnby` `ny5jg4tb9` `nd8w7bzrc` `nnfvrrtj6`
- `slice/operations`, all 12: `ncjd4s493` `n6xbn7baf` `ngess6g7g` `nypq1jtdd` `nfynvbqfa` `nkn4p65rv` `nr0mkx7tn` `n4gh8pkfr` `ncj9hv35a` `nf6y0axjk` `n4rgef45k` `nxrkhhjdy`

Read, and nothing to change: the registry's hold, positions, the export's group, the id grammar, a step for the team, what hangs on the alarm, a page's link, hypotheses of a project made discoverable, a register's part chosen before the verdict, the two shapes of proposals (neither package has a project's scope), a remembered sign-in's identification, and the watched reader, which already read team watches alone. For `away`, each contract now says that nothing is written for such a call.

## What others owe
- **`intake/fetch`** (on `claude/s-fetch-browser`): the fallback's figures; `http`. **`intake/acquisition`, `intake/file-safety`:** code. **`slice/content`:** code, and the law's notice beside a register's row. **`slice/basis`:** a withheld source's document shown to be genuine keeps its letter.
- **`slice/following`:** nothing now. `FollowOrder` says what a follow is over (`over`), made on landing.
- **`hgsrwd`'s monthly figure** has no owner; `operations.md` says why it isn't here.

## Questions
All technical, each recommendation followed; none for Bob.
- **`mtb4xp`, `t5sg25`:** what a leg on a deleted edition counts for. *Recommend* folding: "A leg on an edition since deleted is undetermined until a member cites something else."
- **`ddfese`, `z7fmf4`:** a question whose only edition was deleted. *Read:* still published.
- **`72kdx3`:** whether a watch, and a question's subject, rest on a document. *Read:* yes.
- **`hgsrwd`:** an owner for the figure.

**For the blind check, where a fault is likeliest:** a condition or `basesHeld` that tells of what the call can't see; `settleFlag` against events its caller wasn't shown; `readyLegs` against what moves before `openFor`; the refusal to limit a document where a hidden project watches it.

## Fixes
From the blind check (`contract-inquiry-operations-verify.md`): 9 findings, 9 fixed, V6 in part otherwise than asked. No test: neither package has code, so nothing runs that could catch one; the types stand in for it where a type changed.

- **V1**, fixed. `InquiryStart.obligations`; `occurrenceAt` outside a transaction, `obligationOf` within one. `inquiry.md` says that the root gives the handle.
- **V2**, fixed. `drawing` is gone from `QuestionChanged.what`. Drawings have a feed of their own, `drawingsMovedAfter`, for contradiction; case-drafts needs no change.
- **V3**, fixed. The consumer's promise is what an edge can do: it flags every question citing the case. `FlagEvent.edition` says which edition moved and how, and `through` gives the legs on it alone. Understanding tells a flag that nothing else explains as the cause `record_flagged`, which a member closes like any other.
- **V4**, fixed. Understanding's `edition_deleted` cause, beside `edition_withdrawn`.
- **V5**, fixed. The choice is kept on its true ground: publication still gives the letters of a deleted edition, and inquiry doesn't count them. A withheld leg is undetermined where `EditionStanding.withheld` holds the whole edition, its text, that finding or its strength. Publication's comment on `findingAt` now leaves the judgment to its caller; its code is unchanged.
- **V6**, fixed. `openFor` refuses `NotCitableNow` and `TargetLimited` too. Not `PlaceRefused`: a passage is marked before `readyLegs`, and its place never moves (`0ksj1k`). Legs made ready for another project, hold or call are the calling package's mistake, which no member can meet, so they throw (`19f91f`: "an exception means a defect") and have no code.
- **V7**, fixed. A search is given no stopped request. A standing one is never judged against a document that some who see it may not, so `resumeRequest` and `takeVersion` now refuse `DocumentLimited`, as `watchDocument` did.
- **V8**, fixed in words. For the live basis, `by` and `at` are of the newest act that `questionHistory` answers the same call.
- **V9**, fixed, all three.

**Contract changes, with who uses each**

| Item | Change | Used by |
|---|---|---|
| inquiry `InquiryStart.obligations` | new | the root |
| `QuestionChanged.what` | loses `drawing`, which no merged contract had | projects, case-drafts, contradiction, by words |
| `drawingsMovedAfter`, `DrawingPosition` | new | contradiction, by words |
| `FlagEvent.edition` | new | understanding (`record_flagged`) |
| `openFor` | two codes more | contradiction, which folds them in `side_uncitable`; understanding gives no legs |
| understanding `Cause` | `edition_deleted`, `record_flagged` new | its own `CauseCode`; no other contract names them |
| operations `resumeRequest`, `takeVersion` | refuse `DocumentLimited` | none |
| publication `findingAt` | comment | inquiry, by words |

## Landing

22 December 2026. `origin/main` merged in without a conflict (pull requests 240 and 241); the lockfile needed nothing new. The whole tree type-checks, `biome check` is clean, and no citation of either package is stale. No test was run: neither package has code, no package with tests was changed on both sides, and `slice/publication`'s change is a comment.

- **Made here:** `slice/following`'s `FollowOrder` is asked with what the follow is over (`over`): the body, standard, proceeding, entity or policy it names, or `null`. `slice/understanding`'s `workServes` says that the root passes it on. Neither has code, and nothing else uses the type.
- **Left listed, with why:** `intake/fetch` (pull request 242, open), `intake/acquisition`, `intake/file-safety` and `slice/content` owe code. `slice/basis`' fact that a withheld source's document was shown to be genuine waits for a package to record it. `hgsrwd` has no owner.
- **Read against what main brought** (harvest map §6 items 368, 370 and 371): nothing here moves. `ws55pr` now says that a stance is the project's own record and moves neither the question nor another project's: inquiry keeps only the copy `receiveDrawings` is given. `hf783n` gained a link to this package, already in its key list. A watch for an investigation already waits while its project is closed.
- **For Bob:** nothing, so there is no `FOR-BOB` file.

**Promises that rest on others, and takers, by package**, for the order of the code:

| Package | What |
|---|---|
| `slice/content`, over `intake/acquisition` and `intake/file-safety` | before inquiry: passages, what they earn, newer copies. Acquisition and file safety also come before operations |
| `intake/fetch` | before operations: the archive fallback's figures, and `http` |
| `slice/understanding`, `slice/contradiction` | after inquiry: `LegCondition`, `LegShown.cited`, `flagOf`, `settleFlag` and `basesHeld` have their taker in understanding; `readyLegs`, `openFor`, `concludeFor`, `basesHeld`, `projectsDrawing` and `drawingsMovedAfter` in contradiction |
| `slice/steps` | after inquiry: `projectsDrawing`. **`slice/import`** fills `registerAcceptedFindings`, now with `since` |
| `slice/projects` | after both: fills `receiveDrawings` and its reader; calls `watchInvestigation`. Until then no sweep runs |
| `slice/following` | after operations. Its `FollowOrder` and operations' `WorkOrder` are filled from understanding's `workServes`; until then waiting alone orders the work |

## Technical decisions, for harvest map §6

> **The contracts of inquiry and of operations, brought up to date before their code** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/inquiry.md`, points 51 to 59 and structure 17 to 24, and `../engineering/slices/contracts/operations.md`, points 36 to 39, which hold every other point with its tradeoff). (a) *A leg on a published edition since deleted is undetermined until a member cites something else, and nothing newly cites that edition* (`mtb4xp`, `t5sg25`). *Tradeoff:* a finding that needs it reads undetermined though its old letter is known, against counting what nobody can check. (b) *An edition an order withholds still counts, unless the whole edition, its text, that finding or its strength is withheld* (`t5w5rx`). *Tradeoff:* an order on one field may take a letter away. (c) *A question whose only edition was withdrawn or deleted still counts as published: it is reopened before it is divided, and never set aside* (`ddfese`). *Tradeoff:* a question nobody can read about in public can't be put away. (d) *What moved under a leg is said with when, and a question cited is remembered as it then read* (`zj8j2j`). *Tradeoff:* a second letter stands on the leg, labeled with its day. (e) *A superseded law or a revised duty is said beside the leg and changes no letter; only a withdrawn duty makes it undetermined.* *Tradeoff:* a finding on a repealed law keeps its letter, with that said. (f) *A document can't be limited to projects while a question about it, or a watch or request judged against it, stands outside them* (`72kdx3`). *Tradeoff:* the member stops those they see first, and of the others is told only that something may rest on it. (g) *A lawful demand of a kind no active profile lists is no ground for expunging a question's words* (`9vk4q9`, item 350 (b)). *Tradeoff:* a team with no profile has the other three grounds. (h) *A move of one edition flags every question that cites its case, and the flag says which edition moved; a flag nothing else explains is told as one, so that a member can close it.* *Tradeoff:* a member is sometimes asked to look where nothing under the finding moved. (i) *What a project makes of a question is told to `slice/contradiction` by a feed of its own, never by the feed of questions* (`m3nb22`). *Tradeoff:* one more feed, against another project's review copy telling of a hidden project. (j) *A list read only in part is watched for its substance alone, and says so* (`602wa6`). *Tradeoff:* a new entry in a very long list may be told as a difference nobody can name. (k) *A stopped request isn't found by a search, and one for the team can't be set going again over a document since limited.* *Tradeoff:* it is found in the list of requests alone. (l) *An aspiration orders the work of a watch, request or follow by what it is over* (`pnt2q9`). *Tradeoff:* a sweep, a dataset and a policy portal are over nothing it can name. Still to fold, beside `t5sg25`: "A leg on an edition since deleted is undetermined until a member cites something else." `hgsrwd`'s monthly figure of the larger machines has no package yet.
