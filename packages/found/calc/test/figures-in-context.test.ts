// Reading a figure in its context: a table's stated locale, both operands named when their units differ, and a range
// printed with a scale word read bound by bound. Every evaluation here also runs with its tables streamed.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  add,
  bothWays,
  decimalText,
  evaluate,
  fig,
  figureReading,
  parseFigure,
  range,
  recipe,
  relate,
} from "./support.ts";

const INPUTS = [
  { name: "t", kind: "table" },
  { name: "u", kind: "table" },
  { name: "x", kind: "figure" },
  { name: "y", kind: "figure" },
];
const NONE = { fields: [{ name: "v", type: "number" }], rows: [] };
const run = (steps: any[], bound: object = {}, opts?: object) => {
  const output = (steps.at(-1) as { as: string }).as;
  const { objects, compared, streams } = bothWays(
    recipe(steps, output, INPUTS),
    { t: NONE, u: NONE, x: fig("1"), y: fig("2"), ...bound },
    opts,
  );
  assert.deepEqual(streams, compared, "the same answer over the streamed tables");
  return objects;
};
const column = (rows: unknown[], extra: object = {}) => ({
  fields: [{ name: "v", type: "number", ...extra }],
  rows: rows.map((v) => ({ v })),
});
const sum = (t: object) => run([{ op: "sum", as: "s", from: "t", field: "v" }], { t });
const interval = (f: unknown) => {
  const r = figureReading(f);
  return [decimalText(r.lo), decimalText(r.hi)];
};

// ---- a table's stated locale ----

// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("a field's stated locale reads its cells' group and decimal marks: German, English, Swiss, French and Indian grouping", () => {
  for (const [locale, cells] of [
    ["de-DE", ["1.234,5", "2.000", "€1.000,50"]],
    ["en-US", ["1,234.5", "2,000", "€1,000.50"]],
    ["de-CH", ["1'234.5", "2\u2019000", "€1'000.50"]],
    ["fr-FR", ["1\u202f234,5", "2\u00a0000", "1 000,50 €"]],
    ["en-IN", ["1,234.5", "2,000", "€1,000.50"]],
  ] as const) {
    const r = sum(column(cells.slice(0, 2), { locale }));
    assert.equal(r.ok, true, locale);
    assert.equal(r.result.value, "3234.5", locale);
    assert.deepEqual(r.trace[0].setAside, [], locale);
    const marked = sum(column([cells[2]], { locale }));
    assert.deepEqual([marked.result.value, marked.result.currency], ["1000.50", "EUR"], locale);
  }
  assert.equal(sum(column(["12,34,567"], { locale: "en-IN" })).result.value, "1234567");
  // A range and a scale word read in the locale too.
  const r = sum(column(["1,5-2,5 million"], { locale: "de" }));
  assert.deepEqual([r.result.low, r.result.high], ["1500000", "2500000"]);
  assert.equal(sum(column(["2,5 million"], { locale: "de" })).result.value, "2500000");
});

// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("with no locale stated, a number two locales read as different values is set aside locale_ambiguous; one that reads one way is read as before", () => {
  const r = sum(column(["1,234", "1.234", "$0,500", "2"]));
  assert.deepEqual(r.result, { undetermined: true, why: "total_undetermined" });
  assert.deepEqual(r.trace[0].setAside, [
    { row: 0, why: "locale_ambiguous" },
    { row: 1, why: "locale_ambiguous" },
    { row: 2, why: "locale_ambiguous" },
  ]);
  // A decimal after a lone zero, two marks, more than one group, other than three digits after the mark: one reading.
  assert.equal(sum(column(["0.123", "1,234.5", "1,234,567", "12.5", "1.2345", 7])).result.value, "1235822.3575");
  // Not read in the grammar's convention, and two locales do not both read it: mistyped, as before.
  assert.deepEqual(sum(column(["1.234.567"])).trace[0].setAside, [{ row: 0, why: "cell_mistyped" }]);
  // A stated locale settles the reading either way.
  assert.equal(sum(column(["1,234"], { locale: "en" })).result.value, "1234");
  assert.equal(sum(column(["1,234"], { locale: "de" })).result.value, "1.234");
  assert.equal(sum(column(["1.234"], { locale: "de" })).result.value, "1234");
});

// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
test("a number that does not read in its field's stated locale is cell_mistyped, never read in another", () => {
  const r = sum(column(["1,234.5", "1.234,5", "1,2,3", "1.2.3,4"], { locale: "de-DE" }));
  assert.deepEqual(r.trace[0].setAside, [
    { row: 0, why: "cell_mistyped" },
    { row: 2, why: "cell_mistyped" },
    { row: 3, why: "cell_mistyped" },
  ]);
  assert.deepEqual(sum(column(["1 234,5"], { locale: "en-US" })).trace[0].setAside, [{ row: 0, why: "cell_mistyped" }]);
});

test("a locale that is not a well-formed tag, or one the runtime does not support, is input_invalid", () => {
  for (const locale of ["not a tag!", "xx", "", 5])
    assert.equal(
      evaluate(recipe([{ op: "count", as: "c", from: "t" }], "c", INPUTS), {
        t: column([], { locale }),
        u: NONE,
        x: fig("1"),
        y: fig("2"),
      }).code,
      "input_invalid",
      String(locale),
    );
});

test("a recipe's literal is read in the grammar's convention, never its field's locale", () => {
  const t = column(["1.500", "999", "1,5"], { locale: "de" });
  const r = run([{ op: "select", as: "s", from: "t", where: [{ field: "v", test: "gt", value: "1,000" }] }], { t });
  assert.deepEqual(r.result.rows, [{ v: "1.500" }]);
  const small = run([{ op: "select", as: "s", from: "t", where: [{ field: "v", test: "lt", value: "1.5" }] }], { t });
  assert.deepEqual(small.result.rows, []);
  // A literal two locales would read differently is still the grammar's: 1,000 is a thousand.
  const lit = run([{ op: "select", as: "s", from: "t", where: [{ field: "v", test: "eq", value: "1,000" }] }], {
    t: column(["1000"]),
  });
  assert.deepEqual(lit.result.rows, [{ v: "1000" }]);
});

test("a table answered keeps its fields as declared, and a joined field keeps its locale", () => {
  const fields = [
    { name: "k", type: "string" },
    { name: "v", type: "number", locale: "de" },
  ];
  const t = { fields, rows: [{ k: "a", v: "1.000" }] };
  const r = run([{ op: "select", as: "s", from: "t", where: [{ field: "k", test: "eq", value: "a" }] }], { t });
  assert.deepStrictEqual(r.result.fields, fields);
  const u = { fields, rows: [{ k: "a", v: "2.000,5" }] };
  const j = run(
    [
      { op: "join", as: "j", left: "t", right: "u", on: { left: "k", right: "k" }, space: "s" },
      { op: "sum", as: "s", from: "j", field: "u.v" },
    ],
    { t, u },
    { resolveId: (_space: string, v: string) => v },
  );
  assert.equal(j.result.value, "2000.5");
});

// ---- both operands named ----

// canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
test("an evaluation refused for differing units or currencies names both operands' unit and currency", () => {
  const usd = { currency: "USD" };
  const eur = { currency: "EUR" };
  const cases: [any[], object, string, object[]][] = [
    [[{ op: "compare", as: "c", a: "x", b: "y" }], { x: fig("1", usd), y: fig("2") }, "unit_mismatch", [usd, {}]],
    [
      [{ op: "difference", as: "d", a: "x", b: "y" }],
      { x: fig("1", usd), y: fig("2", eur) },
      "unit_mismatch",
      [usd, eur],
    ],
    [
      [{ op: "ratio", as: "r", numerator: "x", denominator: "y" }],
      { x: fig("1", eur), y: fig("2", usd) },
      "unit_mismatch",
      [eur, usd],
    ],
    [[{ op: "sum", as: "s", from: "t", field: "v" }], { t: column(["$1", "€2"]) }, "sum_mixed_currency", [usd, eur]],
    [
      [{ op: "sum", as: "s", from: "t", field: "v" }],
      { t: column(["1", "3%"], usd) },
      "unit_mismatch",
      [usd, { unit: "percent" }],
    ],
    [
      [{ op: "sort", as: "o", from: "t", by: "v", order: "asc" }],
      { t: column(["$1", "2", "€3"]) },
      "unit_mismatch",
      [usd, {}],
    ],
    [
      [{ op: "select", as: "s", from: "t", where: [{ field: "v", test: "gt", value: "€5" }] }],
      { t: column(["$1"]) },
      "unit_mismatch",
      [usd, eur],
    ],
  ];
  for (const [steps, bound, code, operands] of cases) {
    const r = run(steps, bound);
    assert.equal(r.code, code, steps[0].op);
    assert.deepEqual(r.operands, operands, steps[0].op);
  }
  // A refusal of any other code names no operands.
  assert.equal("operands" in run([{ op: "count", as: "c", from: "nope" }]), false);
});

// ---- a range printed with a scale word ----

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
test("a range printed with a scale word keeps each bound as printed, each with its own precision", () => {
  assert.deepEqual(parseFigure("$2-3 million"), {
    ok: true,
    low: "2000000",
    high: "3000000",
    sign: "+",
    precision: "range",
    lowPrecision: "rounded",
    highPrecision: "rounded",
    currency: "USD",
    asRead: "$2-3 million",
  });
  const p = (t: string) => {
    const { low, high, lowPrecision, highPrecision } = parseFigure(t);
    return [low, high, lowPrecision, highPrecision];
  };
  assert.deepEqual(p("$500 thousand to 1.000000 million"), ["500000", "1000000", "rounded", undefined]);
  assert.deepEqual(p("$1.25-1.5 million"), ["1250000", "1500000", "rounded", "rounded"]);
  assert.deepEqual(p("$1.250000-1.5 million"), ["1250000", "1500000", undefined, "rounded"]);
  // No scale word: both bounds exact, and no precision stated for them.
  assert.deepEqual(p("$1,500-2,000"), ["1500", "2000", undefined, undefined]);
});

// canon:tgmwsy — A figure is kept as read, with an explicit sign, its unit, its currency and its precision
// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
test("a range's rounded bound stands for half its printed unit outward, as the same bound printed alone does", () => {
  assert.deepEqual(interval(parseFigure("$2-3 million")), ["1500000", "3500000"]);
  assert.deepEqual(interval(parseFigure("$2.5-3 million")), ["2450000", "3500000"]);
  assert.deepEqual(interval(parseFigure("-2 to 3 thousand")), ["-2500", "3500"]);
  assert.deepEqual(interval(parseFigure("$500 thousand to 1.000000 million")), ["450000", "1000000"]);
  const upTo = (n: string) => fig(n, { currency: "USD" });
  assert.deepEqual(relate(parseFigure("$4-5 million"), upTo("5000001")), {
    undetermined: true,
    why: "readings_overlap",
  });
  assert.deepEqual(relate(parseFigure("$5 million"), upTo("5000001")), { undetermined: true, why: "readings_overlap" });
  assert.equal(relate(parseFigure("$4-5 million"), upTo("5500001")), "lower");
  // Arithmetic bounds every reading of a range's rounded bounds.
  const r = add(range("2000000", "3000000", { lowPrecision: "rounded", highPrecision: "rounded" }), fig("1"));
  assert.deepEqual(r, range("1500001", "3500001"));
  // A bound's precision is exact or rounded, nothing else.
  for (const bad of [{ lowPrecision: "about" }, { highPrecision: "range" }, { lowPrecision: true }])
    assert.deepEqual(figureReading(range("1", "2", bad)), {
      ok: false,
      code: "figure_invalid",
      fault: "fields_invalid",
    });
});
