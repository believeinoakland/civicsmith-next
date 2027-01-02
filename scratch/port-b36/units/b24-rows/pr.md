# A table's recipe: nothing that an AI says beside it is dropped unseen, and groups that fail their proof are told

An AI that wrote `"not": "true"` in a condition had it taken for a remark, and the opposite rows were kept. One that wrote "exclude" beside a whole recipe, "top": 5 in place of "most", or "count (each name once)" had it carried out as if it had said nothing. All of these go back now, with their names. And a grouping that puts no rows together, or all of them into one group, is told beside what came out. Not one word told to an AI is another, and the pins stay. No AI was asked anything. `table_recipe` is version 4, since what goes back is another; `EXCHANGE_VERSION` stays "1", since a job without the new function is read, told and judged as before.

## Contracts
- `found/ai-exchange`: `Job.unasked`, optional; `Version.unasked`, optional, which holds what was found by it; one clause in `not_offered`.
- `found/ai-jobs`: `TableRecipe.grouping`.
- `edge/words`: three sentences, `screen.recipe.groups-each`, `-nearly`, `-one`.

## Every part that decides which rows, groups or figures come out
Lines of `src/conditions.ts` (C) and `src/table-recipe.ts` (T). "Back" is `not_offered`, or a part left out, which is asked for again.

| Part | Wrong type or unknown name | A misspelt or added field |
|---|---|---|
| a condition's `column`, `test` | C:253 back where no text, C:257 where no such column or test | C:110 back; C:112 where one is given twice |
| its `value` | C:266 (given where none belongs), C:272, C:279, C:283, C:287, C:293 back | the same |
| `always`, `any` | anything that is no list of conditions is read as a condition and goes back at C:251 to C:253; C:332 and C:345 too many, or an empty group; a flat list under `any` is unclear | an object around the conditions: C:110 |
| `result` (the limit) | C:472, C:474 back | C:110 back, a `column` or `of` in it too |
| `most` | C:495 back; back beside one figure, but for 1 without a column's order | has no fields |
| `group`, `of`, `take`, `sort`, `order` | the exchange's `choice`: back unless it is one of those offered | a remark on it: `src/unasked.ts` |
| a field beside the recipe, or a part under another name | | `src/unasked.ts`: back with its name |

## Decided, as rulings (a session, under Bob's delegation of technical questions; none of it his words)
**In a condition or a limit**
1. **The line goes by the field's name, and not by its text** (in place of ruling 15 of 1437). A remark is `why`, `because`, `reason`, `reasoning`, `rationale`, `explanation`, `note`, `remark` or `comment`, some also in the plural, in any case and with spaces, "_" or "-", and holds words. Any other field that is `null` is dropped too, but for a `not`. Every other one sends the answer back. *Tradeoff:* a harmless field such as "heading": "Payee" goes back, and if the AI keeps giving it, no recipe comes out.
2. **"description" and "meaning" are no remarks there:** beside a "read" they may say what to look for. *Tradeoff:* as above.
3. **What a remark says isn't read.** *Tradeoff:* a "note" that takes its condition back isn't noticed.
4. **A "not" that is false, or says "false", is dropped. Every other goes back, `true` and "true" alike.** The program doesn't turn the condition round itself: "between" and "read" have no opposite test, and "is not" with a "not" can be meant either way. *Tradeoff:* one asking more where the meaning was plain.
5. **`most` beside one figure sends the recipe back.** Before, it was dropped, and "the sum of the five largest" came out as the sum of all rows. It narrows ruling 24 of 1437: 1 is idle there only without a column's order. *Tradeoff:* a right total with an idle `most` costs an asking, and nothing comes out if the AI keeps it.

**Beside a recipe** (`Job.unasked`, `src/unasked.ts`)
6. **The job says what goes back, and the exchange with which words:** those of `not_offered`, with the field's name and what stood there, as `You gave '"top": 5', and this can only have one of the answers named below.` Given again without it, the answer stands; given with it again, it stays a flaw and no recipe comes out. *Tradeoff:* an AI that only leaves the field out is taken at its word: it was told.
7. **It goes back at the part that its name tells, or else at the parts left out, or else at `always`, and with it those that may have to change too:** `most` with `sort` and `order`, `result` with `group`, `take` with `of`, where these have nothing in them, and `any` with `always`. They are taken together or not at all, since one of them alone would clash with what stood. *Tradeoff:* more parts are answered again than may be needed. Of a name that isn't known, such as "offset", `always` may be the wrong part.
8. **Nothing goes back for** what is empty, `null` or "none"; a remark or a reason by its name, whatever it holds; "summary", "description", "thinking", "confidence", "title", "question", "answer", "table" or "id", unless it holds an object; `false` under a name that tells its part; what the part itself has too, a number in figures or as text; a remark in words by its name on one part, as "group_note"; and anything beside a line that no column tells it. *Tradeoff:* any other harmless name costs an asking, and what a listed one says isn't read. Arch's count over the stored answers shows whether the list lacks one.
9. **A remark on a choice goes back unless it only says the choice again:** the column chosen (beside `take` that of `of`), also with "by" or "per"; for `take` what F1 says of it, as "list (every row)", "count (number of rows)" or "sum (total of Paid)"; and at `sort` the way that `order` has, as "largest first". Where the two contradict each other, both go back: `take` with `of` for "sum (of Total)" or "sum (of B)" beside another column, and `sort` with `order` for "C (largest first)" beside "up". On "none" and "result" nothing goes back but a way that `order` hasn't, as "none (largest first)", and on `order` only the other way: "up (largest first)". *Tradeoff:* what else a remark on "none", "result" or `order` says isn't noticed: "down (the two largest)" gives all, and "none (one per Vendor)" gives one figure. A right remark in any other words costs an asking, as "C (Paid, largest first)" does. One of a single word, as in "A (Who)", went back before and still does: the check that reads it as a possible "no" isn't loosened.
10. **What belongs to a part that the message didn't ask for is told at the first that it did,** so that nothing passes unseen in a later reply. *Tradeoff:* the AI can then only leave it out.
11. **Of a reply without any usable answer nothing is handed over;** of one reply at most ten such things are told, each in at most 300 signs. Another of the job's own parts, given again unasked, is none.
12. **A field out of which answers were taken is a wrapping, as "recipe" or "conditions", and goes back only where its name turns them round:** "not", "exclude", "except", "unless", "without" and the like. It goes back at the parts that stood in it. Before, "not": {"always": […]} with no `always` beside it kept the opposite rows. The exchange says of each field whether it is one. An "or" around "always" goes back at "any" and "always" too: of its conditions one is enough, and they would all have had to hold. *Tradeoff:* another name that turns them round isn't noticed.
13. **In the four other jobs, and where names are read, all stays as it was:** nothing is filled in there.

**Groups**
14. **`grouping` has two numbers, the rows kept and the groups they make,** where that is one group, or nearly every cell of the column differs in the whole table. It is no fault in `parts.group`, since the question may ask for just that. It is counted from the rows kept once all names are read, so it is true however the tries ended. *Tradeoff:* a reader can't tell whether the AI was asked about it.
15. **A grouping that only shows itself once names are read isn't sent back:** that needs a third list of questions, or the stronger AI of item 1378. *Tradeoff:* the member is told, and the AI isn't.
16. **What an AI is to look for in a column may be 600 signs long,** and not 300: a right reply had 319 and was sent back (Arch, item 1390). Any other line of an answer stays at 300. *Tradeoff:* the asking about the names carries the longer text.

## Canon text asked of Arch
`b7szx9`, after "and the last two stand": "and the member is told so beside what came out, also where names had to be read first". `bgsqf1` and `24z7dk` say what the rest does.

## Notices met
- `n7mc6ajsm` (`found/ai-jobs`, ProposedRecipe): 1 by rulings 1 to 5; 2 by 14; 3 by 14 and 15, made from the names once they are read.
- `n03h4g9vq` (`found/ai-exchange`, Job): 1, 2 and 3 by rulings 6 to 12.

## Old cases changed
- `found/ai-jobs`, `test/recipe-asked.test.ts` and `test/names-read.test.ts`: the version is "4"; the whole result has `grouping: null`.
- `edge/words`, `test/recipe-words.test.ts`: `grouping: null` in the made-up result, and a new case for the three sentences, since that file holds every sentence of a recipe.
- New: `found/ai-exchange/test/unasked.test.ts`; `found/ai-jobs/test/nothing-dropped.test.ts`, `beside-a-recipe.test.ts` and `grouping.test.ts`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
