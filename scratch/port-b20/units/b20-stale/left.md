# Left

Built whole at 6e7149b77a, and mended by the first reader at 067089cdb7. F1 as the paper has it (events and lines) is not built, and is needless; what it was for came about by payments said to be one, and is mended (pr.md, ruling 7).

## To run (once, by the reader, after the findings are mended)

`pnpm check packages/substrate/obligation-forms packages/substrate/obligations packages/substrate/analysis packages/slice/question-reading packages/edge/words`
(edge/words for the new type `EvidenceAgain`, which has no codes.) app/plane and slice/case-checks by ci: `compose.ts` gives one argument more, and `calculationForCase` answers as before.

`packages/substrate/analysis/test/stale-now.test.ts` passed on the reader's commit. `packages/substrate/obligations/test/asked-anew.test.ts` passed before that commit changed `transitions.ts`, so it runs again with its package. Types pass on the reader's commit in analysis and obligations with all beneath them, and before it in obligation-forms, obligations, analysis, question-reading and app/plane.
Biome passes. No needless run.
