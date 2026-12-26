// The closed recipe grammar and its evaluation, each evaluation also run over its tables streamed, answering the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import { span as spanTimes } from "@civicsmith/found-civil-time";
import { ADDRESS_LEFT_OUT, combine, PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import {
  bothWays,
  checkRecipe,
  evaluate,
  fig,
  methodVersion,
  parseFigure,
  range,
  recipe as recipeOf,
  relate,
  signed,
  sumRule,
} from "./support.ts";

const OPS = [
  "select",
  "count",
  "sum",
  "difference",
  "ratio",
  "share",
  "group",
  "span",
  "compare",
  "round",
  "join",
  "sort",
];
const TESTS = ["eq", "ne", "lt", "le", "gt", "ge", "in", "between"];
const INPUTS = [
  { name: "t", kind: "table" },
  { name: "u", kind: "table" },
  { name: "x", kind: "figure" },
  { name: "y", kind: "figure" },
];
const recipe = (steps: any[], output = steps[steps.length - 1].as, inputs: object[] = INPUTS) =>
  recipeOf(steps, output, inputs);

// One well-formed step of each op over the inputs t, u (tables), x, y (figures), and an earlier select `s` over t.
const SEL = { op: "select", as: "s", from: "t", where: [{ field: "n", test: "gt", value: 0 }] };
const VALID: { [op: string]: any } = {
  select: SEL,
  count: { op: "count", as: "k", from: "t" },
  sum: { op: "sum", as: "k", from: "t", field: "n" },
  difference: { op: "difference", as: "k", a: "x", b: "y" },
  ratio: { op: "ratio", as: "k", numerator: "x", denominator: "y", places: 4, mode: "half_up" },
  share: { op: "share", as: "k", part: "s", whole: "t" },
  group: { op: "group", as: "k", from: "t", by: ["name"], measure: { op: "sum", field: "n" } },
  span: { op: "span", as: "k", from: "t", start: "d", end: "e", unit: "days" },
  compare: { op: "compare", as: "k", a: "x", b: "y" },
  round: { op: "round", as: "k", of: "x", places: 0, mode: "down" },
  join: { op: "join", as: "k", left: "t", right: "u", on: { left: "name", right: "who" }, space: "vendor" },
  sort: { op: "sort", as: "k", from: "t", by: "n", order: "desc" },
};
const stepsFor = (op: string, st = VALID[op]) => (op === "select" ? [st] : [SEL, st]);
const codes = (r: any) => (r.ok ? [] : r.errors.map((e: any) => `${e.code}@${e.step}.${e.field}`));

// canon:0fw818 — The grammar is closed, and any other step is refused by name
test("every op of the closed grammar, in its form, is accepted, and the recipe is answered back", () => {
  assert.deepEqual(Object.keys(VALID).sort(), [...OPS].sort());
  for (const op of OPS) {
    const r = recipe(stepsFor(op));
    assert.deepEqual(checkRecipe(r), { ok: true, recipe: r }, op);
  }
  const cw = { ...VALID.join, space: undefined, crosswalk: { input: "u", left: "a", right: "b" } };
  delete cw.space;
  assert.equal(checkRecipe(recipe([cw])).ok, true);
});

// canon:0fw818 — The grammar is closed, and any other step is refused by name
// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
test("any other op, any field not in a step's form, any malformed field, function or code is recipe_invalid naming the step and field", () => {
  for (const op of ["eval", "map", "filter", "product", "formula", "", "SUM", null, 3]) {
    const r = checkRecipe(recipe([{ op, as: "k", from: "t" }]));
    assert.deepEqual(codes(r), ["recipe_invalid@k.op"], String(op));
  }
  const fn = () => 1;
  for (const op of OPS) {
    const base = VALID[op];
    for (const extra of ["expr", "code", "fn", "$ref", "formula", "where2"]) {
      const r = checkRecipe(recipe(stepsFor(op, { ...base, [extra]: "x + 1" })));
      assert.ok(codes(r).includes(`recipe_invalid@${base.as}.${extra}`), `${op} ${extra}: ${codes(r)}`);
    }
    for (const field of Object.keys(base).filter((k) => k !== "op")) {
      for (const v of [fn, Symbol("s"), 1.5, { toString: fn }, [fn], /re/, new Date(0), "=SUM(A1:A9)"]) {
        // A name is data.
        if (typeof v === "string" && ["field", "start", "end", "into", "space", "by"].includes(field)) continue;
        const r = checkRecipe(recipe(stepsFor(op, { ...base, [field]: v })));
        assert.equal(r.ok, false, `${op}.${field} = ${String(v)}`);
        assert.ok(
          r.errors.some((e: any) => e.field?.startsWith(field) || e.code === "name_undefined"),
          `${op}.${field}: ${codes(r)}`,
        );
      }
      const required =
        !["places", "mode", "into", "space", "field"].includes(field) ||
        (op === "sum" && field === "field") ||
        op === "round";
      if (required) {
        const { [field]: _, ...rest } = base;
        assert.equal(checkRecipe(recipe(stepsFor(op, rest))).ok, false, `${op} without ${field}`);
      }
    }
  }
  for (const where of [
    [],
    [{ field: "n", test: "like", value: "a%" }],
    [{ field: "n", test: "eq", value: 1, fn }],
    [{ field: "n", test: "in", value: [] }],
    [{ field: "n", test: "between", value: [1] }],
    [{ field: "n", test: "eq", value: { $gt: 1 } }],
  ]) {
    const r = checkRecipe(recipe([{ ...SEL, where }]));
    assert.equal(r.ok, false, JSON.stringify(where));
    assert.equal(r.errors[0].code, "recipe_invalid");
    assert.equal(r.errors[0].step, "s");
  }
  for (const t of TESTS)
    assert.equal(
      checkRecipe(
        recipe([{ ...SEL, where: [{ field: "n", test: t, value: t === "in" || t === "between" ? [1, 2] : 1 }] }]),
      ).ok,
      true,
      t,
    );
  assert.equal(checkRecipe({ ...recipe([SEL]), extra: 1 }).errors[0].code, "recipe_invalid");
  assert.equal(checkRecipe(recipe([SEL, { ...VALID.share, part: "t" }])).errors[0].field, "part");
  assert.equal(checkRecipe(recipe([{ ...VALID.sum, from: "x" }])).errors[0].field, "from");
  assert.equal(checkRecipe(recipe([{ ...VALID.compare, a: "t" }])).errors[0].field, "a");
  assert.equal(checkRecipe(recipe([SEL, { ...SEL }])).errors[0].field, "as");
  assert.deepEqual(checkRecipe(null), { ok: false, errors: [{ code: "recipe_invalid", step: null, field: null }] });
  // A step with no name is named by its index.
  assert.equal(checkRecipe(recipe([{ op: "count", from: "t" }], "t")).errors[0].step, 0);
  // Evaluation refuses a recipe not in the grammar with its faults, before reading any input.
  const code = recipe([{ ...SEL, expr: "process.exit(1)" }], "s");
  const ev = evaluate(code, { t: { fields: [], rows: [] } });
  assert.equal(ev.code, "recipe_invalid");
  assert.deepEqual(ev.errors, checkRecipe(code).errors);
  assert.deepEqual(ev.trace, []);
});

// canon:xhchyn — Method version
// canon:xkehs3 — A new kind of step is a change of method version
test("a method the engine doesn't hold is method_unknown; a name not defined before its step is name_undefined", () => {
  assert.equal(methodVersion, "bio-calc/1");
  for (const method of ["bio-calc/3", "BIO-CALC/1", undefined, "javascript"]) {
    const r = checkRecipe({ ...recipe([SEL]), method });
    assert.equal(r.errors[0].code, "method_unknown");
  }
  const later = [{ op: "count", as: "c", from: "s" }, SEL];
  assert.deepEqual(
    checkRecipe(recipe(later, "c")).errors.map((e: any) => [e.code, e.step, e.field]),
    [["name_undefined", "c", "from"]],
  );
  assert.equal(checkRecipe(recipe([SEL], "nope")).errors[0].code, "name_undefined");
  const cw = {
    op: "join",
    as: "k",
    left: "t",
    right: "u",
    on: { left: "name", right: "who" },
    crosswalk: { input: "zz", left: "a", right: "b" },
  };
  assert.equal(checkRecipe(recipe([cw])).errors[0].code, "name_undefined");
  assert.equal(evaluate({ ...recipe([SEL]), method: "bio-calc/9" }, {}).code, "method_unknown");
});

// ---- evaluation ----

const T = {
  fields: [
    { name: "name", type: "string" },
    { name: "n", type: "number", currency: "USD" },
    { name: "i", type: "integer" },
    { name: "d", type: "date" },
    { name: "e", type: "date" },
    { name: "ok", type: "boolean" },
  ],
  rows: [
    { name: "a", n: "10.50", i: "1", d: "2024-01-01", e: "2024-01-31", ok: "true" },
    { name: "b", n: "(2.25)", i: "2", d: "2024-02-15", e: "2024-03-01", ok: false },
    { name: "a", n: "", i: "x", d: "", e: "2024-02-01", ok: "maybe" },
    { name: "c", n: "about 7", i: "4", d: "2024-03-01", e: "2024-03-01", ok: true },
    { name: "", n: 3, i: 3, d: "2024-01-15", e: "2024-01-20", ok: "false" },
    { name: "d", n: 1.5, i: "1.5", d: "2024-13-45", e: "2024-01-01", ok: true },
  ],
};
// Every evaluation here also runs with its tables streamed, and must answer the same.
const run = (steps: any[], bound: object = {}, opts?: object) => {
  const { objects, compared, streams } = bothWays(
    recipe(steps),
    { t: T, u: { fields: [{ name: "who", type: "string" }], rows: [] }, x: fig("1"), y: fig("2"), ...bound },
    opts,
  );
  assert.deepEqual(streams, compared, "the same answer over the streamed tables");
  return objects;
};
const names = (res: any) => res.result.rows.map((r: any) => r.name);
const aside = (res: any, k = 0) => res.trace[k].setAside.map((u: any) => u.row);

test("select keeps rows meeting every condition (eq ne lt le gt ge in between, inclusive); a cell it cannot decide is set aside with why, never coerced", () => {
  const sel = (where: object[]) => run([{ op: "select", as: "s", from: "t", where }]);
  const cases: [object[], string[], number[]][] = [
    [[{ field: "name", test: "eq", value: "a" }], ["a", "a"], [4]],
    [[{ field: "name", test: "ne", value: "a" }], ["b", "c", "d"], [4]],
    [[{ field: "name", test: "in", value: ["b", "c"] }], ["b", "c"], [4]],
    [[{ field: "n", test: "gt", value: "0" }], ["a", ""], [2, 3, 5]],
    [[{ field: "n", test: "ge", value: "3" }], ["a", ""], [2, 3, 5]],
    [[{ field: "n", test: "lt", value: 3 }], ["b"], [2, 3, 5]],
    [[{ field: "n", test: "le", value: 3 }], ["b", ""], [2, 3, 5]],
    [[{ field: "n", test: "between", value: ["-2.25", "3"] }], ["b", ""], [2, 3, 5]],
    [[{ field: "n", test: "eq", value: "$10.5" }], ["a"], [2, 3, 5]],
    [[{ field: "i", test: "between", value: [2, 4] }], ["b", "c", ""], [2, 5]],
    [[{ field: "ok", test: "eq", value: true }], ["a", "c", "d"], [2]],
    [[{ field: "d", test: "ge", value: "2024-02-15" }], ["b", "c"], [2, 5]],
    [[{ field: "d", test: "between", value: ["2024-01-01", "2024-02-15"] }], ["a", "b", ""], [2, 5]],
    [
      [
        { field: "d", test: "lt", value: "2024-02-15" },
        { field: "name", test: "ne", value: "" },
      ],
      ["a"],
      [2, 4, 5],
    ],
  ];
  for (const [where, want, set] of cases) {
    const r = sel(where);
    assert.deepEqual(names(r), want, JSON.stringify(where));
    assert.deepEqual(aside(r), set, JSON.stringify(where));
    assert.equal(r.undeterminedRows, set.length);
  }
  // Why each row of `n` is set aside: empty, approximate, a float.
  assert.deepEqual(sel([{ field: "n", test: "gt", value: "0" }]).trace[0].setAside, [
    { row: 2, why: "cell_empty" },
    { row: 3, why: "condition_undecided" },
    { row: 5, why: "cell_mistyped" },
  ]);
  assert.equal(sel([{ field: "nope", test: "eq", value: 1 }]).code, "recipe_invalid");
  assert.equal(sel([{ field: "name", test: "lt", value: "b" }]).code, "recipe_invalid");
  assert.equal(sel([{ field: "n", test: "gt", value: "not a figure" }]).code, "recipe_invalid");
  const r = sel([{ field: "n", test: "gt", value: "€5" }]);
  assert.equal(r.code, "unit_mismatch");
  assert.equal(r.step, "s");
});

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
test("count counts rows; sum totals exactly; difference subtracts; ratio and share carry their numerator and denominator, under the stated or default rounding; a zero denominator is undetermined", () => {
  const exact = { fields: [{ name: "v", type: "number" }], rows: [{ v: "0.1" }, { v: "0.2" }, { v: "1,000.70" }] };
  let r = run([{ op: "count", as: "c", from: "t" }]);
  assert.deepEqual(r.result, fig("6"));
  r = run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: exact });
  assert.deepEqual(r.result, fig("1001.00"));
  r = run([{ op: "difference", as: "d", a: "x", b: "y" }], { x: fig("0.3"), y: fig("0.1") });
  assert.equal(r.result.value, "0.2");
  r = run([{ op: "ratio", as: "q", numerator: "x", denominator: "y" }], { x: fig("1"), y: fig("3") });
  assert.deepEqual(r.result, {
    numerator: fig("1"),
    denominator: fig("3"),
    value: { value: "0.333333333333", sign: "+", precision: "rounded" },
  });
  r = run([{ op: "ratio", as: "q", numerator: "x", denominator: "y", places: 2, mode: "up" }], {
    x: fig("1"),
    y: fig("0"),
  });
  assert.deepEqual(r.result.value, { undetermined: true, why: "division_by_zero" });
  assert.deepEqual(r.result.denominator, fig("0"));
  const sel = { op: "select", as: "s", from: "t", where: [{ field: "name", test: "eq", value: "a" }] };
  const clean = { fields: T.fields, rows: T.rows.filter((row) => row.name !== "") };
  r = run([sel, { op: "share", as: "sh", part: "s", whole: "t" }], { t: clean });
  assert.deepEqual(
    [r.result.numerator.value, r.result.denominator.value, r.result.value.value],
    ["2", "5", "0.400000000000"],
  );
  assert.equal(r.trace[1].inputRows, 5);
  r = run([sel, { op: "share", as: "sh", part: "s", whole: "t" }], { t: { fields: T.fields, rows: [] } });
  assert.deepEqual(r.result.value, { undetermined: true, why: "division_by_zero" });
  assert.equal(r.result.denominator.value, "0");
  const money = {
    fields: [
      { name: "k", type: "string" },
      { name: "v", type: "number" },
    ],
    rows: [
      { k: "a", v: "3" },
      { k: "b", v: "1" },
    ],
  };
  r = run(
    [
      { op: "select", as: "s", from: "t", where: [{ field: "k", test: "eq", value: "a" }] },
      { op: "share", as: "sh", part: "s", whole: "t", field: "v", places: 2, mode: "half_even" },
    ],
    { t: money },
  );
  assert.deepEqual([r.result.numerator.value, r.result.denominator.value, r.result.value.value], ["3", "4", "0.75"]);
  r = run(
    [
      { op: "difference", as: "d", a: "x", b: "y" },
      { op: "ratio", as: "q", numerator: "d", denominator: "y" },
    ],
    { x: fig("4"), y: fig("2") },
  );
  assert.equal(r.result.value.value, "1.000000000000");
  // A sum over no rows is zero in the field's currency.
  r = run([{ op: "sum", as: "s", from: "t", field: "n" }], { t: { fields: T.fields, rows: [] } });
  assert.deepEqual(r.result, fig("0", { currency: "USD" }));
});

test("group answers one row per distinct value in first-appearance order; span counts through civil time per row; round is the stated rounding", () => {
  const g = {
    fields: [
      { name: "k", type: "string" },
      { name: "y", type: "integer" },
      { name: "v", type: "number", currency: "USD" },
    ],
    rows: [
      { k: "b", y: "1", v: "1" },
      { k: "a", y: "1", v: "2.5" },
      { k: "b", y: "2", v: "3" },
      { k: "b", y: "1", v: "4" },
      { k: "", y: "1", v: "9" },
    ],
  };
  let r = run([{ op: "group", as: "g", from: "t", by: ["k"], measure: { op: "count" } }], { t: g });
  assert.deepEqual(r.result.rows, [
    { k: "b", count: "3" },
    { k: "a", count: "1" },
  ]);
  assert.deepEqual(r.trace[0].setAside, [{ row: 4, why: "cell_empty" }]);
  r = run([{ op: "group", as: "g", from: "t", by: ["k", "y"], measure: { op: "sum", field: "v" } }], { t: g });
  assert.deepEqual(
    r.result.rows.map((x: any) => [x.k, x.y, x.sum.value, x.sum.currency]),
    [
      ["b", "1", "5", "USD"],
      ["a", "1", "2.5", "USD"],
      ["b", "2", "3", "USD"],
    ],
  );
  assert.equal(r.result.fields.at(-1).currency, "USD");
  r = run([{ op: "span", as: "sp", from: "t", start: "d", end: "e", unit: "days" }]);
  assert.deepEqual(
    r.result.rows.map((x: any) => x.sp && signed(x.sp)),
    ["30", "15", null, "0", "5", null],
  );
  assert.deepEqual(r.trace[0].setAside, [
    { row: 2, why: "cell_empty" },
    { row: 5, why: "cell_mistyped" },
  ]);
  assert.deepEqual(r.result.fields.at(-1), { name: "sp", type: "number", unit: "days" });
  assert.equal(r.result.rows[0].sp.unit, "days");
  r = run([{ op: "span", as: "sp", from: "t", start: "name", end: "e", unit: "days" }]);
  assert.equal(r.code, "recipe_invalid");
  r = run([{ op: "span", as: "sp", from: "t", start: "d", end: "e", unit: "days", into: "e" }]);
  assert.equal(r.code, "recipe_invalid");
  r = run([{ op: "round", as: "r", of: "x", places: 1, mode: "half_even" }], { x: fig("2.25") });
  assert.deepEqual(r.result, { value: "2.2", sign: "+", precision: "rounded" });
});

test("a span in business days is counted on the jurisdiction and office given; without a jurisdiction it is set aside as undetermined", () => {
  const c: any = combine(["oakland-alameda"] as any);
  assert.equal(c.ok, true);
  const jurisdiction = { view: c.view, conflicts: c.conflicts };
  const t = {
    fields: [
      { name: "d", type: "date" },
      { name: "e", type: "date" },
    ],
    rows: [
      { d: "2026-10-05", e: "2026-10-15" },
      { d: "2026-11-20", e: "2026-12-01" },
    ],
  };
  const steps = [{ op: "span", as: "sp", from: "t", start: "d", end: "e", unit: "business days" }];
  const office = "City Council";
  const r = run(steps, { t }, { jurisdiction, office });
  t.rows.forEach((row, k) => {
    const want: any = spanTimes(
      { value: row.d, precision: "day", zone: "UTC" },
      { value: row.e, precision: "day", zone: "UTC" },
      { unit: "business days", jurisdiction, office },
    );
    assert.equal(signed(r.result.rows[k].sp), String(want.min), row.d);
    assert.equal(r.result.rows[k].sp.unit, "business days");
  });
  assert.equal(signed(r.result.rows[0].sp), "8");
  const none = run(steps, { t });
  assert.deepEqual(none.trace[0].setAside, [
    { row: 0, why: "time_undetermined" },
    { row: 1, why: "time_undetermined" },
  ]);
});

// canon:5jqvyt — A comparison gives a labeled computed fact: lower, equal, higher or undetermined
test("compare answers lower, equal, higher or undetermined with why, and nothing else", () => {
  const cmp = (x: object, y: object) => run([{ op: "compare", as: "c", a: "x", b: "y" }], { x, y }).result;
  assert.equal(cmp(fig("1"), fig("2")), "lower");
  assert.equal(cmp(fig("2.0"), fig("2")), "equal");
  assert.equal(cmp(fig("3"), fig("-2")), "higher");
  assert.deepEqual(cmp({ ...fig("4200000"), precision: "rounded" }, fig("4210000")), {
    undetermined: true,
    why: "readings_overlap",
  });
  assert.equal(cmp({ ...fig("4200000"), precision: "rounded" }, fig("4300000")), "lower");
  assert.deepEqual(cmp({ ...fig("5"), precision: "approximate" }, fig("100")), {
    undetermined: true,
    why: "approximate_unsettled",
  });
  assert.equal(cmp(range("1", "3"), fig("4")), "lower");
  assert.deepEqual(cmp(range("1", "3"), fig("2")), { undetermined: true, why: "readings_overlap" });
  assert.equal(
    run([{ op: "compare", as: "c", a: "x", b: "y" }], { x: fig("1", { currency: "USD" }), y: fig("1") }).code,
    "unit_mismatch",
  );
});

const P = {
  fields: [
    { name: "pid", type: "string" },
    { name: "amt", type: "number" },
  ],
  rows: [
    { pid: "Smith, J.", amt: "5" },
    { pid: "", amt: "1" },
    { pid: "J SMITH", amt: "7" },
    { pid: "Unknown", amt: "2" },
  ],
};
const Q = {
  fields: [
    { name: "who", type: "string" },
    { name: "role", type: "string" },
  ],
  rows: [
    { who: "smith j", role: "clerk" },
    { who: "Doe", role: "mayor" },
    { who: "", role: "x" },
  ],
};

// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
test("join compares values only through the caller's resolver for the named space, or the crosswalk's pairs; never raw strings", () => {
  const calls: string[] = [];
  const ids: { [v: string]: string } = { "Smith, J.": "P1", "J SMITH": "P1", "smith j": "P1", Doe: "P2" };
  const resolveId = (space: string, v: string) => {
    calls.push(space);
    return ids[v] ?? null;
  };
  const step = { op: "join", as: "j", left: "t", right: "u", on: { left: "pid", right: "who" }, space: "person" };
  let r = run([step], { t: P, u: Q }, { resolveId });
  assert.deepEqual(
    r.result.rows.map((x: any) => [x.pid, x["u.role"]]),
    [
      ["Smith, J.", "clerk"],
      ["J SMITH", "clerk"],
    ],
  );
  assert.ok(calls.length > 0 && calls.every((s) => s === "person"));
  assert.deepEqual(r.trace[0].setAside, [
    { row: 1, why: "cell_empty", side: "left" },
    { row: 3, why: "identifier_unresolved", side: "left" },
    { row: 2, why: "cell_empty", side: "right" },
  ]);
  assert.equal(r.trace[0].inputRows, 7);
  // Equal raw strings that do not resolve are never joined.
  const same = { fields: Q.fields, rows: [{ who: "Unknown", role: "z" }] };
  r = run([step], { t: P, u: same }, { resolveId });
  assert.deepEqual(r.result.rows, []);
  // A resolver that throws resolves nothing.
  r = run(
    [step],
    { t: P, u: Q },
    {
      resolveId: () => {
        throw new Error("down");
      },
    },
  );
  assert.deepEqual(r.result.rows, []);
  // No resolver for the space: the join is undetermined, and so is every step that reads it.
  r = run([step, { op: "count", as: "c", from: "j" }], { t: P, u: Q });
  assert.deepEqual(r.trace[0].output, { undetermined: true, why: "resolver_absent" });
  assert.deepEqual(r.result, { undetermined: true, why: "input_undetermined" });
  // A crosswalk's pairs.
  const cw = {
    fields: [
      { name: "a", type: "string" },
      { name: "b", type: "string" },
    ],
    rows: [
      { a: "Smith, J.", b: "smith j" },
      { a: "Unknown", b: "Doe" },
    ],
  };
  const steps = [
    {
      op: "join",
      as: "j",
      left: "t",
      right: "u",
      on: { left: "pid", right: "who" },
      crosswalk: { input: "x", left: "a", right: "b" },
    },
  ];
  r = evaluate(
    recipeOf(steps, "j", [
      { name: "t", kind: "table" },
      { name: "u", kind: "table" },
      { name: "x", kind: "table" },
    ]),
    { t: P, u: Q, x: cw },
  );
  assert.deepEqual(
    r.result.rows.map((x: any) => [x.pid, x["u.role"]]),
    [
      ["Smith, J.", "clerk"],
      ["Unknown", "mayor"],
    ],
  );
  assert.ok(r.trace[0].setAside.some((u: any) => u.side === "left" && u.row === 2 && u.why === "crosswalk_unmatched"));
  // Unkeyed.
  const unkeyed = recipe([{ op: "join", as: "j", left: "t", right: "u", on: { left: "pid", right: "who" } }]);
  assert.equal(checkRecipe(unkeyed).errors[0].code, "join_unkeyed");
  assert.equal(evaluate(unkeyed, { t: P, u: Q, x: fig("1"), y: fig("1") }).code, "join_unkeyed");
});

// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
test("sort orders by one numeric or date field, ascending or descending, ties in input order; a text field or a composed value that is not a combined measure is sort_not_quantity", () => {
  const S = {
    fields: [
      { name: "id", type: "string" },
      { name: "v", type: "number" },
      { name: "d", type: "date" },
      { name: "c", type: "number", composed: "other" },
      { name: "m", type: "number", composed: "combined_measure" },
    ],
    rows: [
      { id: "a", v: "3", d: "2024-02-01", m: "2" },
      { id: "b", v: "1.5", d: "2024-01-01", m: "1" },
      { id: "c", v: "3.0", d: "2024-02-01", m: "3" },
      { id: "d", v: "-2", d: "2023-12-31", m: "0" },
      { id: "e", v: "", d: "", m: "5" },
      { id: "f", v: "1 to 2", d: "2024-03-01", m: "4" },
    ],
  };
  const sort = (by: string, order: string, opts?: object) =>
    run([{ op: "sort", as: "o", from: "t", by, order }], { t: S }, opts);
  assert.deepEqual(
    sort("v", "asc").result.rows.map((r: any) => r.id),
    ["d", "b", "a", "c"],
  );
  assert.deepEqual(
    sort("v", "desc").result.rows.map((r: any) => r.id),
    ["a", "c", "b", "d"],
  );
  assert.deepEqual(sort("v", "asc").trace[0].setAside, [
    { row: 4, why: "cell_empty" },
    { row: 5, why: "range_unordered" },
  ]);
  assert.deepEqual(
    sort("d", "asc").result.rows.map((r: any) => r.id),
    ["d", "b", "a", "c", "f"],
  );
  assert.deepEqual(
    sort("d", "desc").result.rows.map((r: any) => r.id),
    ["f", "a", "c", "b", "d"],
  );
  assert.equal(sort("id", "asc").code, "sort_not_quantity");
  assert.equal(sort("c", "asc").code, "sort_not_quantity");
  // A combined measure orders things other than people, and never people.
  assert.deepEqual(
    sort("m", "desc").result.rows.map((r: any) => r.id),
    ["e", "f", "c", "a", "b", "d"],
  );
  assert.equal(sort("m", "desc", { peopleInputs: ["t"] }).code, "sort_not_quantity");
  // A table made from people is still people.
  const made = [
    { op: "select", as: "s", from: "t", where: [{ field: "m", test: "ge", value: 0 }] },
    { op: "sort", as: "o", from: "s", by: "m", order: "asc" },
  ];
  assert.equal(run(made, { t: S }, { peopleInputs: ["t"] }).code, "sort_not_quantity");
  assert.equal(run(made, { t: S }, { peopleInputs: ["u"] }).ok, true);
  // Rows of different currencies cannot be put in one order.
  const mixed = { fields: [{ name: "v", type: "number" }], rows: [{ v: "$1" }, { v: "€2" }] };
  assert.equal(run([{ op: "sort", as: "o", from: "t", by: "v", order: "asc" }], { t: mixed }).code, "unit_mismatch");
});

test("a sum over rows differing in kind, phase or stage, basis, currency or period is refused by the rule's code; grouping by the field separates them", () => {
  for (const [field, code] of sumRule) {
    const t = {
      fields: [
        { name: "v", type: "number" },
        { name: field, type: "string" },
      ],
      rows: [
        { v: "1", [field]: "alpha" },
        { v: "2", [field]: "alpha" },
        { v: "3", [field]: "beta" },
      ],
    };
    const r = run([{ op: "sum", as: "s", from: "t", field: "v" }], { t });
    assert.equal(r.code, code, field);
    assert.equal(r.step, "s");
    const same = { ...t, rows: t.rows.slice(0, 2) };
    assert.equal(run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: same }).result.value, "3", field);
    const g = run([{ op: "group", as: "g", from: "t", by: [field], measure: { op: "sum", field: "v" } }], { t });
    assert.deepEqual(
      g.result.rows.map((x: any) => x.sum.value),
      ["3", "3"],
      `${field}: grouping by it separates the totals`,
    );
  }
  const mixed = { fields: [{ name: "v", type: "number" }], rows: [{ v: "$1" }, { v: "€2" }] };
  assert.equal(run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: mixed }).code, "sum_mixed_currency");
  const units = { fields: [{ name: "v", type: "number" }], rows: [{ v: "1%" }, { v: "2" }] };
  assert.equal(run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: units }).code, "unit_mismatch");
  // A currency mark in a cell wins over its column's.
  const marked = { fields: [{ name: "v", type: "number", currency: "USD" }], rows: [{ v: "1" }, { v: "€2" }] };
  assert.equal(run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: marked }).code, "sum_mixed_currency");
});

// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
// canon:2gfktb — The same recipe over the same inputs gives the same result
test("the trace lists each step's input rows, output, the rows set aside and why, and the method; the same arguments give the same result, and the inputs are not changed", () => {
  const steps = [
    { op: "select", as: "s", from: "t", where: [{ field: "n", test: "gt", value: 0 }] },
    { op: "count", as: "c", from: "s" },
    { op: "sum", as: "z", from: "s", field: "n" },
    { op: "compare", as: "cm", a: "c", b: "x" },
  ];
  const frozen = structuredClone(T);
  const a = run(steps);
  const b = run(steps);
  assert.deepEqual(a, b);
  assert.deepEqual(
    a.trace.map((t: any) => [t.step, t.op, t.inputRows, t.method]),
    [
      ["s", "select", 6, methodVersion],
      ["c", "count", 2, methodVersion],
      ["z", "sum", 2, methodVersion],
      ["cm", "compare", null, methodVersion],
    ],
  );
  assert.deepEqual(a.trace[0].output, { rows: 2 });
  assert.deepEqual(a.trace[1].output, fig("2"));
  assert.deepEqual(a.trace[2].output, fig("13.50", { currency: "USD" }));
  assert.equal(a.trace[3].output, "higher");
  assert.equal(
    a.undeterminedRows,
    a.trace.reduce((n: number, t: any) => n + t.setAside.length, 0),
  );
  assert.deepEqual(T, frozen, "the inputs are not changed");
});

test("undetermined never reads as zero: a total with an undetermined amount is undetermined, naming the rows, and so is every step that reads it; unbound and invalid inputs are refused", () => {
  const t = { fields: [{ name: "v", type: "number" }], rows: [{ v: "1" }, { v: "" }, { v: "n/a" }] };
  let r = run([{ op: "sum", as: "s", from: "t", field: "v" }], { t });
  assert.deepEqual(r.result, { undetermined: true, why: "total_undetermined" });
  assert.deepEqual(r.trace[0].setAside, [
    { row: 1, why: "cell_empty" },
    { row: 2, why: "cell_mistyped" },
  ]);
  r = run(
    [
      { op: "sum", as: "s", from: "t", field: "v" },
      { op: "difference", as: "d", a: "s", b: "x" },
    ],
    { t },
  );
  assert.deepEqual(r.result, { undetermined: true, why: "input_undetermined" });
  r = run(
    [
      { op: "select", as: "p", from: "t", where: [{ field: "v", test: "ge", value: 0 }] },
      { op: "share", as: "sh", part: "p", whole: "t", field: "v" },
    ],
    { t },
  );
  assert.deepEqual(r.result.value, { undetermined: true, why: "total_undetermined" });
  assert.deepEqual(r.result.denominator, { undetermined: true, why: "total_undetermined" });
  const kinded = {
    fields: [
      { name: "v", type: "number" },
      { name: "kind", type: "string" },
    ],
    rows: [
      { v: "1", kind: "a" },
      { v: "2", kind: "" },
    ],
  };
  r = run([{ op: "sum", as: "s", from: "t", field: "v" }], { t: kinded });
  assert.deepEqual(r.result, { undetermined: true, why: "total_undetermined" });
  assert.deepEqual(r.trace[0].setAside, [{ row: 1, why: "cell_empty" }]);
  const rec = recipeOf([{ op: "count", as: "c", from: "t" }], "c", [
    { name: "t", kind: "table" },
    { name: "f", kind: "figure" },
  ]);
  const ok = { fields: [], rows: [] };
  assert.deepEqual(evaluate(rec, { f: fig("1") }), { ok: false, code: "input_unbound", step: null, trace: [] });
  assert.equal(evaluate(rec, null).code, "input_unbound");
  for (const bad of [
    { rows: [] },
    { fields: [{ name: "a", type: "money" }], rows: [] },
    { fields: [{ name: "a", type: "string", composed: "score" }], rows: [] },
    { fields: [{ name: "a", type: "date", zone: "Mars/Olympus" }], rows: [] },
    { fields: [{ name: "a", type: "number", currency: "" }], rows: [] },
    { fields: [], rows: [5] },
  ])
    assert.equal(evaluate(rec, { t: bad, f: fig("1") }).code, "input_invalid", JSON.stringify(bad));
  assert.equal(evaluate(rec, { t: ok, f: { value: "1e3", sign: "+", precision: "exact" } }).code, "input_invalid");
  assert.equal(evaluate(rec, { t: ok, f: fig("1") }).ok, true);
});

test("cells are read as their field's type: a whole number, a figure, a date-time in its field's zone; never a float", () => {
  const t = {
    fields: [
      { name: "n", type: "number" },
      { name: "w", type: "datetime", zone: "America/Los_Angeles" },
    ],
    rows: [
      { n: { value: "2.5", sign: "+", precision: "exact" }, w: "2024-03-10T01:30" },
      { n: 7, w: "2024-03-10T03:30" },
      { n: 0.1, w: "2024-03-10T25:00" },
      { n: "1e3", w: { value: "2024-03-10", precision: "day" } },
    ],
  };
  const r = run(
    [
      { op: "span", as: "h", from: "t", start: "w", end: "w", unit: "hours" },
      { op: "sum", as: "s", from: "t", field: "n" },
    ],
    { t },
  );
  assert.deepEqual(r.trace[0].setAside, [{ row: 2, why: "cell_mistyped" }]);
  assert.deepEqual(r.trace[1].setAside, [
    { row: 2, why: "cell_mistyped" },
    { row: 3, why: "cell_mistyped" },
  ]);
  // A wall time read in the field's zone: two hours of the clock across the spring-forward gap are one hour.
  const zoned = (zone?: string) => ({
    fields: [
      { name: "a", type: "datetime", ...(zone && { zone }) },
      { name: "b", type: "datetime", ...(zone && { zone }) },
    ],
    rows: [{ a: "2024-03-10T01:30", b: "2024-03-10T03:30" }],
  });
  const gap = (zone?: string) =>
    run([{ op: "span", as: "h", from: "t", start: "a", end: "b", unit: "hours" }], { t: zoned(zone) }).result.rows[0].h;
  assert.equal(signed(gap("America/Los_Angeles")), "1");
  assert.equal(signed(gap()), "2");
  const hours = run(
    [
      {
        op: "join",
        as: "j",
        left: "t",
        right: "t",
        on: { left: "n", right: "n" },
        crosswalk: { input: "t", left: "n", right: "n" },
      },
    ],
    {
      t: { fields: [{ name: "n", type: "string" }], rows: [{ n: { a: 1 } }] },
    },
  );
  assert.deepEqual(
    hours.trace[0].setAside.map((u: any) => u.why),
    ["cell_mistyped", "cell_mistyped"],
  );
});

// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
test("a sort orders only rows every pair of which it can settle: a value that may stand on either side of another is set aside, never ordered by its stated value; equal values tie in input order", () => {
  // "2020" may be before or after either day of it: it is set aside, and the days ordered.
  const dates = {
    fields: [{ name: "d", type: "date" }],
    rows: [{ d: "2020-06-01" }, { d: "2020" }, { d: "2020-01-01" }],
  };
  for (const order of ["asc", "desc"]) {
    const r = run([{ op: "sort", as: "o", from: "t", by: "d", order }], { t: dates });
    assert.deepEqual(
      r.result.rows.map((x: any) => x.d),
      order === "asc" ? ["2020-01-01", "2020-06-01"] : ["2020-06-01", "2020-01-01"],
    );
    assert.deepEqual(r.trace[0].setAside, [{ row: 1, why: "time_undetermined" }]);
  }
  const nums = {
    fields: [{ name: "v", type: "number" }],
    rows: [
      { v: "4.2 million" },
      { v: "9" },
      { v: "4,210,000" },
      { v: "about 5" },
      { v: "4.2 million" },
      { v: "1" },
      { v: "9" },
      { v: "1-2" },
    ],
  };
  const r = run([{ op: "sort", as: "o", from: "t", by: "v", order: "asc" }], { t: nums });
  assert.deepEqual(
    r.result.rows.map((x: any) => x.v),
    ["1", "9", "9", "4,210,000"],
  );
  // Rounded 4.2 million may stand either side of the exact 4,210,000: the vaguer is set aside, the exact kept.
  assert.deepEqual(r.trace[0].setAside, [
    { row: 0, why: "readings_overlap" },
    { row: 3, why: "approximate_unsettled" },
    { row: 4, why: "readings_overlap" },
    { row: 7, why: "range_unordered" },
  ]);
  // Two rounded figures of one value, beside nothing they overlap, tie in input order.
  const tie = {
    fields: [{ name: "v", type: "number" }],
    rows: [{ v: "4.2 million", k: 1 }, { v: "1" }, { v: "4.2 million", k: 2 }],
  };
  const t2 = run([{ op: "sort", as: "o", from: "t", by: "v", order: "desc" }], { t: tie });
  assert.deepEqual(t2.result.rows, [tie.rows[0], tie.rows[2], tie.rows[1]]);
  assert.deepEqual(t2.trace[0].setAside, []);
  // Over a grid of mixed precisions, every pair the sort orders is a pair the comparison settles the same way.
  const grid = ["1", "1.04", "1.1", "1.2", "2", "10", "12", "1.5", "0.95", "1.25", "1100", "1200", "1250", "2000"];
  const cells = grid.flatMap((v) => [{ v }, { v: `${v} thousand` }]);
  const g = run([{ op: "sort", as: "o", from: "t", by: "v", order: "asc" }], {
    t: { fields: nums.fields, rows: cells },
  });
  assert.ok(g.result.rows.length > 10 && g.trace[0].setAside.length > 0);
  const figs = g.result.rows.map((x: any) => parseFigure(x.v));
  for (let a = 0; a < figs.length; a++)
    for (let b = a + 1; b < figs.length; b++)
      assert.ok(
        ["lower", "equal"].includes(relate(figs[a], figs[b])) || figs[a].asRead === figs[b].asRead,
        `${figs[a].asRead} before ${figs[b].asRead}`,
      );
});

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
// canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
test("a ratio or share with an undetermined part still carries its numerator and denominator; a share's part rows its select could not decide make its numerator undetermined, never left out", () => {
  const v = { fields: [{ name: "v", type: "number" }], rows: [{ v: "1" }, { v: "" }, { v: "2" }, { v: "3" }] };
  let r = run(
    [
      { op: "sum", as: "s", from: "t", field: "v" },
      { op: "ratio", as: "q", numerator: "s", denominator: "x" },
    ],
    { t: v },
  );
  assert.deepEqual(r.result, {
    numerator: { undetermined: true, why: "total_undetermined" },
    denominator: fig("1"),
    value: { undetermined: true, why: "input_undetermined" },
  });
  // A whole undetermined (a join with no resolver): every part of the share is.
  r = run(
    [
      { op: "join", as: "j", left: "t", right: "u", on: { left: "name", right: "who" }, space: "person" },
      { op: "select", as: "s", from: "j", where: [{ field: "name", test: "eq", value: "a" }] },
      { op: "share", as: "sh", part: "s", whole: "j" },
    ],
    {},
    {},
  );
  const u = { undetermined: true, why: "input_undetermined" };
  assert.deepEqual(r.result, { numerator: u, denominator: u, value: u });
  // Four rows of which the select cannot decide two: the share is not 1/4, nor (by v) 1/6.
  const w = {
    fields: [
      { name: "k", type: "string" },
      { name: "v", type: "number" },
    ],
    rows: [
      { k: "a", v: "1" },
      { k: "", v: "2" },
      { k: "b", v: "3" },
      { k: "", v: "" },
    ],
  };
  const sel = { op: "select", as: "s", from: "t", where: [{ field: "k", test: "eq", value: "a" }] };
  for (const field of [undefined, "v"]) {
    r = run([sel, { op: "share", as: "sh", part: "s", whole: "t", ...(field && { field }) }], { t: w });
    assert.deepEqual(r.result.numerator, { undetermined: true, why: "total_undetermined" }, String(field));
    assert.deepEqual(r.result.value, { undetermined: true, why: "total_undetermined" }, String(field));
    assert.deepEqual(
      r.trace[1].setAside.map((x: any) => x.row),
      [1, 3],
      String(field),
    );
  }
  assert.deepEqual(r.result.denominator, { undetermined: true, why: "total_undetermined" });
  r = run([sel, { op: "share", as: "sh", part: "s", whole: "t" }], { t: w });
  assert.deepEqual(r.result.denominator, fig("4"));
});

test("a join whose right fields, renamed, clash with a left field is refused, never overwriting a cell; a field named __proto__ or toString is read as its own cells", () => {
  const L = {
    fields: [
      { name: "id", type: "string" },
      { name: "u.id", type: "string" },
    ],
    rows: [{ id: "1", "u.id": "L" }],
  };
  const R = { fields: [{ name: "id", type: "string" }], rows: [{ id: "1" }] };
  const r = evaluate(
    recipe([{ op: "join", as: "j", left: "t", right: "u", on: { left: "id", right: "id" }, space: "row" }]),
    { t: L, u: R, x: fig("1"), y: fig("1") },
    { resolveId: (_: string, v: string) => v },
  );
  assert.deepEqual([r.ok, r.code, r.step], [false, "recipe_invalid", "j"]);
  const P = {
    fields: [
      { name: "__proto__", type: "string" },
      { name: "toString", type: "string" },
    ],
    rows: JSON.parse('[{"__proto__":"a","toString":"x"},{"__proto__":"a"},{"__proto__":"b","toString":"y"}]'),
  };
  const g = run([{ op: "group", as: "g", from: "t", by: ["__proto__"], measure: { op: "count" } }], { t: P });
  assert.deepEqual(
    g.result.rows.map((x: any) => [Object.hasOwn(x, "__proto__"), x.__proto__, x.count]),
    [
      [true, "a", "2"],
      [true, "b", "1"],
    ],
  );
  const s = run([{ op: "select", as: "s", from: "t", where: [{ field: "toString", test: "eq", value: "x" }] }], {
    t: P,
  });
  assert.deepEqual(s.trace[0].setAside, [{ row: 1, why: "cell_empty" }]);
});

test("a date field reads a date-time cell as mistyped, never as a date; a percentage summed with an amount is unit_mismatch, not a mixed currency", () => {
  const D = {
    fields: [
      { name: "a", type: "date" },
      { name: "b", type: "date" },
    ],
    rows: [
      { a: "2024-01-01T10:00", b: "2024-01-01T13:00" },
      { a: "2024-01-01", b: "2024-01-03" },
      { a: { value: "2024-01-01T10:00:00", precision: "second", zone: "UTC" }, b: "2024-01-02" },
    ],
  };
  const r = run([{ op: "span", as: "sp", from: "t", start: "a", end: "b", unit: "days" }], { t: D });
  assert.deepEqual(r.trace[0].setAside, [
    { row: 0, why: "cell_mistyped" },
    { row: 2, why: "cell_mistyped" },
  ]);
  const M = { fields: [{ name: "v", type: "number", currency: "USD" }], rows: [{ v: "5" }, { v: "3%" }] };
  assert.equal(run([{ op: "sum", as: "z", from: "t", field: "v" }], { t: M }).code, "unit_mismatch");
  const C = { fields: [{ name: "v", type: "number", currency: "USD" }], rows: [{ v: "5" }, { v: "€3" }] };
  assert.equal(run([{ op: "sum", as: "z", from: "t", field: "v" }], { t: C }).code, "sum_mixed_currency");
});

// canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
test("a recipe with an accessor property is not data: refused, and its getter never decides what is evaluated", () => {
  let reads = 0;
  const step: any = { as: "c", from: "t" };
  Object.defineProperty(step, "op", {
    enumerable: true,
    get: () => (reads++ === 0 ? "count" : "nonsense"),
  });
  const rec = recipe([step]);
  assert.equal(checkRecipe(rec).ok, false);
  const r = evaluate(rec, { t: T, u: T, x: fig("1"), y: fig("1") });
  assert.equal(r.ok, false);
  assert.equal(r.code, "recipe_invalid");
  // A proxy is read once, into a copy: what it answers afterwards changes nothing.
  let flips = 0;
  const proxied = new Proxy(
    { op: "count", as: "c", from: "t" },
    { get: (o: any, k) => (k === "op" && flips++ > 2 ? "nonsense" : o[k]) },
  );
  const p = evaluate(recipe([proxied]), { t: T, u: T, x: fig("1"), y: fig("1") });
  assert.equal(p.ok, true);
  assert.deepEqual(p.result, fig("6"));
  const throwing = new Proxy(
    {},
    {
      ownKeys: () => {
        throw new Error("trap");
      },
    },
  );
  assert.deepEqual(codes(checkRecipe(throwing)), ["recipe_invalid@null.null"]);
});

// canon:s1s8ce — A value that does not parse as its column's declared type is undetermined, never coerced
// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
test("a cell from which a telephone number or a street address was left out is no value: it matches nothing, not even one written alike", () => {
  const LEFT = `Lee, ${PHONE_LEFT_OUT}`;
  const paid = {
    fields: [
      { name: "who", type: "string" },
      { name: "kind", type: "string" },
      { name: "amt", type: "number" },
    ],
    rows: [
      { who: LEFT, kind: ADDRESS_LEFT_OUT, amt: "5" },
      { who: LEFT, kind: ADDRESS_LEFT_OUT, amt: "7" },
      { who: "Doe", kind: "rent", amt: "1" },
    ],
  };
  const marked = [0, 1].map((row) => ({ row, why: "cell_mistyped" }));
  for (const [test, value, kept] of [
    ["eq", LEFT, []],
    ["ne", "Roe", ["Doe"]],
  ] as const) {
    const r = run([{ op: "select", as: "s", from: "t", where: [{ field: "who", test, value }] }], { t: paid });
    assert.deepEqual(
      r.result.rows.map((x: any) => x.who),
      kept,
    );
    assert.deepEqual(r.trace[0].setAside, marked);
  }
  assert.deepEqual(run([{ op: "count", as: "c", from: "t" }], { t: paid }).result, fig("3"));
  const g = run([{ op: "group", as: "g", from: "t", by: ["who"], measure: { op: "count" } }], { t: paid });
  assert.deepEqual(g.result.rows, [{ who: "Doe", count: "1" }]);
  assert.deepEqual(g.trace[0].setAside, marked);

  const on = { op: "join", as: "j", left: "t", right: "u", on: { left: "who", right: "who" } };
  const held = { fields: [{ name: "who", type: "string" }], rows: [{ who: LEFT }, { who: "Doe" }] };
  const joined = run([{ ...on, space: "payee" }], { t: paid, u: held }, { resolveId: (_: string, v: string) => v });
  assert.deepEqual(
    joined.result.rows.map((x: any) => x["u.who"]),
    ["Doe"],
  );
  assert.deepEqual(joined.trace[0].setAside, [
    ...marked.map((one) => ({ ...one, side: "left" })),
    { row: 0, why: "cell_mistyped", side: "right" },
  ]);
  // A pair of a crosswalk with either end left out pairs nothing.
  const pairs = {
    fields: ["a", "b"].map((name) => ({ name, type: "string" })),
    rows: [
      { a: "Doe", b: LEFT },
      { a: LEFT, b: "Doe" },
    ],
  };
  const { objects, compared, streams } = bothWays(
    recipeOf(
      [{ ...on, crosswalk: { input: "x", left: "a", right: "b" } }],
      "j",
      ["t", "u", "x"].map((name) => ({ name, kind: "table" })),
    ),
    { t: paid, u: held, x: pairs },
  );
  assert.deepEqual(streams, compared);
  assert.deepEqual(objects.result.rows, []);
  assert.deepEqual(objects.trace[0].setAside, [
    ...marked.map((one) => ({ ...one, side: "left" })),
    { row: 2, why: "crosswalk_unmatched", side: "left" },
    { row: 0, why: "cell_mistyped", side: "right" },
  ]);

  // Two rows whose axis was left out can't be told to agree on it, nor can what a grouping answers without it.
  const alike = { ...paid, rows: paid.rows.slice(0, 2).map((row, k) => ({ ...row, who: ["Roe", "Doe"][k] })) };
  const sum = run([{ op: "sum", as: "s", from: "t", field: "amt" }], { t: alike });
  assert.deepEqual(sum.result, { undetermined: true, why: "total_undetermined" });
  assert.deepEqual(sum.trace[0].setAside, marked);
  const steps = [
    { op: "group", as: "g", from: "t", by: ["who"], measure: { op: "sum", field: "amt" } },
    { op: "group", as: "h", from: "t", by: ["who", "amt"], measure: { op: "count" } },
    { op: "sum", as: "s", from: "h", field: "amt" },
  ];
  const later = evaluate(
    { ...recipeOf(steps, "s", [{ name: "t", kind: "table" }]), method: "bio-calc/2" },
    { t: alike },
  );
  assert.deepEqual(later.trace[0].setAside, marked);
  assert.deepEqual(later.trace[2].setAside, marked);
});
