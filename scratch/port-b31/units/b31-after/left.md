# Left of item 1415
The first trial's part is built, read and pushed on claude/sm-b31-after, with claude/sm-b31-eight in it (taken in without a merge commit: nothing of the two clashed). Read: code-read.md, code-read-wider.md. On top of it, built and pushed but not read yet: what the second trial showed, (a) to (d) (cd3ff1a65a, 111eb9ce38, 0a80d955c7, 7e7799acf9; rulings 44 to 49; drawn in ../b31-second/paper-code.md). (e) to (g) are drawn by somebody else. To come: a reader for these, then the suites, once.

## For Arch, neither stands against merging
- **An AI that takes less than some 35,000 tokens** ends a full message with "too long" (ruling 30).

## With the next change of src/exchange.ts
- Nothing: the comment in `prepares` is mended (93b2023e28).

## To run, once (suites.txt)
pnpm check packages/substrate/time packages/found/ai-jobs packages/slice/answer-check packages/slice/run-kinds packages/slice/assistant packages/edge/words packages/ui/ai packages/fleet/agent
app/plane changed in src/compose.ts alone (d): its types have passed, and ci runs its suite.
- Passed by `pnpm once` on the code as it stands now: found/ai-jobs words-searched; slice/assistant places-ahead, words-searched. Types of fleet/agent, found/ai-jobs and slice/assistant too.
- Passed by `pnpm once` on the last code of (a) to (d) that each rests on: found/ai-jobs differ-sets; slice/assistant papers-own; ui/ai which-differ (before (d)), around-once. Passed in an earlier commit and to run again with their suites: slice/answer-check several-papers; slice/assistant several-papers, next-shown; ui/ai several-papers, next-shown. Types of found/ai-jobs, slice/answer-check, slice/assistant, edge/words and ui/ai too.
- Changed old files of (a) to (d) not run on it, walked through by hand: found/ai-jobs from-record, also-beside; slice/answer-check notes-left, searched; slice/assistant exchange, second-look; ui/ai searched.
- Changed old files not run on it: fleet/agent exchange; slice/assistant follow-up, follow-up-search, second-look, whole-run, words-ahead-search, and all that use test/workers/on-record.ts (also-beside, follow-up-lines, held-back, paper-days, second-answer). Unchanged, over changed code: exchange, searching, searching-bounds, searching-further, words-ahead; found/ai-jobs other-words, follow-up, words-ahead. All were walked through by hand, and each expected value holds.

## For Bob
pr-a.md, pr-b.md, pr-f.md, and paper-a.md "For Bob, not built".
