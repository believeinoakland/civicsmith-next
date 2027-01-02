# Writer A: the new form of `found/ai-jobs` (for the description of the one pull request)

A matter handed to `found/ai-jobs` is now a list of jobs, a function that makes the second list from the answers to the first, and one `resultOf` (item 1344). What fits one message stays one job with the same words. A rule beside the record is asked about in parts by its points, with the whole rule and record in each. Until B's and C's parts are in, evidence, another account and two editions give a list of one and are refused beyond today's limits.

## Rulings, each with its tradeoff
1. **What fits one message stays one message,** also above the sizes of a part. *Tradeoff:* 20 points are asked about at once and 21 in three groups, though nothing shows that 20 do well.
2. **Rule and record keep today's limits in every part of points;** over 40 documents, 120,000 characters or 300 counts is refused. *Tradeoff:* each part repeats up to 120,000 characters.
3. **The checks of the days stay to the letter** (`check`, `clashOf`). Of item 1345 (3) only the words to the AI changed. *Tradeoff:* where an exception decides and the AI still gives a count that nothing it named bears out, its answer goes back, which costs a message.
4. **An open point without a sentence of the rule isn't sent back:** it is asked about once more anyhow, and is told as `not_shown`. *Tradeoff:* a member may lack the sentence, and is told so.
5. **A result has four codes of its own** (`not_reached`, `not_compared`, `not_shown`, `not_its_to_say`), so that none of the exchange's says something that it didn't find.
6. **`held` isn't told of a rule beside the record.** *Tradeoff:* a member sees the days beside the label, and no remark that they go against it.
7. **`twice` states a sum only where every row of it is counted and the numbers, each once, come to it.** *Tradeoff:* a sum of which one row was left out isn't pointed out.
8. **A caller goes by list and place as well as by message id,** since two parts may have the same words. *Tradeoff:* a point put in before others moves them, and the parts after it begin anew.
9. **What an AI names of the claim's own papers when it found nothing isn't handed on.** *Tradeoff:* none seen; nothing hung on it.
10. **Of another account whose message had no reply, each document is told as `not_reached`, and the answer itself isn't told again.** *Tradeoff:* none seen; `outcome` is `null` beside it.
11. **An open point that named a sentence which isn't there has both faults** (`source_unknown`, `not_shown`). *Tradeoff:* two lines for one point.
12. **Rows put in order "by the result" have the reason `at_fault`.** The check refuses them before; the reason stands only for whoever calls `carriedOut` by itself.

## Words told to an AI that changed
The rule beside the record alone, in `SENTENCES`, by the two places of paper §4; its `VERSION` is "2" and its pin new. No AI was tried with them. All other pins stand.

## Canon texts for Arch (nothing waits for them)
- `b7szx9`, once B and C are in: "A job is refused whole where it holds more than can be asked in one message" becomes: what doesn't fit one message is asked in parts, up to 40; a member is told which papers were read together; "nothing found", "gone" and "new" need every part; a table, and a rule with its record, are refused beyond their limits, with the number of what there is.
- `b7szx9`, the rule: a point "the record doesn't tell" comes with the sentence of the rule, or with a word that none was named. Another account has one find or several, each with its sentences. A row counted whose number is the sum of others counted is stated as a fact.
- One question of paper-read §4, built as recommended: "Item 1345 (3): where a rule's exception decides, an AI may still give a count of days. If several sentences of the record have such a day and it named none of them, its answer goes back once today, though what was done isn't needed there. Code can't tell when an exception decides, so letting this pass would let it pass too wherever a point rests on two ordinary sentences of a rule. Shall the check stay? Recommended: yes."

## The six points of `nbj8vvx65`
| | |
|---|---|
| 1 An open point has the rule's sentence | Met |
| 2 `accounts` only with a sentence; the two outcomes | Met: `finds`, `not_shown`, `not_its_to_say` |
| 3 `twice` a fact, no remark on a count | Met |
| 4 Why nothing came out of a recipe | Met: `notCarried` |
| 5 A cut sentence has its differing words | Not yet: C (`compare.ts`). The contract says it already |
| 6 Which limit and by how much; parts | `many` met everywhere; parts met for the rule. B and C do the rest |

## Old cases changed, and why
- **All six files of jobs:** driven by the one loop of `test/driven.ts`, which writes each state out and takes it up again after every reply. With nothing to ask there is no job, so no `ended` "met".
- **Refusals** have `many`. An edition over 120 sentences is `parts`, 1 at most, until C. 21 points are no longer refused.
- **another-account:** `finds` and `groups` in place of `account` and `quotes`; the clash of a note with the answer lists it no longer in `accounts`.
- **for-and-against:** `words`, a list, in place of `word`.
- **rule-beside-record:** the changed words, version and pin; no `held`; an open point keeps the rule's sentence.
- **table-recipe, table-figures:** a reason where `null` stood; `twice` has its column, and rows 1 and 7 alone tell nothing.
- **every-fault:** its driver alone.
- **Taken out:** the refusal of 21 points. Its place is taken by `rule-in-parts.test.ts`.

## New cases
`rule-in-parts.test.ts` (paper §7: 1, 7, 9) and `told.test.ts` (8, and what a result says of itself). Each ran once and passed.
