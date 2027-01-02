# Left after T2 (head 0dafc3181d, pushed; main is 6 commits ahead: take it in before the next run)
**To run, once each, by the last reader:** found/ai-exchange, found/ai-jobs, edge/words. Changed or resting on a change and not run yet: ai-jobs columns, conditions, laid, told; ai-exchange whole; edge/words.

## For T3
```ts
// src/carried-out.ts
ready = readyOf(table)            // { table, sums, rows (that count), columns, conditions }
outOf(ready, recipe: Recipe, names: NameKept | null): Worked   // pure; call it with another recipe as often as wanted
Recipe = { always, any, group, take, of, limit, sort, order, most }   // letters; "none" for none
Worked = { keeps, came: { is, isWhole, lines: Line[] } | null, notCarried, passed, cut, alike, apart, twice }
Line = { row, rows, figure }      // one figure is one line; rows are the program's numbers (r01)
daysOf(ready, recipe): { column: letter; span }[]   // columns of days that it goes by
```
- In `table-recipe.ts`, within `resultOf`: `worked = outOf(ready, recipe, null)`. `null` means "a name has no answer": with a "read" it gives `names_unread`, `passed` `[]`. Hand in a `NameKept` only once EVERY name that was asked has a usable answer; `too_much_to_read` is in the contract and its words are there, nothing gives it yet.
- Rows that names leave open: with `null` names `keeps` is `null`, but also of a cell that isn't read.
- `inOneList` is to go (`more`, `mostMore`); `read: []` is in the result's last object. Ask names only where `recipeOf` gives a recipe and no fault `stops` it (`isAtFault`).
- `recipeOf`, `cameOf` (Worked to the contract's `CameOut`, in the caller's ids) and `writtenAt` are within `tableRecipe`.
- Another column of days: replace the letter in `always`, `any`, `group`, `of`, `sort`, then `outOf`, then `cameOf`. Comparing two outcomes isn't built.
- `TableRecipe.days` has column, span and the cells row by row (item 1380). Where each thing stands in the result is your function's.
- `CLAUDE.md` of ai-jobs still tells of marked rows, `stands`, `unread`, `showsWhatCameOut`, bars, `totalsIn` and "what came out is shown": untrue since T2. It has no line on columns.ts, sum-lines.ts, conditions.ts.

## For T4
- `passed` also has rows that were surely left for an empty cell in a condition (`why: "empty"`); `isWhole` stays true for these. A kept row without a usable cell in `of` keeps `keeps: true` and stands in `passed`.
- "rows kept" = `rows` with `keeps: true`; all rows that count = `rows` less `sums`.
- `sort`, `order`, `most`, `group` are `null` where they change nothing. Rows without a cell to go by stand last: say so wherever `sort` is a column.
- `alike.cells` and `days.span` are on one line; `came` cells and `days.cells` are as the caller wrote them.
- `values` of a condition: texts, or `{ byAi }` for a word that no cell has. `cant` and `looksFor` are AI's words too: in no `Said`.
- Codes' words are all in `found-ai-jobs.ts`; `ConditionTest`, `RowCondition`, `ResultLimit` are listed in `test/unmet-types.ts` as said in sentences.
