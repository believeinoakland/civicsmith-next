# Splitting `slice/contradiction`

> **Both pieces have landed,** and their contracts, in `packages/slice/contradiction` and `packages/slice/contradiction-acts`, hold where this drawing says otherwise. Thirteen items stand elsewhere than below, and the kind of item for an unseen conflict is the lower's: see [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md). `questionsOnSide` is no promise, but the lower package's own: it asks the record and `basesHeld`, not `restingOn`.

> **Mended on reading all the drawings together, 24 December 2026.** `restingOn` is an item of `slice/question-reading` already, so the promise here is called `questionsOnSide`; it asks that one and keeps nothing. The upper piece opens and concludes questions through `slice/citing`. What used it in `slice/docket` is now in `slice/docket-signing`.

**In short.** Yes, into two. It was judged one thing, "one candidate, from pairing to decision". The candidate is one thing; what is done to it is not. `slice/contradiction` keeps the candidate: what it is, how it stands, what is shown and marked, and the projects that hold a side: about 78 KB. `slice/contradiction-acts`, above it, finds pairs, has them judged, and is where members decide: about 54 KB. Today 118 KB.

**Worst cost.** The lower package must promise two writes that are private today: raising a candidate and keeping an act on one. The upper one decides whether an act is allowed; the lower keeps it and says how the candidate then stands.

**8 files change an import.** The lower piece stays at about 78, so it needs two checkers. If that is unwelcome a third cut brings it to about 71, at a price given below.

## The pieces

| Piece | Holds | Contract, KB: assigned + head and new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/contradiction` | candidates, their sides, acts, words and evidence; recommendations held; the question one is taken up as; what projects ask and answer; marks, disclosures, feeds; expunging | 66.7 + 11.3 = **78** | 208 | nothing |
| `slice/contradiction-acts` | what pairs are formed from; the test of the machine's work; questions exploring a respect | 44.0 + 10.3 = **54** | 132 | `contradiction` |

Both live in the meaning scope. The seam is in the source already: every act of a member, in `deciding.ts`, `questions.ts` and `recommendations.ts`, ends in one function, `keepAct`, and every candidate is made by one, `raise`. How a candidate stands (`standingOf`) is worked out from the rows and asks nothing of either.

## What crosses

**`contradiction` to `contradiction-acts`:** 28 names: the sides, `CandidateShown`, the respects, the pairing keys and labels a candidate is shown with, and refusals. New promises, about 6.6 KB:
- `raiseCandidate(tx, …)`: two sides, what joined them, the label, the reason, the run it came from.
- `keepAct(tx, …)`: what was done, the words, what shows it, which act it undoes. It tells the feed.
- `candidateToActOn(ctx, id)`: the candidate, its standing, whether each side is held, for a refusal.
- `holdRecommendation(tx, …)` and what is open on a candidate. The rows stay below, since a candidate shows them and its history tells who sees them.
- `takenUpAs(tx, …)`: the question, and which leg each side is.
- `questionsOnSide(side)`: which questions rest on a side. The lower package needs it to say which projects hold one; pairing asks it.

**No cycle, and no slot.** Nothing below asks the upper package anything. The four kinds of item for leads and duties move up, because an item offers acts by name and those acts are there. The item on an unseen conflict offers `askToResolve`, which is below; it may be raised in either.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Judging a pair, or a member's flagging one | the upper package's transaction, `raiseCandidate` in it |
| Saying how two differ, that one is wrong, dismissing, reopening | the upper judges, and calls `keepAct` in the same transaction |
| Taking a candidate up as a question | the upper's transaction: `slice/inquiry` opens the question in it, and `takenUpAs` |
| Concluding the question: the resolution lands with it or not at all | the upper's transaction: `slice/inquiry` concludes in it, and `keepAct` |
| A document expunged | the lower removes the candidates whole, with every word on them. The upper drops only what it joined pairs by, from the same feed; it holds digests, and no word a side says |
| Two projects named to each other | the lower alone |

## Facts with one holder

**`contradiction`:** how a candidate stands, for a call and for the whole record; whether a side is held; who sees both sides; which projects hold a side; what is said beside a side; what a case must disclose; which words may be expunged. **`contradiction-acts`:** which pairs a key forms, and why none; whether an AI has passed for a key; how often recommendations were taken; which respects were explored.

## Who uses it

| User | Then |
|---|---|
| `slice/case-preparation`, `slice/determinations`, `slice/understanding` | `contradiction`, unchanged |
| `slice/docket-signing` | source unchanged; 2 test files take acts from the upper |
| `slice/assistant` | `MeasuredReader`, `registerMeasured` from the upper (1 file, 1 test) |
| `ui/document` | 12 acts from the upper; 7 reads and askings from the lower (1 file names a moved type) |
| `intake/capture` (given readers at the root) | `contradiction`, unchanged |
| `app/plane`, `world`, `edge/words` | both |

18 files use the package; 8 change.

## Which cut disturbs fewest

- **This one.** Everything the packages above ask (marks, disclosures, the feed, the two readers for capture) stays under the present name.
- **Pairing and judging alone** leaves about 100 KB: not enough.
- **Conflicts with an unseen record**, as a third package (9.8 KB of contract), leaves about 71. It is dearer than it looks: `CandidateShown.asking`, the marks, the disclosures, the naming of projects as a side changes hands, and the removal of what was said when a document is expunged each need it. That is two slots, one of them inside the expunging transaction. I would do it only if two checkers prove too few.

## Order, and what is not known

**Order:** `contradiction`, then `contradiction-acts`.

**Not known**
- Whether the lower's consumer and the upper's, each reading the same feeds of `slice/inquiry` at its own pace, may for a moment say otherwise of a side. The contract already allows pairing to lag what is held.
- Whether 78 grows past 100 with later rulings. There is room for about 22 KB.
- A team's copy with rows would need its pairing tables made again, which the feeds do by themselves.
- The canon needs one more entry, and its keys divided.

**For Bob:** nothing.

## Full assignment

Bytes, comments and citations included. Checked by script: 155 items, none missing, none doubled. With the present head and headings (7827 bytes) they add up to the file, 118488 bytes.

**What is added to each piece, KB (estimates):**

- `contradiction`: opening words 1.9, imports 2.8, raising a candidate 1.4, keeping an act on one 1.6, a candidate to act on, and how it stands 1.0, holding and closing a recommendation 1.3, taken up as a question 0.6, what rests on a side, for pairing 0.7
- `contradiction-acts`: opening words 1.2, imports 3.1, binding 4.9, its own consumer 0.8, handle and refusals 0.3

### `slice/contradiction`: 94 items, 66688 bytes assigned, about 78 KB in all

- binding (9855): `CONTRADICTION_PACKAGE` 738, `CONTRADICTION_READINGS` 361, `CONTRADICTION_REBUILD` 427, `CANDIDATE_ID` 365, `CandidateId` 93, `Contradictions` 155, `OwnMatterReader` 407, `DemandKindReader` 236, `ContradictionStart` 1832, `RegistrationRefused` 166, `startContradiction` 3904, `CONTRADICTION_PAGE_MAX` 205, `ContradictionPage` 335, `PositionMalformed` 100, `TextMalformed` 166, `TEXT_MAX` 365
- the two sides (4817): `Side` 1397, `SideAsked` 431, `SideName` 102, `SideUnknown` 612, `SidesOne` 605, `Unstated` 477, `SideShown` 1193
- pairing (3350): `PairingKey` 1511, `PAIRING_KEYS` 170, `JoinedBy` 756, `SideRole` 136, `AboutAsked` 523, `AboutUnknown` 254
- judging a pair (777): `JudgmentLabel` 777
- a candidate, as it is shown (19209): `Weight` 1147, `CandidateState` 1508, `Raised` 1075, `Quoted` 219, `Respect` 989, `RESPECTS` 416, `RespectFact` 866, `EvidenceAsked` 601, `Evidence` 324, `RespectSaid` 676, `Difference` 856, `NormsReconciledBy` 340, `Resolution` 1976, `Resolved` 538, `DismissedAs` 477, `RecommendationShown` 550, `AskingOf` 398, `CandidateShown` 2306, `CandidateUnknown` 416, `readCandidate` 200, `NoneShown` 327, `candidates` 1486, `CandidateAct` 840, `candidateHistory` 678
- the marks on a side (4124): `SideMark` 3029, `MARKED_MAX` 87, `SidesOver` 86, `SideMarks` 186, `marksOn` 736
- what the machine recommends (1387): `RespectUnknown` 325, `CandidateClosed` 150, `CandidateTakenUp` 278, `SideNotHeld` 349, `NotStanding` 115, `RecommendationUnknown` 170
- what a member does with a candidate (477): `ActRefused` 477
- a conflict with a record the member may not see (9689): `ConflictAsking` 1994, `LiesAt` 414, `UnseenConflict` 1553, `unseenConflicts` 912, `ConflictUnknown` 653, `ConflictEnded` 131, `askToResolve` 1268, `NotAsked` 94, `ReachMalformed` 135, `respondToConflict` 1352, `ConflictResponse` 514, `conflictResponses` 669
- what members are told (316): `UnseenCode` 316
- removing what may not be held (3742): `ExpungedWords` 601, `NothingThere` 137, `DemandKindUnlisted` 206, `expungeFromCandidate` 1756, `contradictionsExpungedUnderHold` 1042
- for the packages above, and below (8945): `tensionsOn` 475, `ToDisclose` 1362, `Disclosures` 609, `conflictsToDisclose` 1996, `contradictionOf` 928, `ContradictionPosition` 155, `ContradictionChanged` 765, `contradictionsChangedAfter` 1218, `contestedReader` 815, `restingReader` 622

### `slice/contradiction-acts`: 61 items, 43973 bytes assigned, about 54 KB in all

- pairing (4772): `KEYS_AWAITING_TEST` 587, `PAIRS_MAX` 187, `JudgedNoConflict` 791, `Pair` 571, `KeyReport` 1537, `pairsToCompare` 1099
- judging a pair (9248): `PairToJudge` 543, `JudgedSide` 335, `PairAsked` 165, `PairUnformed` 409, `PairsOver` 84, `pairsToJudge` 417, `MACHINE_INSTRUCTIONS` 670, `JudgmentProposal` 619, `LabelMisplaced` 390, `QuoteAbsent` 235, `JudgeUntested` 463, `JUDGMENT_WORK` 609, `askForJudgments` 535, `proposeJudgment` 2311, `flagCandidate` 1463
- whether the machine's work is measured (3210): `FALSE_CONFLICTS_MAX` 444, `RESPECTS_NAMED_MIN` 496, `Measured` 1022, `MeasuredReader` 538, `MeasuredRegistered` 116, `registerMeasured` 594
- what the machine recommends (5080): `RecommendationProposal` 451, `RECOMMENDATION_WORK` 532, `CONTRADICTION_WORK` 203, `askForRespects` 556, `recommendRespects` 785, `openRecommendations` 504, `setAsideRecommendation` 481, `RespectTaken` 624, `howJudgmentsFared` 944
- what a member does with a candidate (18437): `OnlyALead` 257, `WordsMissing` 245, `ShowsNothing` 420, `sayHowTheyDiffer` 2346, `NoWrongSide` 380, `sayOneIsWrong` 1125, `NotPlurality` 129, `sayNoDifference` 551, `NotALead` 210, `RealInTheRecord` 381, `dismissLead` 651, `NothingToReopen` 323, `reopenCandidate` 810, `SideUncitable` 249, `takeUpCandidate` 2081, `NotAContradiction` 269, `exploreRespect` 1193, `TurnedOut` 1363, `LegShowsNothing` 273, `KindUnfit` 786, `concludeCandidate` 2788, `RespectLookedInto` 934, `contradictionQuestion` 673
- what members are told (3226): `CandidateCode` 421, `CONTRADICTION_ITEMS` 2805
