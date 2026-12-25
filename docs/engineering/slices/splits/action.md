# How `slice/action` is split

> **Four pieces, not three.** The contracts are in [`contracts/`](contracts/), and hold where this drawing says otherwise: `action-keeping` 69 KB, `action` 56, `litigation-holds` 45, `action-dates` 61. The action as it is held is a piece beneath, `slice/action-keeping`; there is one slot, and an expunging is one commit for each action: see [`w14-action-contracts.md`](../port/owed/w14-action-contracts.md).

> **Mended on reading all the drawings together, 24 December 2026.** Counted again: the 9.5 KB of new promises of `slice/action` are some 22 functions and one type, about 19 KB at the usual length. The piece then comes to about **94 KB**, and grows about 1 KB with each mend. Its contract is written first; if it passes 90 KB, the second line (what an action says, and its course) is cut before any code.

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (131,780 bytes), item by item, by script. Two earlier pages (`faults-splitting.md`, `action-build.md`) took the holds out and found no second line. There is one.*

**In short.** Yes, it can be cut, into three packages of about **84, 34 and 53 KB**: the action with its correspondence; litigation holds and pressure; the action's dates, with the page that shows it all. The first stays above 75 KB, so its job needs two checkers; it is under the limit, with some 15 KB to spare. No cycle. The worst cost: recording a letter *with* the date of the next step writes in two packages, still in one commit. Nothing members see changes.

## Why it was judged impossible, and what ends that

Both pages said: starting, correspondence and dates "call each other both ways", and one act writes all three. By item, the calls are not two-way in what is *held*. A date names its action, its letter and its law; none of these needs the date to be what it is. The traffic back comes from acts and pages that join the two:

| What in today's contract looks upward to a date or a hold | How it ends |
|---|---|
| `SentAsked`, `ReceivedAsked`: "the date of the next stage" | the two ops `recordSent` and `recordReceived` move up to dates |
| `EntryShown.next`, the date a letter carries | dropped: the date names its letter, and the page joins them |
| `ActionShown` and `ActionListed`: `next`, `held`; and `actionOf` and the four acts that answer with them | the page moves up; below stays `ActionHeld`, the action without the two, which `actionOf` and those acts answer. The earlier design needed that shape anyway |
| `beforeStarting`: the dates a rule would propose | moves up |
| taking up a proposal, which may be a date | proposals move up |
| `LawCited`: a law can't be taken off while a date cites it | **the one slot** |
| the kinds of deed in the feed and history (`ActionAct`) | each package lists its own; the page's history joins them |
| `ActionStart.cases`; `askFromAction` and `markPressure` for pressure outside an action; the shape of the removals feed | the first three go to holds; the shape is written out |

That is every one by name: a script finds 13 items left in the first piece that name something above it, and the table covers them.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding and what is written again | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `slice/action` | what an action says, to whom, on what basis; what was sent and came back; its state; promises | 67.0 (8.8 of it binding) | 8.0 | 9.5 | **84 KB** | 225 KB | nothing; one slot |
| `slice/litigation-holds` | holds, notices, "no hold needed"; pressure outside any action; removals under a hold | 17.2 (1.4 binding) | 13.4 | 3.0 | **34 KB** | 90 KB | action |
| `slice/action-dates` | dates, reminders, proposals; answers the page, the lists and a case's record of actions | 39.4 | 10.7 | 2.9 | **53 KB** | 135 KB | both |

KB are thousands of bytes. "Written again" counts the opening, the imports each needs, and today's binding, feeds and expunging once more for each. Good to about 5 KB. The new promises of the first are many because filings, plans, escalation and case preparation have asked much of it. Source figures are the earlier design's sections, moved with what they hold.

**What can't be cut without harm:** the first piece, between what an action *says* and its *course* (letters and state). Whether anything was sent fixes the addressee; whether a reply is owed is said of the action and moves its state; one stamp guards both. It can be done, with a second slot, at about 47 and 60 KB, and four packages in all. I'd do it only if the job compacts.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| action, to holds | 16 types, mostly the shared kind; `ActionId`, `EntryId`, `PressureShown` | `sightOf` and `entryOf`; `actionsNaming` a document and `placeOf`, asking no caller |
| action, to dates | 46 types: what the page, the two recording ops and the proposals state | `ActionHeld` and its list; `entryIn`, `receivedIn`, `changeIn` (an act taken inside another's transaction); `judgeStated` |
| holds, to dates | 1 type, `LitigationHoldId` | whether a hold stands on this action (`null` is shown as not known, never as none) |
| dates, to action | none | slot `registerLawCites`: which dates cite this law. Until it answers, a law on the list reads as cited |

46 is the widest crossing in the three splits. They are names of things shown or refused, not facts worked out twice.

## Acts that touch two pieces

| Act | How it stays one act |
|---|---|
| `recordSent`, `recordReceived` with a next date | Dates opens the transaction, has action write the letter in it (`entryIn`, `receivedIn`), then writes the date. `kernel/store` allows it: both live in the meaning scope (`joinTransaction`), and a refusal by either lands nothing. |
| `recordSentFor`, called by `slice/filings` | The same, with filings' transaction outermost: three packages, one commit. |
| taking up a proposal (`acceptForAction`) | Dates marks it taken up and has action make the change (`changeIn`), in one commit. |
| `takeBackEntry` | Writes in action alone. Its date reads `taken_back` and its reminder ends because both ask whether the letter stands. |
| `moveAction` to an end, or back | Writes in action alone. Items of passed dates are judged by the action's state when shown; today's design ended them in the same commit. |
| `changeWithReason` on the laws; `stateClock` naming a law | Each asks the other inside its own transaction, so whichever comes second is refused. |
| a reply marked as pressure as it is recorded | Action alone: the mark is the letter's. Holds lists it. |
| `placeHold`, `releaseHold` | Holds alone; releasing tells `slice/case-drafts`, as today. |
| `createFor`, called by `slice/plans` | Action alone, joined to plans' transaction, as today. |
| `expungeFromAction` | One op, in dates, over `expungeWords` that action offers. Every hold is asked first, then action and dates each remove their own. A refusal touches nothing; after a stop the act repeated passes over what is gone. **Not one commit**: words of one action in both packages were, or could be, one before. Words of pressure outside an action, and of holds, have holds' own op. |

After a reply lands, what `slice/plans` starts on it (`registerReplyFollower`) is called by dates, after the commit, as today.

## Facts with one holder

| Fact | Holder |
|---|---|
| may this caller see this action, and act on it | action |
| the state; which letters count; whose words a reply is; is a reply owed | action |
| does anything carry the claim of a breach; which risk governs; may it be published | action |
| does a hold reach this thing; who is told of a removal; what was said of a threat | holds |
| where pressure is | the holder of what is marked: action for a letter, the docket for a filing, holds for the rest |
| when a date is due, how it stands, who is told; a reminder; what became of a proposal | dates |

## Who uses it today

| User | Will use |
|---|---|
| `slice/filings` | action (most of its names); dates for `recordSentFor`, `ClockId`; holds for `LitigationHold`, `PressureAt` and `actionOfFiling` |
| `slice/plans` | action to start one; dates for `takeReminder`, `ClockBasis`, the follower; holds for `LitigationHoldId` |
| `slice/escalation` | action; dates for `ClockShown`, an action's course, and its place in a case's record |
| `slice/case-drafts`, `slice/case-signing` | by the root: the reader of holds, from holds |
| `slice/case-preparation` | by the root: the record of actions and the open requests, from dates |
| `edge/words` (it has code), `app/plane` | the codes and the start divided by three |

`slice/plans` and `slice/escalation` then follow two feeds of what happened, not one.

## Order, and what isn't known

1. Beneath first: determinations, guides, docket, steps and obligations with the reads the design asks of them; project-stances. Aspirations and projects give this package types alone.
2. The three contracts together, each read against the whole of today's.
3. `slice/action`, then `slice/litigation-holds`, then `slice/action-dates`; then escalation, filings, plans.

*Not known:* whether 225 KB of source is written by one job without compaction. This piece is the likeliest of the nine to compact; the line above is where it is cut next. Whether `kernel/store` could make expunging one commit over two packages: its contract ties a hold's answer to one bundle, and says nothing of two packages with rows of the same bundle.

*For Bob:* nothing new. His open question `qnyhe57s7`, whether a hold also keeps what prompted it, stands as it is; the split doesn't touch it.

## The full assignment

Every one of the 229 items, by the section it stands in today, each in exactly one piece (checked by script; with opening and imports the sum is the whole file). Sizes in bytes.

| Section of today | Bytes | slice/action | slice/litigation-holds | slice/action-dates |
|---|---|---|---|---|
| binding | 10,461 | 8,822 | 1,371 | 268 |
| shared by the acts | 3,502 | 3,502 |  |  |
| whom it speaks to | 3,830 | 3,830 |  |  |
| its kind, its risk and its laws | 4,038 | 4,038 |  |  |
| what it rests on | 5,262 | 5,262 |  |  |
| starting one | 4,461 | 3,099 |  | 1,362 |
| changing what it says | 5,737 | 5,737 |  |  |
| moving it | 2,076 | 2,076 |  |  |
| what was sent, what came back | 20,254 | 17,499 |  | 2,755 |
| the dates it runs under | 12,023 |  |  | 12,023 |
| what the team promised | 1,609 | 1,609 |  |  |
| reading it | 8,218 | 1,502 |  | 6,716 |
| what is proposed | 4,814 |  |  | 4,814 |
| pressure | 4,051 | 1,312 | 2,739 |  |
| litigation holds | 12,832 | 126 | 12,706 |  |
| removing what may not be held | 2,187 | 407 |  | 1,780 |
| what members are told | 4,561 | 263 | 366 | 3,932 |
| for the packages above | 5,954 | 4,511 |  | 1,443 |
| slots a higher package fills | 3,022 | 958 |  | 2,064 |
| readers the root hands on | 8,132 | 3,503 |  | 4,629 |
| **all** | 127,024 | 68,056 | 17,182 | 41,786 |

### `slice/action`

- *binding:* `ACTION_PACKAGE`, `ACTION_READINGS`, `ACTION_ID`, `ActionId`, `ENTRY_ID`, `EntryId`, `ActionState`, `ACTION_TYPES`, `ACTION_TEAM_TEXTS`, `Actions`, `ActionStart`, `RegistrationRefused`, `ActionConsumer`, `startActions`, `ACTION_PAGE_MAX`, `ActionPage`, `PositionMalformed`
- *shared by the acts (whole):* `ACTION_TEXT_MAX`, `ACTION_MAX`, `TooMany`, `TextMalformed`, `DayMalformed`, `Wording`, `ActionActId`, `Written`, `ActionUnknown`, `ActionSeen`, `ActionMoved`, `ActRefused`, `HeldAsAsked`, `HeldAs`, `DocumentUnknown`
- *whom it speaks to (whole):* `AddresseeAsked`, `Addressee`, `AddresseeRefused`, `AddresseeFixed`, `OfficeSuggested`, `suggestOffices`
- *its kind, its risk and its laws (whole):* `ActionKind`, `OwnActionKind`, `KindUnknown`, `KindShown`, `actionKinds`, `TierShown`, `LawAsked`, `LawShown`, `LawKey`, `LevelUnknown`
- *what it rests on (whole):* `BasisAsked`, `BasisRefused`, `BasisShown`, `OverrideGroundAsked`, `OverrideGround`, `OverrideAsked`, `OverrideShown`, `BreachUngrounded`, `BreachNeedsOffice`, `Disclosure`
- *starting one:* `SeeksAsked`, `Seeks`, `ActionAsked`, `StatedRefused`, `createAction`
- *changing what it says (whole):* `ActionChange`, `NotForThisKind`, `ContactUnknown`, `changeAction`, `ReasonedChange`, `NothingChanged`, `LawCited`, `changeWithReason`
- *moving it (whole):* `Resolution`, `MoveAsked`, `MoveIllegal`, `moveAction`
- *what was sent, what came back:* `EntryUnknown`, `SentStage`, `ReceivedStage`, `StageRefused`, `EntryHeld`, `SentAsked`, `ReceiptAsked`, `ReplyOutcome`, `DecidedAsked`, `StatusUnknown`, `FeeQuote`, `AmountMalformed`, `SaidByAsked`, `SaidBy`, `ReceivedAsked`, `DocumentMissing`, `NoReplyOwed`, `recordNoResponse`, `recordReceipt`, `takeBackEntry`, `Bearing`, `ClaimAsked`, `NotAReplyToComment`, `ClaimUnknown`, `layOutReply`, `sayNotQuotable`, `ArisenAsked`, `linkArisen`, `askFromAction`, `EntryIs`, `EntryShown`, `correspondence`, `ResponseShown`, `responsesOf`
- *what the team promised (whole):* `PromiseKind`, `PromiseShown`, `recordPromise`, `PromiseUnknown`, `endPromise`
- *reading it:* `WhoseMove`, `ActionOutline`, `projectActions`
- *pressure:* `PressureAsked`, `PressureShown`, `markPressure`
- *litigation holds:* `SourceTaken`
- *removing what may not be held:* `NothingThere`, `DemandKindUnlisted`
- *what members are told:* `BasisMovedCode`
- *for the packages above:* `actionOf`, `createFor`, `linkMatter`, `ActionPosition`, `ActionChanged`, `actionsChangedAfter`, `ResponseRecorded`, `responsesAfter`, `actionsExpungedUnderHold`
- *slots a higher package fills:* `SlotFilled`, `registerOpened`
- *readers the root hands on:* `noneExistsReader`, `requestsPursued`, `ownActsReader`, `actionKindReader`, `actionTimeline`, `requestsSent`, `ownSendingCheck`
- *Divided; the bytes that stay here:* `ActionConsumer` 1,000
- *Written again here for this piece's own part (names will differ), bytes:* `expungeFromAction` 700, `ACTION_ITEMS` 800, `ActionListed` 900, `ActionShown` 900
- *New promises, estimated KB:* ActionHeld and its list, asked at once 1.0; entryIn, receivedIn, changeIn: the acts taken in another's transaction 1.5; judgeStated (what beforeStarting shows of it), judgeAddressee, judgeBasis 0.9; slot registerLawCites 0.4; its own list of deeds, for its feed and for the history 0.5; sightOf, entryOf, sendingsOf, linkedTo 1.4; actionsNaming, placeOf, restingReader 1.0; claimStands, mayGoOut 0.9; registerWordsCopied, words held and expunged 1.0; what an answered sending, and an owed reply said late, do to the state (C10) 0.5; rebuild 0.4
- *Sum:* assigned 67,023 + opening 1,582 + imports 3,081 + written again 3,300 + new 9,500 = 84,486

### `slice/litigation-holds`

- *binding:* `PRESSURE_ID`, `PressureId`, `HOLD_ID`, `LitigationHoldId`, `CaseReader`
- *pressure:* `recordPressure`, `PressureAt`, `PressureListed`, `pressures`
- *litigation holds:* `HoldOnAsked`, `HoldOn`, `HoldFromAsked`, `PressureUnknown`, `LitigationHold`, `placeHold`, `LitigationHoldUnknown`, `HoldReleased`, `KeptByHold`, `beforeReleasing`, `releaseHold`, `NoHoldToDecline`, `sayNoHoldNeeded`, `litigationHolds`, `recordHoldNotice`, `holdCheck`, `BundleActionSource`, `registerBundleAction`, `publicationHeld`, `RemovedUnderHold`, `RemovedUnderHoldSource`, `registerRemovedUnderHold`
- *what members are told:* `HoldUnsaidCode`, `HoldToldCode`
- *Written again here for this piece's own part (names will differ), bytes:* `ACTION_PACKAGE` 673, `ACTION_READINGS` 209, `Actions` 140, `ActionStart` 1,200, `RegistrationRefused` 166, `startActions` 1,000, `ActionConsumer` 900, `markPressure` 600, `askFromAction` 900, `ACTION_ITEMS` 1,300, `expungeFromAction` 1,780, `actionsExpungedUnderHold` 536
- *New promises, estimated KB:* publishingHeld, holdsOver, litigationHoldOf, pressureOf 1.8; what belongs to no project counts as held; what prompted a hold is kept (C1, C5) 0.8; rebuild 0.4
- *Sum:* assigned 17,182 + opening 1,582 + imports 2,385 + written again 9,404 + new 3,000 = 33,553

### `slice/action-dates`

- *binding:* `CLOCK_ID`, `ClockId`
- *starting one:* `beforeStarting`
- *what was sent, what came back:* `recordSent`, `SentRefused`, `recordReceived`
- *the dates it runs under (whole):* `ClockBasis`, `OwedBy`, `ClockAsked`, `BasisMalformed`, `LawMissing`, `ClockRefused`, `stateClock`, `ClockUnknown`, `ClockSettled`, `settleClock`, `ClockStands`, `ClockShown`, `clocks`, `ClockProposed`, `clocksProposed`, `remindMe`, `deadlinesFile`
- *reading it:* `ActionListed`, `ActionShown`, `readAction`, `actions`, `actionsAtAGlance`, `ActionAct`, `actionHistory`
- *what is proposed (whole):* `ActionProposal`, `ACTION_WORK`, `askAboutAction`, `proposeForAction`, `openActionProposals`, `ProposalUnknown`, `acceptForAction`, `setActionProposalAside`
- *removing what may not be held:* `expungeFromAction`
- *what members are told:* `DatePassedCode`, `ActionReminderCode`, `MemberLeftCode`, `ACTION_ITEMS`
- *for the packages above:* `recordSentFor`, `takeReminder`
- *slots a higher package fills:* `ReplyFollower`, `registerReplyFollower`, `OutwardActSource`, `registerOutwardActSource`
- *readers the root hands on:* `outwardActs`, `OpenRequest`, `openRequestsFor`, `actionReader`, `actionDeadlines`
- *Divided; the bytes that stay here:* `ACTION_ITEMS` 2,100, `expungeFromAction` 1,779, `ActionListed` 900, `ActionShown` 1,200
- *Written again here for this piece's own part (names will differ), bytes:* `ACTION_PACKAGE` 673, `ACTION_READINGS` 209, `Actions` 140, `ActionStart` 1,200, `RegistrationRefused` 166, `startActions` 1,000, `ActionConsumer` 900, `ActionPosition` 148, `ActionChanged` 397, `actionsChangedAfter` 523, `actionsExpungedUnderHold` 536
- *New promises, estimated KB:* actionWhole, courseOf, clockOf 1.3; movedAfter on the record of actions, both ways 0.6; dates owed by a duty; what ends a reminder (C7, C8) 0.6; rebuild 0.4
- *Sum:* assigned 39,374 + opening 1,582 + imports 3,246 + written again 5,892 + new 2,900 = 52,994
