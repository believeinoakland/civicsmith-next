# How `slice/understanding` is split

> The contracts are the packages' own (`packages/slice/understanding`, `reevaluation`, `aspirations`), and hold where this drawing says otherwise: `understanding` 82 KB, `reevaluation` 41, `aspirations` 39. `ThingUnknown` is `slice/aspirations`', and `slice/reevaluation` takes no `serves` at its start: see [`w11-understanding-contracts.md`](../port/owed/w11-understanding-contracts.md).

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (112,344 bytes), item by item, by script. The earlier design (`understanding-build.md`) proposed the same line; I checked it against the contract and it holds.*

**In short.** Yes, it can be cut, cleanly, into three packages of about **74, 34 and 39 KB**: hunches and what was noticed; what moved under a finding; aspirations and goals. No act writes in two of them, and there is no cycle. The worst cost is that the discovery loop loses its one roof: an aspiration's record of what was pursued asks the first package what was adopted. Two packages would fit by size (74 and about 60), but the second would join two things that share no table, so three is right. One small thing changes for members: words to be expunged in two of the pieces take two acts, not one.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding and what is written again | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `slice/understanding` | hypotheses and what bears on them; the system's proposals; private notes; what was noticed and what each project decided of it | 67.2 (9.4 of it binding) | 4.1 | 3.0 | **74 KB** | 195 KB | nothing |
| `slice/reevaluation` | what moved under a finding; which causes a member closed; who is told | 14.7 | 17.0 | 2.6 | **34 KB** | 115 KB | eight small types of the first |
| `slice/aspirations` | aspirations, departures, contacts, goals, dead ends, the pursuit record; what work serves | 23.9 (0.5 binding) | 14.0 | 1.2 | **39 KB** | 100 KB | eleven small types of the first, and one read |

KB are thousands of bytes. "Written again" counts the opening, the imports each needs, and today's binding, feeds and expunging once more for each piece. The figures are good to about 5 KB. The first is just under the 75 that one checker reads. Source figures are the earlier design's.

## What crosses

- `slice/reevaluation` takes 8 names: `Written`, `Wording`, `TextMalformed`, `PositionMalformed`, `UnderstandingPage`, `NothingThere`, `DemandKindReader`, `DemandKindUnlisted`. No facts. It calls nothing of the first package.
- `slice/aspirations` takes the same 8, and `Moved`, `SourceTaken` and `NoticedKey`.
- *One read must be written:* `decisionsBy(understanding, ctx, projects, before, limit)`, for the pursuit record: what was adopted, deferred or set aside. It must never give one to a caller who may not read that project's thinking, nor give a reason.
- *Given by the root at the start:* `serves`, so that reevaluation orders its work without depending on aspirations.
- *One upward name in the first:* its feed names `AspirationId` and `GoalId`. It goes, since each package has a feed of its own.

## Acts that touch two pieces

No act of a member writes in two. Two things look as if they did:

- **A document is expunged.** Its words may stand in the first and in reevaluation. Each package's own consumer removes its own, as today's one does. From the first instant nobody is answered them, since both ask the record at each read.
- **`expungeWords`** takes acts of any kind today. Each package gets its own op. A member who found the same words in two packages makes two acts, or the screen makes them one after the other. Today they are one act and one reason. This is the one act that is divided.

`recordReevaluation` clears the record's flag through `slice/inquiry` in one commit, as today. `askOfNoticed` opens a question and writes the decision, all in the first.

## Facts with one holder

| Fact | Holder |
|---|---|
| who may see a hypothesis or a proposal; what became of a proposal | understanding |
| what was noticed, whether it may be shown at its false-alarm rate, what each project decided | understanding |
| a private note | understanding |
| which causes stand on a finding, which were closed, who is told | reevaluation |
| which conflicts a published finding doesn't disclose | `slice/docket-signing`, asked by reevaluation (decided, item 521) |
| which aspirations are in force; what work serves; which objective serves which goal | aspirations |
| a member's words | each package, its own |

## Who uses it today

| User | Will use |
|---|---|
| `slice/projects` | its three pieces: `Cause`, `Unread`, `causesOn` from reevaluation (project-stances); `noteToShare` from understanding (project-journal); `adoptedInto` from understanding; `OpenGapReader`, `PursuitSource`, `workServes` from aspirations (projects) |
| `slice/action` | `PursuitSource` from aspirations |
| `slice/case-preparation` | reevaluation's handle in place of this one's |
| `slice/assistant` | understanding, as now (`FalseAlarmReader`) |
| `ui/settings` | understanding, as now (private notes; it has code) |
| `edge/words`, `app/plane` | the codes and the start divided by three |

## Order, and what isn't known

1. The three contracts together, each read against the whole of today's.
2. `slice/understanding`. `slice/aspirations` beside it or after it, once `decisionsBy` is written.
3. `slice/reevaluation`, once `slice/docket-signing` and `slice/inquiry`'s changes have merged. It alone waits for them.
4. All of `slice/projects`' pieces come after: project-stances needs reevaluation; projects needs aspirations.

*Not known:* whether 195 KB of source in the first can be written by one job without compaction. The ruling measures the contract only. If it compacts, "what the system noticed" is the next line (about 19 KB of contract); the hypotheses would then ask it which finding they came from, by one read.

*For Bob:* nothing I'd put to him. The expunging in two acts can stay one act, if he minds it, by one screen that calls both. That an aspiration of a project is read only by those who may read its thinking (the design's C12) was decided under item 521, and is unchanged by the split.

## The full assignment

Every one of the 180 items, by the section it stands in today, each in exactly one piece (checked by script; with opening and imports the sum is the whole file). Sizes in bytes.

| Section of today | Bytes | slice/understanding | slice/reevaluation | slice/aspirations |
|---|---|---|---|---|
| binding | 9,907 | 9,361 |  | 546 |
| shared by the acts | 2,331 | 2,331 |  |  |
| hypotheses | 9,786 | 9,786 |  |  |
| what bears for and against | 3,940 | 3,940 |  |  |
| the system's own hypotheses | 11,126 | 11,126 |  |  |
| a member's private notes | 4,161 | 4,161 |  |  |
| what a finding rests on has moved | 13,531 |  | 13,531 |  |
| aspirations | 10,950 |  |  | 10,950 |
| goals | 5,139 |  |  | 5,139 |
| what pursuing an aspiration left | 4,224 | 94 |  | 4,130 |
| what the system noticed and nobody asked for | 15,684 | 15,684 |  |  |
| what members are told | 4,830 | 4,371 | 459 |  |
| every text kept, and removing what may not be held | 3,984 | 3,984 |  |  |
| for the packages below | 3,770 | 869 |  | 2,901 |
| for the packages above | 4,870 | 3,947 | 690 | 233 |
| **all** | 108,233 | 69,654 | 14,680 | 23,899 |

### `slice/understanding`

- *binding:* `UNDERSTANDING_PACKAGE`, `UNDERSTANDING_READINGS`, `HYPOTHESIS_ID`, `HypothesisId`, `Understanding`, `DemandKindReader`, `UnderstandingStart`, `RegistrationRefused`, `startUnderstanding`, `UNDERSTANDING_PAGE_MAX`, `UnderstandingPage`, `PositionMalformed`
- *shared by the acts (whole):* `TextMalformed`, `TEXT_MAX`, `ActId`, `Written`, `Wording`, `Moved`, `ActRefused`, `Matter`, `MatterAsked`, `MatterUnknown`
- *hypotheses (whole):* `HypothesisKind`, `Joined`, `ABOUT_MAX`, `HypothesisState`, `Hypothesis`, `HypothesisUnknown`, `EndsMissing`, `AboutOver`, `HypothesisSaid`, `holdHypothesis`, `NotTheHolder`, `HypothesisWithdrawn`, `reviseHypothesis`, `withdrawHypothesis`, `hypotheses`, `HypothesisAct`, `readHypothesis`, `HYPOTHESIS_FIND_FIELDS`
- *what bears for and against (whole):* `Bears`, `Weighed`, `WeighedAsked`, `Bearing`, `LegUnknown`, `sayBearing`, `SIDE_BY_SIDE_MAX`, `SideBySideMiscounted`, `weighSideBySide`
- *the system's own hypotheses (whole):* `HypothesisProposal`, `FALSE_ALARMS_MAX`, `FalseAlarmReader`, `FalseAlarmsRegistered`, `registerFalseAlarms`, `Unmeasured`, `proposeHypothesis`, `HYPOTHESIS_WORK`, `askForHypotheses`, `HypothesisProposed`, `openHypothesisProposals`, `ProposalUnknown`, `ProposalDecided`, `readHypothesisProposal`, `HypothesisTaken`, `ProposalKept`, `ProposalNotKept`, `takeUpHypothesis`, `takeUpHypothesisForTeam`, `setHypothesisAside`
- *a member's private notes (whole):* `NoteId`, `Note`, `NoteUnknown`, `writeNote`, `reviseNote`, `deleteNote`, `MadeUnknown`, `noteBecame`, `notes`, `noteToShare`
- *what pursuing an aspiration left:* `SourceTaken`
- *what the system noticed and nobody asked for (whole):* `NoticedKey`, `NoticedSource`, `NoticedInstance`, `NoticedDecision`, `NoticedFinding`, `NoticedUnknown`, `NoticedState`, `noticedFindings`, `NoticedUnread`, `readNoticed`, `NoticedDecided`, `noticedDecisions`, `ProjectMissing`, `ForAnotherProject`, `ReasonMissing`, `decideNoticed`, `askOfNoticed`, `OutsideARun`, `surfaceNoticed`, `NoticedReader`, `registerNoticedSource`
- *what members are told:* `NoticedCode`, `HypothesisOfferedCode`, `UNDERSTANDING_ITEMS`
- *every text kept, and removing what may not be held (whole):* `WordsKept`, `ThingUnknown`, `wordsKept`, `NothingThere`, `DemandKindUnlisted`, `expungeWords`
- *for the packages below:* `isHypothesis`
- *for the packages above:* `hypothesisOf`, `adoptedInto`, `UnderstandingPosition`, `UnderstandingChanged`, `understandingChangedAfter`, `understandingExpungedUnderHold`
- *Divided; the bytes that stay here:* `UNDERSTANDING_ITEMS` 2,300, `WordsKept` 450, `wordsKept` 800, `UnderstandingChanged` 600
- *New promises, estimated KB:* decisionsBy (what a project decided of something noticed) 0.8; reader of what rests on a document (C4) 0.6; hidden reader, what was removed counts as seen, already asked, what a decision shows (C1, C5-C7) 1.2; rebuild after a copy is put back 0.4
- *Sum:* assigned 67,176 + opening 1,436 + imports 2,737 + written again 0 + new 3,000 = 74,349

### `slice/reevaluation`

- *what a finding rests on has moved (whole):* `CauseId`, `Cause`, `CauseCode`, `CauseClosed`, `Unread`, `Reevaluation`, `reevaluationOf`, `reevaluations`, `reachedFrom`, `CauseUnknown`, `recordReevaluation`
- *what members are told:* `FindingMovedCode`, `UNJUDGED_DAYS`
- *for the packages above:* `causesOn`
- *Written again here for this piece's own part (names will differ), bytes:* `UNDERSTANDING_PACKAGE` 762, `UNDERSTANDING_READINGS` 442, `Understanding` 153, `UnderstandingStart` 1,685, `RegistrationRefused` 166, `startUnderstanding` 3,000, `UNDERSTANDING_ITEMS` 2,300, `WordsKept` 400, `wordsKept` 700, `expungeWords` 1,200, `UnderstandingPosition` 156, `UnderstandingChanged` 500, `understandingChangedAfter` 600, `understandingExpungedUnderHold` 900
- *New promises, estimated KB:* how each fall, each edition and each unseen date is told (C2, C3, C8, C10) 1.8; serves: the order of work, given at the start 0.4; rebuild 0.4
- *Sum:* assigned 14,680 + opening 1,436 + imports 2,608 + written again 12,964 + new 2,600 = 34,288

### `slice/aspirations`

- *binding:* `ASPIRATION_ID`, `AspirationId`, `GOAL_ID`, `GoalId`
- *aspirations (whole):* `AspirationScope`, `AspirationState`, `Aspiration`, `AspirationUnknown`, `AspirationRetired`, `NotYourAspiration`, `AimUnknown`, `AIMS_MAX`, `AimsOver`, `NotTheirsToDeclare`, `declareAspiration`, `reviseAspiration`, `retireAspiration`, `Departure`, `NotTheTeams`, `DepartureUnchanged`, `departFromAspiration`, `aspirations`, `readAspiration`, `Contact`, `contacts`, `NoContact`, `judgeContact`
- *goals (whole):* `GoalState`, `Goal`, `GoalUnknown`, `GoalClosed`, `declareGoal`, `reviseGoal`, `LinkUnchanged`, `linkObjective`, `closeGoal`, `readGoal`, `goals`
- *what pursuing an aspiration left:* `recordDeadEnd`, `PursuitEntry`, `pursuit`, `PursuitSource`, `registerPursuitSource`
- *for the packages below:* `OpenGapReader`, `OpenGapsRegistered`, `registerOpenGaps`, `workServes`, `servesMine`
- *for the packages above:* `goalOf`
- *Written again here for this piece's own part (names will differ), bytes:* `UNDERSTANDING_PACKAGE` 762, `UNDERSTANDING_READINGS` 442, `Understanding` 153, `UnderstandingStart` 1,200, `RegistrationRefused` 166, `startUnderstanding` 2,200, `WordsKept` 600, `wordsKept` 900, `expungeWords` 1,300, `UnderstandingPosition` 156, `UnderstandingChanged` 600, `understandingChangedAfter` 600, `understandingExpungedUnderHold` 900
- *New promises, estimated KB:* who reads a project's aspiration, and links that ended (C12, C13) 0.8; rebuild 0.4
- *Sum:* assigned 23,899 + opening 1,436 + imports 2,627 + written again 9,979 + new 1,200 = 39,141
