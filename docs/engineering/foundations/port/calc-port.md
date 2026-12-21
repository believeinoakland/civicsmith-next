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
