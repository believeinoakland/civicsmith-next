# Left after T3 and T4 (head a9bd77a2e9, pushed, main taken in at item 1382)
**To run, once each, by the last reader:** found/ai-exchange, found/ai-jobs, edge/words. Changed or resting on a change and not run: ai-jobs `recipe-asked`, `recipe-out`, `conditions`, `columns`; edge/words whole (new type `DaysSaid` in `Met`, 77 new sentences).

## Look at first
- `src/names-to-read.ts` `namesToRead`: which rows a name hangs on. It asks a little more than it must where a cell that isn't read leaves the row open anyway.
- `src/conditions.ts` `keeper`: a name not read counts as fitting when it is told that an empty cell kept the row out.
- `src/days-gone-by.ts`: the recipe is made again out of the result (`Conditions.taken`, `limitTaken`).
- `edge/words` `recipe-words.ts`: the sentences, by eye.

## For who comes after
- `daysToGoBy(result, { headings, rows })` must get the same table as `tableRecipe` got. Doubt is `isSame === false`; `null` means that nothing comes out by that day.
- `RulesTold.short` is still told by no job (asked of Arch by T2).
- Not built: the other picks (`ai-adjust.md` §7, piece 2), any menu, `recipeOn` for the gate (`Conditions.taken` and `limitTaken` are what it needs).
- Nothing is asked of Arch beyond the canon texts in pr-t3.md.

# After the first reading (head 13b5e7a555)
The suites of found/ai-exchange, found/ai-jobs and edge/words HAVE run, green, on 13b5e7a555; after it only a comment of columns.ts changed, 32375d0cf6 (they had ended before the word came to wait for G1). Only what G1 changes is to run again.
