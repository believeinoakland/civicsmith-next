# Piece A: what is left, and what B1 must know
Branch claude/sm-b22-tables, head b031d43cf2, on origin/main 64ab08ad8d. Types of found/ai-jobs and edge/words passed; `test/table-names.test.ts` passed on its first run. No needless run. The pin was worked out by a script (pin.mjs beside this), not by a failed test.

## To run (the reader, once, after the mends)
`pnpm check packages/found/ai-jobs packages/edge/words`
Changed old files that haven't run since: `test/table-recipe.test.ts`, `test/table-figures.test.ts`, `test/told.test.ts`.

## For B1
- `edge/words` `test/unmet-types.ts` needed no line in A: `CameOut` stood there already and `ColumnHolds` never did.
- `namesOnce` in `src/carried-out.ts` puts the first rows in order by calling `carriedOut` as a list of rows. So B1's rule on rows without a usable cell in the order reaches names by itself, and empty cells are out before it. `Out`'s names carry the first row and a count; the caller's cell is read by `writtenAt` in `src/table-recipe.ts`.
- `check` in `src/table-recipe.ts`: `what` is the form that the taken cells need (`null` for names, count, list). The two faults of names pair `take` with `group` and with `sort`, both firm, citing F1's line on `take`. `PARTS`, `partsOf`, `inWords`, `linesOf` and `check` are what the two forms share, to be moved to `src/recipe.ts`.
- `inWords` and `linesOf` name columns without kinds already; `linesOf` no longer takes the values.
- `cite` of a letter still gives all its cells (at most 60). B1's own `cite` gives the line of facts.
- `asks` takes no `again`: the whole message each time.
- `VERSION` is "2" with "-unshown" where the setting is off. B1's job is another one of the same name: give it a version of its own, or a table that grows from 60 to 61 rows may take up a state of the other form. Its elements differ, so look at `takenUp` before relying on that.
- `isWhole`, `passed`, `alike` aren't there: A changed nothing of `unread`.

## Lacking
Nothing of A. Whether "names" was tried in the small form (§24's page) only Arch can say; pr-a.md says that it wasn't.
