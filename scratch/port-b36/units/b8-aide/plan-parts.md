# What of plans was taken out of the assistant on claude/sm-b8-aide
All of it stands on `claude/sm-b8-assistant` (7feb300b0). Whoever lands slice/plan-replies puts it back from there: `git show 7feb300b0:<file>`.
Not brought at all: slice/plans, slice/plan-replies (both stay main's: contracts without code), substrate/obligations (`changeSeen`, `changeLimits`), ui/find (a plan can be marked), tools/world src/intake-fetch.ts, owed/six-plans.md, owed/six-plan-replies.md, packages/app/plane/src/planning.ts, and the words of plans in edge/words (acts from `open_plan` to `save_report`, items, refusals "// Plans.", `plans` and `plan-replies` in the refusals of one package, codes/slice-plans.ts, codes/slice-plan-replies.ts, facts, test/read.ts `matter_unknown: ["slice/plans", ...]`, say.test.ts `plan_day_due`, `option_reminder`, `plan_member_left`, unmet-types.ts). Those come with the merge of the plans' own branches.

## app/plane, the assistant's part
- src/tools.ts: imports of `optionProposals`, `planTimeline`, `proposeOption` (slice/plan-replies) and `plans`, `readActionPlan` (slice/plans); `planTimeline`, `plans`, `readActionPlan` in OF_THE_RECORD; the entry `[proposeOption, "propose_option", { op: optionProposals, args, same }]` after `proposeComparison`. With job J2: it needs `parts` and `ofProject` too.
- src/assisting.ts: imports of `askForOptions`, `PLAN_WORK`, `PlanReplies`, `registerReplyRuns`, `openPlan`, `Plans`, `planAt`, `planReader`, `saveReport`, `writeOption`, and `replyRuns` of slice/assistant; `PLAN_WORK` in WORK_TAKEN ("check"); `[writeOption, "states"]` and `[saveReport, "says"]` in DRAFTED; `openPlan` and `askForOptions` in OFFERED; `plans` in `Read`; the plan's branch in `requestConcerns` (project, and `seenBy` of its matters as `limitedTo`); `PLAN` in OF_A_PROJECT and the plan's branch of `workOf` in `knownIds`; `planReplies` in `Beneath`; `registerReplyRuns(given.planReplies, replyRuns(assistant))` in assistantReaders.
- src/compose.ts: `plans` in `read`; `planReplies` in what assistantReaders is given; `let assistantMade` with `assistantMade = assistant`, and `instructions: later(() => ... runInstructions(assistantMade))` in the start of slice/plan-replies; `plans` and `planReplies` in the feeds of removals. The start's `replies: null` becomes `replies: PLAN_WORK` (cast to `WorkTaken["kind"]`).
- src/holds.ts: `plans`, `planReplies` in HoldFeedsGiven and their two feeds.
- test/tools.test.ts: the case of `proposeOption` (its `args` by run, its `same` by run); the id of a plan as the example of `workOf`, now an action's.

## slice/assistant
- src/handed.ts: no `PLAN_WORK`; the kind is `AssistantStart.replies`, new. With `null`, `replyRuns` starts none and refuses `request_absent`. Nothing to put back.
- src/declare.ts: `slice-plan-replies` out of `dependsOn`, since only a type is taken. Stays out.
- package.json, test tsconfig: slice/plans dropped; slice/plan-replies stays for the type `ReplyRuns`.
- tests: `REPLY_WORK` of test/workers/world.ts (slice/understanding's `HYPOTHESIS_WORK`) stands in for `PLAN_WORK`. May stay.

## slice/restore
- test/workers/whole.ts: `[PLAN_REPLIES_PACKAGE, PLAN_REPLIES_READINGS]` in KEPT; its reference in tsconfig and package.json.
