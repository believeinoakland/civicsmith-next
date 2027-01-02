# The driver: what stands (branch claude/sm-b30-ai; read this, then docs/engineering/slices/port/owed/b30-driver.md)
All of item 1407's second landing, pushed: commits 1 to 3, their reading (a6f5032dc1, merged), 4 (the second look), 5 (the lines under the answer), 7 (the proof). Commit 6 is out by item 1412. Types green of all that rests on slice/assistant and edge/words after the merge; since then only test files came, whose packages' types are green.

## Next
- Commits 4, 5 and 7 are read (code-read-2.md). Two commits of that reader stand on claude/sm-b31-read-drive and are to be merged in: 1f34d3e27d and the one on slice/run-states after it.
- origin/main (b30453fe18) is 4 commits ahead and isn't taken in.
- Before the pull request: `canon merged --dry-run` wasn't run.

## To run, once, by the last reader
slice/answer-check, slice/assistant, slice/watches, slice/run-kinds, slice/run-web, found/ai-jobs, app/plane, edge/words (its bound.test.ts reads the new package's types and that `AnswerSearched` has words), ui/ai (test/declined.test.ts draws by test/drawn.ts now), ui/feed; and what unit 9's and the search's left.md list. After the reading's commits every file of slice/assistant but test/second-answer.test.ts is due, and ui/ai test/searched.test.ts.

Passed by `pnpm once`, on the code as it stands: slice/assistant test/second-answer. On the code before the second reading's commits: slice/assistant test/searching-further, second-look, whole-run and exchange; found/ai-jobs test/with-next; app/plane test/program-looks; ui/ai test/searched. Before the merge: slice/answer-check test/searched, slice/assistant test/given-out, app/plane test/tools.

## No case
- `unsearched`, and a question of unseen signs, in a whole run (the first has one in test/searching-bounds.test.ts).
- A paper lost while the second look goes on: `enters` and `lostSome` do there what they do in the first, which has one.
- A second message sent back for a fault, and a release between two stages.

## Needless runs
None. test/exchange.test.ts failed once on a fault of the code (`checkAnswer` was given a form without `suggests`), then passed.
