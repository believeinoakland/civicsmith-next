# The driver: what stands and what is next (branch claude/sm-b30-ai; read this, then docs/engineering/slices/port/owed/b30-driver.md)
Stands, pushed: commit 1 (slice/run-states), unit 9's reader merged in, commit 2 (`searched`, answer-check), commit 3 (the driver, one message). Types of all that rests on slice/assistant, slice/answer-check and found/ai-jobs: green on the head.

## To run, once, by the last reader
slice/answer-check, slice/assistant, slice/watches, slice/run-kinds, slice/run-web, found/ai-jobs, app/plane, edge/words (its bound.test.ts reads the new package's types), ui/ai, ui/feed; and what unit 9's and the search's left.md list.
Passed by `pnpm once`: slice/answer-check test/searched.test.ts; slice/assistant test/exchange.test.ts.
Before the pull request: `canon package-keys --check` fails for slice/run-states until Arch has made its entry (text in pr.md); `canon merged --dry-run` wasn't run.

## Next: commit 4, the second look (slice/assistant src/exchange.ts)
- In `exchanged`, where the exchange ended with `answers` "some" or "none": come `sent_back` with a stage more in `Exchange`, not `done`. Stages: `words` (the job `otherWords` with `notAnswered`, one message), then `search` in `prepares`, then `more` (`answerFromRecord` with `before` = the first round's whole result, its papers handed in too, with no page where they have no new one).
- `jobOf` and `standsNow` go by the stage; `messageOf` and `prepares` then need nothing else. `tellsVersion` writes each version by itself.
- New pages: those that the new words bring, and those found before that didn't fit; never one that was read. Keep `Searched.found` for that in `Exchange`: today only its count is kept (`looked`).
- The second search has what is left of the looks (100 usual, the first takes up to 91, or 126 where a small scope was read first and didn't fit). Words of the AI's go into `looked.words` with `byAi: true`. No new page: end with the first result.
- `resultOf` looks for a sentence's page in `kept.papers`; with two rounds it needs both rounds' papers.
- paper.md §9 on a bound: what stood before stays as `result`.

## Then commit 5 (edge/words, ui/ai conversation.ts) and 7 (the proof)
- The lines: b29-drive/paper-read.md §6 "After both", and every field of `notRead`. With any of them never "everything was read". Move `AnswerSearched` from unmet-types.ts to words.
- No case yet for: a pair (a sentence with the next one) in a whole run, and `withNext` by itself; a bound met while searching, and after one reply; `declined` after one reply; an expunging in the middle; a stop in the middle of the search (a use left `asked`); nobody asked; large mode (pages not read, `isMore`, `isCut`, `unsearched`); a refused search; what `runProgress` and `answerTaken` give a member who lost a paper; `browse` in app/plane with parts [] and the documents that it names.

## Needless runs
None. test/exchange.test.ts failed once on a fault of the code (`checkAnswer` was given a form without `suggests`), then passed.
