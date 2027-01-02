# Account: six-plans-contracts (paper alone)

**Done.** The contract of `slice/plans` is on paper, cut in two; branch claude/six-plans-contracts, two commits, not pushed. Four files under docs/engineering/slices/: splits/contracts/slice-plans.ts and slice-plan-replies.ts, splits/plans.md (the cut, with the full assignment), port/owed/six-plans-contracts.md. Nothing under packages/; no test, check or measurement added. Source: packages/slice/plans/contract.ts at 983acae9b (unchanged on main since).

**Sizes, formatted / bound:** main 88,390 / 90,755; `slice/plans` 87,437 / 89,748 (two checkers, halves at "scenarios"); `slice/plan-replies` 25,651 / 26,702. Uncut it would be some 101,000 bound (worked out, not built). Nothing goes into the lower one without a cut first.

**How it was made.** By scripts in the scratch folder (make.mjs with lower.mjs and upper.mjs; run.sh, bind.mjs, tsc.sh). Of 136 items 61 are word for word, 13 lose only a citation given again beside them, 61 are changed, 1 is gone, none missing; 27 new. Type-checked in a scratch copy with all papers on main, that of `slice/escalation` (PR 659, since merged unchanged), the package's test of types with its imports divided, `slice/assistant`'s contract with the new import, and every slot it fills. No error in either paper.

**Changed items, by reason** (users: none has code; `slice/assistant` alone imports one, `ReplyRuns`):
- C1 `PlanChange`, `changePlan`, `MatterShown`, new `NotItsDetermination`. C2 `startPlans`, `MATTER_ID`, `planReader`, new `plansResting`, `mattersOutside`, `proposalsResting`. C3 `PhaseStart` and the head's rule. C4, C5 `OptionAsked`, `OptionDate`, `OptionShown`, `OptionRefused`, `writeOption`, `ReminderRefused`, `PhaseAsked`, `layOutScenario`, `WhereItStands`, `MatterStands`, new `OptionDateUnknown`, `OptionTo`. C6 `PlanMark`, `decideOptions`, `recordReview` (now takes `seen`), `PlanSeen`, `PlanShown`. C8 `readActionPlan`. C9 `PlansConsumer`, new `plansRebuild`. C10 `ReplyRun`. C11, C15 `remindMeOfOption`, `PLAN_ITEMS`. C12 `PhaseOptionNotChosen`. C13 `OptionOrigin`, new `OptionUptake`. C14 and item 598 (b) `MatterStands`, `MatterSupport`, `StandingOffer`, `MatterShown`, `WhereItStands`, `PlanMoment`. C16 `expungeFromPlan`, `plansExpungedUnderHold`. C17 `MatterPlanned`, `MattersMalformed`, `CheckpointNotDue`, `planTimeline`, `optionProposals`, `adoptOption`, `startedByReply`.
- Assistant's C3: `ReplyRuns.start`. Handles and names of other packages: `PlansStart`, `ShortReader`, `DateOnClock`, `beforeStartingOption`, `startOption`, `closePlan`, `planMarkable`, `replyFollower`, `registerReplyRuns`, `beforeReply`. Item 556: `PLANS_PACKAGE`. Refusals: `PhaseMalformed`, `DateOnClock`. Words gone: `Written`, `OptionProposed`.
- New for the upper package: `PlanAt`, `planAt`, `plansReached`, `repliesThatMarked`, `judgeOption`, `optionSeen`, `AdoptedFrom`, `adoptInto`, `optionWhole`, `adoptedProposal`. In it: its package, readings, handle, start, `ActRefused`, `expungeOptionProposal`, `PLAN_REPLIES_ITEMS`, `proposalsExpungedUnderHold`.
- Gone: `registerOpened` (`gate` and `tellsOfSource` of `slice/project-stances`).

**Notices met on paper, closed by the code:** nemag8xpe, n4tscx3jk, np8r8egk5, nxm14zc0f, n2t9pdhcp, ntyfccyqs, n81m164bb, n8r7adkta. No other is open on the package.

**Decided, each with its tradeoff:**
- No slot from the lower package to the upper, against the design's sketch: the Status after a reply goes above, and an adopted proposal's text passes beneath in the adopting commit. Tradeoff: eight functions beneath are written for the upper one.
- A cure by a determination the call can't see is as none, as `slice/determinations` has it, not `undetermined` as the design had. Tradeoff: two members read one matter differently, and neither is told why.
- What is wanted of a matter isn't searched, since a search shows a hit to everybody who sees the plan. Tradeoff: found on the page alone.
- That a determination judged the same act as a question is the member's word; nothing compares them. Tradeoff: a wrong one can be named, and is mended by taking the matter off.
- A review over a plan that moved is kept, and settles no mark. Tradeoff: the marks wait for the next.
- A proposal set aside doesn't leave with a team's copy, as on main. Tradeoff: a copy put back doesn't show it.
- A phase with neither checkpoint nor option is over the day it starts. Tradeoff: it holds nothing back.
- `ShortReader` is a promise, so an accepted finding can be read. Tradeoff: a matter's support can't be asked within a transaction, and nothing needs it there.
- `fileFor` of `slice/docket` isn't used: a plan files nothing. Tradeoff: an outcome goes on a docket by a separate act.

**"To be settled before code":** all settled on the page. One rests on reading alone: that the root can make `ShortReader` from `strengthOf`, `FindingPublished` and `importedDocument` with `againstBar` was read off their contracts, not type-checked.

**For Bob.** (1) C3 is asked already, `qc5c2wp2h`, unanswered; the paper follows option 1, and the page says which lines go otherwise. (2) The cut, for whoever lands this to raise on `sjx0qb`: context, options, costs and the one chosen are on the page under "For Bob", ending "Do you agree, Bob?". I raised nothing and folded nothing.

**For whoever goes on.** The papers this one rests on (654, 662, 659) are all merged, and `slice/escalation`'s merged as I read it. `splits/ORDER.md` and `splits/README.md` are the coordinator's; the lines are on the page.
