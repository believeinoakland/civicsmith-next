# Splitting `slice/inquiry`

> **All four pieces have landed (710, 788),** and their contracts, in their packages, hold where this drawing says otherwise. The question as it is held is a fourth piece beneath, `slice/question-keeping`, since `slice/inquiry` came to 99.6 KB: what this page gives to the keeper is there, and `slice/inquiry` keeps asking, setting aside, waits and drawings. The cascades and the flag are the keeper's, not `question-reading`'s; `standingNow` and `strengthOfHeld` are `citableStill` and `basisRead`: see [`w8-inquiry-contracts.md`](../port/owed/w8-inquiry-contracts.md).

**In short.** Yes, into three, and nothing in it resists. `slice/inquiry` keeps the questions and is the only one that writes them, about 73 KB; `slice/question-reading` says what legs earn, what a question is worth and what a member reads, about 66 KB; `slice/citing` changes legs and accounts, concludes and divides, about 66 KB. Today 170 KB in one. Two pieces would come to about 95 KB each, too close to the limit.

The earlier "no" is true of the words: legs, versions and questions name each other everywhere. It isn't true of who needs whom. Everybody needs the question as it is kept, and the keeper needs nobody. So the cut goes by layers and not by topic.

**Worst cost.** How a question is held inside (its legs with their marks, how its versions stand, what was withdrawn or cleared) becomes a promise between packages. A new mark on a leg may then mean changing all three.

## The pieces

| Piece | Holds | Contract, KB: assigned + head, binding, new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/inquiry` | the question: words, legs, versions, state, history, limits, subjects, waits, what projects make of it; asking, taking up, opening to the team, setting aside, reopening | 55.9 + 16.9 = **73** | 165 | nothing |
| `slice/question-reading` | what a leg earns and what became of it; what a leg may rest on; strength, "what if", chains; every read; search and its letters; the record's flag | 52.3 + 13.3 = **66** | 160 | `inquiry`; one slot, filled by `citing` |
| `slice/citing` | acts on legs, sets of reasons, hunches, bias statements, narrowing, newer copies; accounts and the assistant's suggestions; concluding, dividing, expunging; questions other packages open | 52.4 + 13.1 = **66** | 155 | both |

All live in the meaning scope. "Assigned" is measured, item by item, 247 items; the present binding (13.6 KB) is in the first. The rest is estimated, itemised at the end, and holds the mends C1 to C12 of `inquiry-build.md`. If every new promise came out half as long again, the largest would be about 79 KB. Together 204 KB.

The design saw the same line, with what a leg earns *beneath* the question. That needs a slot upward, since a leg may rest on a question. With the question at the bottom it doesn't.

## What crosses

**`inquiry` to the others:** 17 types to `question-reading`, 26 to `citing`, mostly ids, refusals, `Seen` and `LegKey`. New promises, about 12 KB, the bulk of the new writing:
- `HeldQuestion`, `heldQuestion(ctx, id)`: a question as it is kept, for these two packages alone.
- `writeHeld(tx, ctx, before, next, act)`: the one way to write a question. It writes document, edges, rows, history and feed, and judges each move by the design's tables of states (T1, T2, T9).
- `openHeld(tx, …)`, `expungeHeld(tx, …)`, `settleHeldFlag(tx, …)`: make a question, remove from one, clear its flag.
- `targetsSeen`, `circleThrough`, `legsNaming`, `questionsFrom`, `actsHeld`, `waitsOf`: what the readers ask.

**`question-reading` to `citing`:** 15 types. New, about 3 KB: `judgeLeg` before an act and `citableStill` within it; `lettersJudged`; `standingNow`; `legRead`, `strengthOfHeld`.

**One slot, `registerSuggestedVersions`,** declared in `question-reading`, filled by `citing`: the account suggested under this proposal, if the call may see it. A strength can be asked of a suggestion, which is no part of the question yet. Until it is filled there are none.

**No cycle:** `citing` → `question-reading` → `inquiry`. Only two mentions point the other way today, and both go: `ConclusionMade` is written out below instead of being cut from `OwnConclusion`, and the item on a moved passage leaves `INQUIRY_ITEMS` for `citing`.

## Acts that touch two pieces

One rule covers all: the package that acts opens the transaction, and the one beneath joins it (`kernel/store`'s `joinTransaction`, as `openFor` does today). One commit, or none.

| Act | How it stays one |
|---|---|
| any act on a leg or an account | `citing` opens; `writeHeld` writes the question, `citing` its own rows (what is still to be interpreted, the pairing answered) |
| taking up or setting aside a suggestion | `citing` opens: the suggestion's row, and `writeHeld` |
| `divideQuestion` | `citing` opens: `openHeld` for each part, `writeHeld` for the divided one |
| `concludeQuestion`, `acceptOwnVersion`, `openFor`, `concludeFor` | the same, in the caller's own transaction where it has one. Three packages may then share a commit, and nothing in it waits |
| `expungeFromQuestion` | `citing` asks the hold and opens; `expungeHeld` clears the question, its history, waits and tombstone; `citing` its suggestions and pairings |
| `settleFlag` | `slice/understanding` opens; `question-reading` checks the stamp; `settleHeldFlag` writes, since the record lets only the owner of the type |

**No longer in one commit:** the letters a search reads. Today the write marks them stale; `question-reading` will learn it from the feed at its next turn. A search may then show the earlier letter without its being marked for that moment. It already says as of when the letter stood, and no strength is read from it.

## Facts with one holder

By the design's numbers.

| Piece | Facts |
|---|---|
| `inquiry` | F1 whether a call sees what a leg names; F2 whether it sees the question, and its limits; F3 who asked; F7 which leg this is; F8 hunches still owed; F9 published and not reopened; F10 how a version stands; F11 what was removed; who draws on it; waits |
| `question-reading` | F4 what a leg may rest on; F5 what it earns and what became of it; F6 what is shown of a chain; the letters for a search; which edition moved |
| `citing` | what a leg carries when written again (T3); suggestions; newer copies and who was told; what is still to be interpreted; whether a package may open questions |

## Who uses it, and which piece each will use

From `canon uses`. All keep the handle `Inquiries`; those marked + need a second or third handle.

| User | Pieces |
|---|---|
| `case-drafts`, `docket`, `filings`, `plans`, `steps` | `inquiry` alone |
| `assistant`, `case-preparation`, `case-signing` | `inquiry` today, for the handle and an id only; the two on cases will surely need + `question-reading` for chains |
| `import` | `inquiry`, + `question-reading` (accepted findings, `restingOn`) |
| `action`, `determinations` | `inquiry`, + `citing` (they open questions) |
| `contradiction`, `projects`, `understanding` | all three |
| `ui/intake` | `question-reading` |
| `ui/document`, `ui/find`, `ui/settings`, `edge/words` | the ops where they now stand: owners change, names don't |
| `app/plane` | starts all three; the four readers it gives to packages beneath come from `question-reading` |

## Order, unknowns, questions

**Order:** `inquiry`, `question-reading`, `citing`, one after the other. Nothing can go side by side, since each is built on the code beneath. Writing the three contracts, and reading them together as one, comes before any code. The test world of the last needs the first two started.

**Not known:**
- The size of `HeldQuestion` and `writeHeld`, the two largest guesses.
- `question-reading` answers the search over questions, though the record's type belongs to `inquiry`. `kernel/dimension`'s contract says a package declares "the record types it owns". Its code doesn't check that; the sentence needs a word.
- Tables change owner. If any copy of a team's data must survive the rewriting, its rows need moving; I found nothing that says whether one does.
- Whether a builder of `inquiry` or `question-reading` compacts at some 160 KB of source.

**For Bob:** nothing from the split. No answer, refusal or screen changes. The design's C11 (taking up an account suggested over a hidden project shows it to everybody for good) stands as it did, and falls in `citing`.

---

# The full assignment

Made by script from `packages/slice/inquiry/contract.ts`: 247 items (types, values and functions, with the two private types), each in exactly one piece, none missing or doubled. Bytes count an item with its comments and canon lines.

## `slice/inquiry`: 94 items, 55,902 bytes assigned

| Part of the contract it adds | Bytes |
|---|---|
| assigned items (measured) | 55,902 |
| opening words (guess) | 1,900 |
| imported types (worked out from the names used) | 2,005 |
| bound implementations (worked out) | 1,520 |
| new: the question as it is held: `HeldQuestion`, with the marks on its legs, how its versions stand, what was withdrawn or cleared | 3,600 |
| new: `heldQuestion`, `seenAs`, `legKeyOf`: read one, stamp it, name a leg | 900 |
| new: `writeHeld`: the one way to write a question: document, edges, rows, history and feed in the transaction given | 1,500 |
| new: `openHeld`: make a question within another's act, with its warnings (`openFor`, `divideQuestion`) | 1,200 |
| new: `expungeHeld`: remove what this package holds, in the transaction given | 900 |
| new: `LegStood`: how what a leg names stood when written | 600 |
| new: `circleThrough`: the questions between a target and the question that would rest on it | 350 |
| new: `targetsSeen`: whether the call may see what a leg names | 500 |
| new: `legsNaming`: legs held on a thing, by row, with no sight | 450 |
| new: `questionsFrom`: questions in the order made, by state, subject, project or what they cite | 700 |
| new: `actsHeld`: the history, unjudged | 400 |
| new: `waitsOf`, `askedInOf`: for the page of a question | 450 |
| new: `settleHeldFlag`: clear the record's flag (the record lets only the type's owner) | 450 |
| new: `servesNow`: the order of work, for the consumers of the other two | 200 |
| new: `ConclusionMade` written out here, no longer as a part of `OwnConclusion` | 1,300 |
| new: mends the design asks for: C1, C3, C6, C7, C8, C9, C12 | 1,250 |
| new: what goes from `InquiryStart`, `startInquiry` and `INQUIRY_ITEMS` to the other two | -3,300 |
| **total** | **72,777** |

- **binding** (13 of 16, 12,991): `INQUIRY_PACKAGE`, `INQUIRY_READINGS`, `INQUIRY_ID`, `QuestionId`, `QuestionState`, `INQUIRY_TYPES`, `Inquiries`, `OwnMatterReader`, `DemandKindReader`, `InquiryStart`, `RegistrationRefused`, `SURFACED_WAITS_DAYS`, `startInquiry`
- **codes shared by the acts** (whole, 3,050): `QuestionUnknown`, `QuestionDivided`, `QuestionMoved`, `TextMalformed`, `InPublishedCase`, `QuestionAside`, `TEXT_MAX`, `Seen`, `QuestionWritten`, `QuestionJudged`, `ActRefused`
- **what a question is about** (whole, 3,052): `Subject`, `SubjectAsked`, `SUBJECTS_MAX`, `SubjectUnknown`, `PersonNamed`, `PersonUnacknowledged`, `personsNamed`
- **asking a question** (whole, 12,356): `RequirementAsked`, `RequirementUnknown`, `RequirementHeld`, `openQuestion`, `SurfacedFrom`, `InstanceUnknown`, `surfaceQuestion`, `NotSurfaced`, `OpensToTeam`, `takeUpQuestion`, `takeUpForTeam`, `rewordQuestion`, `ConclusionStands`, `tieSubjects`, `NotLimited`, `NotTheAsker`, `RestsOnLimited`, `makeTeamQuestion`
- **citing** (1 of 25, 268): `LegKey`
- **hunches** (1 of 8, 685): `HunchCleared`
- **a leg as it is read** (1 of 9, 577): `CitedReading`
- **versions of the support** (3 of 16, 933): `VersionState`, `VersionUnknown`, `VersionConcludedOn`
- **bias statements** (1 of 7, 663): `AppliedHere`
- **concluding outside any project** (3 of 8, 1,884): `ConclusionMade`, `NothingToReopen`, `reopenQuestion`
- **setting aside, and dividing** (5 of 10, 2,300): `DrawnOn`, `RestedOn`, `PublishedFinding`, `StateUnchanged`, `setQuestionAside`
- **removing what may not be held** (1 of 6, 1,019): `questionsExpungedUnderHold`
- **what a question waits for** (whole, 3,731): `WaitId`, `WaitState`, `WaitShown`, `DayMalformed`, `WaitUnknown`, `WaitEnded`, `setWait`, `answerWait`, `remindMeOfWait`
- **projects that draw on a question** (4 of 6, 2,194): `Drawing`, `DrawingChanged`, `NotTheScheduler`, `receiveDrawings`
- **reading questions** (1 of 10, 1,442): `QuestionOrigin`
- **what members are told** (3 of 5, 2,704): `SurfacedCode`, `WaitDueCode`, `INQUIRY_ITEMS`
- **for the packages above** (9 of 18, 5,282): `Question`, `questionOf`, `personsNamedIn`, `projectsDrawing`, `QuestionPosition`, `QuestionChanged`, `questionsChangedAfter`, `DrawingPosition`, `drawingsMovedAfter`
- **the slots, and the readers others ask for** (3 of 11, 771): `WorkOrder`, `WorkOrderRegistered`, `registerWorkOrder`

Named today from `slice/question-reading` (1): `OwnConclusion`.

Named today from `slice/citing` (1): `CitationMovedCode`.

## `slice/question-reading`: 71 items, 52,325 bytes assigned

| Part of the contract it adds | Bytes |
|---|---|
| assigned items (measured) | 52,325 |
| opening words (guess) | 1,700 |
| imported types (worked out from the names used) | 1,851 |
| bound implementations (worked out) | 863 |
| new: its own declaration, handle, start and what start says of the search, the hunch and the cascades | 5,600 |
| new: `judgeLeg`, `citableStill`: whether a leg may rest on what it names, before an act and within it | 1,300 |
| new: `standingNow`: how what a leg names stands, to be kept with it | 400 |
| new: `lettersJudged`: whether letters stated are earned | 400 |
| new: `legRead`, `strengthOfHeld`: a leg or a strength read from a question as just written | 900 |
| new: `registerSuggestedVersions`: the slot by which a suggestion is read by its proposal | 600 |
| new: mends: C5, C7, C8 | 800 |
| new: `OwnConclusion` shortened to what it adds | -1,100 |
| **total** | **65,639** |

- **binding** (3 of 16, 624): `INQUIRY_PAGE_MAX`, `InquiryPage`, `PositionMalformed`
- **citing** (14 of 25, 5,811): `RestsAsked`, `LettersStated`, `TargetUnknown`, `TargetRetired`, `ConnectionUnderived`, `AcceptanceAbsent`, `CircleFound`, `LetterUnearned`, `BearingUnsaid`, `TargetLimited`, `TargetRefused`, `LegUncitable`, `LettersRefused`, `LegUnknown`
- **hunches** (3 of 8, 1,954): `HunchHeld`, `HunchClearedShown`, `hunchesToClear`
- **sets of reasons** (3 of 5, 736): `GroundAsked`, `LegTwiceGrouped`, `GroupingRefused`
- **a leg as it is read** (8 of 9, 10,145): `Earning`, `ConnectedThrough`, `LegConditionCode`, `LegMove`, `LegCondition`, `LegShown`, `GroundShown`, `BasisShown`
- **reading strength** (whole, 8,564): `SetShown`, `LegReadingShown`, `AxisShown`, `OriginsShown`, `StrengthShown`, `strengthOf`, `StructureUnstated`, `whatIf`
- **concluding outside any project** (1 of 8, 1,857): `OwnConclusion`
- **projects that draw on a question** (2 of 6, 1,095): `DrawingShown`, `drawingsOf`
- **reading questions** (9 of 10, 8,353): `QuestionListed`, `QuestionShown`, `readQuestion`, `questions`, `QuestionAct`, `questionHistory`, `RestingLeg`, `restingOn`, `INQUIRY_FIND_FIELDS`
- **for the packages above** (6 of 18, 6,142): `BasisHeld`, `basesHeld`, `ChainAsked`, `FindingResolved`, `Chain`, `chainOf`
- **the record's flag on a question** (whole, 3,384): `FlagStamp`, `FlagEvent`, `QuestionFlag`, `flagOf`, `FlagMoved`, `settleFlag`
- **the slots, and the readers others ask for** (8 of 11, 3,660): `AcceptedFinding`, `AcceptedFindingReader`, `AcceptedFindingsRegistered`, `registerAcceptedFindings`, `citedReader`, `restingReader`, `purposeWordsReader`, `questionCheck`

Named today from `slice/inquiry` (17): `QuestionId`, `QuestionState`, `Inquiries`, `QuestionUnknown`, `Seen`, `Subject`, `SubjectAsked`, `RestsOnLimited`, `LegKey`, `HunchCleared`, `CitedReading`, `VersionUnknown`, `AppliedHere`, `WaitId`, `WaitShown`, `Drawing`, `QuestionOrigin`.

## `slice/citing`: 82 items, 52,420 bytes assigned

| Part of the contract it adds | Bytes |
|---|---|
| assigned items (measured) | 52,420 |
| opening words (guess) | 1,700 |
| imported types (worked out from the names used) | 1,964 |
| bound implementations (worked out) | 1,521 |
| new: its own declaration, handle, start and what start says of its two consumers | 4,700 |
| new: mends: C1, C2, C4, C5, C10, C11 | 2,100 |
| new: its own item kind, with what `INQUIRY_ITEMS` says of it | 1,100 |
| **total** | **65,505** |

- **citing** (10 of 25, 6,595): `LegHeld`, `LegsOver`, `LEGS_MAX`, `citeLeg`, `GroundLeftEmpty`, `withdrawLeg`, `restoreLeg`, `LegMoved`, `changeLeg`, `HunchUncleared`
- **hunches** (4 of 8, 1,626): `NotAHunch`, `NeedsTheHunch`, `HunchUnevidenced`, `clearHunch`
- **sets of reasons** (2 of 5, 2,028): `RegroupingUnexplained`, `groupLegs`
- **versions of the support** (13 of 16, 8,994): `VersionsOver`, `VERSIONS_MAX`, `VersionListed`, `versionsOf`, `readVersion`, `compareVersionsOf`, `VersionLegless`, `writeVersion`, `VersionUnmoved`, `VersionUndecided`, `SuggestionSetAside`, `moveVersion`, `hideVersion`
- **versions the assistant suggests** (whole, 5,634): `VersionProposal`, `suggestVersion`, `VERSION_WORK`, `askForVersions`, `openSuggestedVersions`, `SuggestionUnknown`, `acceptSuggestedVersion`, `setAsideSuggestedVersion`
- **narrowing, and a newer copy** (whole, 5,946): `NoPassage`, `NotNarrower`, `LegIn`, `LegInRefused`, `NarrowerPart`, `narrowerParts`, `narrowLeg`, `NotANewerCopy`, `NothingToKeep`, `adoptNewerCopy`, `keepCited`
- **bias statements** (6 of 7, 2,880): `StatementNotInForce`, `EffectMalformed`, `NotConcluded`, `applyStatement`, `statementsBearing`, `LensUntold`
- **concluding outside any project** (4 of 8, 2,686): `VersionNotAccepted`, `ClaimMissing`, `ConcludedElsewhere`, `concludeQuestion`
- **setting aside, and dividing** (5 of 10, 2,997): `PartAsked`, `PartsMiscounted`, `PartLegless`, `LegUnplaced`, `divideQuestion`
- **removing what may not be held** (5 of 6, 3,367): `ExpungedPlace`, `NothingThere`, `ChangedFirst`, `DemandKindUnlisted`, `expungeFromQuestion`
- **what members are told** (2 of 5, 1,352): `CitationMovedCode`, `newerCopiesNoticed`
- **for the packages above** (3 of 18, 2,076): `VersionStanding`, `versionStanding`, `acceptOwnVersion`
- **questions another package opens** (whole, 6,239): `QuestionOpener`, `OpenerBound`, `bindQuestionOpener`, `LegOpened`, `LegsReady`, `readyLegs`, `OpenedFor`, `openFor`, `concludeFor`

Named today from `slice/inquiry` (26): `QuestionId`, `Inquiries`, `QuestionUnknown`, `QuestionDivided`, `QuestionMoved`, `TextMalformed`, `InPublishedCase`, `QuestionAside`, `Seen`, `QuestionWritten`, `QuestionJudged`, `ActRefused`, `Subject`, `SubjectAsked`, `SubjectUnknown`, `PersonUnacknowledged`, `SurfacedFrom`, `InstanceUnknown`, `ConclusionStands`, `LegKey`, `HunchCleared`, `VersionState`, `VersionUnknown`, `VersionConcludedOn`, `ConclusionMade`, `RestedOn`.

Named today from `slice/question-reading` (15): `InquiryPage`, `PositionMalformed`, `RestsAsked`, `LettersStated`, `TargetLimited`, `TargetRefused`, `LegUncitable`, `LettersRefused`, `LegUnknown`, `GroundAsked`, `GroupingRefused`, `LegShown`, `BasisShown`, `StrengthShown`, `OwnConclusion`.

The head of today's contract (opening, imports, bound implementations: 8,876 bytes) is written anew for each piece and counted above.
