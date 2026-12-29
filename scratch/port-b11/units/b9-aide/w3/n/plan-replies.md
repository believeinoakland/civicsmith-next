`slice/assistant` and its part of `app/plane` land (from `claude/sm-b9-aide`) without what the assistant does for plans. Whoever lands `slice/plan-replies`, with `slice/plans`, adds it in `app/plane` in the same pull request.

What to add, all of it written on `claude/sm-b8-assistant` at 7feb300b0 (`git show 7feb300b0:<file>`), file by file in `docs/engineering/slices/port/owed/six-assistant.md`, "Owed by others":

- `src/tools.ts`: `plans`, `readActionPlan` and `planTimeline`, now under the parts that need them in `LOOKS_OF` (`check` surely; `ask` and `investigate` have no room, so one of theirs would give way: measure first); and `proposeOption`, use `propose_option`, whose form is to be read for a project of its own, which `ofProject` then puts in.
- `src/assisting.ts`: `PLAN_WORK` as `check` among the work taken; `askForOptions` and `openPlan` among the acts offered; `states` of `writeOption` and `says` of `saveReport` among the fields; a plan in `requestConcerns` and `knownIds`; `registerReplyRuns` filled by `replyRuns`.
- `src/compose.ts`: `replies: PLAN_WORK` in place of `null`; `runInstructions`; `plans` and `planReplies` in what is read and in the feeds of removals.

Until then no member can have the assistant look for a plan's options, and a recorded reply starts no run.
