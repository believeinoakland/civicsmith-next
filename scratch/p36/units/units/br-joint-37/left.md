# Joint 37: the plan screen and wizards (1262, 1263), the claim out of the actions (1270), every day of an act (1268)
Branch claude/br-joint-37, worktree /home/user/br-joint-37, pushed at f2cb48f76 (30 December, Port #36's builder). In it: claude/br-claim-out 1a1c8179b, origin/main 8d38fa494 (it adds nothing to the tree), claude/br-every-day 589720121. Whole typecheck, biome on the 176 changed files and package-keys (23 lists) pass. **No test was run.**

## The join
- **Nothing was settled by hand:** both merges were clean. The lines that 1268 adds over br-claim-out are exactly those it adds over main (compared).
- Both sides change two files alone: edge/words src/words/screens.ts (one sentence, `screen.matter.overridden-then`) and ui/matter test/matter.test.ts (one title). 1268's change of ui/matter src/making.ts stands beside the plan screen, which doesn't use it.
- No name that 1270 took out is used by anything (searched). action-answers.md names some still, in its text of before and of the bridge.
- Cases read line by line against the joined code: the new and changed ones of 1268, and of 1270 in slice/action (relied, stating, carrying, changing, above), action-keeping, action-dates, escalation, filings, counsel-packets, ui/action. Those that rest on determinations, success records or norm answers have an act of one day and a rule that nothing overrides, for which 1268 changes no answer. Older cases with an override or a repeal of a portion (norm-answers passed-over, determinations standing, action-dates dates) hold too: the overrides had ended by the act's day, and a clock's portion doesn't go by norm-answers. No mend.
- The wizards' and the plan screen's cases weren't read again: nothing that joined touches what they rest on.

## Taken in since (30 December, 07:15 UTC): head a54b1916c
origin/main 1fe6bacbe (1305, 1306), claude/br-every-day 8ed4f676c, claude/br-record-team dd56874b8; all merges clean; whole typecheck, biome on 199 files, 26 key lists pass.
- 3c93c3866 and 52455e377 read (the fifth reading of 1268): nothing serious. **8ed4f676c is this builder's own mend and is read by the coordinator:** `turnsOf` goes by `portionRelation`; `isUndated` knows of a decision relied on.
- dd56874b8 (one line of kernel/CONTRACTS.md) and 68fc5dd01 read: right.
- Doubt, left: a norm that incorporates two others, by a relation that counts to the one and by one that doesn't to the asked one, still leads to it, for `bindsWithout` can't leave out a relation.

## The ONE list of runs, lowest first
`node /tmp/claude-0/s/970101132441/scratchpad/p18/runs/run-br-joint-37-run.mjs` (`plan` prints the order and runs nothing; state and output in runs/). First every file below by `pnpm -w once`, then, only when all pass, one `pnpm check` for each package. Two suites at once only where neither rests on the other. It stops at the first failure.

| Package | Files by `once` first |
|---|---|
| kernel/instance | claimed-team |
| kernel/members | founding-act |
| slice/norm-answers | ended, imposed, between, moved |
| slice/determinations | between, parts |
| slice/success-records | ended, between, parts |
| slice/action-keeping | claims |
| slice/action | relied, stating, carrying, changing, above |
| slice/litigation-holds | (its test world alone changed) |
| slice/action-dates | proposed, readers |
| slice/escalation | attaching, stages |
| slice/filings | given |
| slice/plans, slice/plan-replies, slice/counsel-packets | |
| ui/assets, edge/words | |
| ui/wizards | recording, wizards |
| ui/action | whose |
| ui/matter | plan-kept, plan-laid, plan, matter |
| ui/projects | projects |
| ui/settings, ui/home, ui/interface | |
| app/plane | library, claimed-team, program, assistant (where a digest differs, library prints the row for src/library.ts) |

**Left to ci:** ui/shell and dist/bundler (CHECK_HOST), and every package that only rests on these and isn't changed (slice/breach-effects, slice/case-checks and others).

## Files that joint 36 (claude/br-joint-36, 7fa55997c) changes too
docs/engineering/slices/port/ui-drawings.md; packages/app/plane/src/compose.ts; packages/edge/words/src/words/items.ts, refusals.ts, screens.ts; packages/slice/action-dates/test/workers/world.ts; packages/slice/litigation-holds/test/workers/world.ts; pnpm-lock.yaml. A trial merge (git merge-tree, nothing written to either branch) is clean, and in it nothing uses a name that 1270 took out; it wasn't typechecked.
Packages both change, in different files: slice/success-records (36: act-told.ts, for-cases.ts, contract; here: rests.ts), and by their test worlds slice/filings, plans, plan-replies, counsel-packets, escalation. If the two land close together, whichever is second runs these after taking the first in, so that they run once on the joined code.

## After the merge
- Close ids-final.txt: the 18 of 1270, nhqchj493 and naabq7n28, all open on 30 December. nrt61pq9r isn't open any more. n8a0z9sch and n3a1at4cm: ../br-claim-out/ids-note.md.
- Stay open: n98e54kzd and nh6e832yy (Port B; ../br-every-day/left.md).
- Canon (Arch): body.md, "For the canon"; then `canon package-keys packages/ui/matter`.

## Where it stands (30 December, about 07:45 UTC)
- Head 7d6bdf434, with origin/main 358fb4b6a (1308). Whole typecheck and 26 key lists pass on it. No pull request is open.
- Read by nobody but the builder: commit "the case of a law of the list stands on a law in force for some months alone" (between.cases.ts), and the merges.
- The runner goes on by itself (state.json and progress.txt in runs/). If it says stopped, find the cause, mend, start it again: it goes on from there. Don't pause it with a signal: its checks end with it.
- When it says ended: put the count of avoidable runs in body.md where RUNS stands, open the pull request, unsubscribe.
- ids-final.txt has 26 ids: n98e54kzd is met whole with 1308, and five contract notices on inForceTurns and portionRelation are done here.
- Avoidable runs so far: 1. slice/norm-answers test/between.test.ts ran twice, since a new case had a policy override a statute, which record_policy_override refuses (not_a_policy); five readings, the builder's too, missed it. Besides, two checks (slice/success-records, ui/assets) were cut off at 07:36 by the builder's pause of the runner and began anew at 07:42; the log ends in the type checks, so no test file is known to have begun.
