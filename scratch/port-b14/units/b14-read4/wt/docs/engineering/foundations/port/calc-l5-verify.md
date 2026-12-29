# `found/calc`: blind verification of the points deferred to analysis

22 December 2026. Verifies commit `71f5417` on `claude/found-calc-l5` (the merge base with `origin/main` to `HEAD`)
against the canon entries the package implements and cites (`atf7gg`, `pj27mz` and its rules, `tgmwsy`, `xn3q5q`,
`cmyks7`, `egakhh`, `xt1he5`, `8amwgg`, `s1s8ce`, `y0t5qf`, `zmnmcn`), the four standards groups (`8d8r8x`, `t0er24`,
`sb2bzx`, `emxdxn`), the contract, and the task's three points. Old code read: `bio-plane/src/calc-grammar/figures.mjs`
and `bio-plane/src/calculations/money-cells.mjs` in the old repository.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/found-calc` (42 tasks pass) and
`pnpm exec biome check packages/found/calc` (clean). Probes: `p1.ts`-`p4.ts` in the session scratchpad
(`calc-l5/`), run with `node --no-warnings` from `packages/found/calc`.

No old ids, TODOs, old comments, SQL or module state were found. Workers safety holds (no state between requests,
no promises, no clock or randomness).

## Findings

### V1 (defect): a rounded bound is widened from its value's trailing zeros, not its printed unit
- Where: `packages/found/calc/src/figures.ts:115-125` (`halfUnit`), used for ranges at `:129-136` (`readingOf`);
  `packages/found/calc/src/parse.ts:149-156` records only "rounded", not the printed unit.
- What: the half unit is worked out from the scaled value, so a bound's printed places are lost. A bound printed with
  more places than its trailing zeros show is read too wide, and a zero bound is read as ±0.5, far narrower than
  its printed unit.
- Evidence: `figureReading("$20-30 million")` gives 15,000,000 to 35,000,000 (printed unit one million: 19,500,000 to
  30,500,000), and `relate("$20-30 million", "$34,000,000")` gives `readings_overlap` where it is `lower`.
  `"$1.50-2 million"`'s low bound is widened by 50,000, not 5,000. `figureReading("$0-3 million")` gives -0.5 to
  3,500,000, and `relate("$0-3 million", "-$1,000")` answers `higher`, settled wrongly (the low bound may be as low as
  -500,000). The single figure has the same fault (`"20 million"` reads 15,000,000 to 25,000,000; `"$0 million"`
  ±0.5): pre-existing there, new for range bounds.
- Breaks: the contract's `figureReading` and `RangeFigure` docs ("half its printed unit either side"); `tgmwsy` (kept
  with its precision); harvest map §6 item 284(b) ("never a rounded figure narrower than the truth").

### V2 (defect): a scale word is carried onto a bound that states its own digits
- Where: `packages/found/calc/src/parse.ts:127-134` (`rangeOf`).
- What: a scale word on one side is copied to the other even when that side is a full grouped number, so the bound
  is read a million times too large instead of bound by bound.
- Evidence: `parseFigure("2 million to 3,250,000")` gives `high: "3250000000000"` (3.25 trillion), marked `rounded`,
  and reads up to 3,255,000,000,000. The port report lists this as an open question, "unchanged meanwhile".
- Breaks: the task's point (3), "a range printed with a scale word is read bound by bound"; `tgmwsy` (read as printed);
  `xn3q5q`'s "never guessed".

### V3 (defect): a stated locale reads a leading zero as a group, so `0.500` in German is 500
- Where: `packages/found/calc/src/locale.ts:41-50` (`grouped` accepts a first group of `0` or `00`).
- What: a whole part whose first group starts with zero is accepted as grouped digits. The old `money-cells` refused
  it (`g[0] !== "0"`), and `locale.ts:35-36`'s own comment says a mark after a lone zero is a decimal.
- Evidence: a `de-DE` field reads `"0.500"` as 500. An `en-US` field reads `"0,500"` as 500, and `"00,500"` as 500.
- Breaks: `s1s8ce` (never coerced), `xn3q5q` (never guessed), `tgmwsy`; the contract's `TableField` (read with that
  locale's marks).

### V4 (defect): every stated locale accepts Indian two-digit grouping
- Where: `packages/found/calc/src/locale.ts:48`; `Marks` (`:6-9`) carries only the marks, not the grouping.
- What: groups of two between the first and the last are accepted whatever the locale, though only Indian locales
  write them.
- Evidence: an `en-US` field reads `"1,23,456"` as 123456. A `de-DE` field reads `"1.23.456"` as 123456.
- Breaks: `s1s8ce`; the contract's `TableField` doc ("the locale ... whose group and decimal marks a cell's number is
  read with").

### V5 (defect): an existing caller's answers change: money's detectors bind canonical decimals with no locale
- Where: `packages/substrate/money/src/detectors.ts:71-81` (`FACT_FIELDS`, no locale) and `:359-361` (`boundFact`
  writes the amount as `figure.value` text); calc's side at `packages/found/calc/src/locale.ts:37,73` and
  `src/evaluate.ts:169-170`.
- What: money writes held amounts as calc's own canonical decimal text, never a figure printed in a locale. Any amount
  with one to three whole digits and exactly three places (`12.345`, `100.125`) is now `locale_ambiguous`, so a
  detector that read it before now answers undetermined. The port report lists money's `detectors` only as binding
  `TableInput`, not as a caller whose answers change.
- Evidence: a sum over `["12.345", "1500.250", "100.125"]` with no locale sets aside rows 0 and 2 as
  `locale_ambiguous` (`p2.ts`).
- Breaks: the task ("keep every existing caller's answers unchanged unless the canon says otherwise"). `xn3q5q`
  concerns a figure as printed by a source, not the engine's own canonical text. Needs either a notice to money
  (bind a locale such as `en`, or bind `Figure` objects) or a convention calc reads without ambiguity.

### V6 (gap): `0,500` with no locale is `locale_ambiguous`, though only one convention reads it
- Where: `packages/found/calc/src/locale.ts:37` (`AMBIGUOUS` allows a lone `0` before the comma, but not before the
  point).
- What: `"0.500"` is read as 0.5, but `"0,500"` is called two-way. No convention reads it as 500 once V3 is fixed, so
  it is one reading (German) that the grammar does not read: `cell_mistyped`, as the port report's rule ("only a
  truly two-way number is undetermined") says.
- Evidence: `figures-in-context.test.ts:72-78` asserts `$0,500` is `locale_ambiguous`. `p1.ts` shows the stated
  `en-US` reading as 500 (V3).
- Breaks: `xn3q5q`, which applies only to a figure two locales would read differently; the contract's
  `locale_ambiguous` doc.

### V7 (gap): the new behaviour is tested only on its easy cases
- Where: `packages/found/calc/test/figures-in-context.test.ts:48-98` (locale), `:150-194` (operands), `:199-246`
  (scaled ranges).
- What is not tested:
  - **Locale reading:**
    - a leading-zero group under a stated locale (V3);
    - a non-Indian locale refusing two-digit groups (V4);
    - an `integer` field with a locale;
    - `locale_ambiguous` reached through a `select` condition, a `sort` or a `group` key, not only `sum`.
  - **Operands named:** the `group` step's sum and the `share` step's (both reach `totals`). These are correct
    in `p3.ts`, but no test holds them.
  - **Scaled ranges:**
    - a zero bound;
    - a bound printed with more places than its trailing zeros (`$1.50-2 million`, `$20-30 million`; V1);
    - a scale word carried onto a grouped bound (V2).

  Every case of V1-V4 passes the suite.
- Breaks: `2nzkzj` / `gjgwft` (tests kept current with the code and proving what nothing else proves); the contract
  items `TableField.locale`, `RangeFigure.lowPrecision`/`highPrecision` and `EvaluationRefused.operands` are tested
  weakly.

### V8 (gap): a table's reading depends on the runtime's locale data, which no key records
- Where: `packages/found/calc/src/locale.ts:18-31` (`marksOf` reads `Intl` at each evaluation),
  `src/evaluate.ts:979`.
- What: a locale's marks come from the runtime's CLDR. CLDR has changed some marks across versions (for example
  `en-ZA` and the `-CH` locales). A Worker's ICU and Node's can differ. The same recipe, inputs and method version can
  then give a different result.
- Evidence: the port report states the tradeoff ("a later ICU could change a locale's marks"). Neither the method
  version nor the result key covers it.
- Breaks: `2gfktb` (the same recipe over the same inputs gives the same result) and `jfn9af` (a result is keyed by
  recipe, inputs and method version), unless the marks are fixed in the package or named in the method version.

## Not findings

- Operands are named in the order the step met them for `compare`, `difference`, `ratio`, `sum`, `group`'s sum,
  `share`, `sort` and `select` conditions (`p3.ts`). No `unit_mismatch` path without operands was reachable: invalid
  bound figures are refused `input_invalid` first.
- An answered table's fields are as declared (the marks symbol is stripped). A joined field keeps its locale.
  Literals are read in the grammar's convention.
- Unsupported or malformed tags (`xx`, `zz-DE`, `und`, `x-private`) are `input_invalid`.
- The contract changes are additive except `UnitMismatch.operands` (required). Only calc constructs a
  `UnitMismatch` (grep over `packages/*/*/contract.ts` and `src`).
