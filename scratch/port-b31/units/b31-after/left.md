# Left of item 1415
Everything is built, read and pushed on claude/sm-b31-after, with claude/sm-b31-eight in it (taken in without a merge commit: nothing of the two clashed). Read: code-read.md, code-read-wider.md. To come: the suites, once.

## For Arch, neither stands against merging
- **An AI that takes less than some 35,000 tokens** ends a full message with "too long" (ruling 30).

## With the next change of src/exchange.ts
- Nothing: the comment in `prepares` is mended (93b2023e28).

## To run, once (suites.txt)
pnpm check packages/substrate/time packages/found/ai-jobs packages/slice/answer-check packages/slice/run-kinds packages/slice/assistant packages/edge/words packages/ui/ai packages/fleet/agent
app/plane changed in src/compose.ts alone (d): its types have passed, and ci runs its suite.
- Passed by `pnpm once` on the code as it stands now: found/ai-jobs words-searched; slice/assistant places-ahead, words-searched. Types of fleet/agent, found/ai-jobs and slice/assistant too.
- Changed old files not run on it: fleet/agent exchange; slice/assistant follow-up, follow-up-search, second-look, whole-run, words-ahead-search, and all that use test/workers/on-record.ts (also-beside, follow-up-lines, held-back, paper-days, second-answer). Unchanged, over changed code: exchange, searching, searching-bounds, searching-further, words-ahead; found/ai-jobs other-words, follow-up, words-ahead. All were walked through by hand, and each expected value holds.

## For Bob
pr-a.md, pr-b.md, pr-f.md, and paper-a.md "For Bob, not built".
