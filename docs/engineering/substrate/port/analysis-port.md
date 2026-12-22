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
