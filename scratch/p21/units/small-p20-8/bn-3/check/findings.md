# Findings on 7f3f9651d (before reading the account). Probes: probe.mts, p2.mts here (pure functions, run in Node)

V1 defect packages/substrate/analysis/src/formula-reads.ts:18,85 (and :25)
A defined name of the shape letters+digits beyond a sheet's last column or row (YTD2024, YOY2024, FY2024001: legal names in Excel, since columns end at XFD and rows at 1048576) matches REFERENCE and is taken for a cell; names are never asked. isAll stays true.
Probe: B1 =SUM(A1:A5), C1 =YTD2024*2, YTD2024 -> S!$B$1: results tell B1 and C1, allRead true. With YTD2024 -> bound A1, C1 is dropped as resting on nothing bound, allRead true. Lint (hidden_input) and the grade (unbound testimony) lose it too, which the code before (readByFormulas matched every bare word against the names) did not.
Breaks: WorkbookForCase.results ("no other formula reads"; "only those that rest on a cell bound, or may"; allRead); 8ghvb1; w8nq59; 4zqt8h.

V2 defect formula-reads.ts:25
`#REF!A1`, as Excel writes a reference to a deleted sheet, is read as the error `#REF!` and then as cell A1 of the formula's own sheet.
Probe: A1 =SUM(D1:D5) 10, C1 =IFERROR(#REF!A1,5): A1 is not told, allRead true. A result is lost silently.
Breaks: WorkbookForCase.results.

V3 defect results.ts:277,284-289 (keep hidden before told)
Cells in hidden parts are dropped where a visible one was found, though that one may be untold (no value held, or a number left out). Probe: visible A1 "[telephone number left out]", B1 no value, hidden U!A1 = 5: cells [], untold 2. Contract: hidden is told "only where no other is" - no other is told here. The case names no cell and calculation_incomplete refuses it, which is what the notice was to mend.

V4 defect formula-reads.ts:105 (called from workbooks.ts gradeOf and lintOf, so addWorkbook)
Names are followed through names with their rectangles repeated: doubling at each step, spread into push. A file of 20 small names (n_i = n_(i-1)+n_(i-1)) throws RangeError "Maximum call stack size exceeded"; below that memory doubles by each. addWorkbook, bind, read and the case read throw instead of refusing; a file from outside is untrusted. Before, names were followed one level. Also 50,000 formulas calling a name of 200 cells took 17 s and 1.7 GB, past a Worker's 128 MB.
Breaks: 19f91f (exception = defect), rw0sg1, kr2j97's setting.

V5 gap workbooks.ts:419-425; contract.ts:637, 1324
The grade's `unread` input, `formula_unread`, is now given wherever isAll is false: INDIRECT, OFFSET, a table's column, an unknown name, a relative name. The contract still says it is given "where the file's formula could not be read" / "where a formula could not be read", and the words say "because a formula could not be read" (edge/words substrate-analysis.ts:116). These formulas were read; the statement to a member is untrue, and the changed items raise no notice. The comments at workbooks.ts:383 and 1322 are as stale.

V6 gap formula-reads.ts:99
A name called with a bracket is never looked up, so a named LAMBDA's cells are not read and isAll stays true. Probe: Share = LAMBDA(x, x/S!$B$1), C1 =Share(D1): B1 told as a result, allRead true.
Breaks: allRead; 8ghvb1.

V7 gap formula-reads.ts:39 (GROWS)
A SUMIF/AVERAGEIF whose sum range is one cell is met only when no part holds a bracket or comma. SUMIF(A1:A9,">="&DATE(2024,1,1),C1) and SUMIF('G (1)'!A1:A9,"x",C1) read C1:C9, but only C1 is taken and allRead is true; C2 is told as a result.
Breaks: allRead.

V8 gap results.ts:157,164
A figure under 1e-6 counts as zero; the contract says "a number other than zero" and tells of no such bound. Probe: a rate 0.0000004 read only by a text check is not told.

V9 gap results.ts:270
A reader whose value the file does not hold is taken to come to a figure. Probe: total B1 = 5 read only by a check with no cached value: cells [], untold 1. The contract says nothing of this reading; a user cannot tell that a figure was passed over.

V10 standard workbooks.ts, comment of workbookForCase
The comment lists what the case carries and leaves out `results`.

# From the account

A1 gap docs/engineering/slices/port/owed/bn-3.md (Must act) and account.md (for slice/case-checks)
Both tell the writer of slice/case-checks that `cells` is empty only of a file with no formula or none holding a value. It is empty too where the formulas read one another in a circle (A1 =B1+1, B1 =A1+1: cells [], more 0, untold 0, allRead true, so nothing says why), and where a visible untold cell shuts out a hidden one that has a value (V3), or a check without a cached value reads the total (V9).
(Decision 7 of the account, the contract's words kept while formula_unread is given of more, is V5.)
