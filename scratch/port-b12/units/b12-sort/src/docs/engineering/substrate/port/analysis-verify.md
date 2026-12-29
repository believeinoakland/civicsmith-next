# `substrate/analysis`: blind verification

Verified against the canon (g5dgnf, tn6c9t and every entry below it, p3t6zb), `contract.ts`, the contracts of its dependencies and the standards 8d8r8x, t0er24, sb2bzx and emxdxn, on branch `claude/sub-l5-analysis` at 258ecb2. The changes to `substrate/entities` and `substrate/money` (owed items 3 and 4) were read too.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-analysis --filter=...@civicsmith/substrate-entities` passes (47 tasks; analysis 52 cases, 0 failed). `pnpm exec biome check packages/substrate/analysis` is clean. Every citation's key exists and its title is current.

Probes were run as extra workerd cases outside the repository, over the package's own `test/workers/support.ts`. Results are marked "probe" below.

Severity: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means a promise is missing, weakly kept or weakly tested. **standard** means a departure from a coding, commenting, test or words standard.

## Sight

**V1 (defect)** `src/datasets.ts:416-417`. Declaring a table whose canonical bytes are already held returns the held row whatever the caller's sight, through `tableOf(ctx, held)` with no `tableSeen` check. Probe: Ann declares a CSV from a capture restricted to project A. Bo then declares the same bytes from a public capture. Bo's answer carries the hidden capture's address (`capture` equal to Ann's), and its `by`, `at` and `vintage`. Bo's own `readTable` of that key then answers `table_unknown`. So one act leaks a hidden capture's address and existence, and a table from a public document is withheld because a hidden project captured the same bytes. The re-declaration's own vintage and focus are also dropped silently. Breaks wh3v52, p80hn5 and the sight ruling (item 298). The fix needs a table's sight to follow any capture it was declared from that the caller may see, or a key that includes the capture.

**V2 (defect)** `src/calculations.ts:257-262`, `src/inputs.ts:329-342`, `src/state.ts` (`seesProject`). Analysis's records are never fenced by the project they were made in. `calculationsOf({focus: P})` answers every calculation whose focus is P to a caller who has not joined P. Each item's `focus` is masked to `null`, but the query itself says the items are P's. Probe: Bo lists project A's calculation and reads its `question` ("Secret project question?"). The case `test/workers/calculations.cases.ts:311-316` asserts this behaviour. j5jjrt says records made in a confidential project are fenced to it until publication, and item 298 says to withhold what is a project's own thinking. Neither `calculationRow` nor `tableRow`, `setRow`, `drawRow` or `workbookRow` looks at `focus`. At the least, `calculationsOf` by focus must answer only to a caller who has joined the project.

**V3 (defect)** `src/workbooks.ts:651` (`readWorkbookRun` returns every binding), `src/inputs.ts:362-372` (`workbookSeen` checks standing bindings only). A withdrawn binding's source is answered to any caller who may see the workbook. Probe: Ann binds a cell to a figure citing a document restricted to project A. Bo's `readWorkbook` is refused while the binding stands. Once it is withdrawn, Bo's read succeeds and shows the hidden document's id, the passage and the figure. Breaks 4xadaf and wh3v52.

**V4 (defect)** `src/patterns.ts:177-190`. `patternResults` takes any project id, joined or not, and whether results come back reveals whether that project's members switched a pattern off. It also confirms a hidden project's id names something. Breaks yw3b6b (a hidden project answers as an id that names nothing). The case at `test/workers/patterns.cases.ts:67` queries `PRJ-2026-0002`, a project nobody has joined.

**V5 (defect, low)** `src/sets.ts:90-92`. `freezeSet` with ids already frozen answers the held set: another member's query in their words, their name, and a set made in a project the caller may not have joined (its focus masked). This leaks a project's own thinking in the same way as V1. Breaks j5jjrt and item 298.

**V6 (defect, low)** `contract.ts:113-116`, `src/declare.ts:40-43`. `CALC` ids are sequential, so the gaps in the numbering show how many calculations a caller is not shown. wh3v52 says a withheld calculation is answered "exactly as an absent one". Money made `MNY` opaque for this reason (its contract, citing m6svhy).

## Only the evaluator computes (ryy53v)

**V7 (defect)** `src/proposals.ts:37-45`, `src/compute.ts`. A recipe the assistant proposes may name `{figure, cites}` inputs whose values the model wrote. They are checked only for the visibility of the cited document, and taking the proposal up as proposed stores a calculation over them. Probe: the assistant proposes inputs `999999` and `3`. Ann takes it up, and `CALC-2026-0001` stores `333333`, graded C. This breaks mm1ddk ("produces no figure from its own knowledge"), ryy53v ("no number is taken ... from a model") and the contract's `AnalysisProposal` promise ("It carries no figure of its own"). `test/workers/proposals.cases.ts:79` cites mm1ddk but no case proposes a figure.

**V8 (defect)** `src/compute.ts:450-451` and `487-488`. An input named `threshold` is silently replaced by the threshold's figure in the evaluator's bindings. In the result key, its fingerprint is overwritten by the threshold's hash. Probe: input `threshold` = 10, `y` = 1, threshold value 5, recipe `difference(threshold, y)` gives 4, not 9. The stored number does not come from the input the member named (ryy53v), and the result is not keyed by that input (jfn9af). The name should be refused, or the threshold bound under a reserved name.

**V9 (gap)** `src/inputs.ts:135-147`, `src/compute.ts:191-199`, `src/workbooks.ts:477`. A cited figure, a threshold value or a workbook's figure source is checked only for the visibility of the document the passage names. The passage's extent is never resolved, so a passage that does not exist is accepted and the input is graded capture C. The contract defines `passage_unknown` as "a passage lies in no document the call's sight may see"; nothing checks that the passage lies anywhere. Relates to ryy53v and 8t6pj7.

## Staleness and budgets

**V10 (gap)** `src/calculations.ts:475` (`engine = 'recipe'`) and `src/workbooks.ts:481-486` (a binding's source is never added to `CALC_INPUT`). A workbook calculation is never marked stale, and `calculationsOf({input})` never lists a workbook that binds the table. Probe: a table bound into a workbook is superseded. The recipe calculation over it is marked `stale`; the workbook stays `unchecked`. Breaks r2pxqg ("a table's vintage superseded"). A workbook's `status` is also never set from its recomputes.

**V11 (gap, budget)** `src/calculations.ts:481` and `src/inputs.ts:124`. The staleness consumer calls `bindInput`, which loads every row of every table input (`tableInput`) only to read the fingerprint, which for a table is its key. It does this for up to 100 calculations a firing. `src/ingest.ts:318` reloads the whole table on every page of 500 rows. `src/ingest.ts:272` rescans the whole crosswalk table for every payer and payee cell, so a page costs rows × crosswalk rows. These are the "within its budget" promises of `startAnalysis` and rd9d8p, and rw0sg1.

**V12 (defect)** `src/patterns.ts:123` and `188`. The 20% gate is tested on `Number(rate)`, a float of the administrator's decimal text. Probe: `"0.20000000000000001"`, above 20%, opens the gate. Breaks 8bpbsz, and 8amwgg (exact decimal arithmetic).

## Calculations

**V13 (gap)** `src/compute.ts:438`. A calculation of kind `target` against a norm is exempt from the population and denominator requirement. 3m3nmn refuses a measure with no denominator or no stated population "where it is set beside a norm", and a target reading is exactly that.

**V14 (gap)** `src/compute.ts:279-312`. `budget_against_actuals` sums every row of each input into one total, whatever their fiscal periods (including undetermined ones, item 296), and states no basis beside the result. e7mmdx asks for a comparison per fiscal period with the bases stated.

**V15 (gap)** `src/calculations.ts:318-362`. The export writes formulas only for a `count` or `sum` of a whole input. Every other step (ratio, share, difference, compare, select, group) is a cached constant, so the file does not recompute to the stored results. It also binds the inputs as they are now, so a stale calculation exports data that disagrees with its stored steps. `test/workers/calculations.cases.ts:347-357` checks only the zip's first two bytes. Breaks 4994gh.

**V16 (gap)** `src/datasets.ts:164-165` and `185`. No column, table or profile can state a locale, so every `1,234` or `1.234` in a number column is undetermined. xn3q5q makes such a figure undetermined only "with no locale stated".

## Tables of uses, rosters and workbooks

**V17 (defect)** `src/sets.ts:375-396`. Problems in `freezeUses`:
- The `subject_class`, `reason`, `outcome` and `relationship` columns are always `null`. An empty relationship reads `null`, not "none held" (b0fwqj, and the contract's `FrozenUses`).
- The outcome-share and reason measures of 9pqt3j cannot be computed.
- `heldUses`' `more` is ignored, so past 5,000 uses a short table is made silently (9rdt90; s0qr67 asks for what was not counted to be stated).
- The case `test/workers/sets.cases.ts:235-237` cites b0fwqj but asserts no cell.

**V18 (defect)** `src/workbooks.ts:294-303`. Every constant cell that no binding covers, including a text label such as "Total", counts as an unbound input, which drops the workbook's grade to testimony D. Probe: a workbook holding the label "Total" and a formula `1+1` is graded D through `unbound`. w8nq59 defines an input cell as "a constant a formula reads", and 4zqt8h grades unbound inputs only.

**V19 (gap)** `src/workbooks.ts:143-176`. Lint never reports `number_as_text` or `totals_not_cross_footed`, which are listed in `LintKind` and required by w44jb0.

**V20 (gap)** `src/workbooks.ts:592-594`. Volatile cells are only counted. The `Recompute` type has no list of them, while xydm9p says "a volatile cell is listed".

**V21 (gap)** `src/handle.ts:63-64` against `contract.ts:288-289`. The contract promises that a roster table whose vintage is undetermined on the date "is not read, and says why". The source skips it silently, and `RosterAnswer` has no place for a why.

## Tests

**V22 (gap)** Contract items and refusal codes untested or tested weakly:
- `workbook_over` and `own_words_required` are never asserted.
- The row kind's resolver (item 293: a leg citing a calculation resolves only for who may see it whole) has no case calling `heldAndVisible` on a `CALC` id with a caller who may not see an input.
- The target reading is tested only where the norm binds (`test/workers/calculations.cases.ts:359-405`). The benchmark (`binds: false`, `notBindingOn`) and undetermined branches (m8xvcm, 7knp8b, v1158f) are untested, as are a norm not in force (yb0qf8) and a norm whose text is not held (wsgf7m); only an unknown norm is refused.
- qeqmja is cited at `test/workers/patterns.cases.ts:20`, but no case stops a gathering at its bound.
- The withdrawn-binding and same-bytes sight cases of V1 and V3 are absent.

## Standards

**V23 (standard)** `contract.ts:924-926`. The doc comment of `staleSince` enumerates its own refusal codes, which xh1y8s keeps in the type only.

**V24 (standard)** `packages/substrate/money/test/workers/facts.cases.ts:583-630`. The new fund case was inserted below the existing `// canon:5zrebd` line, which moved that citation off the case it was above (now at line 630), so the case "rows of a bound table become facts ..." no longer cites 5zrebd. This breaks c5whws and jjnbmj.

**V25 (standard)** `src/compute.ts:384-385`, `contract.ts:680`. `targetReading` takes `terms` and discards it (`void terms;`). The contract's `"same_words"` value can never be produced, so the type promises a reading the code cannot give.
