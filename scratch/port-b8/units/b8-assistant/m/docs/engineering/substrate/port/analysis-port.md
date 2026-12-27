# Port report: `substrate/analysis` (level 5)

Mode RESHAPE from the old `bio-plane/src/calculations` and `workbooks` (`calc-grammar` is `found/calc`'s). Branch `claude/sub-l5-analysis`.

## What was done

- `src/`: `declare.ts` (package, `CALC`, closed lists, 32 ops, `ANALYSIS_WORK_KINDS`), `tables.ts` (23 tables, meaning scope), `state.ts`, `start.ts` (row kind with `kernel/record`, record type `calculation` with `kernel/dimension`, consumers `analysis-patterns`, `analysis-money-ingest`, `analysis-staleness`), `handle.ts` (slot, roster source, grade facts, stalings), `datasets.ts`, `ingest.ts`, `inputs.ts`, `compute.ts`, `calculations.ts`, `sets.ts`, `patterns.ts`, `workbooks.ts`, `proposals.ts`, `platform.ts`.
- Owed items: (1) the start's refusal detail is `kernelCode`; (2) `FormatsPort` replaced by `found/formats` (`readCells`, `readWorkbook`, `writeSpreadsheet`, asynchronous readers, no header: the declared header is a reading, its row dropped where the first row repeats it); (3) `entities`' `entityByIdentifier` admits the scheduler's class (one line, a case); (4) money's `BoundRow` takes `payerFund`/`payeeFund` with their spaces, resolved as a party is, a fund named and unresolved refusing the row (a case).
- Not brought: words, listeners (`onInputChanged`, `onPatternResult`; feeds instead), the old ingest cursor and stamps, the evidence store and chunked text (rows are held in analysis's own table), the five old patterns (their reads need ops the scheduler's class is refused), declared-ops tables, old ids.

## Tests

Old: 212 tests in `test/m/calculations` and `test/m/workbooks` run on the old code (`node --import ./test/platform-sqlite.mjs --test`): 211 pass, 1 fails (`g44-large` "formula-heavy workbooks at the bound", a memory bound of the old engine; dropped).
- **Kept, behaviour re-expressed (81, 16 files):** calculations 14, tables 7, r7-delimiter 5, r15-default-recipe 4, invariants 6, money 5, r14-repeat 2, spotcheck 10, patterns-bound 3, workbooks add 4, bind 4, recompute 3, lint 7, notes 4, export 3 (and g55-ingest's background rows in part).
- **Dropped (131):** old API shapes and words, listeners, declared-ops and registrations, probes, the old evidence store's chunks and memory (r48, g44), content-row sources (r8, r9-source, declare-found), the old application pipeline's fixed templates, `money-cells` locale reading (no locale is declared; see decisions).
- **Added: 44 workerd cases** (tables 9, calculations 11, money 4, sets 5, patterns 3, workbooks 7, proposals 2, slots 3), and one case each in `entities` and `money`. Every refusal code is met by a case except `workbook_over`, `own_words_required` (analysis's work kinds never vouch) and `work_request_id_malformed` (the parser answers `arguments_malformed`).

## Contract changes (users: none in `packages/*/*/contract.ts` or `src`; `app/plane` will bind them)

1. `FormatsPort`, `CellsRead`, `FormulaCell`, `WorkbookRead`, `SheetTable` and `AnalysisStart.formats` removed: `found/formats` is imported (FOLLOW-UPS item 12).
2. `CaptureReader` answers `CaptureRead` (`bytes`, `document`, `grade`): sight and the capture grade must be judged synchronously (slots, `gradeFactsOf`), which bytes alone cannot.
3. `CellWhy` gains `unreadable` (a cell `found/formats` could not read).
4. `Calculation.kind` is `CalculationKind | null`, `null` for a workbook (`addWorkbook` takes no kind).
5. `ANALYSIS_WORK_KINDS` added: the composition root binds work kinds, and acceptance needs them for `judgeUptake`.
6. `AnalysisProposal.recipe` carries `kind`, `terms`, `period` and `inputs`: a recipe alone cannot be created.
7. `startAnalysis`: detail `kernelCode`; its doc says the calculation is a row kind and the gate's rules are kept at analysis's write sites (rows never pass the gate, as money's item 296 (f)).
8. `entities.entityByIdentifier` admits the scheduler (doc); money's `BoundRow` doc names the fund fields (additive).

## Notices taken

`n9yk4qaj0` (`0fw818`: `group`; no code change, the citation's title is unchanged) and `nx75efrwr` (`TraceStep` output may be a `Ratio`; results map a ratio to its value and denominator). `canon notices g5dgnf --take`; none open.

## Decisions (technical, item 208)

- A table's canonical bytes are the canonical JSON of its columns and header, then RFC 4180 CRLF lines: its types are part of what it is, so an adopted types proposal makes a new table. *Tradeoff:* two keys for one dataset typed twice, against types replaced under a key calculations rest on.
- No locale is declared (`Column` has none): every figure two locales read differently is `locale_ambiguous`. *Tradeoff:* more undetermined cells; a locale is an additive field later.
- A file whose delimiter `found/formats` cannot tell is refused `port_refused`, never read as one column.
- Grades: a table is its capture's grade capped at C (a single machine reading, as money's item 296 (a)); a cited figure C; a set or plain draw undetermined; a draw with its question testimony; a frozen table of uses its weakest row's governing attestation.
- Sight: a table follows its capture's document; a calculation is seen only where every input, its threshold and (workbook) every bound source is; a frozen set only where every id is; the focus is shown only to who sees the project. Per item 298, no record is fenced by its focus alone.
- A default share of two tables is the ratio of their counts (the grammar's `share` takes a part selected from its whole).
- Supersession: a table declared with the same vintage key and validity supersedes the held version; the staleness consumer marks calculations over it.
- Staleness re-reads fingerprints, a batch of 100 calculations a firing, a pass an hour (l45a D8); acceptance of a workbook records the act alone.
- One shipped pattern, `waiver_share` v1, over obligations' `heldUses`, sample-bounded at 2,000; labels are codes.
- A target's body is the policy's owner, else its issuer; a stated target definition is answered `differs` (the record holds no words to compare).
- An assistant's proposal names no member; it is taken up only by a member whose suggestions are on.
- Lint covers error values, constants in formulas, hidden inputs and short ranges; `number_as_text` and `totals_not_cross_footed` are not detected (formats gives no stored type for text cells).

## Questions

- `organisations.RosterAnswer` has no field for why a table was not read (vintage undetermined on the date): technical; recommend an additive `notRead` list on the source's answer. Meanwhile such a table is skipped.
- `CallContext` does not name the member an assistant acts for, so `suggestions_off` cannot be judged at proposal for the assistant: technical (kernel/ops); recommend `actsFor` on the context. Meanwhile judged at uptake.
- `j5jjrt` fences records made in a confidential project; analysis has no reader of a project's confidentiality: for Bob only if item 298 does not already settle it; recommend a project reader from `slice/projects`. Meanwhile no focus fences a record.
- Joins through an identifier space need `found/id-spaces`' normalizer, not a dependency: technical; recommend adding it. Meanwhile such a join's rows are undetermined.

## Fixes

From the blind verification (`analysis-verify.md`): 22 fixed, 2 fixed in part (V19, V22, the rest rejected as below), 1 rejected (V21, left as a question on organisations' contract).

- **V1 fixed.** A table may be declared more than once from captures of the same bytes: `data_table` holds one row per declaration (key no longer unique, rows held once); a table is seen through its first declaration the call may see, and a repeat answers the held declaration only where the caller sees it and its focus and it names the same capture, extent, vintage and focus. Case: Bo's public capture of the bytes of Ann's hidden one.
- **V2 fixed.** `calculationsOf` by a project the caller has not joined answers an empty page, as for an id naming nothing (yw3b6b); the case asserting the leak now asserts the empty page.
- **V3 fixed.** `workbookSeen` covers every binding, withdrawn ones included, since a read answers them all. Case added.
- **V4 fixed.** `patternResults` for a project the caller has not joined reads no switch of it, answering as for an id naming nothing. Case added.
- **V5 fixed.** A frozen set's freezings are rows of their own under the set's key; the same ids with other words or another focus are a new freezing, never another member's. Case added. The same rule holds for frozen tables of uses.
- **V6 fixed.** `CALC` is opaque, its sequential form read as legacy (as money's `MNY`). Case added.
- **V7 fixed.** A recipe the machine proposes, or one taken up as proposed, carrying a figure input is refused `arguments_malformed` (the contract already promised no figure of its own); a member's edit may cite one. Case added.
- **V8 fixed.** No input may be named `threshold`, the name the threshold's figure binds under. Case added (difference 10 − 1 is 9).
- **V9 fixed.** A cited figure, a threshold value and a workbook's figure source are read through `kernel/record`'s `readPassage`; a passage the reader says its document does not hold is `passage_unknown` (cannot tell is held). The test world's passage reader takes a list of missing extents. Case added.
- **V10 fixed.** A binding's source is indexed in `calc_input`, so `calculationsOf` by input finds the workbook; the staleness consumer reads workbooks, marking one stale where a standing binding's table is superseded or no longer read, or its figure's document no longer seen; a recompute that agrees or differs sets the workbook's status unless stale. Case added.
- **V11 fixed.** Staleness tells a table input changed from its key alone, never loading rows; ingest reads only its page's rows, by position or by row number, and reads each crosswalk once a page into a map. Behaviour covered by the existing ingest and crosswalk cases; the budget itself is not asserted.
- **V12 fixed.** The gate compares the rate as an exact decimal (`compareDecimals`). Case: `0.20000000000000001` stays shut.
- **V13 fixed.** A target is no longer exempt: a measure set beside a norm states its population and definition and has a denominator (3m3nmn). Cases added.
- **V14 fixed.** Budget against actuals is refused (`recipe_refused`, `budget_period`) unless every fact of both inputs is placed within the calculation's period, the one fiscal period compared; a fact whose period is undetermined is refused, never placed by its label. Each total is selected by its basis, so the bases are stated in the recipe and trace beside the result. A money input's stage column takes the phase where a fact has no stage, else an adopted total was undetermined (found by the new case).
- **V15 fixed.** The export writes formulas for count, sum, difference, ratio, share, compare and round over whole inputs, a selection a criterion states, figure inputs (on their own sheet) and earlier steps; a step with rows set aside, undetermined, or no formula keeps its stored value. A calculation whose inputs no longer read as computed over is refused `export_refused` (`stale`). The case reads the file back and checks each formula.
- **V16 fixed.** `Column` gains `locale` (`decimal_point`, `decimal_comma` or `null`): a stated locale reads its figures, a decimal comma held in canonical form with the two marks exchanged; only with none stated is such a figure `locale_ambiguous`. Case added.
- **V17 fixed.** The relationship column reads "none held"; more uses than `heldUses` answers is refused `table_over`, never frozen short. The case asserts the relationship cells; the 5,000 bound is not reached in a case (5,001 linked uses is too slow for workerd cases). `subject_class`, `reason` and `outcome` stay empty: neither `heldUses` nor time's event holds them.
- **V18 fixed.** An unbound input is a constant a formula reads (its references and defined names); a label no formula reads is no input. Case added; one existing case's expectation corrected.
- **V19 fixed in part.** Totals that do not cross-foot are linted (a grand total of row or column totals whose cached value is not the exact sum of the totals running the other way). Case added. Rejected: `number_as_text`, since `found/formats` gives a constant no stored type, so a number stored as text cannot be told from a number.
- **V20 fixed.** `Recompute` lists its volatile cells. Case added.
- **V21 rejected.** `organisations.RosterAnswer` has no place for why a table was not read, and this port may not change organisations' contract; analysis's doc now says so. Question raised for the coordinator (additive `notRead` on the answer).
- **V22 fixed in part.** Added: `workbook_over`, the `CALC` row-kind resolver through `heldAndVisible`, the target's benchmark and undetermined readings, a norm out of force (yb0qf8) and one whose text is not held (wsgf7m), V1 and V3. Rejected: `own_words_required` cannot be reached, since analysis's work kinds never vouch (`ANALYSIS_WORK_KINDS`); qeqmja's bound of 2,000 is not reached in a case, for the same reason of scale as V17.
- **V23 fixed.** `staleSince`'s doc no longer names its refusal codes.
- **V24 fixed.** The citation of 5zrebd restored above money's case "rows of a bound table become facts".
- **V25 fixed.** `targetReading` takes no terms, and `same_words` is removed from `TargetReading.definition`: two definitions are never judged equal (92cya3).

Contract changes (users: none in `packages/*/*/contract.ts`; `app/plane` binds them): `CALCULATION_ID` opaque (V6); `Input`'s name never `threshold` (doc, V8); `ExportRefused` and `exportCalculation` name `stale` (V15); `FigureLocale` added and `Column.locale` (V16); `freezeUses` may refuse `TableOver` (V17); `Recompute.volatile` (V20); `rosterSource` doc (V21); `staleSince` doc (V23); `TargetReading.definition` loses `same_words` (V25).

## Coordinator's follow-ups

Two changes the coordinator decided after `found/calc`'s level-5 points (xn3q5q: a figure two locales would read differently, with no locale stated, is `locale_ambiguous`), each with workerd cases that fail without it.

1. **Stored amounts are never read as two-way text.**
   - `substrate/money` `detectors` (`boundFact`) bound each fact's amount as text, so a held `12.345` became `locale_ambiguous`. It now binds the held figure itself (`amountCell`: its value or bounds, sign and precision; its currency stays in its own `currency` field, as before). A held figure's precision now reaches the recipe (a rounded or approximate amount is read as one, where the text read it as exact). Case: "a held amount such as 12.345 is bound as the figure held, read exactly".
   - `substrate/analysis` `tableInput`: a column that states a locale holds its figures in the grammar's canonical form (V16), but its field went to calc with no locale, so a held `1,234` or `12.345` became `locale_ambiguous`. A number or integer column that states a locale now goes to calc with the locale `en`, whose marks are the grammar's own. Columns stating none are unchanged (calc agrees with analysis' own `locale_ambiguous`). Case: "a column's figures held in canonical form under its stated locale are summed exactly".
   - No other site hands calc a stored value as text: analysis' money-fact input already binds `Figure`s; obligations, policies and standards call `relate` and `figureReading` on `Figure`s; money's `judge` and `checks` call `parseFigure`, which takes no locale.
2. **V21: a roster table not read says why.** `substrate/organisations`' `RosterAnswer` gains an optional `notRead` (`RosterNotReadCode`, now `vintage_undetermined`). Since `RosterAnswer` is already one table's answer, the list is the source's answers: a table with rows for the units whose vintage does not settle the date is answered with no entries, `more: false` and `notRead`. A vintage out on the date is not answered, as before. `rosterSource` fills it; its doc in analysis' contract says so. Case: "a roster whose vintage does not settle the date is not read, and the answer says why".

Contract changes: organisations `RosterAnswer.notRead?` and `RosterNotReadCode` (additive; users: organisations' `Staffing.rosters`, which spreads each answer, and analysis' `rosterSource`; no other `packages/*/*/contract.ts` or `src` names `RosterAnswer`); analysis `rosterSource` doc. Money's and analysis' other contracts are unchanged.
