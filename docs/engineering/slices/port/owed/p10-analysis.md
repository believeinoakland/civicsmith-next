# What substrate/analysis leaves (its part written anew)

**Met:**

- `substrate/analysis` | Write no `patterns_run` row in a record that holds nothing, or keep the table from leaving: the table never leaves now.

**Owed by others:**

- `found/formats`, for `substrate/analysis`: `readWorkbook` says of a constant cell neither that it is a number nor that it is text, so the lint `number_as_text` (`w44jb0`) is never found. Nor does it say so of a formula's cached value, so a recompute takes a cached text written as a number is (`7`) for that number, where text must match exactly (`56smyt`). Blocks nothing else. `main` has only the kinds date, boolean and error.
- `substrate/obligations` or `substrate/time`, for `substrate/analysis`: neither `HeldUse` nor `Event` says an act's stated reason or its outcome, so a frozen table of uses holds both as undetermined (`not_looked_for`), and the measures of `9pqt3j` over them can't be made. `main` has neither.
- Nobody's yet, for `substrate/analysis`: the class of an act's subject, and what relationship the record holds between its decider and its subject. A frozen table of uses holds both as undetermined in the same way; the relationship's cell reads "none held" (`b0fwqj`) though none was looked for.

**Owes:**

- `substrate/analysis`: a frozen table of uses is read by whoever may see each act (`tableSeen`), but its decider, subject and date are as they stood to who froze it. Where one of them is stated only by a document the reader may not see, the table may tell it (`p80hn5`). Found while mending another thing, and not tested.

## Must act

- `substrate/analysis` `CalculationForCase`, `CalculationStale`, `calculationForCase` -> `slice/inquiry`: a calculation an input of which has changed is answered now, whole and with its `status` `stale`, where it was refused `calculation_stale`; carry that status with it, so that the publication judges and discloses it (`v9cwcd`). The refusal is left for one made before what its evaluation read was kept.
- `substrate/analysis` `CalculationStale` -> `edge/words`: `calculation_stale` means now that the calculation was made before what it read was kept, so it must be made anew to go into a case; its words say so, and no longer that an input has changed.
- `substrate/analysis` `RecomputeOutcome`, `Recompute` -> `edge/words`: `partial` is said now also of a workbook with a cell the file cached no value of (counted apart, `counts.uncached`), and of one no cell of which was found to agree (every formula volatile, say); its words fit those too.
- `substrate/analysis` `CellWhy`, `CellUndetermined`, `EstimateOver`, `spotCheck`, `FrozenUses`, `Workbook`, `LintKind`, `freezeSet` -> none: the new codes `not_looked_for` and `estimate_over` have their words in the same pull request; `Workbook.lintNotChecked` is a list nobody reads yet; the other comments say what the code does.
- `substrate/analysis` `Recompute`, `Calculation`, `startAnalysis` -> none: a count is added that nobody reads yet; what a calculation is evidence of is named to who may see the obligation, and was always answered empty before; the binding of the work kinds is the composition root's, as `ANALYSIS_WORK_KINDS` says.
