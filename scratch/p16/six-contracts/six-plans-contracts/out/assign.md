
## `slice/plans`

- **binding** (30; 11,014 bytes): `PLANS_PACKAGE`, `PLANS_READINGS`, `PLAN_ID`, `PlanId`, `MATTER_ID`, `MatterId`, `OPTION_ID`, `OptionId`, `SCENARIO_ID`, `ScenarioId`, `PlanState`, `PLAN_TYPES`, `PLAN_TEAM_TEXTS`, `ShortReader`, `Plans`, `PlansStart`, `PlansConsumer`, `startPlans`, `PLANS_PAGE_MAX`, `PlansPage`, `PLAN_MAX`, `PlanActId`, `Written`, `PlanUnknown`, `PlanClosed`, `PlanSeen`, `PlanMoved`, `ReasonMissing`, `OpenRefused`, `ActRefused`
- **matters** (11; 6,879): `MatterAsked`, `MatterNotLive`, `MatterPlanned`, `OutcomeUnknown`, `MattersMalformed`, `MatterRefused`, `MatterUnknown`, `MatterStands`, `MatterSupport`, `StandingOffer`, `MatterShown`
- **a plan as a whole** (7; 4,500): `openPlan`, `PlanChange`, `RhythmMalformed`, `PauseNotSo`, `OutcomeSays`, `changePlan`, `closePlan`
- **options** (25; 15,235): `OptionCategory`, `OptionAsked`, `TierNotForThis`, `RequirementMissing`, `OfferUnknown`, `OptionRefused`, `OptionUnknown`, `OptionStarted`, `Disposition`, `OptionDate`, `OptionOrigin`, `OptionSupport`, `OptionShown`, `writeOption`, `ReminderRefused`, `DateOnClock`, `decideOptions`, `remindMeOfOption`, `OptionNotChosen`, `OptionNotOutward`, `DocumentingNotBegun`, `StartRefused`, `beforeStartingOption`, `startOption`, `PlanMark`
- **scenarios** (14; 8,866): `PhaseKey`, `PhaseStart`, `PhaseAsked`, `PhaseMalformed`, `PhaseOptionNotChosen`, `ScenarioUnknown`, `layOutScenario`, `AsideNotSo`, `setScenarioAside`, `CheckpointUnknown`, `CheckpointNotDue`, `judgeCheckpoint`, `ScenarioShown`, `PlanCheck`
- **keeping it going** (9; 5,206): `Preparation`, `PreparationUnknown`, `prepareOption`, `takeUpItem`, `recordReview`, `commentOnPlan`, `saveReport`, `PlanNote`, `planNotes`
- **reading it** (11; 10,010): `WhereItStands`, `PlanListed`, `LegalBeside`, `PlanShown`, `readPlan` (now `readActionPlan`), `plans`, `whereItStands`, `PlanMoment`, `planTimeline`, `PlanAct`, `planHistory`
- **options proposed** (1; 870): `OptionProposal`
- **removing what may not be held** (1; 1,323): `expungeFromPlan`
- **what members are told** (4; 3,761): `PlanDueCode`, `OptionReminderCode`, `PlanMemberLeftCode`, `PLAN_ITEMS`
- **slots of others** (3; 1,456): `planReader`, `planMarkable`, `plansExpungedUnderHold`

## `slice/plan-replies`

- **binding** (1; 347 bytes): `InstructionsReader`
- **options proposed** (14; 8,684): `SupportUnknown`, `SupportIsHunch`, `PLAN_WORK`, `askForOptions`, `ReplyRunsOff`, `RunGoing`, `beforeReply`, `ReplyRun`, `startedByReply`, `proposeOption`, `OptionProposed`, `optionProposals`, `adoptOption`, `setOptionProposalAside`
- **what members are told** (1; 117): `PlanMarkedCode`
- **slots of others** (3; 4,167): `ReplyRuns`, `registerReplyRuns`, `replyFollower`
