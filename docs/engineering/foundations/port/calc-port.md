# `found/calc`: port report

21 December 2026 (harvest map §6 item 271). LIFT of the old `calc-grammar` into `packages/found/calc`, behind its contract: exact decimals and figures (`src/decimal.ts`, `src/figures.ts`, `src/parse.ts`), the closed grammar (`src/check.ts`), the evaluator over tables bound as row objects or streamed (`src/evaluate.ts`, `src/tables.ts`), result keys, draws and the exact interval (`src/draw.ts`). Words became codes; the old word list, the record grammar's hash (now the caller's `Hashing`), `drawSliced` and the slice yields were left out, as `contracts-wave1.md` lists. No open notice was held on the package.

## Tests

| | Count |
|---|---:|
| Old tests | 37 |
| Kept (ported, some adapted below) | 35 |
| Dropped | 2 |
| Added | 4 |
| Now | 39 (all pass) |

- **Shown on the old code first:** all 37 old tests pass on the old module (`node --test test/m/calc-grammar/*.test.mjs` in the old repository, 37/37).
- **Dropped:** "accepts every figure consequences' parser accepts" (compatibility with a parser that no longer exists: old process; the grammar test covers the forms); the word-key test for `field_shape` and `composed_quantity` (keys of the old word list).
- **Adapted, never to a weaker promise:** `why` texts asserted as codes; `TypeError`s for wrong JavaScript types dropped (the compiler's); the compare step's "computed fact" label is the answer's type; timing bounds (a draw's longest stretch, the interval "in moments") dropped under `56px7a`, their correctness assertions kept; the range-bounds check made exact (rationals, not floats).
- **Added:** decimals (`parseDecimal`, `decimalText`, `addDecimals`, `compareDecimals`); `figureReading`; a business-day span on a jurisdiction and office; cells read as their type (floats, zones, mistyped). Every refusal and undetermined code the contract declares is asserted somewhere.

## Contract changes (additive; users to be noticed)

1. `TableField` gains `unit?`, `currency?` (a cell stating neither is read in them; a cell's own mark wins, `xt1he5`) and `zone?` (date-times' IANA zone, UTC when none). The old fields carried them; without them a column of amounts had no currency and money sums mixed bare and marked cells. **User:** `substrate/analysis` (its `Column` holds a unit or currency and will build `TableField`s).
2. `SetAside` gains `side?: "left" | "right"`: a join's set-aside rows name their input, as the old trace did; a row index alone is ambiguous. **User:** `substrate/analysis` (imports `TraceStep`).
3. New `Ratio` (`numerator`, `denominator`, `value`) in `TraceStep.output` and `Evaluation.result`: the contract answered a ratio or share as its value alone, which breaks `resv46` ("a share and a ratio always carry their denominator"). **User:** `substrate/analysis` (imports `TraceStep`).

No signature changed; every dependent (`...@civicsmith/found-calc`, 29 tasks) typechecks.

## Decisions (technical)

- **The frame's hash** is the caller's canonical JSON of each sorted key, fed in parts to `startSha256`: equal to the old `JSON.stringify` text, so old draws keep their hashes. *Tradeoff:* one `canonicalJson` call per key.
- **`resultKey`** keeps the old member names (`method_version`), so imported results keep their keys (`jfn9af`).
- **A table made from a people input stays people** through select, sort, span, join (either side) and group, so a combined measure never orders people downstream (`36ne80`). *Tradeoff:* a group of people by department cannot be ordered by a combined measure; plain counts and sums still sort.
- **A span's computed field is not composed**, so it sorts (the old behaviour). *Tradeoff:* a difference of two dates is read as one quantity.
- **A sum of a percent and an amount** is `unit_mismatch`; only differing currencies are `sum_mixed_currency` (the old mapped both to the latter).
- **Dates are checked when read** (a day that does not exist is `cell_mistyped`); two whole days in one zone are ordered by their dates without asking civil time, which cut a 40,000-row select, sort by date, span and group from about 52 s to about 5.5 s (measured). Everything else goes to civil time.
- **A JavaScript number cell** is read only when a safe whole number; any other is `cell_mistyped` (never coerced).
- **`draw` with a non-whole `n`** is `draw_too_large`, the one refusal the contract gives for `n`.
- **A streamed table result** read again after the source changed throws on that later read: the evaluation already answered, and the contract's `rows` iterator has no refusal channel.

## Questions (not raised; recommended behaviour followed meanwhile)

| Entry | Kind | Question | Recommended |
|---|---|---|---|
| `cmyks7` | Technical | "Refused, naming both": `UnitMismatch` and `EvaluationRefused` carry only the code. | Add both operands' unit and currency to `UnitMismatch` (additive), and a detail to `EvaluationRefused`; codes only meanwhile. |
| `xn3q5q` | Technical | A figure two locales read differently, with no locale stated, is undetermined; `parseFigure` takes no locale and reads comma thousands, period decimals. | The table's declaration (analysis) states the locale; calc reads the one convention until a locale argument is needed. |
| `36ne80` | Technical | "Its formula is shown beside the ordering": calc holds no formula. | Analysis shows it beside the result; calc only gates the sort. |
| `0fw818` | Technical | The step list says "team" for the identifier `group` (already `contracts-wave1.md` question 1). | Restore `group` in the entry. |

## Known cost

Civil time's `span` takes about 0.19 ms a call without its dropped memo (question `q7x7ndywz`), so a span over 100,000 rows takes about 20 s; the package's suite runs in about 2 minutes, most of it the heap test's 1,000,000-cell recipes.

## Fixes (from the blind verification, `calc-verify.md`)

20 fixed, 2 rejected. Every fix has a test that fails on the code before it (checked by running the new tests over the old `src/`).

| Id | Outcome | Why |
|---|---|---|
| V1 | Fixed | Arithmetic works on each rounded operand's reading; a result stays rounded only where half its unit either side still holds every reading, otherwise it is the range of its bounds (`5jqvyt`, `egakhh`). Rounded 4.2M + 1 is 4,150,001 to 4,250,001. |
| V2 | Fixed | The same rule for rounding: a quotient or round step rounded up or down more than half a unit from the truth is the range of the values either side of it (1/3 up to 2 places is 0.33 to 0.34); to the nearest it stays rounded. |
| V3 | Fixed | A sort reads each value as an interval (a figure's reading; the instants a date covers, from civil time's `bounds`) and sets aside each value that may stand either side of another no vaguer than it (`readings_overlap`, `time_undetermined`); approximate values are set aside `approximate_unsettled`. What is kept is ordered by a relation every pair settles. |
| V4 | Fixed | A ratio with an undetermined part carries both parts and an undetermined value (`input_undetermined`); so does a share whose part or whole is undetermined (`resv46`). |
| V5 | Fixed | A share whose part's select set rows aside has an undetermined numerator and value (`total_undetermined`), those rows named in its trace, never left out of the count (`s0qr67`). |
| V6 | Fixed | A streamed pass reads each step a source answers inside the guard, and closes an iterator left early inside it: a non-object step, a throwing getter or a throwing `return()` is `input_invalid`. |
| V7 | Fixed | A join whose renamed right fields clash with a left field is refused `recipe_invalid` at the step, as a span's clashing `into` is. |
| V8 | Fixed | Row objects are read by their own properties only, and group rows are built with own properties: `__proto__` is kept and an absent `toString` cell is `cell_empty`. |
| V9 | Fixed | A `date` field reads a cell with a time of day as `cell_mistyped`. |
| V10 | Fixed | A sum refuses `sum_mixed_currency` only for two currencies of one unit; a percentage beside an amount is `unit_mismatch` (`xt1he5`), as the decision above already said. |
| V11 | Fixed | A three-letter code is a currency only when ISO 4217 lists it (test code XTS and XXX left out): "5 FTE" is `scale_word_unknown`, "FTE 5" `not_a_figure`. |
| V12 | Rejected | `RangeFigure` keeps its bounds as printed (`tgmwsy`) and carries no per-bound precision; the contract reads a range by its stated bounds. Widening a scaled range's bounds needs a contract change; question for the coordinator below. |
| V13 | Fixed | A range whose sign is not its low bound's is `fields_invalid`. |
| V14 | Fixed | `checkRecipe` copies the recipe once through property descriptors; an accessor or a cycle is refused, a proxy is read once, and evaluation runs on the copy (`fynbp4`). |
| V15 | Fixed | Measured: cost grows with the square of the sample; a frame past 2^31 never finished (the binary search's `>>` truncated to 32 bits, a defect found here and fixed). A sample above 2,000 is now `interval_invalid` (worst case about 2 s at any safe frame size) (`kr2j97`). |
| V16 | Fixed | Tests added for every case listed. |
| V17 | Fixed | `draw` and `interval` return method codes (`bio-draw/1`, `bio-interval/1`); the contract states what each code does (`19f91f`, `6dcx6m`). |
| V18 | Fixed | An answered streamed table has no refusal channel but its iterator; it now throws an error whose message is the code `input_invalid`, no words, and the contract states the case. |
| V19 | Fixed | The division-by-zero test cites `resv46`. |
| V20 | Fixed | The heap test compares each recipe's growth with the growth of holding the same 1,000,000 cells as row objects, measured in the same run, not a fixed 35 MB. |
| V21 | Fixed | The fixture is `test/fixtures/figures.csv`. |
| V22 | Rejected | The code and contract are right (`group`); `0fw818`'s "team" is for the coordinator to fold (already in the questions above). |

### Contract changes (documentation and values; no type changed)

- `add` and `divide`: a result bounds every reading of its operands, rounded only where half its unit holds them, else a range (V1, V2). No other contract imports them; every user of `Figure` (`substrate/analysis`, `contracts`, `money`, `norms`, `policies`) may now receive a range where it had a rounded figure.
- `TableInput`: rows are read by own properties; an answered streamed table that reads another table on a later pass throws `input_invalid` (V8, V18). `evaluate`: the sort's set-aside rule and the join clash (V3, V7). No other contract imports them; `substrate/analysis` evaluates recipes.
- `Draw.method`, `interval`: method codes; `IntervalInvalid`: a sample of at most 2,000 (V15, V17). No other contract imports them; `substrate/analysis` records draws (its `DrawKey` hashes the method).

### Questions for the coordinator

- V12: should a range printed with a scale word ("$4-5 million") be read with each bound widened by half its printed unit, as a single rounded figure is? It needs a per-bound precision on `RangeFigure`. Technical (`tgmwsy`).
- V15: the 2,000 cap on an interval's sample changes what a member can compute. Is 2,000 enough for the samples analysis draws? Technical unless a member needs larger.
- V2/V1: a recipe that asks for rounding up or down now gets a range where the rounding moved more than half a unit; the alternative is labeling it approximate (which settles nothing). Recorded as decided here, for §6 if the coordinator agrees.
