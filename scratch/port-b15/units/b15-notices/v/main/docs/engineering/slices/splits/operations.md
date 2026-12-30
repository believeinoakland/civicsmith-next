# Splitting `slice/operations`

> **Mended on reading all the drawings together, 24 December 2026.** `slice/projects` fills `registerProjectStanding` in `standing-acts`; `slice/register-imports`, `slice/import` and the pieces of `slice/following` name `standing-acts` themselves, so nothing need be passed on (`ORDER.md`). Forgetters are registered with `intake/withholding`.

> **The contracts are in [`contracts/`](contracts/)** (573). An address is opened by no call; `RecheckCode` and the item of a look owed stand in `standing-acts`; nothing is passed on; 3 tests' worlds start operations, not 9: see [`w7-operations-contracts.md`](../port/owed/w7-operations-contracts.md).

**In short.** Yes, into three. Drawn from the newer version on `origin/claude/p10-capture` (130 KB). `slice/standing-acts` holds what every standing act has in common, whatever it fetches: about 54 KB. `slice/operations` keeps what looks at an address: watches and named requests: about 69 KB. `slice/sweeps` runs sweeps and takes proposals: about 35 KB.

**Worst cost.** One table holds all acts today, and so it stays, in the lowest package. The two above write it only through that package's contract, and tell it by a slot what their own kind of act supplies. That slot is the one new thing that must be thought out.

**Two pieces would do, but barely.** Taking sweeps and proposals off leaves about 107 KB. Taking the shared part out, and nothing else, leaves about 95, with no room for a change. So both. The shared part is the cut its users feel: 41 of 55 files would change an import, 23 of them `slice/following`'s. If `slice/operations` answers some 18 of the moved names on from its own contract, as `slice/registers` already does for four types, 4 files change, beside up to 9 of tests.

## The pieces

| Piece | Holds | Contract, KB: assigned + head and new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/standing-acts` | every act: its fields, project, who is behind it, its state, when it is due and why it doesn't run; its history; the pause; addresses closed; words expunged | 36.8 + 17.0 = **54** | 101 | one slot for each kind of act |
| `slice/operations` | the addresses an act asks, each look, what it found, the news; watches for an investigation; what is proposed for watching | 60.9 + 7.7 = **69** | 214 | `standing-acts` |
| `slice/sweeps` | a sweep's runs, pages, links, and what it has filed; proposals | 25.7 + 9.6 = **35** | 112 | both |

All live in the corpus. Every piece is under 75.

## What crosses

**`standing-acts` to `operations`:** 22 names (who is behind it, why it doesn't run, the frequencies, the pause, pages, refusals). **To `sweeps`:** 18 of the same. New promises, about 9 KB:
- `makeAct`, `reviseAct`, `setGoing(tx, …)`; `noteTurn(tx, …)`; `noteOn(tx, …)`, a line of history.
- `dueActs(kinds)`: whose turn has come, in the one order of work.
- `closeAddress`, `openAddress(tx, …)`.
- **The slot `registerActKind`:** for a kind, what its fields are and what is wrong with them; what else keeps it from running (a backlog that is full, meetings that can't be told, a shell); and what follows as it stops.
- **The slot `registerWords`:** words another package holds (a proposal's, the reason a watch was declined), so that `expungeStandingWords` stays one op.

**`operations` to `sweeps`:** 6 names, `Found` above all, and two promises: judge what a sweep's fetch found, in the same words; and watch or plant in a transaction given, for a proposal taken up.

**No cycle.** `sweeps` needs `operations`, which needs `standing-acts`. `Operating` in the lowest package's signatures becomes its own handle. `DueAct` and `dueSlate` stand in `sweeps`, the only one that knows all three kinds' fields; so does `checkStanding`.

`OPERATIONS_ITEMS` divides: `sweeps` raises its own four conditions, and says of its own acts that they are overdue or don't run. Members read the same words.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Watching, planting, drafting, changing | the kind's own transaction; the act through `makeAct` or `reviseAct`, its addresses beside it |
| Stopping any act; taking one over | `standing-acts` alone; what follows for the kind through the slot |
| A look settled: the look, the news, the document's status, the next turn | `operations`' transaction, with `noteTurn` |
| A sweep's run ended | `sweeps`' transaction, with `noteTurn` |
| Taking up a proposal | `sweeps`' transaction; it calls `operations` to watch or plant in it |
| A document expunged: acts stopped, its address closed, what sweeps filed forgotten | one transaction given by `intake/capture`. `operations` and `sweeps` each register a forgetter; the first stops the acts and closes the address |
| Expunging an act and the proposal it came from | as now, a transaction each; the op is one |
| Pausing | `standing-acts` alone |

## Facts with one holder

**`standing-acts`:** why an act doesn't run; whether its turn has come; who is behind it; whether fetching is paused; whether an address is closed; who may see an act. **`operations`:** what a look found; what it is judged against; the interval quiet looks earned; what nobody watches. **`sweeps`:** what a sweep filed and passed over; its backlog; its conditions; which proposals wait.

## Who uses it

| User | Then |
|---|---|
| `slice/following` | 18 names from `standing-acts`, 23 from `operations`. Told on by `operations`, no source changes |
| `slice/registers` | 14 from `standing-acts` (7 files, 3 tests), or told on |
| `slice/import` | the pause and who is behind a watch: `standing-acts` is all it needs (2 files, 2 tests) |
| `slice/projects` | `registerProjectStanding` from `standing-acts`; investigations and resting sources from `operations` (1 file, 1 test) |
| `ui/intake` | pause, stop, take over from `standing-acts`; sweeps and the slate from `sweeps`; watches and requests from `operations` |
| `ui/document` | `operations`, unchanged |
| `app/plane`, `edge/words` | all three |

Test files that start operations would start `standing-acts` first, whichever way the names go: 9 of them, in `following`, `import` and `registers`.

## Which cut disturbs fewest

Sweeps and proposals: only the root, the words, `ui/intake` and three test worlds take anything of them. If only one cut were wanted, it is this one; but it leaves too much. The shared part disturbs most, and answering its names on from `operations` makes that small. In time `import` and `registers`, which want nothing but the pause and its words, should ask `standing-acts` alone: 54 KB to read in place of 130.

## Order, and what is not known

**Order:** `standing-acts`, `operations`, `sweeps`.

**Not known**
- Whether `kernel/record` lets one package write the bundles of an act whose kind another one supplies. The three bundle types would all belong to `standing-acts`; I did not check how a type's judge is asked.
- How `expungeStandingWords` judges `instead` for a sweep, whose bounds are above it: by the slot, I think.
- The canon entry `4ktzmr` would need two beside it.

**For Bob:** nothing.

## Full assignment

Bytes, comments and citations included. Checked by script: 170 items, none missing, none doubled. With the present head and headings (6952 bytes) they add up to the file, 130348 bytes.

**What is added to each piece, KB (estimates):**

- `standing-acts`: opening words 1.1, imports 2.0, binding 4.9, making, changing, setting going an act 2.0, slot: what each kind of act supplies 2.4, turns due, in order, and a turn noted 1.5, slot: words another package holds 0.9, who may see and act 1.0, closing and opening an address 0.6, a line of history 0.6
- `operations`: opening words 1.1, imports 3.2, names answered on from standing-acts 0.5, watching and planting inside another's transaction 1.2, judging what a sweep's look found 1.2, its arms of the slots 0.5
- `sweeps`: opening words 1.1, imports 2.1, binding 4.9, its own items 1.0, its arms of the slots 0.5

### `slice/standing-acts`: 59 items, 36820 bytes assigned, about 54 KB in all

- binding (3620): `WATCH_ID` 274, `NAMED_REQUEST_ID` 196, `SWEEP_ID` 175, `WatchId` 56, `NamedRequestId` 70, `SweepId` 56, `ActId` 1662, `OPERATIONS_BUNDLES` 1131
- shared by the ops (8793): `ActUnknown` 464, `ProjectUnknown` 137, `ActMovedOn` 103, `ActStanding` 153, `AddressClosed` 1233, `PositionMalformed` 107, `ReasonMalformed` 105, `REASON_MAX` 105, `OPERATIONS_PAGE_MAX` 187, `PauseNow` 374, `OperationsPage` 552, `Frequency` 465, `FREQUENCIES` 104, `INTERVAL_HOURS` 170, `Behind` 968, `NotRunning` 2611, `Running` 955
- watched addresses (837): `FrequencyReason` 476, `FrequencySet` 361
- what is wrong with a request or a sweep (3613): `STANDING_LIMITS` 899, `FieldFault` 2218, `FieldFinding` 231, `FieldsRefused` 265
- stopping, starting again, taking over (4889): `stopAct` 878, `takeOverAct` 1197, `ActEntry` 2201, `actHistory` 613
- words that may not be held (5371): `StandingWordsItem` 1027, `NothingToExpunge` 176, `StandingWordsExpunged` 439, `expungeStandingWords` 2244, `StandingWordsPosition` 194, `standingWordsExpungedUnderHold` 1291
- the pause, and what is due (3471): `FetchingPaused` 592, `FetchingStands` 95, `pauseFetching` 890, `resumeFetching` 532, `PauseHeld` 336, `fetchingPauses` 561, `fetchingPause` 465
- proposals (368): `TakenUp` 368
- sources a finding or an objective rests on (82): `SlotFilled` 82
- the other slots, and what the packages above read (5357): `ProjectStandingReader` 292, `registerProjectStanding` 843, `WorkOrder` 932, `registerWorkOrder` 418, `standingBehind` 567, `OPERATIONS_TEAM_TEXTS` 1844, `addressClosed` 461
- what members are told (419): `ActPausedCode` 185, `ActStoppedCode` 234

### `slice/operations`: 77 items, 60870 bytes assigned, about 69 KB in all

- binding (7339): `OPERATIONS_PACKAGE` 774, `OPERATIONS_READINGS` 353, `Operating` 166, `operationsRebuild` 584, `OperationsStart` 1485, `RegistrationRefused` 166, `OperationsConsumer` 2352, `startOperations` 1459
- what a look found (15958): `FoundUnchanged` 634, `FoundChanged` 1215, `FoundFirst` 149, `FoundWaiting` 621, `CannotTell` 1607, `FoundIndeterminate` 315, `FoundRemoved` 544, `FoundNotFollowed` 602, `FoundUnreachable` 550, `FoundHeldBack` 640, `FoundNotTaken` 376, `FoundNotSent` 212, `Found` 251, `REMOVAL_WINDOW_HOURS` 281, `Look` 4287, `looksFor` 753, `ActEnded` 250, `Looked` 472, `checkNow` 979, `takeVersion` 1087, `VersionUnknown` 133
- watched addresses (13242): `QUIET_LOOKS` 1129, `Schedule` 2103, `WatchBasis` 785, `WatchEnd` 270, `Watch` 1837, `NoPublicAddress` 148, `DayRefused` 207, `DocumentLimited` 501, `watchDocument` 2184, `changeWatch` 753, `setWatchEnd` 798, `NoProject` 279, `AddressUnwatchable` 333, `setFrequency` 858, `watches` 1057
- named requests (5128): `RequestFields` 1493, `NamedRequest` 1170, `plantRequest` 883, `changeRequest` 742, `namedRequests` 840
- stopping, starting again, taking over (576): `resumeRequest` 576
- sources a finding or an objective rests on (7746): `RestsOn` 276, `RestingSource` 290, `RestingReader` 494, `registerRestingSources` 598, `ProposedWatch` 526, `proposedWatches` 1150, `declineWatch` 682, `AlsoWatchedReader` 342, `registerAlsoWatched` 419, `StoppedByMember` 166, `InvestigationSource` 453, `watchInvestigation` 2350
- the other slots, and what the packages above read (5588): `MeetingClock` 313, `registerMeetingClock` 397, `watchedReader` 1060, `NewsPosition` 146, `SourceNews` 735, `newsAfter` 1125, `actsResting` 735, `OneWatchReader` 940, `watchReader` 137
- what members are told (5293): `SourceMovedCode` 428, `SourceUnwatchedCode` 145, `RecheckCode` 280, `OutOfReachCode` 376, `ArchiveDueCode` 491, `OPERATIONS_ITEMS` 3573

### `slice/sweeps`: 34 items, 25706 bytes assigned, about 35 KB in all

- what is wrong with a request or a sweep (542): `checkStanding` 542
- sweeps (17446): `SweepState` 540, `SweepFields` 2023, `Ratified` 534, `TakenOut` 406, `SweepCondition` 1611, `SILENT_RUNS` 254, `YIELD_ANOMALY` 564, `Sweep` 1233, `draftSweep` 660, `changeSweep` 826, `ratifySweep` 1255, `sweeps` 759, `LinkSkipped` 1038, `LinkPassed` 241, `ListingRead` 733, `LinkFetched` 676, `RunEnded` 832, `SweepRun` 1420, `sweepRuns` 1106, `RunUnknown` 85, `sweepPassedOver` 650
- the pause, and what is due (1655): `DueAct` 1057, `dueSlate` 598
- proposals (5476): `StandingProposal` 999, `StandingWork` 475, `STANDING_WORK` 310, `askForStanding` 731, `proposeStanding` 751, `openStandingProposals` 516, `ProposalUnknown` 159, `acceptStanding` 897, `declineStanding` 638
- the other slots, and what the packages above read (587): `takeOutOfForce` 587
