# `bn-3`: in which cells of a workbook its results stand

## Met

- `substrate/analysis`, `WorkbookForCase` (flaw notice `n5xgwc82b`), by its first recommendation: `calculationForCase` gives a workbook's `results`, and no member is asked anything. A cell counts as read only by a formula that takes its figure further: by the recommendation's words alone, a total beside a check of it (`=B40-C40`, `=IF(B40=C40,"OK","")`) would be no result, and the check would be the only one.
- `substrate/analysis`, the like of it, on `main` too: lint and the grade facts read the references of a formula in one way of writing them. Of an OpenDocument spreadsheet (`[.A1:.A9]`) they read none, so none of its inputs was told as unbound; nor a run of sheets (`Jan:Dec!B5`) but for its last, a name that a sheet defines for itself, or one that rests on another; and what another file's sheet holds was taken for that of the sheet here of the same name. All three now ask one reading (`src/formula-reads.ts`).
- `substrate/analysis`, with it: where it can't be told which cells a formula reads, since it works them out as it runs, calls a function of the workbook's macros or names a table's column, the grade facts say `formula_unread` of the inputs it may read. They said nothing of them. The contract's `InputGradeWhy` and `Workbook` say so, and so do the members' words of `edge/words`: "because it could not be told which cells a formula reads".

- `edge/words` and `tools/world-drafts`, where `main` and `claude/w13-case-evidence` met without a conflict in the text and yet didn't agree: `moved` and `refusal.fact.act` had words twice, of `slice/project-stances` and of `slice/understanding` or `slice/aspirations`, and now have one set, `main`'s; `InputDocuments` of `substrate/analysis` is listed as told between packages; and the world of the drafts starts `slice/network` with what is worked of `slice/understanding` and `slice/aspirations`.

## Owed by others

- `slice/case-checks`, with its code: of `WorkbookForCase.results`, `cells` is empty of a file that holds no formula; of one none of whose formulas holds a value that can be told (`untold` counts them; an empty text is no result, and isn't counted); once a cell is bound, where none of the results that rest on a bound cell can be told, whatever others there are (`untold` says how many); and where formulas read one another in a circle and hold only zeros. Such a calculation can't be stated, as `calculation_incomplete` has it. Of formulas that go round in a circle, none of which a result outside it takes further, every number but zero is told, with those that only they read.

## Must act

- `substrate/analysis` `InputGradeWhy`, `Workbook` -> none: only what `formula_unread` covers is said more fully, and `edge/words` has its line here.
- `substrate/analysis` `WorkbookForCase` -> none: `slice/case-evidence` and `slice/question-reading` read other parts of `calculationForCase`, and `slice/case-checks`, for which `results` is, is written on its own branch. `workbook.results.cells` are what `WorkbookCalculation.results` of `slice/case-facts` takes, `{ sheet, cell, value }`, as they stand. Beside them: `more`, how many there are past the first 1,000; `untold`, how many the file holds no value of, or a telephone number or a street address was left out of; and `allRead`, `false` where a cell told may be one that a formula reads.
