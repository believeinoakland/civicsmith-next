fg-calc-case: done and committed as dc7119121 on claude/fg-calc-case (worktree /home/user/fg-calc-case). Not pushed, no pull request.
It starts at claude/fg-calc efcfb1368 (PR 728, open). Landing waits for 728.

BEFORE LANDING
- 728's ci is red, and so is `pnpm check packages/edge/words` here, by one failure of that branch and none of this unit's: "substrate/analysis EvaluationSettings: start, end" (`namedBy`) has no words and no listing in edge/words test/read.ts or unmet-types.ts. I left it to claude/fg-calc, whose worktree held uncommitted work at 17:51 UTC; the files I saw changed there didn't include edge/words. Its contract changes there don't touch what I use.
- Then merge claude/fg-calc in and origin/main (32 commits ahead at 17:55 UTC), run `pnpm check packages/edge/words`, push.

DONE
- slice/case-facts: `method` is any of `methodVersions`; a table's field may say `role`, one field at most (the engine refuses two); a step has `leftOut`, counted by why; the settings have `weekBegins` and `fiscalYears`, which `evaluationOptions` gives to the engine. All are left out where not used, so an older case has the same bytes, shape and key.
- slice/case-document: `versionNotHeld` goes by `methodVersions`; the page prints the week's first day, the fiscal years and the rows left out.
- tool/case-checker: `CHECKER_VERSIONS.calculations` is `methodVersions`; the specification tells of both versions, the two settings, `role` and `leftOut`.
- edge/words: file_missing (two places) sends the reader to the docket; the ground no longer used is gone.
- slice/publication, not named by the task: two lines in src/words.ts. Its table of a case's texts doesn't compile without `fiscalYears[].body` (true, as an office is) and `.start` (false).

CHECKS
- Run on the five changed packages: all passed but two tests. edge/words is as said above. The other, in slice/case-document, used bio-calc/2 as its version not held; it now uses bio-calc/9, and that package passes whole.
- Typecheck of every package that depends on the three passes; biome is clean; the three key lists are current.
- New tests: one in slice/case-facts, one in tool/case-checker, as asked.

CONTRACT CHANGES (`canon merged --dry-run`)
- slice/case-facts: `FiscalYearRead` new; `CalculationSettings`, `CalculationStep` (used by edge/words, case-document, case-judging); `evaluationOptions`, comment alone.
- slice/case-document: `PreviousEdition.deletedBy.ground` is `court_order` alone (edge/words, case-judging, import, publication: all compile); `FixedLabel`, `FixedWordKey`.
- tool/case-checker: `CaseCheck`, comment alone (import).
- Must act: slice/case-preparation (state the two settings) and slice/case-judging (`calculation_incomplete` looks for them). The merge raises those two notices and no other.

NOTICES TAKEN, to close with `canon notices-done <ids> --by <number>`
- nacsc5zn1 (t5w5rx: asks nothing of the code), npm2gc6pc, nb51t1spd (case-document); nq2hqr0zk, ncj63tqkg (case-checker). slice/case-facts had none.

FLAW RAISED: found/civil-time (8tsvch) `fiscalPeriod`. Where the active profiles disagree on a body's own fiscal year, it answers with every body's, not undetermined (0qst79). Shown by a run on two combined profiles. `evaluationOptions` already passes such a body on as withheld, which has no effect until the flaw is mended and no test here covers.

DECISIONS, each with its tradeoff
- No version of the checker, the checks or the format moves: version 1 of the checks and the format is open until a first case is signed (zsn27p), and I treated the checker's the same way. Its own comment says it is raised by every change that could change an answer, so whoever disagrees moves `CheckerVersion`.
- The new fields are left out and not `null`, unlike the format's other fields; the specification says so. That keeps older cases byte for byte.
- `namedBy` of a fiscal year isn't stated: a run gave the same result either way. A reader isn't told by which year it is named.
- A sentence of a case can't rest on the count of rows left out: it is printed under its step, as each step's rows set aside are, and only their total is evidence.
- For the form of a profile's `week_start` and `fiscal_year`, which no contract states, I read the profiles' data through `get` and `combine` of found/jurisdictions. I opened no code of that package, but a grep for week and fiscal printed some lines of found/civil-time's and found/calc's src/periods.ts, and I read fg-calc's diff.

NAMES: as given; new are `weekBegins`, `fiscalYears`, `FiscalYearRead`, `leftOut`.
QUESTIONS FOR BOB: none.
