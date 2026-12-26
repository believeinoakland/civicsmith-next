bn-3: done, committed on claude/bn-3 (worktree /home/user/bn-3), not pushed. It starts from claude/w13-case-evidence, with origin/main merged once, first. `pnpm check packages/substrate/analysis` passed (43 tasks, 0 failed); biome is clean. Only docs/engineering/slices/port/owed/bn-3.md changed after that.

DONE
- `n5xgwc82b` mended by its first recommendation: `WorkbookForCase.results` = `{ cells: {sheet, cell, value}[], more, untold, allRead }`, worked out at the read from the envelope held (src/results.ts). Workbooks held already have it too; no table changed.
- The like of the flaw (rule 10), also on main: lint and the grade facts misread what formulas read. Of an ODS (`of:=SUM([.A1:.A2])`, as found/formats gives it) they read no reference at all; of `Jan:Dec!B5` only Dec; not `Sheet!Name`, a sheet's own name or a name resting on a name; and `[1]Jan!A1` of another file was taken for this file's Jan. Lint, grade and results now ask one reading (src/formula-reads.ts). The cells' addresses and coverage moved from src/workbooks.ts to src/sheet-cells.ts.
- Tests: two cases added in test/workers/for-case.cases.ts, and `results` in the one that was there. The ODS form is tried by a formula written so in an XLSX, since the writer writes no ODS. Runs of sheets, names, other files and 120,000 formulas (about 1.2 s) were tried in a scratch script only.

CONTRACT CHANGE (96,714 bytes, under 97,500)
- `WorkbookForCase`: the new `results`, and its comment. Must act: none. `slice/case-evidence` and `slice/question-reading` read other parts of `calculationForCase`; `slice/case-checks`, on its own branch, takes `workbook.results.cells` as `WorkbookCalculation.results` of slice/case-facts, as they stand. `canon merged --dry-run`: no contract notice raised.

NOTICES
- Taken: n5xgwc82b. n6pntc9rk and nn4vka7ja still show as open; they were mended in claude/w13-case-evidence, which this branch holds. All three close with the merge.

TECHNICAL DECISIONS
1. A departure from the recommendation's words. "Read by no other formula" alone loses the total of a real budget, since a check beside it (`=B40-C40`, `=IF(B40=C40,"OK","")`) reads it. So a cell giving a number other than zero is a result too where whatever reads it gives no figure (text, true/false, error, zero) or is hidden. Tradeoff: some more cells are told, such as a year read only by a heading.
2. While a binding stands, only cells that rest on a bound cell are told, through any run of formulas, or that may, where a formula's cells can't be told. If that leaves none, all are told. Tradeoff: a result over inputs nobody bound is left out of the case once anything is bound that reaches a result.
3. Hidden sheets, rows and columns: a cell there is told only where no other is. Tradeoff: a result the author hid isn't stated beside shown ones.
4. Bound 1,000, in the file's order, numbers before words; `more` counts the rest. Tradeoff: with over 1,000 numeric results, a total far down the file may be among `more`. `slice/case-checks` decides what a case does then.
5. `untold` counts cells with no cached value or with a contact mark left in the text; none of them is told. An empty text is no result.
6. `allRead: false` for a formula unread, INDIRECT, OFFSET, EVALUATE, a spill reference, a computed range, a table's column, an unknown or relative name, and a SUMIF or AVERAGEIF whose sum range is one cell. A cell told may then be one that a formula reads.
7. For those same formulas the grade facts now say `formula_unread` of the inputs they may read, where they said nothing. The contract's words are kept. Tradeoff: lint has no finding that names such a formula.

FOR WHOEVER WRITES slice/case-checks
- `cells` may be empty (no formulas, or none with a cached value): such a calculation can't be stated (`calculation_incomplete`). `more > 0` and `allRead: false` have no place in the case's own type yet.

QUESTIONS FOR BOB: none. No canon entry was found unclear.
