# `found/calc`: the points deferred to analysis' port

22 December 2026. The three calc points harvest map §6 item 284 deferred to `substrate/analysis`' port, made in
`packages/found/calc` (LIFT; the old `calc-grammar` and `calculations/money-cells`). No open notice was held on the
package (`canon notices found/calc`: none).

## What was done

1. **A table's stated locale (`xn3q5q`).** `TableField` gains `locale?` (a BCP 47 tag). A field that states one has
   its cells' numbers read with that locale's group and decimal marks (`src/locale.ts`, from `Intl`, Latin digits;
   spaces and apostrophes as groups, Indian grouping accepted); a number that does not read in it is `cell_mistyped`.
   With none stated, a number two locales read as different values (`1,234`, `1.234`, `0,500`) is set aside with the
   new undetermined code `locale_ambiguous`; every other cell reads as before. A tag not well formed or not supported
   by the runtime is `input_invalid`. Recipe literals keep the grammar's convention.
2. **Both operands named (`cmyks7`).** `UnitMismatch` carries `operands` (each a new `UnitAndCurrency`), and
   `EvaluationRefused` carries `operands?` for `unit_mismatch` and `sum_mixed_currency` (compare, difference, ratio,
   share, sum, sort, select's conditions).
3. **A scaled range bound by bound (`tgmwsy`).** `RangeFigure` gains `lowPrecision?`/`highPrecision?` (`exact` or
   `rounded`; absent is exact). `$2-3 million` stays 2,000,000 to 3,000,000 as printed, each bound rounded, and reads
   1,500,000 to 3,500,000, as each bound printed alone does; arithmetic and comparison work on that reading.

## Tests

| | Count |
|---|---:|
| Before | 49 |
| Kept | 49 (two strengthened: `unit_mismatch` asserted with its operands, as the old tests asserted "naming both") |
| Dropped | 0 |
| Added | 9 (`test/figures-in-context.test.ts`) |
| Now | 58, all pass |

- All 9 added and the strengthened `arithmetic` test fail on the code before this change (run over the old `src/`).
- **Old tests shown on old code:** "R5 ... refused UNIT_MISMATCH naming both" and "R21 relate ... UNIT_MISMATCH naming
  both" pass on the old module (`node --test` in the old repository, 2/2); the old locale reading (`money-cells`
  R49) had no test of its own in `calc-grammar`, and was read for its cases.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-calc --force` (42 tasks pass) and
  `pnpm exec biome check packages/found/calc` clean; `canon stale packages/found/calc`: none.

## Contract changes (additive; users to be noticed)

| Change | Users (contract or code) |
|---|---|
| `RangeFigure.lowPrecision?`, `highPrecision?`; `figureReading`'s doc (a range's rounded bound) | every user of `Figure`: contracts, money, norms, policies (contracts); money `sums`, `judge`, `detectors`, obligations `money`, policies and standards `detail` (code). A scaled range now reads wider. |
| New `UnitAndCurrency`; `UnitMismatch.operands` (required; only calc makes one) | money `sums` (`add`), obligations `money` (`relate`): pass the code through |
| `UndeterminedCode` + `locale_ambiguous` | analysis (its `CellWhy` already has `locale_ambiguous`) |
| `TableField.locale?`; `input_invalid`'s doc | analysis (builds `TableField`s), money `detectors` (binds `TableInput`) |
| `EvaluationRefused.operands?` | analysis, money `detectors` (call `evaluate`) |

## Decisions (technical)

- **The locale is per field**, as the old code's Table Schema field had it; analysis puts the source's or the team's
  locale on each figure field. *Tradeoff:* repeated per field, against one table-wide setting that cannot differ.
- **Marks come from the runtime's `Intl`**, worked out once when the table is bound and carried on the field by a
  symbol (stripped from the answered table's fields), with no module state (`kr2j97`). *Tradeoff:* a later ICU could
  change a locale's marks; a fixed table would need keeping. A runtime default is never used for an unsupported tag.
- **Literals stay in the grammar's convention** (comma groups, a point): a recipe is data in one grammar, never
  read by the table it runs over.
- **Without a locale, only a truly two-way number is undetermined** (one mark, one to three digits then three; a
  point after a lone zero is read). Numbers only another convention reads (`1.234.567`) stay `cell_mistyped`.
- **`parseFigure` takes no locale**: a single figure outside a table reads the grammar's convention, as before.
- **The sum's operands** are the running total's unit and currency and the cell's that differed.

## Questions (not raised; recommended behaviour followed meanwhile)

| Entry | Kind | Question | Recommended |
|---|---|---|---|
| `xn3q5q` | Technical | `parseFigure` outside a table reads `1,234` as 1234 with no locale (money's `judge` reads members' text with it). | Add an optional locale to `parseFigure` when a caller holds one; unchanged meanwhile. |
| `tgmwsy` | Technical | A scale word on one side is carried to the other, so `2 million to 3,250,000` reads up to 3.25 trillion, while `1,500-2,000 million` reads right. | Refuse a range whose word is carried onto a bound written with group marks (`not_a_figure`), never guessing; unchanged meanwhile. |
