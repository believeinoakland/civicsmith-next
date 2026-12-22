// Exact decimals and the arithmetic of figures: exact against independent BigInt oracles, the refusals by code, and the
// interval a figure stands for.
import assert from "node:assert/strict";
import { test } from "node:test";
import { addDecimals, compareDecimals, type Decimal, decimalText, parseDecimal } from "../contract.ts";
import { add, divide, fig, figureReading, multiply, range, relate, round, signed, subtract } from "./support.ts";

const MODES = ["half_even", "half_up", "down", "up"] as const;

// An independent oracle: a rational p/q rounded to `places` by the mode's definition.
function oracle(p0: bigint, q0: bigint, places: number, mode: string): [bigint, boolean] {
  let p = p0;
  let q = q0;
  if (q < 0n) {
    p = -p;
    q = -q;
  }
  const scaled = p * 10n ** BigInt(places);
  const fl = scaled >= 0n ? scaled / q : -((-scaled + q - 1n) / q);
  if (fl * q === scaled) return [fl, true];
  const ce = fl + 1n;
  const dLo = scaled - fl * q;
  const dHi = ce * q - scaled;
  const neg = scaled < 0n;
  const towardZero = neg ? ce : fl;
  const away = neg ? fl : ce;
  let r: bigint;
  if (mode === "down") r = towardZero;
  else if (mode === "up") r = away;
  else if (dLo !== dHi) r = dLo < dHi ? fl : ce;
  else r = mode === "half_up" ? away : fl % 2n === 0n ? fl : ce;
  return [r, false];
}
// What a rounding of p/q answers: exact when nothing was lost; rounded at the mode's value when half its unit either side
// still holds p/q; otherwise the range of the values below and above p/q, so no reading is narrower than the truth.
function rounded(p0: bigint, q0: bigint, places: number, mode: string): string[] {
  const [want, exact] = oracle(p0, q0, places, mode);
  if (exact) return [asDecimal(want, places), "exact"];
  const [p, q] = q0 < 0n ? [-p0, -q0] : [p0, q0];
  const scaled = p * 10n ** BigInt(places);
  const off = scaled - want * q;
  if (2n * (off < 0n ? -off : off) <= q) return [asDecimal(want, places), "rounded"];
  const [fl] = oracle(p, q, places, "half_even");
  const lo = fl * q > scaled ? fl - 1n : fl;
  return [asDecimal(lo, places), asDecimal(lo + 1n, places), "range"];
}
const written = (r: any) => (r.precision === "range" ? [r.low, r.high, "range"] : [signed(r), r.precision]);
const neg = (s: string) => (s.startsWith("-") ? s.slice(1) : `-${s}`);
const asDecimal = (n: bigint, places: number) => {
  const neg = n < 0n;
  let d = (neg ? -n : n).toString().padStart(places + 1, "0");
  if (places) d = `${d.slice(0, -places)}.${d.slice(-places)}`;
  return neg && /[1-9]/.test(d) ? `-${d}` : d;
};
const big = (s: string): [bigint, number] => {
  const [i = "", f = ""] = s.replace("-", "").split(".");
  return [BigInt(i + f) * (s.startsWith("-") ? -1n : 1n), f.length];
};

test("decimals are read, written, added and compared exactly; anything but a signed decimal string is refused", () => {
  const grid = ["0", "0.1", "-0.30", "1.005", "-12.75", "99999999999999999999.99", "0.0000000001", "-7"];
  for (const a of grid) {
    const d = parseDecimal(a) as Decimal;
    assert.equal(decimalText(d), a);
    for (const b of grid) {
      const e = parseDecimal(b) as Decimal;
      const [x, xs] = big(a);
      const [y, ys] = big(b);
      const s = Math.max(xs, ys);
      const X = x * 10n ** BigInt(s - xs);
      const Y = y * 10n ** BigInt(s - ys);
      assert.equal(decimalText(addDecimals(d, e)), asDecimal(X + Y, s), `${a}+${b}`);
      assert.equal(compareDecimals(d, e), X < Y ? -1 : X > Y ? 1 : 0, `${a} vs ${b}`);
    }
  }
  assert.equal(decimalText(addDecimals(parseDecimal("0.1") as Decimal, parseDecimal("0.2") as Decimal)), "0.3");
  for (const bad of ["", "1e5", "+1", "1.", ".5", "1.2.3", "--1", " 1", "NaN", "Infinity", "1,000"])
    assert.equal(parseDecimal(bad), null, bad);
});

// canon:8amwgg — Arithmetic on a figure is exact decimal arithmetic, never floating point
test("add, subtract and multiply are exact (0.1 + 0.2 is 0.3), over every pair of a grid of signed decimals", () => {
  assert.equal(add(fig("0.1"), fig("0.2")).value, "0.3");
  const grid = ["0", "0.1", "0.2", "-0.3", "1.005", "-12.75", "99999999999999999999.99", "0.0000000001", "-7"];
  for (const a of grid)
    for (const b of grid) {
      const [x, xs] = big(a);
      const [y, ys] = big(b);
      const s = Math.max(xs, ys);
      const X = x * 10n ** BigInt(s - xs);
      const Y = y * 10n ** BigInt(s - ys);
      assert.equal(signed(add(fig(a), fig(b))), asDecimal(X + Y, s), `${a}+${b}`);
      assert.equal(signed(subtract(fig(a), fig(b))), asDecimal(X - Y, s), `${a}-${b}`);
      assert.equal(signed(multiply(fig(a), fig(b))), asDecimal(x * y, xs + ys), `${a}*${b}`);
      for (const op of [add, subtract, multiply]) assert.equal(op(fig(a), fig(b)).precision, "exact");
    }
});

// canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
test("divide and round give the stated places under each mode, exactly by the mode's definition; a result rounding changed says so; an unstated rounding is refused", () => {
  const divisors = [1n, 2n, 3n, -3n, 4n, 7n, 8n, 10n, -16n];
  for (const mode of MODES)
    for (let n = -60n; n <= 60n; n++)
      for (const d of divisors)
        for (const places of [0, 1, 2]) {
          const a = asDecimal(n, 1);
          const r = divide(fig(a), fig(String(d)), { places, mode });
          assert.deepEqual(written(r), rounded(n, d * 10n, places, mode), `${a}/${d} ${mode} ${places}`);
        }
  for (const mode of MODES)
    for (let n = -999n; n <= 999n; n += 7n)
      for (const places of [0, 1, 2]) {
        const a = asDecimal(n, 3);
        const r = round(fig(a), { places, mode });
        assert.deepEqual(written(r), rounded(n, 1000n, places, mode), `round ${a} ${mode} ${places}`);
      }
  for (const r of [
    undefined,
    {},
    { places: 2 },
    { mode: "half_even" },
    { places: 2, mode: "bankers" },
    { places: -1, mode: "up" },
    { places: 1.5, mode: "up" },
    { places: 65, mode: "up" },
  ])
    assert.equal(divide(fig("1"), fig("3"), r).code, "rounding_unstated", JSON.stringify(r));
  assert.equal(
    round({ ...fig("1.25"), precision: "approximate" }, { places: 1, mode: "half_up" }).precision,
    "approximate",
  );
});

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
test("division by zero is undetermined, never zero or infinity; so is a divisor range that includes zero", () => {
  for (const z of ["0", "0.00", "-0"]) {
    const r = divide(fig("5"), fig(z), { places: 2, mode: "half_even" });
    assert.deepEqual(r, { undetermined: true, why: "division_by_zero" });
  }
  assert.deepEqual(divide(fig("5"), range("-1", "1"), { places: 2, mode: "up" }), {
    undetermined: true,
    why: "divisor_spans_zero",
  });
  assert.equal(divide(fig("5"), range("0", "1"), { places: 2, mode: "up" }).why, "divisor_spans_zero");
});

// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
test("different currencies, or different units where the operation needs one, are refused unit_mismatch naming both operands' unit and currency; a product or quotient keeps the one unit", () => {
  const usd = fig("10", { currency: "USD" });
  const eur = fig("10", { currency: "EUR" });
  const pct = fig("10", { unit: "percent" });
  const bare = fig("10");
  const fte = fig("2", { unit: "FTE" });
  const usdOnly = { currency: "USD" };
  const eurOnly = { currency: "EUR" };
  // An operand's unit and currency as a refusal names them: only those it has ("no unit or currency" is empty).
  const units = (f: { unit?: string; currency?: string }) => ({
    ...(f.unit !== undefined && { unit: f.unit }),
    ...(f.currency !== undefined && { currency: f.currency }),
  });
  for (const [a, b] of [
    [usd, eur],
    [usd, bare],
    [pct, bare],
    [usd, pct],
    [fte, pct],
  ])
    for (const op of [add, subtract, relate])
      assert.deepEqual(op(a, b), { ok: false, code: "unit_mismatch", operands: [units(a), units(b)] });
  assert.deepEqual(multiply(usd, eur), { ok: false, code: "unit_mismatch", operands: [usdOnly, eurOnly] });
  assert.deepEqual(multiply(usd, pct), { ok: false, code: "unit_mismatch", operands: [usdOnly, { unit: "percent" }] });
  assert.deepEqual(multiply(usd, fig("3")), fig("30", { currency: "USD" }));
  assert.deepEqual(divide(bare, usd, { places: 0, mode: "down" }), {
    ok: false,
    code: "unit_mismatch",
    operands: [{}, usdOnly],
  });
  assert.deepEqual(divide(eur, usd, { places: 0, mode: "down" }), {
    ok: false,
    code: "unit_mismatch",
    operands: [eurOnly, usdOnly],
  });
  assert.deepEqual(divide(usd, fig("4"), { places: 1, mode: "down" }), fig("2.5", { currency: "USD" }));
  assert.deepEqual(divide(usd, fig("4", { currency: "USD" }), { places: 1, mode: "down" }), fig("2.5"));
  assert.equal(add(usd, fig("5", { currency: "USD" })).currency, "USD");
});

// canon:egakhh — An approximate operand makes the result approximate, and a range operand makes it a range
test("an approximate operand makes the result approximate; a range operand makes the result a range bounding every reading", () => {
  const approx = { ...fig("100"), precision: "approximate" };
  for (const r of [
    add(approx, fig("1")),
    subtract(fig("1"), approx),
    multiply(approx, fig("2")),
    divide(approx, fig("3"), { places: 2, mode: "half_even" }),
  ])
    assert.equal(r.precision, "approximate");
  assert.equal(add({ ...fig("1"), precision: "rounded" }, fig("1")).precision, "rounded");
  assert.equal(add(range("1", "2", { approximate: true }), fig("1")).approximate, true);
  const ranges = [range("-3", "2"), range("1", "4"), range("-5", "-2"), range("0.5", "0.75")];
  // Sample points as exact rationals (numerator over 8), so the bound check is itself exact.
  const points = (r: any): [bigint, bigint][] => {
    const [lo, ls] = big(r.low);
    const [hi, hs] = big(r.high);
    const s = Math.max(ls, hs);
    const L = lo * 10n ** BigInt(s - ls);
    const H = hi * 10n ** BigInt(s - hs);
    return Array.from({ length: 9 }, (_, k) => [L * 8n + (H - L) * BigInt(k), 8n * 10n ** BigInt(s)]);
  };
  const exactOf = (f: any): [bigint, bigint] => {
    const [v, s] = big(signed(f));
    return [v, 10n ** BigInt(s)];
  };
  type Q = [bigint, bigint];
  const within = (lo: Q, v: Q, hi: Q) => lo[0] * v[1] <= v[0] * lo[1] && v[0] * hi[1] <= hi[0] * v[1];
  const ops: [string, (x: Q, y: Q) => Q][] = [
    ["add", (x, y) => [x[0] * y[1] + y[0] * x[1], x[1] * y[1]]],
    ["subtract", (x, y) => [x[0] * y[1] - y[0] * x[1], x[1] * y[1]]],
    ["multiply", (x, y) => [x[0] * y[0], x[1] * y[1]]],
    ["divide", (x, y) => (y[0] < 0n ? [-x[0] * y[1], -x[1] * y[0]] : [x[0] * y[1], x[1] * y[0]])],
  ];
  for (const a of ranges)
    for (const b of [...ranges, fig("3"), fig("-2")]) {
      const bp = b.precision === "range" ? points(b) : [exactOf(b)];
      const spansZero = bp.some((y) => y[0] <= 0n) && bp.some((y) => y[0] >= 0n);
      for (const [name, f] of ops) {
        if (name === "divide" && spansZero) continue;
        const r =
          name === "add"
            ? add(a, b)
            : name === "subtract"
              ? subtract(a, b)
              : name === "multiply"
                ? multiply(a, b)
                : divide(a, b, { places: 3, mode: "half_even" });
        assert.equal(r.precision, "range", name);
        const lo = exactOf({ value: r.low.replace("-", ""), sign: r.low.startsWith("-") ? "-" : "+" });
        const hi = exactOf({ value: r.high.replace("-", ""), sign: r.high.startsWith("-") ? "-" : "+" });
        for (const x of points(a))
          for (const y of bp) assert.ok(within(lo, f(x, y), hi), `${name} ${a.low}..${a.high} ${JSON.stringify(b)}`);
      }
    }
  const third = divide(range("1", "2"), fig("3"), { places: 2, mode: "half_even" });
  assert.deepEqual([third.low, third.high], ["0.33", "0.67"]);
  const rr = round(range("1.234", "1.236"), { places: 2, mode: "half_even" });
  assert.deepEqual([rr.low, rr.high], ["1.23", "1.24"]);
});

test("exact: 10,000 two-decimal figures summed with no difference from a decimal reference", () => {
  let acc = fig("0");
  let cents = 0n;
  let seed = 12345;
  for (let i = 0; i < 10000; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    const c = BigInt(seed % 20000000) - 10000000n;
    acc = add(acc, fig(asDecimal(c, 2)));
    cents += c;
  }
  assert.equal(signed(acc), asDecimal(cents, 2));
  assert.equal(acc.precision, "exact");
});

test("a value that is not a figure is refused figure_invalid with its fault, by every operation", () => {
  const bad: [unknown, string][] = [
    [{ value: "1e5", sign: "+", precision: "exact" }, "fields_invalid"],
    [{ value: "-1", sign: "+", precision: "exact" }, "fields_invalid"],
    [{ value: "1", sign: "*", precision: "exact" }, "fields_invalid"],
    [{ value: "1", sign: "+", precision: "guess" }, "fields_invalid"],
    [{ value: 1, sign: "+", precision: "exact" }, "fields_invalid"],
    [{ value: "1", sign: "+", precision: "exact", currency: "" }, "fields_invalid"],
    [{ low: "2", high: "1", sign: "+", precision: "range" }, "range_inverted"],
    [null, "fields_invalid"],
  ];
  for (const [f, fault] of bad)
    for (const r of [
      add(f, fig("1")),
      subtract(fig("1"), f),
      multiply(f, fig("1")),
      divide(f, fig("1"), { places: 0, mode: "up" }),
      relate(fig("1"), f),
      figureReading(f),
    ])
      assert.deepEqual(r, { ok: false, code: "figure_invalid", fault }, JSON.stringify(f));
});

test("a figure's reading: exact as stated, rounded widened by half its printed unit, approximate flagged, a range its bounds", () => {
  const text = (r: any) => [decimalText(r.lo), decimalText(r.hi), r.precision, r.approximate];
  assert.deepEqual(text(figureReading(fig("-2.50", { currency: "USD" }))), ["-2.50", "-2.50", "exact", false]);
  assert.equal(figureReading(fig("1", { currency: "USD" })).currency, "USD");
  assert.deepEqual(text(figureReading({ ...fig("4200000"), precision: "rounded" })), [
    "4150000",
    "4250000",
    "rounded",
    false,
  ]);
  assert.deepEqual(text(figureReading({ ...fig("4.2"), precision: "rounded" })), ["4.15", "4.25", "rounded", false]);
  assert.deepEqual(text(figureReading({ ...fig("40"), precision: "approximate" })), ["40", "40", "approximate", true]);
  assert.deepEqual(text(figureReading(range("1", "3", { approximate: true, unit: "percent" }))), [
    "1",
    "3",
    "range",
    true,
  ]);
  assert.equal(figureReading(range("1", "3", { unit: "percent" })).unit, "percent");
});

// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
// canon:egakhh — An approximate operand makes the result approximate, and a range operand makes it a range
test("a result a rounded operand or a rounding leaves inexact reads no narrower than its operands allow, so no comparison it cannot settle is settled", () => {
  const r42 = { ...fig("4200000"), precision: "rounded" };
  // Rounded 4.2 million stands for 4.15 to 4.25 million: plus one, it is a range, and 4.21 million may be either side.
  assert.deepEqual(add(r42, fig("1")), range("4150001", "4250001"));
  assert.deepEqual(relate(add(r42, fig("1")), fig("4210000")), { undetermined: true, why: "readings_overlap" });
  assert.deepEqual(relate(add(r42, r42), fig("8490000")), { undetermined: true, why: "readings_overlap" });
  assert.deepEqual(relate(multiply(r42, fig("3")), fig("12700000")), { undetermined: true, why: "readings_overlap" });
  assert.equal(relate(add(r42, fig("1")), fig("4300000")), "lower");
  // Plus nothing, or times one, it still stands for what it stood for: rounded.
  assert.deepEqual(add(r42, fig("0")), r42);
  assert.deepEqual(multiply(r42, fig("1")), r42);
  // Rounded up or down, a quotient may be a whole unit from the truth: 1/3 up to 0.34 is 0.33 to 0.34.
  assert.deepEqual(divide(fig("1"), fig("3"), { places: 2, mode: "up" }), range("0.33", "0.34"));
  assert.deepEqual(relate(divide(fig("1"), fig("3"), { places: 2, mode: "up" }), fig("0.334")), {
    undetermined: true,
    why: "readings_overlap",
  });
  assert.deepEqual(relate(divide(fig("2"), fig("3"), { places: 2, mode: "down" }), fig("0.6662")), {
    undetermined: true,
    why: "readings_overlap",
  });
  // Rounded to the nearest, half a unit holds the truth: rounded.
  assert.deepEqual(divide(fig("1"), fig("3"), { places: 2, mode: "half_up" }), {
    ...fig("0.33"),
    precision: "rounded",
  });
  // Over a grid, every result's reading holds the result of every pair of its operands' readings' bounds.
  const grid = ["0", "0.5", "-1.2", "40", "4200000", "-0.05", "7"];
  const operandsOf = (s: string) => [fig(s), { ...fig(s), precision: "rounded" }];
  for (const a of grid.flatMap(operandsOf))
    for (const b of grid.flatMap(operandsOf)) {
      const ra = figureReading(a);
      const rb = figureReading(b);
      const ends = (f: (x: Decimal, y: Decimal) => Decimal) =>
        [ra.lo, ra.hi].flatMap((x) => [rb.lo, rb.hi].map((y) => f(x, y)));
      const checks: [string, any, (x: Decimal, y: Decimal) => Decimal][] = [
        ["add", add(a, b), (x, y) => addDecimals(x, y)],
        ["subtract", subtract(a, b), (x, y) => addDecimals(x, parseDecimal(neg(decimalText(y))) as Decimal)],
        ["multiply", multiply(a, b), (x, y) => parseDecimal(asDecimal(x.n * y.n, x.s + y.s)) as Decimal],
      ];
      for (const [name, r, f] of checks) {
        const rr = figureReading(r);
        for (const v of ends(f))
          assert.ok(
            compareDecimals(rr.lo, v) <= 0 && compareDecimals(v, rr.hi) <= 0,
            `${name} ${JSON.stringify(a)} ${JSON.stringify(b)}`,
          );
      }
    }
});

test("a range's sign is its low bound's: a range signed otherwise is not a figure", () => {
  for (const f of [range("-1", "2", { sign: "+" }), range("1", "2", { sign: "-" }), range("0", "2", { sign: "-" })]) {
    assert.deepEqual(figureReading(f), { ok: false, code: "figure_invalid", fault: "fields_invalid" });
    assert.deepEqual(add(f, fig("1")), { ok: false, code: "figure_invalid", fault: "fields_invalid" });
  }
  assert.equal(figureReading(range("-1", "2")).ok, true);
});
