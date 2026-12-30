# To run (once, after the reader's findings are mended)
- pnpm check packages/slice/plan-replies packages/slice/plans packages/app/plane
  - `slice/plan-replies` `test/free-words.test.ts` passed after the first reader's mend. That of `slice/plans` passed before it; `src/expunge.ts`, `src/forgetting.ts` and `src/proposals.ts` changed since, so all of `slice/plans` is to run.
  - Changed and not yet run: plans `test/workers/options.cases.ts` (three answers of `adoptedProposal`, `AdoptedFrom` gains `at`, `left`); plan-replies `test/workers/world.ts` (work kernel of its own, `runs.ts`), so all of plan-replies.cases.ts.
- packages/edge/words: no new type of codes in either contract, so not needed.
Types passed: slice/plans, slice/plan-replies, app/plane (`pnpm typecheck` of each).
# Left undone
Nothing of the unit.
