# Splitting `slice/following`

> **All four pieces have landed (622, 808),** and their contracts, in their packages, hold where this drawing says otherwise. Reading and comparing rows is a package of its own, `found/row-changes`; `readingCut` is part of `followMoved`; each consumer stands in the package that does its work: see [`w8-following-contracts.md`](../port/owed/w8-following-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** One name still pointed upward: `FollowOrder`, in `follow-readings`, names `FollowedId`, which stood in `following`. The three id types (1.2 KB) move down to `follow-readings`; the id kinds, by which ids are made, stay above. Due dates and expected meetings come from `substrate/calendar`, standing acts from `slice/standing-acts`.

**In short.** Yes, into three. `slice/follow-readings` (what a source was asked, what came and what differed), about 64 KB; `slice/following` (what members follow, and the policies watched), about 62 KB; `slice/watches` (watches and the plans behind them, marks, flags, whose meetings a document is about), about 39 KB. Today 124 KB, about 128 with the mends its design asks for.

Taking `slice/watches` out is clean, but not enough: about 109 KB would be left. So the reading must come away from the follow, and that is the dearer cut.

**Worst cost.** When a follow is next read, and why it isn't, needs both: the follow says whether it stands and who is behind it, the readings say when it was last read. It is answered in one place (`follow-readings`), but every list of follows, sorted by what is due, must ask it for each. Two pieces are possible (64 and about 88 KB); I prefer three, since the third is cheap and brings all of them under 75.

## The pieces

| Piece | Holds | Contract, KB: assigned + head, binding, new = total | Source, KB (guess) | Needs of the others |
|---|---|---|---|---|
| `slice/follow-readings` | readings, looks, versions served, rows left out, what a portal lists, the turns and the claims, turns of stated interests | 44.4 + 20.0 = **64** | 275 | one slot, filled by `following` |
| `slice/following` | each follow, its subject, project, last day, who stands behind it, its history; policies' watches; proposals | 47.6 + 14.9 = **62** | 150 | `follow-readings`; one slot, filled by `watches` |
| `slice/watches` | links to plans with their answers; private marks; flags; whose meetings a document is about | 25.7 + 13.5 = **39** | 65 | both |

All live in the corpus. "Assigned" is measured, item by item; the present binding (14 KB) is in it. The rest is estimated, itemised at the end. Together 166 KB.

A reading's source is large for its contract. If a builder were to compact, reading and comparing rows (some 80 KB of source, no table, no sight, no clock) can come out as a pure `found/` package at no cost in promises.

## What crosses

**`follow-readings` to `following`:** 11 types (`FollowSubject`, `FollowSettings`, `FollowReading`, `FollowRunning`, `NotRead`, `BodyProgress`, `FollowJudged` and four refusals or pages). What can be read is declared below, since the reader must understand it; whether a member may follow it is judged above. New promises, about 9 KB:
- `subjectKey` and `covers`: which subject it is, which addresses it takes.
- `runningOf(thing)`, `dueAmong(…)`: the turn, and every reason it isn't read.
- `toldOf(ctx, thing)`: last reading, last reached, failing, progress, for this call.
- `readingCut(tx, thing)`, `forgetReadings(tx, thing, …)`.
- `readingsSettledAfter`: a feed, from which `following` makes its items.

**The slot `registerFollowed`, declared in `follow-readings`:** what stands under this id (subject, settings, last day, stopped or over, who is behind it, project or team-wide); may this call see it, and give it a reading; the next ones to consider. It keeps no copy of any of these.

**`following` to `watches`:** the handle and one refusal; new, about 3 KB: how a thing stands (`watchStands`), stop or keep it in the caller's transaction, what changed in it that this member was not already told.

**The slot `registerReliers`, declared in `following`:** does an open plan or another project rely on this; is somebody asked about it now; forget the notes on it. Until it is filled, nothing relies on anything.

**No cycle.** `watches` → `following` → `follow-readings`; both slots answer upward questions. `Following` in the slots' signatures becomes each package's own handle. `FOLLOWING_ITEMS` loses `KEEP_OR_STOP` and `MARKED_CHANGED`, and `FollowWordsItem` its flagged thing, all to `watches`.

## Acts that touch two pieces

| Act | How it stays one |
|---|---|
| Stopping, changing or ending a follow while it is being read | `following` writes, and calls `readingCut` in its transaction. An answer that comes later finds the reading cut and writes nothing |
| Expunging a follow whole | `following`'s transaction; it calls `forgetReadings`, and the slot for the notes flagged on it. The link to a plan stays, as ended |
| "Stop" or "keep until" as the answer about a watch | `watches`' transaction; `following` stops or keeps in it, or refuses and nothing is answered. For a watched address or a question, as today, by its owner's own act |
| Settling a reading | `follow-readings` alone. Items follow from its feed, worked out as they are read |
| Reading now, giving a reading | `follow-readings` alone; sight and joining asked through the slot |
| Expunging a flag's note | `watches`' own act, no longer an arm of `expungeFollowWords` |

## Facts with one holder

By the design's numbers. **`follow-readings`:** the turn and why not (F2), the subject's key (F3), addresses covered (F4), the version before (F5), a reading's figures for a call (F6), how versions differ (F7). **`following`:** who may see a follow or a policy's watch (F1), who is behind it (F9), whether a policy is to be watched (F12), whether it is the team's (F13), what a change is told as, and to whom (F8). **`watches`:** who relies on it (F10), who is asked (F11), marks, flags, meetings. Words that may be expunged (F14): each its own.

## Who uses it

| User | Takes today | Then |
|---|---|---|
| `slice/registers` | stated interests and their turns; the subject; `followSubject` | the first two from `follow-readings`, the act from `following` |
| `slice/plans` | `PlanReader`, `MarkableReader`, `WatchLinkId`, the handle | `watches` alone |
| `slice/standing` | `StandingQuestions` | `watches` alone |
| `ui/intake` | `Follow`, its pages, `follows`, `stopFollow`, `takeOverFollow`, `readFollowNow` | `following`; the last from `follow-readings` |
| `ui/find` | ops | marks and flags from `watches`; any op on a follow from `following` |
| `app/plane`, `edge/words` | all | three packages |
| `slice/litigation-holds` (by the root) | what was expunged under a hold | two feeds in place of one |

## Order, and what is not known

**Order:** `follow-readings` (tests stand in for the slot), `following`, `watches`. Registers needs the first two; plans and standing the last.

**Not known**
- How `follows` pages in the order of what is due, when follows and turns are in two packages. Either `following` reads all the follows the call may see and sorts them, which is fine for hundreds and not for many thousands, or `follow-readings` gives the order and `following` filters it. I'd take the second; it must be written first.
- Whether `kernel/record` lets a follow be deleted in a transaction that also removes the readings of another package. The design has the same question open for one package.
- The canon has one entry for the package (`331bs0`) and names `slice/following` as reading what it follows: two entries to add, and its keys to divide.
- Source sizes are from the design's guess of 470 KB, not measured.

**For Bob:** nothing new. The design's own three questions (§5) stand as they were; none depends on the split.

## Full assignment

Bytes, comments and citations included. Checked by script: 175 items, none missing, none doubled; with the present head they add up to the file.

**Beside what is assigned, in each piece:** a head of 2.4 KB; its imports, counted from the types its items use; 0.7 KB for handles; and where the binding is written anew, 4.6 to 5 KB. **New promises (estimates):**

- `follow-readings`, new 10.2 KB: the slot 2.6, `runningOf` and `dueAmong` 1.0, `toldOf` 1.0, cutting and forgetting 1.4, the feed 1.2, `subjectKey` and `covers` 1.0, mends E, F, G, I, J, L 2.0.
- `following`, new 8.4 KB: the slot 1.4, how a thing stands 1.0, stop or keep 1.2, forgetting notes 0.6, what changed 1.0, its consumer written anew 0.6, mends A, B, C, D, H, K 2.6.
- `watches`, new 3.7 KB: expunging a note and its feed 2.4, mend C 0.4, consumer and items 0.9.


### `slice/follow-readings`: 61 items, 45643 bytes assigned, about 65,670 in all

- binding (5472): `RegistrationRefused` 188, `FollowingConsumer` 4054, `FollowId` 59, `PolicyWatchId` 82, `FollowedId` 1089
- shared by the ops (1008): `FollowUnknown` 411, `FollowingPage` 597
- what may be followed (6400): `FollowPeriod` 389, `RegisterAbout` 795, `IdentifierIs` 239, `FollowSubject` 2849, `FOLLOW_LIMITS` 324, `FollowCadence` 369, `FollowAccess` 678, `FollowSettings` 481, `BodyUnread` 276
- a follow, and whether it is being read (2813): `NotRead` 1261, `FollowRunning` 653, `BodyProgress` 899
- what a reading found (22279): `RowCounts` 428, `RowsUnread` 1075, `HandedOn` 792, `FollowReadingId` 227, `FollowReading` 2429, `FollowJudged` 1252, `FollowWrote` 1151, `FollowLook` 1814, `followReadings` 535, `ReadingUnknown` 148, `followLooks` 811, `ActRequired` 288, `PolicyOver` 298, `readFollowNow` 1369, `NotAReading` 414, `NotLater` 418, `DocumentLimited` 305, `NotOneDocument` 166, `giveReading` 1709, `RowChanged` 887, `NotOfThatKind` 435, `VersionsUnknown` 158, `compareVersions` 1177, `LeftOut` 1162, `RowLeftOut` 406, `rowsLeftOut` 841, `PortalEntry` 723, `portalEntries` 861
- the slots (5787): `SlotFilled` 82, `StatedInterest` 524, `InterestRead` 600, `InterestSource` 1675, `registerInterestSource` 394, `InterestNotRead` 392, `InterestTurn` 433, `InterestTurns` 168, `interestTurns` 323, `FollowOrder` 751, `registerFollowOrder` 445
- for the packages below and above (1884): `watchedReader` 623, `followsResting` 666, `publisherRoutes` 595

### `slice/following`: 65 items, 46345 bytes assigned, about 61,261 in all

- binding (8227): `FOLLOWING_PACKAGE` 822, `FOLLOW_ID` 236, `POLICY_WATCH_ID` 259, `FOLLOW_BUNDLE` 852, `Following` 163, `FOLLOW_TEAM_TEXT` 1207, `FOLLOWING_READINGS` 351, `followingRebuild` 677, `FollowingStart` 1984, `startFollowing` 1676
- shared by the ops (723): `ProjectUnknown` 137, `FollowMovedOn` 112, `FollowStanding` 156, `PolicyStands` 318
- what may be followed (2475): `EntityUnknown` 195, `PeriodMalformed` 123, `AsksByName` 1123, `IdentifierUnnamed` 319, `KeyMalformed` 87, `PortalMalformed` 178, `StandardUnknown` 140, `SubjectRefused` 310
- a follow, and whether it is being read (11446): `Follow` 1647, `followSubject` 1987, `OtherSubject` 165, `changeFollow` 1510, `setFollowEnd` 856, `stopFollow` 935, `takeOverFollow` 1073, `follows` 1100, `FollowEntry` 1708, `followHistory` 465
- words that may not be held (4764): `FollowWordsItem` 441, `NothingToExpunge` 176, `FollowWordsExpunged` 443, `expungeFollowWords` 2219, `FollowWordsPosition` 190, `followWordsExpungedUnderHold` 1295
- the policies the team holds (5056): `PolicyWatch` 1474, `policyWatches` 1135, `PolicyUnknown` 264, `PolicyVersion` 1201, `policyVersions` 982
- proposals (4363): `FollowProposal` 382, `FollowWork` 241, `FOLLOW_WORK` 300, `askForFollow` 683, `proposeFollow` 667, `openFollowProposals` 509, `ProposalUnknown` 159, `acceptFollow` 815, `declineFollow` 607
- for the packages below and above (1491): `followReader` 990, `standingBehind` 501
- what members are told (7800): `FollowChangedCode` 536, `PolicyChangedCode` 294, `FollowPausedCode` 180, `CopyDueCode` 171, `FollowUnreadCode` 908, `FOLLOW_CHANGED` 1903, `POLICY_CHANGED` 816, `FOLLOW_PAUSED` 693, `COPY_DUE` 510, `FOLLOW_UNREAD` 1138, `FOLLOWING_ITEMS` 651

### `slice/watches`: 49 items, 25654 bytes assigned, about 39,179 in all

- documents watched for a body's meetings (3335): `MeetingUntold` 707, `MeetingsNamed` 1198, `NoticeUnknown` 188, `nameMeetings` 817, `meetingsNamed` 425
- a watch, and the plan that set it running (8459): `WatchRef` 471, `WatchLinkId` 113, `WatchAnswer` 450, `WatchLink` 1246, `PlanUnknown` 176, `PlanClosed` 67, `MatterUnknown` 94, `WatchUnknown` 206, `WatchOver` 67, `linkWatch` 900, `LinkUnknown` 148, `LinkAnswered` 115, `unlinkWatch` 534, `planWatches` 658, `NotAsked` 269, `WatchReliedOn` 250, `answerWatchQuestion` 2695
- a member's watch marks, and the team's flags for a second look (4216): `MarkedItem` 338, `ItemUnknown` 178, `markWatched` 733, `watchMarks` 610, `SecondLook` 422, `SECOND_LOOK_NOTE_MAX` 123, `NoteMalformed` 105, `NotFlagged` 75, `flagSecondLook` 672, `clearSecondLook` 394, `secondLooks` 566
- the slots (4056): `PlanReader` 991, `registerPlanReader` 381, `StandingQuestions` 772, `registerStandingQuestions` 363, `MarkableChange` 428, `MarkableReader` 637, `MarkableKindTaken` 124, `registerMarkable` 360
- for the packages below and above (2716): `dutyTold` 895, `MarksTold` 454, `MarksRead` 1102, `marksReader` 265
- what members are told (2872): `MarkedChangedCode` 883, `KeepOrStopCode` 138, `MARKED_CHANGED` 1153, `KEEP_OR_STOP` 698

sum assigned 117642 head 6609 file 124251 bytes.
