# Left

Built whole at 6e7149b77a, but for F1, which the code shows to be needless (pr.md; `f1.patch` holds the lines).

## To run (once, by the reader, after the findings are mended)

`pnpm check packages/substrate/obligation-forms packages/substrate/obligations packages/substrate/analysis packages/slice/question-reading packages/edge/words`
(edge/words for the new type `EvidenceAgain`, which has no codes.) app/plane and slice/case-checks by ci: `compose.ts` gives one argument more, and `calculationForCase` answers as before.

Run already and passed, once each: `packages/substrate/obligations/test/asked-anew.test.ts`, `packages/substrate/analysis/test/stale-now.test.ts`. Types pass in obligation-forms, obligations, analysis, question-reading and app/plane.
Biome passes. No needless run.
