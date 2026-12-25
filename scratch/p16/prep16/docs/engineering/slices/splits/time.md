# How `substrate/time` is split

*Paper only, 24 December 2026, under ruling 528. Measured from `contract.ts` (111,190 bytes), item by item, by script. The whole contract was read, and which source file reads which table.*

**In short**
- Yes, cleanly: `substrate/time` **66 KB** (what happened, and when) and `substrate/calendar` **54 KB** (what is due, expected or late). Both under 75.
- Calendar uses time, never the other way. No new slot, and no act writes in both.
- **Cost to its users:** 35 packages use time, 12 of them only in tests. Nine move an import, and `app/plane` starts one package more. They can't be spared it: time stands below, and can't pass on what stands above.
- Worst cost: five new reads that time must offer, chief among them "this event as the whole team sees it".
- Taking progressions alone disturbs five instead of nine, but leaves time at 83 KB, for two checkers.

## The pieces

| Piece | What it holds | Contract today, assigned | Head, binding, what is written again or passed on | New promises | **Estimated** | Source, est. | Needs of the others |
|---|---|---|---|---|---|---|---|
| `substrate/time` | Dated facts; events, who took part, what attests them, how they relate; their order and the timeline; what the assistant proposes in time. 14 tables | 59.9 | 4.1 | 1.9 | **66** | 280 KB | nothing |
| `substrate/calendar` | Due dates and the rules they are counted by; members’ confirmation of the local calendar; bodies’ recurrences; progressions, their stages and how often one was late; what came overdue. 9 tables | 45.8 | 7.9 | 0.2 | **54** | 150 KB | `substrate/time` |

KB are thousands of bytes. Assigned bytes are counted; heads are worked out from the names each piece uses; the binding and the new promises are estimates, good to about 3 KB a piece. Source is judged by file, roughly. The name `substrate/calendar` is a proposal.

## What crosses

| From, to | Names | What must be written |
|---|---|---|
| time, to calendar | 15: `ArgumentsMalformed`, `DateMalformed`, `EntityUnknown`, `EventId`, `EventUnknown`, `HypothesesUnreadable`, `HypothesisCited`, `NotAMember`, `NotAnAdministrator`, `PassageUnknown`, `SlotClosed`, `SourceNameTaken`, `TextMalformed`, `Time`, `WhenStale` | an event as the whole team sees it, with its band; the events linked to a body, under the caller's sight or the team's; the attestations and relations of an item, for lateness; the grade between two items of a chain; whether an event or document stands and is seen |
| calendar, to time | none | |

`eventOf` and `dateGiven` exist already and serve the rest. The rule "nothing is counted from an event put off or canceled" stays in `dateGiven`, once.

**Divided between the two:** the search (five types of record: events, relations and dated facts stay; recurrences and progressions go), what a limited document leaves behind (`eventsResting`), what is read again in a copy put back, and the kind `placed_in_stage`. Each gets its own, by the seams other packages use.

## Acts that touch two pieces

None writes in both.

| Act | Why it is safe |
|---|---|
| `placeInStage`, `dischargeStage` | They write in calendar, and ask time in the same turn whether the event stands |
| `mergeEvents`, `splitEvent`, `chooseGoverning` | They write in time alone. A placement names the event by any id it answers to, and is read again each time; it isn't rewritten today either |
| `acceptTimeProposal` for a deadline | It makes nothing, as today. It stays in time |
| the overdue scan | It is calendar's, whole |

## Facts with one holder

| Fact | Holder |
|---|---|
| what happened, when, who took part, on what it rests | time |
| the date an event gives to what is counted from it | time (`dateGiven`) |
| the order of two events | time |
| the due date of a rule, a commitment or a lead | calendar, worked out at each read |
| whether a holiday or an office's hours were confirmed | calendar |
| what a flow's stages are, what stands in each, which is overdue | calendar |
| was a norm in force, for a flow's basis | `substrate/norms`, by its slot, now calendar's |

## Who uses it, and what each will use

| User | Moves to `substrate/calendar` | Stays |
|---|---|---|
| `substrate/obligations` | `dueDate`, `DueAsk`, `DueDate`, live deadlines | events |
| `substrate/norms` | `registerInForceResolver` | events |
| `substrate/money` | `readInstance` | events, timeline |
| `slice/action` | due dates, live deadlines, progressions | timeline |
| `slice/following` | `dueDate`, `expectedMeetings` | events, `importSourceRows` |
| `slice/plans`, `slice/filings` | due dates | the handle |
| `slice/projects`, `slice/understanding` | progressions | the handle, timeline |
| `app/plane`, `edge/words` | the start, items, two registrations; the codes | the rest |
| `substrate/` analysis, judgments, organisations; `intake/acquisition`; `slice/` case-preparation, contradiction, determinations, docket, escalation, export, steps; `ui/find` | nothing | all |

No cycle within the tier: calendar uses `entities`, `traverse` and `time`; norms, money and obligations use calendar.

## Order, and what isn't known

1. `substrate/time` offers the new reads. 2. `substrate/calendar` takes its files, moved nearly whole: seven files (127 KB) use the event tables in few places, `lateness.ts` and `scan.ts` most. 3. The nine users.

- Nine tables change owner, as in `kernel/authority`: the store has no promise for that where a copy already holds data.
- Test worlds of packages that count a due date must start calendar too.
- *Canon to reword:* the package entry, and one for the new package.

*For Bob:* nothing.

## The full assignment

Every one of the 178 exported items, by the section it stands in today, each in exactly one piece (checked by script: none missing, none doubled). Bytes.

| Section of today | Bytes | `substrate/time` | `substrate/calendar` |
|---|---|---|---|
| binding | 3,774 | 3,524 | 250 |
| the slots time declares | 8,015 | 4,572 | 3,443 |
| what time answers to a search | 3,999 | 3,099 | 900 |
| codes | 1,208 | 1,208 |  |
| dated facts | 5,421 | 5,421 |  |
| events | 22,766 | 22,766 |  |
| reading events | 6,168 | 6,168 |  |
| reads for the packages above | 8,889 | 8,439 | 450 |
| progressions | 15,786 |  | 15,786 |
| how often a stage was met late | 5,089 |  | 5,089 |
| due dates | 4,374 |  | 4,374 |
| local facts | 5,166 |  | 5,166 |
| a body's recurrence | 4,672 |  | 4,672 |
| what the assistant proposes | 4,747 | 4,747 |  |
| the overdue scan's output | 5,640 |  | 5,640 |
| **all** | 105,714 | 59,944 | 45,770 |

### `substrate/time`

- *binding (whole):* `TIME_PACKAGE`, `TIME_READINGS`, `Time`, `timeRebuild`, `TIME_WORK_KIND`, `TimeStart`, `RegistrationRefused`, `startTime`
- *the slots time declares:* `SlotClosed`, `Lane`, `TimelineAsk`, `TimelineItem`, `TimelineSource`, `SourceNameTaken`, `registerTimelineSource`, `HypothesisTest`, `registerHypothesisTest`, `FollowReader`, `registerFollowReader`
- *what time answers to a search (whole):* `TimeRecordType`, `TimeField`, `TimePart`
- *codes (whole):* `ArgumentsMalformed`, `TextMalformed`, `DateMalformed`, `PassageUnknown`, `EntityUnknown`, `EventUnknown`, `HypothesisCited`, `HypothesesUnreadable`, `NotAMember`, `NotAnAdministrator`
- *dated facts (whole):* `DatedFactKind`, `DatedFactId`, `DrawnFor`, `DatedFact`, `DocumentNotRequested`, `recordDatedFacts`, `markDatedFactsStale`, `datedFactsFor`
- *events (whole):* `EVENT_ID`, `EventId`, `EventKind`, `EventStatus`, `AttestationId`, `AttestedBy`, `Attestation`, `Role`, `ParticipantId`, `Participant`, `EventRelationKind`, `EventRelation`, `Event`, `VocabularyUnknown`, `PartUnknown`, `WhenStale`, `OrderSettled`, `SplitEmpty`, `Where`, `holdEvent`, `attest`, `CascadeLimit`, `CascadeReach`, `setWhere`, `chooseGoverning`, `setStatus`, `addParticipant`, `correctParticipant`, `mergeEvents`, `splitEvent`, `relateEvents`, `withdrawEventRelation`, `ActAliased`, `aliasAct`, `BodyNotFollowed`, `FollowsUnreadable`, `importSourceRows`
- *reading events (whole):* `readEvent`, `eventsFor`, `eventForAct`, `whoWasSent`, `statementsOf`, `Sequence`, `sequence`, `Timeline`, `timeline`
- *reads for the packages above (whole):* `eventOf`, `dateGiven`, `datedFactOf`, `eventDocuments`, `eventsListed`, `EventsConcerning`, `EventWindow`, `EVENTS_CONCERNING_MAX`, `eventsConcerning`, `eventIdsConcerning`, `eventsResting`, `eventsOutside`, `eventKinds`
- *what the assistant proposes (whole):* `TimeProposal`, `proposeToTime`, `openTimeProposals`, `ProposalUnknown`, `acceptTimeProposal`, `setAsideTimeProposal`
- *New promises, estimated bytes:* an event as the whole team sees it, and its band 450; the events linked to a body, one sight or the team's 450; the attestations and relations of an item, for lateness 450; the grade between two items of a chain 300; whether an event or document stands, and is seen by the team 300
- *Sum:* assigned 59,944 + opening 750 + imports 3,369 + written again 0 + new 1,950 = **66,013**

### `substrate/calendar`

- *the slots time declares:* `InForce`, `InForceResolver`, `registerInForceResolver`, `registerGoverningLines`, `LiveDeadline`, `LiveDeadlineSource`, `registerLiveDeadlines`
- *progressions (whole):* `ProgressionKey`, `StageHolds`, `StageRequired`, `StageTiming`, `Stage`, `DefinitionBasis`, `Definition`, `ProgressionUnknown`, `StagesMalformed`, `BasisMissing`, `VersionNotCurrent`, `declareProgression`, `readProgression`, `StageUndetermined`, `StageReading`, `Decision`, `Instance`, `StageUnknown`, `StageFull`, `DocumentNotInUse`, `placeInStage`, `dischargeStage`, `decideQuestion`, `readInstance`, `instancesFor`
- *how often a stage was met late (whole):* `LATE_STAGE`, `LateStageAsked`, `LateStageCount`, `LateStageCase`, `LateStageMeasure`, `lateStage`
- *due dates (whole):* `Venue`, `DueAsk`, `RuleUnknown`, `VenueUnknown`, `NothingOwed`, `DueDate`, `dueDate`, `proposeDeadline`
- *local facts (whole):* `LocalFactPath`, `LocalFactAct`, `LocalFact`, `FactUnknown`, `FactValueRefused`, `actOnLocalFact`, `localFact`, `DeadlinesRead`, `factsDue`, `RuleDue`, `rulesDue`
- *a body's recurrence (whole):* `RecurrenceId`, `Recurrence`, `RecurrenceMalformed`, `RecurrenceUnknown`, `holdRecurrence`, `withdrawRecurrence`, `MeetingSight`, `ExpectedMeetings`, `expectedMeetings`
- *the overdue scan's output (whole):* `OverduePosition`, `OverdueDerivation`, `OverdueRaised`, `overdueRaised`, `SuccessorOverdueCode`, `TIME_ITEMS`, `registerTimeItems`
- *Divided; the bytes that go here:* `TimeRecordType` 200, `TimeField` 250, `TimePart` 450, `startTime` 250, `TimeStart` 0, `eventsResting` 300, `eventKinds` 150
- *Written again here, for this piece's own part, bytes:* TIME_PACKAGE 234, TIME_READINGS 350, Time 184, timeRebuild 350, TimeStart 620, RegistrationRefused 197, startTime 650, SlotClosed 205, HypothesisTest, registerHypothesisTest 500, record types, fields and parts for a search 900, eventsResting 700
- *New promises, estimated bytes:* the kind `placed_in_stage` for traverse 250
- *Sum:* assigned 45,770 + opening 700 + imports 2,295 + written again 4,890 + new 250 = **53,905**
