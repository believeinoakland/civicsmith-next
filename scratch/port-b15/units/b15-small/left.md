# claude/sm-b15-small: what is left (30 December 2026). NOT finished: one test fails
Pushed at bbad64f32 (origin/main of 29 December merged in). pr.md and ids.txt are written as if it were finished.

**Ran, once, by `pnpm check` of four packages** (whole output: /home/user/sm-b15-small/.turbo/check-1798588572328.log): substrate/money, substrate/obligations and edge/words passed. **slice/question-reading failed** on the one new case in test/workers/conditions.cases.ts, "an occurrence of a duty with limits is graded by the amounts...": the letter of the bound `trigger` is `null`, "C" was expected.

**The cause isn't found.** Don't run it again on the same code. To look at, by reading:
- what `textEarns(trigger.passages, "trigger", ...)` gives for this event without any amounts: if `passageEarns` of the minutes is null in this world, the expectation is wrong and not the code;
- `amountsEarn` in src/earns.ts: whether an amount or the limit is left out (`documentLimit` asks `targetLimit` of a made-up content target with an empty address), or `gradeOf(capturing, ...)` gives no letter for the ledger or the law.
The assertion before it, that the leg's `through` has the minutes, the ledger and the law, comes earlier in the case, and the failure is of a 'C'; so the documents were probably taken in, which speaks against the second.

**Else to do:** nobody has read this branch but its writer. ncv9240en, n2v7y3qkg, nycrmckbx, n79p8hn5c and nnedanx55 stand open on these packages too and were not part of the job.
