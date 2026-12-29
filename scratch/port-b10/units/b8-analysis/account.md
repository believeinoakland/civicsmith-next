# For the blind reader of claude/sm-b8-analysis

**What it is.** A move, and two flaws mended. `substrate/analysis` (99,992 bytes) gives what is proposed in it to `substrate/analysis-proposals`, above it. Paper: p19/b8-assistant/paper.md, "The cut of substrate/analysis" and J5; canon 6gwj7y, g5dgnf, fzfabr; notices n58czv8kk, nwd92j0qk.

**Read first,** against the old contract (`git show origin/main:packages/substrate/analysis/contract.ts`): both contracts. Nothing should be lost, held twice, or told to more people.

**Where a move could have changed something:**
1. `src/proposals.ts` of the new package, `judged`: a recipe is judged through `judgeRecipe`, a finding through `sheetHeldAs`, which reads the workbook before the kind and the words are judged. The codes and their order are meant to be as before.
2. `takeUpInAnalysis` (`src/above.ts` of analysis): the hypothesis fence, judging, `open`, then the act and the mark in one transaction. Before, all this stood in `acceptProposalRun`.
3. Expunging. One pass was made two: the proposals' runs in phase 26, before analysis (27). What stands behind a proposal was noted in analysis' `behind`; it is now noted in the package's own, and followed by `standsBehind`. An id that is lost (an event's) is noted by each package for itself. No longer noted: whom a document was limited to, where only a proposal rests on it; `couldSee` asks it for calculations alone.
4. A calculation's sight in the new package is asked of the record (`heldAndVisible`), whose resolver analysis registers.
5. The pass that noted what stood behind rows written before notes were kept has no part for proposals: the new tables never held such a row.

**What is new:** `isFor` in `openAnalysisProposalsRun` (n58czv8kk: by the call's caller, no member's own among them); the column `project`, `projectOfRun`, `seesItsProject` (nwd92j0qk, as pull request 1096 does it in `substrate/money`).

**Tests.** The cases on proposals moved with git's history; parts of `citations`, `figures` and `resting` cases of analysis moved by hand into the new package's files. Their world is analysis' own test world, taken by a relative path (`test/workers/world.ts`), not copied.
