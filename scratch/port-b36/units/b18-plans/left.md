# To run (once, after the reader's findings are mended)
- pnpm check packages/slice/plan-replies packages/slice/plans packages/app/plane
  - `test/free-words.test.ts` of both packages passed after the second reader's mend; that of plan-replies again after the third's, which changed one condition in plans' `src/forgetting.ts` (types passed, its test file not run again). All else of `slice/plans` is to run, its consumer too (`src/consumer.ts`, `expunge.ts`, `forgetting.ts`, `proposals.ts` changed).
  - Changed and not yet run: plans `test/workers/options.cases.ts` (three answers of `adoptedProposal`, `AdoptedFrom` gains `at`, `left`); plan-replies `test/workers/world.ts` (work kernel of its own, `runs.ts`), `src/expunge.ts`, and the case "what a proposal states goes for good", so all of plan-replies.cases.ts.
- packages/edge/words: no new type of codes in either contract, so not needed.
Types passed: slice/plans, slice/plan-replies after the last mend; app/plane before it (no type of a contract changed since).
# Left undone
Nothing of the unit.
