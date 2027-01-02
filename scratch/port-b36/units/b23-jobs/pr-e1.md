# found/ai-exchange and found/ai-jobs: two editions in their tried words (pieces X, E1 and E2)

Stands on claude/sm-b22-replies (1418). X is 1f156c08bd; E1 and E2 the commits after it. `JOBS_OFFERED` stays empty, and no AI was asked anything.

## What is in it
- **X, `found/ai-exchange`:** a shape that a job reads itself (`own`), what a field left out can only be (`Job.leftOut`), a fault told once (`Finding.isOnce`), a first message with its own form (`Job.hasForm`). A job without them is read, told and judged as before: `EXCHANGE_VERSION` stays "1" and its pin stands.
- **E1, `found/ai-jobs`:** an AI is asked only about a sentence of the first edition that has no partner. Labels: same, moved, worded, gone, new. New in the result: `otherwise`, `near`, and `marks` beside each place of `differ`. `VERSION` of two_editions is "3", with three pins.
- **`edge/words`:** words for worded, nothing, number, day, not, may_or_must, and_or; `not_compared` worded anew; reworded and changed go.

## Decided, as rulings
1. **A fault that is told once is told by its exact words;** in other words it is another fault, told once itself. *Tradeoff:* a recipe changed beside it can bring one more asking; without this, a fault of "last" would pass as told because the one of "sum" was.
2. **A usable second answer stands before the first, also where it says "none".** Two parts that claim one sentence are asked together to settle just that. *Tradeoff:* a right first answer can be lost to a wrong second one. (paper.md §5.3 (4) read to the letter would keep the first.) Two bounds on it: a sentence that gave up its line so isn't "gone" while another that its first message showed stands for none, since nobody asked about that one again; and a sentence of the second edition that a replaced or second answer named isn't "new". Both are then told as `not_compared`. *Tradeoff:* some that are gone or new have no label.
3. **A figure in the AI's line is held against the whole of a very long sentence,** and not only against the piece shown. *Tradeoff:* a figure of another piece passes; no right line is sent back for it.
4. **"May" with a capital is taken for the month,** and marked as a day. *Tradeoff:* a "may" that begins a sentence is marked as a day.
5. **"Million", "thousand", "billion" or "percent" alone at a place is marked as a number.** Then the number before it stands in both sentences and the amount is another. So is "hundred". **A month or a day of the week by its name is marked as a day,** since "by June 5" and "by July 5" are two days without a year. *Tradeoff:* "one hundred" beside "100" has a mark too. Fractions and ordinals in words, "zero" and "dozen" have none of their own; the words that differ are shown all the same.
6. **Equal sentences are paired one to one by their place;** of copies too many, those nearest by their share of the stretch have a partner. *Tradeoff:* which of equal copies is left over, the program picks.
7. **Of two that changed places both are "moved"; at most 20 pairs are asked about once more, the likest first; "new" is said only once every sentence of the first has an answer.** As the two papers have them.
8. **A matter whose texts are long but of which little differs is one message now:** 120 sentences an edition and 120,000 characters count what is shown. Two editions are still refused beyond 40 parts as they would be cut, though a part with nothing to ask sends no message. *Tradeoff:* a text with thousands of new sentences and few changed ones is refused, as before.

## Words that an AI is told
Both askings are to the letter from `ai-edition-words.md` and were tried in the second round, but for these, **never sent to any AI** and marked so in the code:
- "Say “now” and “before”, and use neither P1, P2 nor a mark." (every asking)
- in a part: "Only a part of each is shown: some of the sentences ... they are asked about apart."
- in a part: "If none of those shown does".

The signs `E4 = ...` and the line `...` are as Arch #40 confirmed. What goes back is in `found/ai-exchange`'s own unchanged words. No word of the exchange changed.

## Canon texts
No fold is made here. Asked of Arch: `b7szx9`, editions: "same, moved, worded otherwise, gone or new"; what a reader would now do or believe otherwise, as the AI's proposal beside both sentences; what the program marks; "the AI says which is which" goes. `18vwa4` needs no change.

## Old cases
- `editions-apart.test.ts`: all out but the refusal by 41 parts; its case of a long title is out, since titles aren't shown any more.
- `two-editions.test.ts`: stay "nobody is asked", "several moved, gone and new" (answers in the new form) and the places that differ (`wordsApart`); the others held five labels, `was`/`now`, answers for the second edition, or `sharedBy`/`whatDiffers`, which went.
- `long-sentences.test.ts`: the last case answers in the new form.
- New: `own.test.ts`, `editions-asked.test.ts`, `marks.test.ts`; the other cases (E2): `copies.test.ts`, `editions-again.test.ts`, `editions-in-parts.test.ts`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
