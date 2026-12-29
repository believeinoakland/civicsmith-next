# How `slice/projects` is split

> The contracts are the packages' own (`packages/slice/project-stances`, `project-journal`, `projects`), and hold where this drawing says otherwise: `project-stances` 86 KB, `project-journal` 66, `projects` 82. The selection is `slice/project-journal`'s, with `NotFlaggedHere` and `CauseWithheld` in `slice/project-stances`: see [`w12-projects-contracts.md`](../port/owed/w12-projects-contracts.md).

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (149,040 bytes), item by item, by script. It differs from the earlier design (`projects-build.md`), whose third piece came to 88 KB.*

**In short.** Yes, it can be cut into three packages of about **70, 49 and 72 KB**: where the project stands on its questions; its journal, that is, what its members write and the dates they set; and the project's own life and progress. Each stands on the one before, with no cycle. All three are at or under the 75 KB that one checker reads. The worst cost: "may this caller read this project" is one rule used by three packages, and the page, the forking of a project and expunging must each go through all three. Nothing members see changes.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding and what is written again | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `slice/project-stances` | who may read the project; its stance and conclusion on each question; its reading of them; what to look at again; its bar; its selection | 55.2 (13.9 of it binding) | 7.8 | 7.1 | **70 KB** | 170 KB | nothing; one slot |
| `slice/project-journal` | milestones and reminders; status reports; interviews, claims, shared notes; a member's own checked words; what is left if a member goes | 30.2 | 15.4 | 3.5 | **49 KB** | 100 KB | project-stances |
| `slice/projects` | open or closed; the objective and its condition; progress and gaps; stage; watching; the page; starting from another project | 53.4 | 16.8 | 1.9 | **72 KB** | 155 KB | both |

KB are thousands of bytes. "Written again" counts the opening, the imports each needs, and today's binding, feeds and expunging once more for each. Good to about 5 KB. Source figures are the earlier design's sections, moved with what they hold.

**What I moved from the earlier design,** to bring its 88 KB down without a fourth package:
- *Milestones* go to the journal. A milestone waits for a question or a step, never for the objective, so it needs only project-stances.
- *Status reports* go there too. They are rows of the same table as interviews and notes; the design would have split that table. Only the *draft* of a report stays in `slice/projects`: it is worked out from the gaps and kept nowhere.
- *What is left if a member goes* follows: it counts accounts only that member may withdraw.
- The piece was called `slice/project-recall`. It holds more now, hence "journal". The name is a proposal.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| stances, to journal | 20 types, all of the shared kind but `Selected` and `NotDrawnOn` | `gate` (may this caller read, and act), `thingFor` (is this thing seen, gone or withheld), `stanceNow` |
| stances, to projects | 23 types; besides the shared, `BarDeclared`, `StanceState`, `StanceId`, `StanceConcluded` | the same, and `readingOf`, `selectionHeld` |
| journal, to projects | 1 type, `AccountId` | `milestonesNow` and `lastReport`, for the draft of a report |
| both, to projects | | flags held and cleared; words held and expunged; `emptyOf`; `changedSince`; `bringFrom` and `bringMilestones` |
| projects, to stances | none | **the one slot:** `registerLife`, whether the project is open, closed or can't be told. The journal reads it there |

The slot is needed because a closed project is told nothing more, and only `slice/projects` knows that it is closed. Until it answers, nothing is told.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| `startFrom` (the second half of a fork) | It isn't one commit today either: "given again after an interruption it goes on where it stopped". `slice/projects` writes a mark, has stances bring bar, selection and questions, has the journal bring milestones, brings its own, and closes the mark last. |
| `expungeFromProject` | One op, in `slice/projects`. Every hold is asked first; then package after package, what quotes before what is quoted. A refusal touches nothing. After a stop, the act repeated passes over what is gone. It is no single commit, and wasn't: a hold's answer covers one bundle. |
| `closeProject` | It writes in `slice/projects` alone. The others read by the slot that the project is closed. |
| `setStance`, `conclude`, `withdrawConclusion` | They write in stances alone. Milestones that wait for the question read the change at the next look; none is written. |
| `lookedAtFlag` | One flag is on one thing, so it writes in one package. The op is in `slice/projects`, which hands it on. |
| `setCondition`, `watchWork` | As today: `slice/projects`, and the watches in `slice/operations`. |
| `withdrawAccount` | The journal alone: an account and every claim quoted from it are in one table. |

`wordsKept`, `flagsOn` and `readProject` join the three at reading, with a position in each.

## Facts with one holder

| Fact | Holder |
|---|---|
| may this caller read the project's thinking; how far a published case opened it | stances |
| where the project stands on a question, on which version; its conclusion; the bar; the selection | stances |
| how a question reads under the project's lens; what is to be looked at again | stances |
| a milestone and how it stands; a reminder | journal |
| a member's account, and whether it was withdrawn; own words | journal |
| is the project open, and since when not | projects |
| the objective, the condition; progress; which gaps are open; what is watched | projects |
| who has joined, owns or left | `kernel/authority`, asked each time |
| has it published | `slice/publication` |

## Who uses it today

| User | Will use |
|---|---|
| `slice/determinations`, `slice/escalation`, `slice/action`'s pieces | stances: `OpenedReader`, `DemandKindReader`. `NoneExistsReader` stays in projects |
| `slice/filings` | stances for those two and the bar; the journal for `OwnWordsChecker`; projects for `StakeUnread` |
| `slice/plans` | stances (the handle, stances, the bar); the journal for `remindersLeft` |
| `slice/case-preparation` | stances: `LookAgain`, `OpenedTo`, the handle; projects for `registerEvaluations` |
| `slice/case-signing` | stances to open a project; projects for `showStake` |
| `slice/assistant` | the journal for `InterviewQuestion`; projects for the handle |
| `edge/words`, `app/plane` | the codes and the start divided by three |

## Order, and what isn't known

1. First beneath: the changes the design asks of `kernel/authority`, `substrate/time`, `slice/steps` and `slice/inquiry`; and `slice/reevaluation`, `slice/understanding`, `slice/aspirations`.
2. The three contracts together, each read against the whole of today's.
3. `slice/project-stances`, then `slice/project-journal`, then `slice/projects`.

*Not known:* whether 170 KB of source is written by one job without compaction; the ruling measures the contract. If stances compacts, the selection (6 KB of contract, a table of its own) goes to the journal. If projects compacts, objective, progress and gaps come out below it, at about 35 KB: closing, the draft report, the page and watching only read them.

*For Bob:* nothing new. Which stages count as held was decided under item 521, and is unchanged by the split.

## The full assignment

Every one of the 219 items, by the section it stands in today, each in exactly one piece (checked by script; with opening and imports the sum is the whole file). Sizes in bytes.

| Section of today | Bytes | slice/project-stances | slice/project-journal | slice/projects |
|---|---|---|---|---|
| binding | 14,689 | 13,864 | 332 | 493 |
| shared by the acts | 4,045 | 4,045 |  |  |
| closing a project | 5,761 |  |  | 5,761 |
| the stage, and how ready its cases are | 4,767 |  |  | 4,767 |
| the objective and its condition | 8,027 | 105 |  | 7,922 |
| progress and the gaps | 7,698 |  |  | 7,698 |
| the bar | 2,651 | 2,651 |  |  |
| a project and its questions | 20,508 | 20,508 |  |  |
| what else moved under a project's work | 2,514 |  |  | 2,514 |
| the selection | 5,797 | 5,797 |  |  |
| milestones | 7,028 |  | 7,028 |  |
| status reports | 4,393 |  | 2,344 | 2,049 |
| what members recall: the interview, claims to find, shared notes | 10,195 |  | 10,195 |  |
| a member's own words, checked and kept for them alone | 4,018 |  | 4,018 |  |
| watching, and when the work goes quiet | 3,715 |  |  | 3,715 |
| the project's page | 1,952 |  |  | 1,952 |
| starting from another project | 2,083 |  |  | 2,083 |
| when a member leaves | 2,825 |  | 2,825 |  |
| what members are told | 4,756 | 237 | 305 | 4,214 |
| every text kept, and removing what may not be held | 3,564 | 337 |  | 3,227 |
| the slots higher packages fill | 6,163 | 2,676 | 1,856 | 1,631 |
| for the packages below | 7,907 | 1,097 | 691 | 6,119 |
| for the packages above | 8,380 | 6,739 | 643 | 998 |
| **all** | 143,436 | 58,056 | 30,237 | 55,143 |

### `slice/project-stances`

- *binding:* `PROJECTS_PACKAGE`, `PROJECTS_READINGS`, `PROJECT_SELECTION_ID`, `STANCE_ID`, `StanceId`, `PROJECTS_TYPES`, `Projects`, `DemandKindReader`, `DefaultBarReader`, `ProjectsStart`, `RegistrationRefused`, `ProjectsConsumer`, `startProjects`, `PROJECTS_PAGE_MAX`, `ProjectsPage`, `PositionMalformed`
- *shared by the acts (whole):* `NotForYou`, `ActRefused`, `OwnerRefused`, `TextMalformed`, `TEXT_MAX`, `DayMalformed`, `ActId`, `WordsGone`, `Written`, `Wording`, `Moved`, `ThingUnknown`, `TooMany`
- *the objective and its condition:* `ReasonMissing`
- *the bar (whole):* `BarDeclared`, `BarUnchanged`, `declareBar`, `projectBar`
- *a project and its questions (whole):* `StanceState`, `StandsOn`, `AppliedInProject`, `FalsifierKept`, `ConclusionEntry`, `StanceEntry`, `LookAgain`, `StanceListed`, `NotDrawnOn`, `StanceConcluded`, `StanceUnchanged`, `StanceAside`, `drawOn`, `setStance`, `standOn`, `conclude`, `NotConcludedHere`, `withdrawConclusion`, `lookedAgain`, `applyInProject`, `ProjectReading`, `stances`, `readStance`, `whereEvidenceStands`
- *the selection (whole):* `Selected`, `SelectedAsked`, `SELECTION_MAX`, `SetMoved`, `SelectionChange`, `changeSelection`, `NothingToUndo`, `undoSelection`, `selection`, `selectionHistory`, `projectSkeleton`
- *what members are told:* `StanceMovedCode`
- *every text kept, and removing what may not be held:* `NothingThere`, `DemandKindUnlisted`
- *the slots higher packages fill:* `SlotFilled`, `OpenedTo`, `OpenedReader`, `registerOpened`
- *for the packages below:* `importReader`, `findingsUnderLens`
- *for the packages above:* `stanceOf`, `stancesTaken`, `barOf`, `ThinkingOpened`, `thinkingOf`, `ProjectPosition`, `ProjectChanged`, `projectChangedAfter`, `projectsExpungedUnderHold`
- *Divided; the bytes that stay here:* `ProjectsConsumer` 2,500, `PROJECTS_TYPES` 900, `ProjectChanged` 500
- *Written again here for this piece's own part (names will differ), bytes:* `PROJECTS_ITEMS` 1,100, `WordsKept` 400, `wordsKept` 500, `expungeFromProject` 700
- *New promises, estimated KB:* gate, thingFor, openToAll (who may read, and act) 1.6; stanceNow, readingOf, selectionHeld 1.2; slot registerLife, and lifeOf 0.7; flags held and cleared, words held and expunged 1.2; emptyOf, changedSince, bringFrom 1.2; looking again names what was shown; what leaving a question ends (C2, C4, C10) 0.8; rebuild 0.4
- *Sum:* assigned 55,222 + opening 2,202 + imports 2,907 + written again 2,700 + new 7,100 = 70,131

### `slice/project-journal`

- *binding:* `ACCOUNT_ID`, `AccountId`
- *milestones (whole):* `MilestoneKey`, `WaitsFor`, `WaitsForAsked`, `MILESTONES_MAX`, `MILESTONE_NEARS_DAYS`, `WaitsForShown`, `Milestone`, `MilestoneUnknown`, `WaitsForNothing`, `setMilestone`, `takeOffMilestone`, `remindMeOfMilestone`, `milestones`
- *status reports:* `StatusReport`, `AccountUnknown`, `keepReport`, `reports`
- *what members recall: the interview, claims to find, shared notes (whole):* `INTERVIEW_QUESTIONS`, `InterviewQuestion`, `Interview`, `keepInterview`, `SharedNote`, `NoteUnknown`, `shareNote`, `NotYoursToWithdraw`, `WithdrawnAlready`, `withdrawAccount`, `RecalledClaim`, `NotInAccount`, `recordClaim`, `tieToClaim`, `accounts`
- *a member's own words, checked and kept for them alone (whole):* `OwnMark`, `OwnSentence`, `NotOwnHidden`, `OwnWordsUnchecked`, `OwnWords`, `keepOwnWords`, `ownWords`
- *when a member leaves (whole):* `IfTheyLeave`, `MemberNotJoined`, `ifTheyLeave`
- *what members are told:* `MilestoneCode`
- *the slots higher packages fill:* `OwnWordsChecker`, `registerOwnWordsChecker`, `ConfidentialReader`, `registerConfidential`
- *for the packages below:* `projectsTimeline`
- *for the packages above:* `remindersLeft`
- *Written again here for this piece's own part (names will differ), bytes:* `PROJECTS_PACKAGE` 863, `PROJECTS_READINGS` 372, `Projects` 143, `ProjectsStart` 1,300, `RegistrationRefused` 166, `startProjects` 1,500, `PROJECTS_TYPES` 500, `WordsKept` 400, `wordsKept` 500, `expungeFromProject` 700, `PROJECTS_TEAM_TEXTS` 700, `ProjectsConsumer` 600, `PROJECTS_ITEMS` 800, `ProjectPosition` 154, `ProjectChanged` 400, `projectChangedAfter` 600, `projectsExpungedUnderHold` 916
- *New promises, estimated KB:* flags held and cleared, words held and expunged 1.2; emptyOf, changedSince, bringMilestones 0.9; milestonesNow 0.3; lastReport 0.4; what isn't told of own words (C15) 0.3; rebuild 0.4
- *Sum:* assigned 30,237 + opening 2,202 + imports 2,557 + written again 10,614 + new 3,500 = 49,110

### `slice/projects`

- *binding:* `PROJECT_WORK_ID`
- *closing a project (whole):* `ClosedAs`, `LeftUnknown`, `Life`, `closeProject`, `reopenProject`, `projectLife`
- *the stage, and how ready its cases are (whole):* `Stage`, `StageNeeds`, `StageShown`, `StageRead`, `projectStage`, `Readiness`, `Evaluated`, `CaseReadiness`, `caseReadiness`
- *the objective and its condition:* `ObjectiveScope`, `OBJECTIVE_MAX`, `Objective`, `NeedKey`, `AmountWanted`, `Need`, `Condition`, `NeedMalformed`, `stateObjective`, `ObjectiveMissing`, `setCondition`, `objectiveHistory`
- *progress and the gaps (whole):* `ProgressState`, `ProgressWhy`, `NeedProgress`, `Progress`, `INSTANCES_MAX`, `progressOf`, `NeedUnknown`, `InstanceRead`, `instancesOf`, `GapKey`, `Gap`, `gapsOf`
- *what else moved under a project's work (whole):* `FlagShown`, `flagsOn`, `NotFlaggedHere`, `CauseWithheld`, `lookedAtFlag`
- *status reports:* `ReportLine`, `draftReport`
- *watching, and when the work goes quiet (whole):* `Watched`, `WatchUnchanged`, `watchWork`, `ProjectClosed`, `ConditionMissing`, `WorkGoesOn`
- *the project's page (whole):* `ProjectShown`, `readProject`
- *starting from another project (whole):* `NotEmpty`, `startFrom`
- *what members are told:* `QuietCode`, `WatchedCode`, `GapCode`, `PROJECTS_ITEMS`
- *every text kept, and removing what may not be held:* `WordsKept`, `wordsKept`, `expungeFromProject`
- *the slots higher packages fill:* `EvaluationReader`, `registerEvaluations`, `NoneExistsReader`, `registerNoneExists`
- *for the packages below:* `focusReader`, `PROJECTS_TEAM_TEXTS`, `standingReader`, `restingReader`, `concernsReader`, `factsReader`, `openGapReader`, `measurements`, `projectPurposeWords`, `objectiveReader`
- *for the packages above:* `NothingPublished`, `StakeUnread`, `showStake`
- *Divided; the bytes that stay here:* `PROJECTS_ITEMS` 2,000
- *Written again here for this piece's own part (names will differ), bytes:* `PROJECTS_PACKAGE` 863, `PROJECTS_READINGS` 372, `Projects` 143, `ProjectsStart` 1,636, `RegistrationRefused` 166, `startProjects` 2,480, `PROJECTS_TYPES` 600, `ProjectsConsumer` 3,000, `ProjectPosition` 154, `ProjectChanged` 500, `projectChangedAfter` 600, `projectsExpungedUnderHold` 916
- *New promises, estimated KB:* stages that count as held, which money counts, what a watch keeps (C5, C8, C9) 1.0; readers that answer as last read (C13), no steps brought (C16) 0.5; rebuild 0.4
- *Sum:* assigned 53,388 + opening 2,202 + imports 3,193 + written again 11,430 + new 1,900 = 72,113
