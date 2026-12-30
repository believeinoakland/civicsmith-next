# Splitting `slice/plans`

*25 December 2026, with its contracts written, which are the two packages' now: [`slice-plans.ts`](../../../../packages/slice/plans/contract.ts) and [`slice-plan-replies.ts`](../../../../packages/slice/plan-replies/contract.ts). Measured on them. A second reader has read them, and they were mended by what he found.*

**In short.** Two packages, since what the design and the rulings ask would bring the one contract to some 105 KB bound to its code.
- `slice/plans`, **90 KB** bound: the plan, its matters, options and scenarios, what a reply changes in it, and how it is kept, read and closed.
- `slice/plan-replies`, **31 KB** bound, above it: what is proposed for a plan, and the runs a reply starts; with two reads that keep nothing, a plan's line of time and what the profile sets beside its legal options.
- Nothing is asked upward and there is no slot between them. The lower one knows nothing of the upper.
- **Worst cost:** eight functions beneath are written for the upper one (some 4.8 KB with their types), and one act, adopting, writes in both.

## The pieces

| Piece | Holds | Items of today | Assigned | Formatted | Bound | Source, a guess |
|---|---|---|---|---|---|---|
| `slice/plans` | plans, matters, options, scenarios; the consumer and its marks; notes; the page, the history; closing, expunging; the plan's own days and reminders | 113 | 66,640 | 87,733 | **89,984** | 275 KB |
| `slice/plan-replies` | the work for options, proposals and how they are taken up; what a reply starts, and the receipt; the Status after a reply; the timeline, and what stands beside legal options | 22 | 15,795 | 29,522 | **30,664** | 45 KB |

Bytes. One item of today is gone, `registerOpened`. The contract was 88,390 formatted, 90,755 bound, on `main` at `983acae9b`.

The lower one has two checkers, being over 75. The halves part at "scenarios": 53 KB before it with the head, 35 after. It stands at the line of 90 where a package is cut again: nothing is added to it without a cut first.

**The timeline and what stands beside legal options went above on the second reading,** which asked some 4 KB more of the lower one. Both only put together what `planWhole` and the packages beneath answer, keep nothing, and are read by no act beneath; so nothing new crosses but that `planWhole` takes the place of `optionWhole`. What closing freezes, where a plan stands, stays beneath.

## The lines looked at

| What goes out | The lower one then, bound | Cost | Verdict |
|---|---|---|---|
| Nothing | about 105 (worked out from the two papers, less the second head, binding, expunging and feeds, and what crosses) | | over the limit of 100 |
| **What is proposed, and what runs at a reply,** as the design names them | **90** | eight functions beneath, written for it | **drawn here** |
| What runs at a reply alone | about 94 | a run's request names what is proposed, so both halves would hold the kind of work | still over 90 |
| Scenarios | about 93, and proposals still in | marks, checks, items, the page and the closing copy all ask when a phase started: a slot upward | no clean line |
| Reviews, comments and reports | about 98, and proposals still in | a review settles marks and ends a day of the plan's own | held back |
| The reads: timeline, history, where it stands | about 94, and proposals still in | closing freezes where it stands, so the lower one would ask upward; the timeline alone asks nothing upward | the timeline goes with the second row |

All but the second row are estimates from the sections' sizes at the first drawing. Were the lower one cut again, it would be at the fifth row: comments and reports, above. That gives some 1.7 KB, so whoever adds more looks first for another line.

## What crosses

- **To `slice/plan-replies`:** the types `Plans`, `PlanId`, `ScenarioId`, `PhaseKey`, `PlansPage`, `PlanAt`, `OptionId`, `OptionShown`, `OptionProposal`, `OptionRefused`, `PlanUnknown`, `PlanClosed`, `AdoptedFrom` with `OptionUptake`; and `planAt`, `plansReached`, `repliesThatMarked`, `judgeOption`, `optionSeen`, `adoptInto`, `planWhole`, `adoptedProposal`.
- **Upward: nothing,** where the design expected a slot for the consumer's reach. The consumer marks, and marking needs nothing of the runs. What did was the Status after a reply, which offers to ask for options where no run was started: it goes above, and reads the marks beneath. And the text of an adopted proposal moves beneath in the commit that adopts it, so that expunging an option need not ask upward either.
- **What the eight must never do:** `plansReached` and what it names is never shown; `planAt` answers a hidden plan and none alike; `optionSeen` never says what is hidden; `adoptInto` waits for nothing, and takes the machine's mark from the proposal as it is held, never from the caller.
- **Acts that touch both:** `adoptOption` alone. It opens the transaction, `adoptInto` joins it, and the words above go in the same commit.

## Facts with one holder

By the design's numbers ([`plans-build.md`](../contracts/plans-build.md), §1 and §2).

| Fact | Holder |
|---|---|
| F1, may this call read this plan, and act | `slice/plans`: `planAt`, which asks `gate` |
| F2, what a plan names; F3, T2, one matter, and is it live; F4, how well it is borne out; F5, what was done about it | `slice/plans` |
| F6, T4, when a phase started; F7, T5, the plan's own days, and who is told; F8, T6, an option's date and its reminder | `slice/plans` |
| F9, which plans a reply reaches | `slice/plans`: `plansReached`, for the consumer, the follower and `beforeReply` |
| F10, may this member ask for options here | `slice/plan-replies`, by `planAt` |
| F11, what would refuse starting; T1, T3, a plan and an option | `slice/plans` |
| F12, whose words | each its own; a proposal's text passes to `slice/plans` as it is adopted |
| F13, is this the machine's, from which run | `slice/plan-replies` while it is held; from then on the option's origin |
| F14, T7, which marks stand | `slice/plans` |
| F15, what a member was shown | `slice/plans`: `PlanSeen` |
| T8, a run at a reply; T9, a proposal | `slice/plan-replies` |

## Who uses it, and what each will use

| User | Moves to `slice/plan-replies` | Stays |
|---|---|---|
| `slice/assistant` | `ReplyRuns`, `PLAN_WORK`, `proposeOption`, `optionProposals`, `planTimeline`, `legalBeside` | the plan as it is read |
| `slice/watches`, `slice/litigation-holds`, `intake/withholding` | a second feed and a second resting reader | `planReader`, `planMarkable`, the feed, `plansResting` |
| `slice/action-dates` | `replyFollower` | nothing |
| `edge/words` | the acts and refusals of proposals and of runs at a reply; `marked_after_reply` | the rest |
| `ui/find` | nothing | the kind `plan` |
| `app/plane` | its start, readings, `PLAN_WORK`, its items | the rest |

No cycle, by script over the contracts on `main` with every paper in their place: neither piece is in its own reach, and the upper one is not in the lower one's.

## Order

`slice/plans`, then `slice/plan-replies`, after `slice/escalation` and `slice/filings`. In how many pull requests, and by which worlds of tests: [`six-plans-contracts.md`](../port/owed/six-plans-contracts.md), "Owes".

**For Bob:** he is told of the cut in the viewer. No answer, refusal or screen changes by it.

---

# The full assignment

By script from the contract: 136 items, 134 exported, with `OpenRefused` and `ActRefused`, none missing.

## `slice/plans`

- **binding** (30; 11,014 bytes): `PLANS_PACKAGE`, `PLANS_READINGS`, `PLAN_ID`, `PlanId`, `MATTER_ID`, `MatterId`, `OPTION_ID`, `OptionId`, `SCENARIO_ID`, `ScenarioId`, `PlanState`, `PLAN_TYPES`, `PLAN_TEAM_TEXTS`, `ShortReader`, `Plans`, `PlansStart`, `PlansConsumer`, `startPlans`, `PLANS_PAGE_MAX`, `PlansPage`, `PLAN_MAX`, `PlanActId`, `Written`, `PlanUnknown`, `PlanClosed`, `PlanSeen`, `PlanMoved`, `ReasonMissing`, `OpenRefused`, `ActRefused`
- **matters** (11; 6,879): `MatterAsked`, `MatterNotLive`, `MatterPlanned`, `OutcomeUnknown`, `MattersMalformed`, `MatterRefused`, `MatterUnknown`, `MatterStands`, `MatterSupport`, `StandingOffer`, `MatterShown`
- **a plan as a whole** (7; 4,500): `openPlan`, `PlanChange`, `RhythmMalformed`, `PauseNotSo`, `OutcomeSays`, `changePlan`, `closePlan`
- **options** (25; 15,235): `OptionCategory`, `OptionAsked`, `TierNotForThis`, `RequirementMissing`, `OfferUnknown`, `OptionRefused`, `OptionUnknown`, `OptionStarted`, `Disposition`, `OptionDate`, `OptionOrigin`, `OptionSupport`, `OptionShown`, `writeOption`, `ReminderRefused`, `DateOnClock`, `decideOptions`, `remindMeOfOption`, `OptionNotChosen`, `OptionNotOutward`, `DocumentingNotBegun`, `StartRefused`, `beforeStartingOption`, `startOption`, `PlanMark`
- **scenarios** (14; 8,866): `PhaseKey`, `PhaseStart`, `PhaseAsked`, `PhaseMalformed`, `PhaseOptionNotChosen`, `ScenarioUnknown`, `layOutScenario`, `AsideNotSo`, `setScenarioAside`, `CheckpointUnknown`, `CheckpointNotDue`, `judgeCheckpoint`, `ScenarioShown`, `PlanCheck`
- **keeping it going** (9; 5,206): `Preparation`, `PreparationUnknown`, `prepareOption`, `takeUpItem`, `recordReview`, `commentOnPlan`, `saveReport`, `PlanNote`, `planNotes`
- **reading it** (8; 7,530): `WhereItStands`, `PlanListed`, `PlanShown`, `readPlan` (now `readActionPlan`), `plans`, `whereItStands`, `PlanAct`, `planHistory`
- **options proposed** (1; 870): `OptionProposal`
- **removing what may not be held** (1; 1,323): `expungeFromPlan`
- **what members are told** (4; 3,761): `PlanDueCode`, `OptionReminderCode`, `PlanMemberLeftCode`, `PLAN_ITEMS`
- **slots of others** (3; 1,456): `planReader`, `planMarkable`, `plansExpungedUnderHold`

## `slice/plan-replies`

- **binding** (1; 347 bytes): `InstructionsReader`
- **options proposed** (14; 8,684): `SupportUnknown`, `SupportIsHunch`, `PLAN_WORK`, `askForOptions`, `ReplyRunsOff`, `RunGoing`, `beforeReply`, `ReplyRun`, `startedByReply`, `proposeOption`, `OptionProposed`, `optionProposals`, `adoptOption`, `setOptionProposalAside`
- **reading it** (3; 2,480): `LegalBeside`, `PlanMoment`, `planTimeline`
- **what members are told** (1; 117): `PlanMarkedCode`
- **slots of others** (3; 4,167): `ReplyRuns`, `registerReplyRuns`, `replyFollower`

## Divided, or gone

- Divided: the words of `PLAN_ITEMS` on a reply that marked a plan are `PLAN_REPLIES_ITEMS`'; the proposals' half of `expungeFromPlan`, of the feed of removals and of what rests on documents are items of their own above; `ActRefused` stands in both, each its own.
- `OptionProposal` stands beneath, since the text of an adopted one is held there, and the upper one takes it from there.
- Gone: `registerOpened` (`gate` and `tellsOfSource` of `slice/project-stances`).
