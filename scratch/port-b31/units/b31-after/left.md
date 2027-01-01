# Left of item 1415
Everything is built and pushed on claude/sm-b31-after, the wider message and the words before the first search too (paper-wider.md). To come: a reader for that last commit, the suites once.

## For Arch
- The line told before any search: "A search will now be made for the member's question." (`AHEAD`, found/ai-jobs src/other-words.ts). Its text stands in test/words-ahead.test.ts there and in ai-answering-faults.md, section 3.
- Proposed, not built: usual looks 100 -> 140 and usual pages 150 -> 200 of `EXCHANGE_BOUNDS` (paper-wider.md, "At the worst").
- Open: whether the second asking should name the words that were searched already. It doesn't.

## To weigh, for the reader
- src/searching.ts `nearestOf`: three fillings of one message; the reader of pages keeps its 50 reads for all three.
- src/exchange.ts `prepares`: the first half, `wholeFor`, is gone through again from what is held once the words are there, so that a follow-up shares out its looks rightly.
- `fills`: the first ten of an AI's pages come with their neighbours too, so that 32,000 characters may hold few of them where pages are long.
- src/desk.ts `told`: only a declined asking goes on.

## To run, once, when it has been read
pnpm check packages/substrate/time packages/found/ai-jobs packages/slice/answer-check packages/slice/run-kinds packages/slice/assistant packages/edge/words packages/ui/ai
app/plane changed in src/compose.ts alone (d): its types have passed, and ci runs its suite.
Changed old files of slice/assistant not run yet: follow-up, second-look, and all that use test/workers/on-record.ts (also-beside, follow-up-lines, held-back, paper-days, second-answer).
Passed by `pnpm once` on the last commit: found/ai-jobs words-ahead; slice/assistant words-ahead, words-ahead-search, whole-run. Types of both packages have passed there; no other package's types rest on what changed but by `otherWords`, which only allows more.

## For Bob
pr-a.md, pr-b.md, pr-f.md, and paper-a.md "For Bob, not built".
