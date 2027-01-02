# br-8a: left (27 December 2026)
Code and tests are written; claude/br-8a is pushed, with claude/br-3b3 as of df546d269 merged in. No pull request: 3b-3 lands first.
1. When claude/br-3b3 is on main: merge origin/main, then `pnpm check packages/slice/action-keeping packages/slice/action packages/edge/words packages/app/plane packages/slice/action-dates`.
   Last whole run (load 18): 2 cases of 88 failed with "Durable Object storage operation exceeded timeout" (first case of claims, first of carrying); both files passed alone before and after. The rest passed.
   app/plane and slice/action-dates: typecheck only, their suites were NOT run.
2. edge/words test/bound.test.ts still fails in two tests, by 3b-3's codes alone: DeterminationsSought not_stated, ComparisonShown below_benchmark, NoStatement, QuestionForm; and in test/read.ts `slice/determinations` under not_an_office's neighbour list and `question_not_open`. To mend on claude/br-3b3. (NoStatement's code no_statement has its sentence in refusals.ts from here: only the list in test/read.ts is wanting.)
3. slice/determinations: `statementOf`'s refusal carries facts (`reason`) that its type doesn't have; slice/action casts it. Its Outcome wants `OffendingItems` as third part.
4. Nobody but the writer has read this unit.
