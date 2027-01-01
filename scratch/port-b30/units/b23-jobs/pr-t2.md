# T2: a table's recipe by conditions, in its tried words, carried out by the program
Head 0dafc3181d on claude/sm-b23-jobs-t. Items 1361, 1367, 1370, 1380. `JOBS_OFFERED` stays empty; no AI was asked anything.

- An AI is told what each column holds, and not the rows, and gives conditions, groups, what is taken, a limit, an order and how many. The program keeps the rows and works it out (`outOf` in `src/carried-out.ts`, which knows no AI, no question and no caller's id).
- Up to 5,000 rows, 20 columns, 120,000 characters shown. `VERSION` of table_recipe is "3", with a new pin.
- Marked rows, the question on what came out, `stands`, `unread`, `Handed.showsWhatCameOut` and "2-unshown" are gone.
- `found/ai-exchange`: after a fault that is both `isOnce` and `isFirm`, "If your answer is right as it stands, give it again ..." isn't said. No job had such a fault, so `EXCHANGE_VERSION` stays "1".

## Decided, as rulings
1. **Where rows were kept and none has a usable cell in the column that is taken, nothing comes out (`amount_unread`, `day_unread`),** and those rows are told. *Tradeoff:* the paper had "$0", not whole; a figure made of nothing would be shown.
2. **A column is put in order by the form that at least half of its filled cells have; the others stand last.** With fewer, `order_unread`. *Tradeoff:* a list not cut has an unread cell ("€9,000") last without being called not whole; T4 says that such rows stand at the end.
3. **The program sorts by `found/calc`'s comparing of numbers, and not by its step "sort".** Who shares the last place must go by the same comparing. Sums and counts are still `evaluate`'s alone. *Tradeoff:* none seen.
4. **A row without a cell for the order is passed over only where the list is cut, and the outcome then isn't whole,** empty or not. *Tradeoff:* paper-read §3.5 names only unread cells there; an empty one may hide a row of the first five as well.
5. **`most` 1 means nothing beside one figure, or beside first or last without a group or without an order;** it isn't sent back. Beside groups with an order it cuts. *Tradeoff:* none seen.
6. **What changes nothing is `null` in the recipe of a result:** an order of one figure, a names column given as its own group. So what is said of a recipe is what was carried out.
7. **Cells that look alike are told for a column's conditions together:** "Acme" in one group and "ACME" in another are both named. *Tradeoff:* an "is not Acme" beside them hides one.
8. **A row that is as much as its parts is told for a count too, by any column.** *Tradeoff:* in a count of small numbers chance makes some.
9. **Equal cells are equal also where an accent is written as a sign of its own.**
10. **"take": "none" without a line under "can't" ends as `not_answered`; a line beside a recipe that stays ends as `at_fault`, and the line isn't shown.**

## Words that an AI is told
To the letter from `ai-table-words.md`: both askings, F1, the columns, the lines of sums, the form (tried in the second round). **Never sent to any AI,** marked so in the code:
- the four texts on what the program finds in the cells (group by nearly different cells; one group; a sum of no numbers; a first or last by no days);
- from T1: the line of a column without a filled cell, and "‹E› of ‹N› cells empty" for numbers and identifiers.

"T1 is a table of 1 rows" is said of one row, since the words are to the letter.

## Canon texts (asked of Arch, none folded here)
- `b7szx9`, tables: the AI gives conditions and marks no rows; "no column tells"; the four proofs; the cells of the days gone by stand in the result; what came out isn't shown to the AI.
- `fahg3b`: conditions joined by "or", whether a cell is empty, each name once and only the first few are what a recipe of `found/calc` can't say.

## Old cases
- `table-recipe`, `table-figures`, `table-names`: out. What still holds (what comes out of each take, amounts and days not read, order by letters, rows counted twice, each name once, refusals, hostile text) stands in the two new files; the rest held marked rows or the question on what came out.
- `told.test.ts`: its case of a table is out, for the same reason.
- New: `recipe-asked.test.ts` (8), `recipe-out.test.ts` (5): 446 lines, over the 120 drawn, since they carry what held of 580 old ones.

## Departures from the paper
- `rows_unnamed` is out of `DoneApart`: with conditions it can never be.
- `days` isn't `[]`: it has each column of days gone by, its span and its cell for each row (item 1380). It has no `others` (items 1374, 1375: T3's function).
- `sameOutcome` isn't built: item 1375 has T3 say what comes out with each column, "whether the same or not", and nothing here needs it.
- Taken out of T1's files: the types `Placed` and `PlacedLimit` (the contract's `RowCondition` and `ResultLimit` say it). Mended there: a sum's parts are only the rows that have a number; the tests' names were typed as any text.
- `RulesTold.short` is told by no job now. It stays, its comment says so. **Asked of Arch:** keep it for the driver, or take it out?

## Tests
Types of ai-exchange, ai-jobs, edge/words; the two new files, once each, green at the first run. Needless runs: none. Whole suites not run.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
