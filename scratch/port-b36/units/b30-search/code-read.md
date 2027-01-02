# The code of claude/sm-b30-search, read by its first reader (1 January 2027)

**SOUND after the reader's commit.** Before it, four faults stood against merging (1 to 4 below).

## The five questions
1. **Nothing changes for today's runs, searches, estimates or pages.** `nextStep` without `way`, `instructionsFor` (same text put together) and `PART_BOUNDS` are as before; `exchangeTold` and `EXCHANGE_BOUNDS` are in no digest, so the gate's pinned version stands. No order of today has `answer: null`: slice/assistant's `orderOf` always gives a form, and transcriptions go another way (`OneAsk`). slice/find src/search.ts:128 is right for every asker: `passages` is always a lane of the level `content`, so the level is whole only if `passages` was looked in whole; then it was searched and `asks` is true, and `tallyFor` gives a tally. `tally === null` with the other conditions true can't happen without `tally: false`, on a later page either. Readers of `tally` in ui/find (find-results.ts:581), ui/settings (bias-writing.ts:393) and slice/standing ask without `tally: false`; Port's packages take only `TeamText` from slice/find.
2. **It could say that everything went in where it hadn't.** Mended: 1, 2, 3, 6.
3. **It asks only through `Looks`.** All that it gives comes from those answers; a paper whose reading is refused as unknown is no longer named. Titles come from `browse` and from the documents a search names. It logs nothing.
4. **It ends.** Spending: 1 listing, at most 40 searches and 50 readings of at most 3 pages (so at most 150 pages); mended: 4. A question of one word: one search. In another language its small words are searched too, within the 25. Chinese and the like, without spaces, is searched as one long word and finds little: not mended.
5. **The cases prove what they say.** One made-up refusal (`no_text`) is no code of `readText`; put right, and the codes are now held by the compiler, as are the hits of `search`.

## Findings
| | Finding | Outcome |
|---|---|---|
| 1 | `keyOf` went by the page's number alone. The second run of a long page (`found/reading` rules/units.ts:20) and a picture's words (`image` with `page`) were taken for what was already in, and dropped; `isWhole` still said all | mended, case |
| 2 | In a small scope any refusal of `readText`, a bound too, made the paper "without text", and all was told as read | mended, case |
| 3 | A cut word that no other word stood beside lost its pages and was told as not cut; one that was cut with no hit at all likewise | mended, case |
| 4 | Each of a question's things was a search, without end; one refused search refused the whole; above 200 parts or 1,900 characters in one thing `slice/find` refuses | mended, case |
| 5 | "decision 2051", "market 12", "separate 5" were read as days of December, March and September, and the word was lost | mended, case |
| 6 | Text beside a paper's own (notes, comments) was left out unsaid; `membersOnly` of the tally was hidden by the type; `unread` of the one search in whole mode was dropped | mended, no case |
| 7 | Passages of a paper without pages stood in the order they were found | mended, case |
| 8 | `pages` counted each part of a page | mended, case; passages of papers without pages still count, and it says so |
| 9 | Where a small scope is read whole first and doesn't fit, those readings (some 35 at most) are spent twice | left to the driver, in left.md |

The mends of 3 and 4 touch what the trial of 1389 measured only where a word was cut and nothing stood beside it, or a question has more than 25 things. The trial wasn't run again.

## Commit 5e9f43a2e0 (ui/case, ui/matter)
True, and by reading no old case breaks. ui/case: the three old cases with `again: true` (asked-again, taken-back) only ask that "since-read" is there and a verdict isn't; both hold, and the cases that want it absent have no reading asked again. ui/matter: no old case has a record that is one file (`listed: null`) open. One thing small: for an owner who reads another's prepared case, `asTheirs` takes the check out of `readings.theirs` without its `again`; it wants nothing of the reader, so no step is told wrongly by it. I ran nothing of it.

## Runs
searching-bounds.test.ts and searching.test.ts, once each, passed. Needless runs: none. Types of slice/assistant and its tests passed.
