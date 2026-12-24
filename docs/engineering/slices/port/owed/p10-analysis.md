# What substrate/analysis leaves (its part written anew)

**Met:**

- `substrate/analysis` | Write no `patterns_run` row in a record that holds nothing, or keep the table from leaving: the table never leaves now.

**Owed by others:**

- `found/formats`, for `substrate/analysis`: `readWorkbook` says of a constant cell neither that it is a number nor that it is text, so the lint `number_as_text` (`w44jb0`) is never found. Nor does it say so of a formula's cached value, so a recompute takes a cached text written as a number is (`7`) for that number, where text must match exactly (`56smyt`). Blocks nothing else. `main` has only the kinds date, boolean and error.
- `substrate/obligations` or `substrate/time`, for `substrate/analysis`: neither `HeldUse` nor `Event` says an act's stated reason or its outcome, so a frozen table of uses holds both as undetermined (`not_looked_for`), and the measures of `9pqt3j` over them can't be made. `main` has neither.
- Nobody's yet, for `substrate/analysis`: the class of an act's subject, and what relationship the record holds between its decider and its subject. A frozen table of uses holds both as undetermined in the same way; the relationship's cell reads "none held" (`b0fwqj`) though none was looked for.

**Owes:** nothing.

## Must act

- `substrate/analysis` `CalculationForCase`, `CalculationStale`, `calculationForCase` -> none: a calculation an input of which has changed is answered now, whole and with its `status` `stale`, where it was refused `calculation_stale`; the refusal is left for one made before what its evaluation read was kept. `slice/inquiry` reads only its inputs, for the origins of a leg, and says that it is stale from `gradeFactsOf` already; `edge/words` has no words for the refusal, since no screen meets it. The case file, when it is written, carries the status (`v9cwcd`).
- `substrate/analysis` `RecomputeOutcome`, `Recompute` -> none: `partial` is said now also of a workbook with a cell the file cached no value of (counted apart, `counts.uncached`), and of one no cell of which was found to agree (every formula volatile, say); its words in `edge/words` are "Checked in part" since the same pull request, where they were "Agrees in part".
- `substrate/analysis` `CellWhy`, `CellUndetermined`, `EstimateOver`, `spotCheck`, `FrozenUses`, `Workbook`, `LintKind`, `freezeSet` -> none: the new codes `not_looked_for` and `estimate_over` have their words in the same pull request; `Workbook.lintNotChecked` is a list nobody reads yet; the other comments say what the code does.
- `substrate/analysis` `Recompute`, `Calculation`, `startAnalysis` -> none: a count is added that nobody reads yet; what a calculation is evidence of is named to who may see the obligation, and was always answered empty before; the binding of the work kinds is the composition root's, as `ANALYSIS_WORK_KINDS` says.
- `substrate/analysis` `TableUnknown`, `CalculationUnknown`, `PatternResult` -> none: a frozen table of uses, and a target's reading, are absent also to who may not see what states a thing they tell, under the refusals they had; a result over uses of powers names each power beside its events among the ids it rests on.
- `substrate/analysis` `CalculationUnknown`, `CalculationStale`, `TableUnknown` -> none: they say that a target's reading rests too on what states the norm in force, and that a target calculation, or a frozen table of uses, made before what states it was kept is absent to everybody, and is made again.
- `substrate/analysis` `bindingResolver`, `BindingUnknown`, `IngestUnknown`, `BindingRolesRefused` -> none: a binding whose payer, payee or fund is read through a crosswalk is answered only to who may see the crosswalk's table, with its ingests; `substrate/money` asks the resolver before it shows a fact written from a table, so the fact follows both documents (`p80hn5`) and money changes nothing.
- `substrate/analysis` `Calculation` (`evidenceOf`) -> none: an occurrence is named only to who may see also what set it running.
