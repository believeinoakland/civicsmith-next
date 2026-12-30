lo-2 is whole: committed and pushed (claude/lo-2 at 6f92635d0, on claude/lo-1 at efa2b70ef). No pull request is open. Four packages change: substrate/datasets, substrate/analysis, edge/words, ui/subjects.

DONE
- (a), (d) substrate/datasets, src/leaving.ts (new): `leavingOf` is the design's table a to f, asked once per cell in `build` before the key is made; `leftOutOf` counts the marks; `valueIn` is the one helper by which `given`, `crossed`, `walkOf` and `resolveRosters` read a cell as a value.
- (b) `Column.contacts?: "not_personal"`. Any other value, null among them, is `schema_refused`, field `column`. A table read again with other types keeps the word by the column's name.
- (c) `Table.leftOut: TableLeftOut | null`, held in `left_out`, step 2 of `DATA_TABLE`.
- (e) The contract has the rule at its head: 75,988 bytes. That of analysis: 93,754.
- (f) substrate/analysis: the workbook's constants and cached values that are text are cut as it is added, after lint has judged the file's own; the engine's texts as they arrive; `bindWorkbookInput` refuses a range with a mark on either side.
- (g) Words and the two places of ui/subjects.
- (h) Dependency, reference, CLAUDE.md, lockfile (3 lines).
- (i) The three tests named, and the two of ui/subjects brought up.
- (j) The owed page.

TESTS
- One `pnpm check` of the four packages, on the code as committed: passed, 179 tasks, none failed. An earlier run failed once, in edge/words, for want of a word for `not_personal`; only it and ui/subjects changed after, and only they ran again.
- Biome: nothing on the changed folders.
- ui/find, app/plane, substrate/patterns and the slices that use datasets were not type-checked or tested by me beyond what that check took in: `ci` does it. By reading, ui/find gives no `contacts` and needs none.

CONTRACT CHANGES (`canon merged --dry-run`: no contract notice would be raised)
- substrate/datasets: `TableLeftOut` new; `Column`, `Table` a field each; comments of `TableKey`, `CellWhy`, `declareTable`, `TableTaking`. `takeUpTable` itself is unchanged. Users: edge/words, ui/subjects, substrate/analysis (in step here); ui/find and slice/question-reading need nothing.
- substrate/analysis: comments of `addWorkbook` and `RangeRefused`. Users edge/words and ui/subjects.

NOTICES: `ntrh36ef9` is mended; close it with this pull request. None other is open on the four packages.

TWO THINGS THAT DIFFER FROM THE TASK
- The key lists did not get `vkn739`: `canon package-keys` writes them from the canon's own links, not from citations, and no such link stands for the two packages. The lists are up to date as they are.
- `h6t7f0` asks that a migration be tested against the table's earlier shape. The task names its tests and says "no others", so there is none for step 2 of `DATA_TABLE` (one ALTER TABLE that adds a nullable column). Other packages of substrate have such a test. The coordinator may want one line of yes or no.

DECISIONS, each with its tradeoff
- `TableLeftOut.cells` counts the cells that hold a mark. So every declaration of one key tells the same. Tradeoff: a file that already has a mark in it, as one exported from Civicsmith, counts it.
- `streetsSought` is as the declaration was read. Tradeoff: the same rows declared again after the profiles learned a language answer the declaration held, which still says that streets weren't looked for.
- A cell that found/formats could not read never counts as reading as its type, so it is searched.
- The row's own column of the role `standing` goes to money as held, a mark in it: it is quoted words, and an empty one would say that the source says nothing. Tradeoff: money has a mark among the words it is given. I didn't read what money makes of it.
- At a recompute the cached texts are cut again under the profiles of that day, so a street word learned since makes no false difference. Tradeoff: one that a profile has lost since makes the cell differ.
- By the design both texts are cut before they are compared, so two that differ only in the number or street left out agree. `addWorkbook` says it is not compared; `56smyt` ("text must match exactly") doesn't have this exception. Technical question for whoever folds: add it there. Recommended: yes.
- A table's heading that itself holds a mark is not looked at when a range is bound; the comparison then shows it as differing.
- The word "None is a person's: keep them" stands in the vocabulary `analysis` as `not_personal`, beside those of `FigureLocale`, since the words' test asks a word for each code of an answer.
- One word beyond the task: `screen.find-in.table-says` now says too that phone numbers and street addresses are left out, since ui/find reads tables in as well. That form offers no choice to keep them; the table's page tells how. Tradeoff: a member there reads the table in twice.

QUESTIONS FOR BOB: none.
FOR THE CANON: the addition to `w57fr8` is on the owed page.
LANDING: lo-1 (pull request 830) first. No change of code was made after the last check.
