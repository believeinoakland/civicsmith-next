# found/calc: blind verification

Verified against the canon entries the package implements (atf7gg, pj27mz and its twelve rules, resv46, s0qr67,
tgmwsy, 8amwgg, egakhh, cmyks7, xt1he5, j8r8nb), `contract.ts`, the contracts of `found/civil-time` and
`found/jurisdictions`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn. Branch `claude/found-calc` at
3d43a01.

Checks: `pnpm turbo run typecheck test --filter=@civicsmith/found-calc...` passes (6 tasks; 39 calc tests pass when
run without the cache, 107 s); `pnpm exec biome check packages/found/calc` is clean; `canon stale` has no stale
citations; `canon notices found/calc` has no open notices. The probes are in
/tmp/claude-0/s/888444826576/scratchpad/calc (p1.ts to p5.ts, run with `node --no-warnings`).

Severities: **defect** means behaviour breaks a canon entry or a contract promise. **gap** means something is
untested, weakly guarded or unbounded. **standard** means a departure from the coding, commenting, test or
words-as-codes standards.

## Findings

### V1 (defect): a "rounded" result of arithmetic claims less uncertainty than it has, so `relate` settles comparisons wrongly
- Where: `packages/found/calc/src/figures.ts:137` (combinePrecision), `:145` (makeFigure), `:102` (halfUnit), and its
  use in `:114` (readingOf) and `:293` (relate).
- What: when a rounded operand goes into add, subtract or multiply, the result is labeled `rounded`. Its reading is
  then rebuilt from the trailing zeros of the new value, not carried over from the operands. So the result's interval
  can be far narrower than every reading of the operands allows, and `relate` (and the `compare` step, and the
  conditions of `select`) can answer `lower` or `higher` where the truth is undetermined.
- Evidence (p1.ts):
  - `add(rounded 4200000, exact 1)` gives `4200001`, rounded, read as 4200000.5 to 4200001.5. `relate` of that and
    4210000 gives `"lower"`, but 4.2 million printed may be as much as 4,250,000.
  - `add(rounded 4.2M, rounded 4.2M)` gives 8400000, read as ±50,000 (truly ±100,000). `relate` of that and 8490000
    gives `"lower"`.
  - `multiply(rounded 4.2M, 3)` gives 12600000, read as ±50,000 (truly ±150,000). `relate` of that and 12700000
    gives `"lower"`.
  - The comment at `figures.ts:99-101` says the half unit "can only overstate the unit". That holds for parsed
    figures, not for computed ones.
- Breaks: 5jqvyt (a comparison is undetermined unless every reading agrees); the contract on `relate` ("a rounded
  figure standing for half a unit either side", which arithmetic results do not honour); egakhh in spirit (a result
  bounding every reading).

### V2 (defect): rounding up or down is labeled "rounded" and read as half a unit either side, though its error is up to a whole unit on one side
- Where: `packages/found/calc/src/figures.ts:241` (afterRounding), `:272-273` (divide), `:289-290` (round).
- What: `divide` (and the `ratio`, `share` and `round` steps) under mode `up` or `down` marks an inexact result
  `rounded`. `readingOf` then widens it by half its last place on each side, which does not contain the true value.
- Evidence (p1.ts):
  - `divide(1, 3, {places: 2, mode: "up"})` gives `0.34`, rounded, read as 0.335 to 0.345. `relate` of that and
    0.334 gives `"higher"`, but 1/3 is 0.3333.
  - `divide(2, 3, {places: 2, mode: "down"})` gives `0.66`. `relate` of that and 0.6662 gives `"lower"`, but 2/3 is
    0.6667.
- Breaks: 5jqvyt, nc5nfq (the stated mode must be honoured in what the result stands for), and the contract on
  `relate`.

### V3 (defect): a sort puts rows out of order when some pairs are undecided
- Where: `packages/found/calc/src/evaluate.ts:771-780` (the cmp function, which answers 0 for an undecided pair) and
  `:395-405` (mergeSort).
- What: for date fields, a pair that civil time cannot order (an EDTF band against a day inside it) is treated as a
  tie. That makes the comparator non-transitive, so the merge sort can put a decided pair in the wrong order. Numeric
  fields have a related problem: approximate and rounded values are ordered by their stated value, though `relate`
  calls those pairs undetermined. Only ranges are set aside (`range_unordered`).
- Evidence (p5.ts): rows `b: 2020-06-01`, `a: 2020`, `c: 2020-01-01` sorted `asc` come back as b, a, c, so 2020-06-01
  is placed before 2020-01-01, and nothing is set aside. `about 10` is sorted above `9` as a settled order (p4.ts,
  p5.ts).
- Breaks: 36ne80 and the contract on `evaluate` ("orders by one numeric or date field"; every row it cannot decide is
  set aside and named, never coerced); 5jqvyt (approximate figures settle no ordering).

### V4 (defect): a ratio whose numerator or denominator is undetermined loses both parts
- Where: `packages/found/calc/src/evaluate.ts:477-486` (ratio step) through `:864-870` (access.value throws
  InputUndetermined) and `:886-887`. A `share` whose whole is undetermined goes the same way (`:488-489`).
- What: if the denominator step is undetermined (a sum with an empty cell, say), the ratio step's output is a bare
  `{undetermined, why: "input_undetermined"}`, not a `Ratio` with `numerator`, `denominator` and `value`.
- Evidence (p2.ts): sum `s` over a table with an empty cell, then `ratio x / s`. The result and trace output are
  `{"undetermined":true,"why":"input_undetermined"}` with no denominator. The `share` step does keep its parts in the
  same case (`:504-510`).
- Breaks: resv46 (a ratio always carries its denominator); the contract's `Ratio` and `TraceStep.output` ("a ratio
  with its parts").

### V5 (defect): a share counts undecided rows in its denominator but treats them as outside the part, and states an exact value
- Where: `packages/found/calc/src/evaluate.ts:493-503`, `:511-512` (share).
- What: the part's select sets aside rows it cannot decide, and those rows are dropped from the numerator. The whole
  still counts them (or totals their amounts) in the denominator. The share is then given as a determinate value with
  an empty `setAside`.
- Evidence (p2.ts, p4.ts): a whole of 4 rows (`a`, empty, empty, `b`) with part `k eq "a"` gives a share of 1/4 =
  0.250000000000, `exact`, with the share step's setAside `[]`. With `field: "v"`, the share is 1/6 = 0.1667, though
  the undecided row holding 2 could make it 3/6.
- Breaks: s0qr67 (values that could not be counted are counted apart and stated, never counted as zero); the contract
  on `evaluate` (never read as zero). The share should be a range over the undecided rows, or undetermined, and should
  name them.

### V6 (defect): a streamed source that misbehaves on a later pass makes `evaluate` throw, not refuse
- Where: `packages/found/calc/src/tables.ts:128` (`s.done` read outside the guarded `it.next()` call) and `:135`
  (`it.return()` unguarded in `finally`).
- What: a source that passed the first pass, then on a later pass answers `next()` with a non-object, or whose
  `return()` throws, makes `evaluate` throw a `TypeError` or the source's own `Error`.
- Evidence (p2.ts): "bad later pass" throws `TypeError: Cannot read properties of undefined (reading 'done')`, and
  "return throws" throws `Error: boom`.
- Breaks: the contract on `evaluate` ("Never throws for a refusal"); `input_invalid` ("a streamed table reads
  differently on a later pass"); 19f91f (a refusal is a code, never an exception).

### V7 (defect): a join can produce two fields of one name and overwrite the left cell
- Where: `packages/found/calc/src/evaluate.ts:712` (fields) and `:729-731` (rows).
- What: right-hand fields are renamed `<right>.<field>` without checking for a clash with the left fields.
- Evidence (p4.ts): a left table with fields `k` and `u.k`, joined to `u` on `k`, gives fields `["k","u.k","u.k"]`. Row
  `{"k":"1","u.k":"1"}` loses the left value `"L"`.
- Breaks: the contract on `evaluate`, since its table result must be bindable as a `TableInput` and the binding
  refuses duplicate names (`fieldsValid`, `:811`). It also silently drops a cell, which is never coerced.

### V8 (defect): field names `__proto__` and inherited names are mishandled
- Where: `packages/found/calc/src/check.ts:70` (isFieldName accepts any string), `evaluate.ts:567-571` (group writes
  `out[f.name]`), and `tables.ts:57` (`row[name]` reads inherited properties).
- Evidence (p2.ts):
  - Grouping by a declared field `__proto__` gives rows with only `count`: the key column is silently dropped.
  - A declared field `toString` that a row lacks is set aside as `cell_mistyped` (it reads `Object.prototype.toString`),
    not `cell_empty`.
- Breaks: the contract on `evaluate` (cells read as their field's type, never coerced, and set aside with the right
  why).

### V9 (defect): a `date` field accepts a date-time cell
- Where: `packages/found/calc/src/evaluate.ts:150-164` (readCell treats `date` and `datetime` alike) and `:109-116`.
- Evidence (p2.ts): a `date` field holding `2024-01-01T10:00` is read as a minute-precision date-time. A span in hours
  over it gives `3`, exact, with nothing set aside.
- Breaks: the contract's `cell_mistyped` ("a cell does not read as its field's type; it is never coerced").

### V10 (defect): a percentage in a currency column is refused as `sum_mixed_currency`, not `unit_mismatch`
- Where: `packages/found/calc/src/evaluate.ts:352-354`.
- What: the refusal code is picked by comparing only the currencies. A `5%` cell (unit percent, no currency) against
  a USD amount is called mixed currency.
- Evidence (p4.ts): a column with `currency: USD` and rows `5%` and `1` gives `sum_mixed_currency`.
- Breaks: xt1he5 (a percentage is never an amount), cmyks7, and the meanings of the contract's codes.

### V11 (gap): any three capital letters after the digits are read as a currency
- Where: `packages/found/calc/src/parse.ts:57-60` (and `CODE` at `:27`; the code before the digits in `FIGURE` at
  `:26`).
- Evidence (p1.ts): `parseFigure("5 FTE")` gives `currency: "FTE"`, and `"5 PCT"` gives `currency: "PCT"`.
- Breaks: the contract on `SingleFigure` ("its ISO currency code"). Nothing checks against ISO 4217, so a unit is
  taken for money and the money sum rule then misfires.

### V12 (gap): a range's scaled bounds are read as exact, though the same bound printed alone is rounded
- Where: `packages/found/calc/src/parse.ts:104-138` (rangeOf keeps no precision) and `figures.ts:89-92`.
- Evidence (p3.ts): `relate("$4-5 million", $5,000,001)` gives `"lower"`, but `relate("$5 million", $5,000,001)` gives
  `readings_overlap`.
- Breaks: tgmwsy (kept with its precision) and the contract's half unit for printed rounding. A range's bounds should
  be widened by their printed unit.

### V13 (gap): a range figure's `sign` is not checked against its low bound
- Where: `packages/found/calc/src/figures.ts:58-65`.
- Evidence (p3.ts): `{low:"-1", high:"2", sign:"+", precision:"range"}` is accepted by `figureReading` and every
  operation.
- Breaks: the contract on `RangeFigure` ("the sign of its low bound"); `fields_invalid` is never given for it.

### V14 (gap): a recipe's getters and proxies are run, and they can make `evaluate` throw
- Where: `packages/found/calc/src/check.ts:65-69` (`plain` checks only the prototype) and `:164-209` (reads fields
  through property access). `evaluate.ts:839` checks the recipe and then runs the same object again.
- Evidence (p2.ts): a plain object whose `from` is a getter passes `checkRecipe` (`ok: true`), and `evaluate` then
  throws `TypeError` once the getter answers differently.
- Breaks: fynbp4 ("no user code is run"); the contract on `evaluate` ("Never throws for a refusal"). Data from JSON
  cannot hold a getter, but the item takes `unknown`. Accessor properties should be refused, or the checked recipe
  copied as plain data.

### V15 (gap): `interval` has no bound on its cost
- Where: `packages/found/calc/src/draw.ts:136-148`, `:150-188`.
- Evidence (p3.ts): `interval(1_000_000, 20_000, 1000, "0.95")` takes about 13 s of CPU in one call.
- Breaks: kr2j97 in spirit (safe for Workers: a request's CPU time is limited). The package states no size limit, and
  the contract no refusal for one. Either bound it in the contract or say who calls it off the request path.

### V16 (gap): missing tests for the failures above
- Where: `packages/found/calc/test/arithmetic.test.ts:303-362`, `test/recipe.test.ts:249-309` and `:528-587`, and
  `test/streamed.test.ts:295-361`.
- What is untested:
  - the reading of a rounded result of add, subtract or multiply, and of `up` and `down` rounding (V1, V2);
  - a sort over undecided dates or approximate figures (V3);
  - a ratio with an undetermined part (V4);
  - a share whose part's select set rows aside (V5);
  - a later pass whose iterator answers a non-object or whose `return` throws (V6);
  - a join whose renamed fields clash (V7);
  - the faults of range figures beyond `range_inverted` (V13);
  - `parseFigure` with a three-letter word that is not a currency (V11).

### V17 (standard): the draw and interval `method` values are English prose returned from a foundation
- Where: `packages/found/calc/src/draw.ts:10-12` (`DRAW_METHOD`, `INTERVAL_METHOD`).
- What: `method` holds sentences ("rank each key by sha256(...), lowest first (ties by key), take the first n"; "exact
  hypergeometric, equal tails, counts in the frame"), which a member may read.
- Breaks: 19f91f (packages return codes; words are bound at the edge) and 6dcx6m (foundations: no words). A method
  code such as `bio-draw/1` would suffice, with its description bound at the edge. The contract only says
  `method: string`.

### V18 (standard): an English message thrown from a later pass of an answered streamed table
- Where: `packages/found/calc/src/tables.ts:278`.
- What: `throw new Error("the streamed source read differently on a later pass (...)")` carries words. The answer's
  `rows()` throws where the contract promises a table.
- Breaks: 19f91f (a refusal is a code, never an exception) and the "Never throws" promise. At least, the contract
  should state this case.

### V19 (standard): a test that proves resv46 does not cite it
- Where: `packages/found/calc/test/arithmetic.test.ts:266` (division by zero is undetermined).
- Breaks: jjnbmj and c5whws (a test cites the requirement it proves, directly above it).

### V20 (standard): the 79-second heap-threshold test depends on the environment
- Where: `packages/found/calc/test/streamed.test.ts:363-389` (and the 27 s read-ahead test at `:255`).
- What: the test passes or fails on V8's measured heap growth under `--expose-gc` against a fixed 35 MB threshold, in
  a child process, and takes 79 s (`.turbo/turbo-test.log`).
- Breaks: 56px7a (no test is load-dependent; an error the test environment may cause leaves doubt about every red).

### V21 (standard): an old module id is carried in a fixture's file name
- Where: `packages/found/calc/test/fixtures/m-m1-figures.csv`, read at `test/parse.test.ts:157`.
- What: `m-m1` is the old repository's module id (the file has the same name in
  `civicsmith-copy/bio-plane/test/m/calc-grammar/fixtures`).
- Breaks: 253mer and pz5jfw in spirit (no old ids). Rename it to say what it holds (city-report figures).

### V22 (gap, in the canon, not the code): 0fw818 names the step "team"
- Where: canon 0fw818 ("select, count, sum, difference, ratio, share, team, span, ...").
- What: the American English sweep (§6 item 180) changed the grouping step's name to "team". The contract keeps
  `group` ("keeps the identifier the grammar has always had"), and 253mer keeps `group` in identifiers. Read
  literally, the rule makes `group` "any other step". This is for the coordinator to fold. The code is right.

## Clean

- Workers safety: no mutable module state, no promises, and no clock or randomness. The locked child-process test
  proves this.
- Decimal division under every mode matches an independent oracle. The exact sums, the frame hash, the draw and the
  interval match their oracles.
- Every refusal and undetermined code in the contract is exercised by at least one test.
- No TODO or FIXME, no old ids in comments, no SQL, and no `any` in `src/`.
