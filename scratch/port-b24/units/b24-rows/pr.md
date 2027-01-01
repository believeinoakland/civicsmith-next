# found/ai-jobs: nothing beside a condition of a table's recipe is dropped but a true remark

An AI that wrote `"not": "true"` beside a condition had it taken for a remark, and the opposite rows were kept. Now only a field that calls itself a remark or a reason is dropped; any other sends the answer back. And the proof on a grouping stands in a file of its own (`src/group-proof.ts`) and can be made once names were read. No contract item changes, and no word told to an AI. No AI was asked anything. `table_recipe` is version 4, since what goes back is another; its pins stay.

## Every part that decides which rows, groups or figures come out
Lines of `src/conditions.ts` (C) and `src/table-recipe.ts` (T). "Back" is `not_offered`, or a part left out, which is asked for again.

| Part | Wrong type or unknown name | A misspelt or added field |
|---|---|---|
| a condition's `column`, `test` | C:248 back where no text, C:252 where no such column or test | C:105 back; C:107 where one is given twice |
| its `value` | C:261 (given where none belongs), C:267, C:274, C:278, C:282, C:288 back | the same |
| `always`, `any` | anything that is no list of conditions is read as a condition and goes back at C:246 to C:248; C:327 and C:340 too many, or an empty group; a flat list under `any` is unclear | an object around the conditions: C:105 |
| `result` (the limit) | C:467, C:469 back | C:105 back, a `column` or `of` in it too |
| `most` | C:490 back | has no fields |
| `group`, `of`, `take`, `sort`, `order` | the exchange's `choice`: back unless it is one of those offered | has no fields |
| a part under another name | asked for again as left out, unless the parts beside it leave one meaning (T:102) | see below |

Three ways through lie in `found/ai-exchange`, where a job can't see what was dropped: a field beside a whole recipe, a part under a wrong name that `leftOut` then fills, and a remark on a choice. They are raised on it as a flaw (ids.txt).

## Decided, as rulings (a session, under Bob's delegation of technical questions; none of it his words)
1. **The line goes by the field's name, and not by its text** (in place of ruling 15 of 1437). A remark is `why`, `because`, `reason`, `reasoning`, `rationale`, `explanation`, `note`, `remark` or `comment`, some also in the plural, in any case and with spaces, "_" or "-", and holds words or nothing. Every other field sends the answer back, whatever it holds, `null` too. *Tradeoff:* a harmless field such as "heading": "Payee" goes back, and if the AI keeps giving it, no recipe comes out.
2. **"description" and "meaning" are no remarks:** beside a "read" they may say what to look for. *Tradeoff:* as above.
3. **What a remark says isn't read.** *Tradeoff:* a "note" that takes its condition back isn't noticed.
4. **A "not" that is false, or says "false", changes nothing and is dropped. Every other goes back, `true` and "true" alike,** as ruling 15 had it for `true`. The program doesn't turn the condition round itself: for "between", "read" and "is one of" there is no one test that is the opposite, and "is not" with a "not" can be meant either way. *Tradeoff:* one asking more where the meaning was plain.
5. **The same holds for the limit on a sum or a count.**
6. **That a grouping makes one group is proven from the rows that the conditions and the names read keep** (`groupProofs`). The result doesn't show it yet: that is a change of the contract, on paper (part 2).

## Canon texts asked of Arch
None for this part: `bgsqf1` and `b7szx9` say what the code does. The paper asks for one sentence of `b7szx9`.

## Notices met
`n7mc6ajsm`: part 1 whole. Part 3: the proof is there and is made for names that were read, but no result says it until part 2 is built. So the notice stays open.

## Old cases changed
`test/recipe-asked.test.ts` and `test/names-read.test.ts`: the version is "4". New: `test/nothing-dropped.test.ts`.
