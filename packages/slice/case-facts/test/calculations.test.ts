// A calculation made again from a case alone: its inputs' bytes, its results, their key and its settings.
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  calculationKey,
  calculationMalformedAt,
  calculationResults,
  DATA_NESTING,
  evaluationOptions,
  type RecipeCalculation,
  readCalculationInput,
  writeCalculationInput,
} from "../contract.ts";
import { calculation, digest, input, LEASE, RENTS, RENTS_FILE, resultsOf, SHARE } from "./support.ts";

const AMOUNT: Figure = { value: "4200000", sign: "+", precision: "rounded", currency: "USD", asRead: "$4.2 million" };
const inputOf = (text: string): TableInput | Figure => {
  const read = readCalculationInput(text);
  if (!read.ok) assert.fail(read.code);
  return read.value;
};
const recipe = (over: Pick<Recipe, "inputs" | "steps" | "output">): Recipe => ({ method: "bio-calc/1", ...over });

// canon:fp4kz9 — What the case file holds
test("a table is the same bytes however its rows are given, and what is no cell of it is left out", () => {
  const names = RENTS.fields.map(({ name }) => name);
  const rows = (RENTS.rows as readonly Record<string, string | boolean>[]).map((row) =>
    names.map((name) => row[name] as string | boolean),
  );
  assert.equal(writeCalculationInput({ fields: RENTS.fields, rows: () => rows[Symbol.iterator]() }), RENTS_FILE);
  const fields = [{ name: "a", type: "string" }] as const;
  assert.equal(
    writeCalculationInput({ fields, rows: [{}, { a: null }, { a: "x", b: "y" }] }),
    '{"fields":[{"name":"a","type":"string"}],"rows":[[null],[null],["x"]]}',
  );
  assert.throws(() => writeCalculationInput({ fields, rows: () => [["x", "y"]][Symbol.iterator]() }), TypeError);
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a table and a figure are read back as they were written, and a table as often as it is asked for", () => {
  assert.deepEqual(inputOf(writeCalculationInput(AMOUNT)), AMOUNT);
  const read = inputOf(RENTS_FILE);
  assert.ok("fields" in read);
  assert.deepEqual(read.fields, RENTS.fields);
  assert.equal(writeCalculationInput(read), RENTS_FILE);
  assert.equal(writeCalculationInput(read), RENTS_FILE);
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a cell nested as deep as a carried input may be is read back, and a deeper one is never written", () => {
  // The table, its rows and the row are three levels of the text themselves.
  const nested = (levels: number): TableInput => ({
    fields: [{ name: "a", type: "string" }],
    rows: [{ a: JSON.parse("[".repeat(levels) + "]".repeat(levels)) }],
  });
  const deepest = writeCalculationInput(nested(DATA_NESTING - 3));
  assert.equal(writeCalculationInput(inputOf(deepest)), deepest);
  assert.throws(() => writeCalculationInput(nested(DATA_NESTING - 2)), TypeError);
});

test("a text that is no input's is refused", () => {
  const table = '{"fields":[{"name":"a","type":"string"}],"rows":[["x"]]}';
  assert.ok(readCalculationInput(table).ok);
  for (const text of [
    "",
    "null",
    "7",
    "{}",
    "[]",
    ` ${table}`,
    table.replace('["x"]', '["x","y"]'),
    table.replace('"string"', '"text"'),
    table.replace('"type":"string"', '"type":"string","unit":""'),
    table.replace('"type":"string"', '"kind":"x","type":"string"'),
    '{"fields":[{"name":"a","type":"string"},{"name":"a","type":"string"}],"rows":[]}',
    '{"figure":{"precision":"exact","sign":"+","value":"1,000"}}',
    '{"figure":{"note":"x","precision":"exact","sign":"+","value":"1"}}',
    '{"figure":{"precision":"exact","sign":"+","value":"1"},"more":1}',
    `{"fields":[{"name":"a","type":"string"}],"rows":[[${"[".repeat(64)}${"]".repeat(64)}]]}`,
  ])
    assert.deepEqual(readCalculationInput(text), { ok: false, code: "calculation_input_malformed" }, text);
});

/** What a stranger has of a calculation: what the case states of it, as data from outside, and the files the case
 *  carries by their digests. */
function again(one: RecipeCalculation, files: readonly string[]) {
  const stated = JSON.parse(JSON.stringify(one)) as RecipeCalculation;
  assert.equal(calculationMalformedAt(stated, ""), null);
  const held = new Map<Sha256Hex, string>(files.map((text) => [sha256(text), text]));
  const file = (of: Sha256Hex | null) => {
    const text = of === null ? undefined : held.get(of);
    return text === undefined ? null : inputOf(text);
  };
  const bindings = Object.fromEntries(
    stated.inputs.map(({ name, sha256: of }) => [name, file(of) ?? assert.fail(`${name} is not carried`)]),
  );
  const evaluation = evaluate(stated.recipe, bindings, evaluationOptions(stated, file));
  assert.equal(calculationKey(stated.recipe, stated.inputs, stated.method), stated.resultKey);
  return { stated: stated.results, made: evaluation.ok ? calculationResults(evaluation) : evaluation.code };
}

// canon:fp4kz9 — What the case file holds
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a recipe evaluated again from the case and its files comes to the results stated, under the key stated", () => {
  const { stated, made } = again(calculation(), [RENTS_FILE]);
  assert.deepEqual(made, stated);
  assert.equal(stated.output.is, "ratio");
  assert.deepEqual(
    stated.steps.map(({ step, output }) => [step, output.is]),
    [
      ["waived", "rows"],
      ["share", "ratio"],
    ],
  );
  // Another row, another file and another key.
  const other = writeCalculationInput({ ...RENTS, rows: (RENTS.rows as readonly object[]).slice(1) as never });
  assert.notEqual(digest(other), digest(RENTS_FILE));
  assert.notEqual(
    calculationKey(SHARE, [input({ sha256: digest(other) })], "bio-calc/1"),
    calculationKey(SHARE, [input()], "bio-calc/1"),
  );
});

test("a threshold is an input like any other, and a comparison is stated as one", () => {
  const compare = recipe({
    inputs: [
      { name: "paid", kind: "figure" },
      { name: "threshold", kind: "figure" },
    ],
    steps: [{ as: "stands", op: "compare", a: "paid", b: "threshold" }],
    output: "stands",
  });
  const threshold: Figure = { value: "5000000", sign: "+", precision: "exact", currency: "USD" };
  const files = [AMOUNT, threshold].map(writeCalculationInput);
  const one = calculation({
    recipe: compare,
    inputs: ["paid", "threshold"].map((name, place) =>
      input({
        name,
        is: "figure",
        figure: [AMOUNT, threshold][place] as Figure,
        sha256: digest(files[place] as string),
      }),
    ),
    results: resultsOf(compare, { paid: AMOUNT, threshold }),
  });
  const { stated, made } = again(one, files);
  assert.deepEqual(made, stated);
  assert.deepEqual(stated.output, { is: "comparison", stands: "lower" });
});

const DAYS: TableInput = {
  fields: [
    { name: "asked", type: "date" },
    { name: "answered", type: "date" },
  ],
  rows: [
    { asked: "2024-07-03", answered: "2024-07-08" },
    { asked: "2025-01-06", answered: "2025-01-08" },
  ],
};
const COUNTED = recipe({
  inputs: [{ name: "requests", kind: "table" }],
  steps: [
    { as: "timed", op: "span", from: "requests", start: "asked", end: "answered", unit: "business days", into: "took" },
    { as: "sorted", op: "sort", from: "timed", by: "took", order: "desc" },
  ],
  output: "sorted",
});
/** The jurisdiction of the team that published: weekends, and one holiday of 2024. */
const PROFILE = {
  view: {
    ...{ id: "x", name: "x", covers: [], test: true, profiles: [] },
    weekend: { days: ["sat", "sun"] },
    holidays: [{ year: 2024, days: [{ date: "2024-07-04", name: "Independence Day" }] }],
  },
  conflicts: [],
} as unknown as Jurisdiction;

// canon:fp4kz9 — What the case file holds
test("business days are counted from the closed days the case states as from the calendar they came from, and not over a year it does not state", () => {
  const file = writeCalculationInput(DAYS);
  const one = calculation({
    recipe: COUNTED,
    inputs: [input({ name: "requests", sha256: digest(file) })],
    settings: {
      calendar: { office: "clerk", weekend: ["sat", "sun"], years: [{ year: 2024, closed: ["2024-07-04"] }] },
      identifiers: [],
    },
    results: resultsOf(COUNTED, { requests: DAYS }, { jurisdiction: PROFILE }),
  });
  const { stated, made } = again(one, [file]);
  assert.deepEqual(made, stated);
  assert.equal(stated.output.is, "table");
  // July 5 and 8: the holiday and the weekend are passed over, and no day of 2025 is counted.
  assert.ok(stated.output.is === "table" && stated.output.rows.length === 1);
  assert.equal((stated.output.rows[0]?.[2] as { value: string }).value, "2");
  assert.deepEqual(
    stated.steps.map(({ apart }) => apart),
    [[{ why: "time_undetermined", side: null, rows: 1 }], [{ why: "cell_empty", side: null, rows: 1 }]],
  );
  const none = again({ ...one, settings: { calendar: null, identifiers: [] } }, [file]);
  assert.notDeepEqual(none.made, stated);
});

// canon:fp4kz9 — What the case file holds
test("a span that ends on the weekend of a year whose closed days could not be told is counted again as it was, and one that goes further is not", () => {
  const spans: TableInput = {
    ...DAYS,
    rows: [
      { asked: "2024-12-30", answered: "2025-01-01" },
      { asked: "2023-12-29", answered: "2024-01-01" },
      { asked: "2022-12-30", answered: "2023-01-01" },
      { asked: "2023-01-02", answered: "2023-01-05" },
    ],
  };
  const file = writeCalculationInput(spans);
  const timed = recipe({ inputs: COUNTED.inputs, steps: COUNTED.steps.slice(0, 1), output: "timed" });
  const holidays = [{ year: 2022, days: [{ date: "2022-12-26", name: "Christmas" }] }];
  const jurisdiction = { ...PROFILE, view: { ...PROFILE.view, holidays } } as unknown as Jurisdiction;
  const one = calculation({
    recipe: timed,
    inputs: [input({ name: "requests", sha256: digest(file) })],
    settings: {
      calendar: { office: null, weekend: ["sat", "sun"], years: [{ year: 2022, closed: ["2022-12-26"] }] },
      identifiers: [],
    },
    results: resultsOf(timed, { requests: spans }, { jurisdiction }),
  });
  const { stated, made } = again(one, [file]);
  assert.deepEqual(made, stated);
  assert.ok(stated.output.is === "table");
  // The third ends on Sunday, January 1, 2023, and needs nothing of 2023 but its weekends.
  assert.deepEqual(
    stated.output.rows.map((row) => (row[2] as { value: string } | null)?.value ?? null),
    [null, null, "0", null],
  );
});

// canon:fp4kz9 — What the case file holds
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
test("rows combined over weeks and fiscal years by the later method are made again from the days the case states, with those left out counted", () => {
  const paid: TableInput = {
    fields: [
      { name: "day", type: "date", role: "period" },
      { name: "amount", type: "number" },
    ],
    rows: [
      { day: "2024-06-30", amount: "1" },
      { day: "2024-07-01", amount: "2" },
      { day: "2024-06/2024-08", amount: "4" },
    ],
  };
  const over = { op: "group", from: "paid", by: [], measure: { op: "sum", field: "amount" } } as const;
  const combined: Recipe = {
    method: "bio-calc/2",
    inputs: [{ name: "paid", kind: "table" }],
    steps: [
      { as: "weeks", ...over, over: { unit: "week" } },
      { as: "years", ...over, over: { unit: "fiscal_year", body: "*" } },
    ],
    output: "years",
  };
  const jurisdiction = {
    view: {
      ...PROFILE.view,
      week_start: { day: "sun", basis: "x" },
      fiscal_year: [{ body: "*", start: "07-01", named_by: "end", basis: "x" }],
    },
    conflicts: [],
  } as unknown as Jurisdiction;
  const file = writeCalculationInput(paid);
  const one = calculation({
    recipe: combined,
    method: "bio-calc/2",
    inputs: [input({ name: "paid", sha256: digest(file) })],
    settings: {
      calendar: null,
      identifiers: [],
      weekBegins: "sun",
      fiscalYears: [{ body: "*", start: "07-01" }],
    },
    results: resultsOf(combined, { paid }, { jurisdiction }),
  });
  const { stated, made } = again(one, [file]);
  assert.deepEqual(made, stated);
  assert.ok(stated.output.is === "table");
  assert.deepEqual(
    stated.output.rows.map(([years, sum]) => [years, (sum as { value: string }).value]),
    [
      ["2023-07-01/2024-06-30", "1"],
      ["2024-07-01/2025-06-30", "2"],
    ],
  );
  assert.deepEqual(
    stated.steps.map(({ output, apart, leftOut }) => [output, apart, leftOut]),
    [
      [{ is: "rows", rows: 1 }, [], [{ why: "period_coarser", rows: 1 }]],
      [{ is: "rows", rows: 2 }, [], [{ why: "period_crosses_edge", rows: 1 }]],
    ],
  );
  assert.notEqual(calculationKey(combined, one.inputs, "bio-calc/1"), one.resultKey);
});

// canon:fp4kz9 — What the case file holds
// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("a body whose fiscal year could not be told holds no row, though every body's is known, and is stated once with no other", () => {
  const paid: TableInput = { fields: [{ name: "day", type: "date", role: "period" }], rows: [{ day: "2024-03-01" }] };
  const over = { op: "group", from: "paid", by: [], measure: { op: "count" } } as const;
  const both: Recipe = {
    method: "bio-calc/2",
    inputs: [{ name: "paid", kind: "table" }],
    steps: [
      { as: "town", ...over, over: { unit: "fiscal_year", body: "Town" } },
      { as: "all", ...over, over: { unit: "fiscal_year", body: "*" } },
    ],
    output: "all",
  };
  const file = writeCalculationInput(paid);
  // A year may begin on a day that not every year has.
  const [town, all] = [
    { body: "Town", start: null },
    { body: "*", start: "02-29" },
  ];
  const settings = { calendar: null, identifiers: [], fiscalYears: [town, all] };
  const form = { recipe: both, method: "bio-calc/2", inputs: [input({ name: "paid", sha256: digest(file) })] } as const;
  const evaluation = evaluate(
    both,
    { paid },
    evaluationOptions(calculation({ ...form, settings }), () => null),
  );
  assert.ok(evaluation.ok);
  const results = calculationResults(evaluation);
  assert.deepEqual(
    results.steps.map(({ output, apart }) => [output, apart]),
    [
      [{ is: "rows", rows: 0 }, [{ why: "time_undetermined", side: null, rows: 1 }]],
      [{ is: "rows", rows: 1 }, []],
    ],
  );
  const one = calculation({ ...form, settings, results });
  assert.equal(calculationMalformedAt(one, ""), null);
  const { fiscalYears: _, ...untold } = settings;
  const [first, second] = results.steps;
  assert.ok(first && second);
  const { leftOut: __, ...silent } = second;
  for (const [at, other] of [
    ["settings.fiscalYears", { ...one, settings: untold }],
    ["settings.fiscalYears", { ...one, settings: { ...settings, fiscalYears: [all] } }],
    ["settings.fiscalYears[2].body", { ...one, settings: { ...settings, fiscalYears: [town, all, town] } }],
    ["settings.weekBegins", { ...one, settings: { ...settings, weekBegins: "sun" } }],
    ["results.steps[1].leftOut", { ...one, results: { ...results, steps: [first, silent] } }],
    ["settings.fiscalYears", { ...calculation(), settings: { ...calculation().settings, fiscalYears: [all] } }],
  ] as const)
    assert.equal(calculationMalformedAt(other, ""), at);
});

const PARCELS = recipe({
  inputs: [
    { name: "leases", kind: "table" },
    { name: "taxes", kind: "table" },
  ],
  steps: [
    {
      as: "matched",
      op: "join",
      left: "leases",
      right: "taxes",
      on: { left: "parcel", right: "parcel" },
      space: "parcel",
    },
    { as: "n", op: "count", from: "matched" },
  ],
  output: "n",
});
const parcels = (...all: string[]): TableInput => ({
  fields: [{ name: "parcel", type: "string" }],
  rows: all.map((parcel) => ({ parcel })),
});

// canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
test("a join through an identifier space is made again from the readings the case carries", () => {
  const [leases, taxes] = [parcels("001-22", "9", "zz"), parcels("1 22", "9")];
  const readings = writeCalculationInput({
    fields: [
      { name: "written", type: "string" },
      { name: "normal", type: "string" },
    ],
    rows: [
      { written: "001-22", normal: "1-22" },
      { written: "1 22", normal: "1-22" },
      { written: "9", normal: "9" },
      { written: "zz", normal: null },
    ],
  });
  const normal = new Map([
    ["001-22", "1-22"],
    ["1 22", "1-22"],
    ["9", "9"],
  ]);
  const files = [leases, taxes].map(writeCalculationInput);
  const one = calculation({
    recipe: PARCELS,
    inputs: ["leases", "taxes"].map((name, place) => input({ name, sha256: digest(files[place] as string) })),
    settings: {
      calendar: null,
      identifiers: [{ space: "parcel", version: "the rules of May 2026", sha256: digest(readings) }],
    },
    results: resultsOf(
      PARCELS,
      { leases, taxes },
      { resolveId: (_: string, value: string) => normal.get(value) ?? null },
    ),
  });
  const { stated, made } = again(one, [...files, readings]);
  assert.deepEqual(made, stated);
  assert.deepEqual(stated.output, { is: "figure", figure: { value: "2", sign: "+", precision: "exact" } });
  assert.deepEqual(stated.steps[0]?.apart, [{ why: "identifier_unresolved", side: "left", rows: 1 }]);
  // Without the readings nothing is resolved, and with none stated nothing was ever given to read by.
  assert.notDeepEqual(again(one, files).made, stated);
  const options = evaluationOptions({ ...one, settings: { calendar: null, identifiers: [] } }, () => null);
  assert.equal(options.resolveId, undefined);
  // Readings from anywhere are read as far as they go: a row that is short is no reading.
  const short: TableInput = {
    fields: ["written", "normal"].map((name) => ({ name, type: "string" })),
    rows: () => [["001-22"], ["9", "9"]][Symbol.iterator](),
  };
  const { resolveId } = evaluationOptions(one, () => short);
  assert.deepEqual(
    ["001-22", "9"].map((value) => resolveId?.("parcel", value)),
    [null, "9"],
  );
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a key over an input that is not carried is made by its name, so that no amount can be tried against it", () => {
  const kept = input({ readFrom: [LEASE], carried: { notCarried: LEASE } });
  const key = calculationKey(SHARE, [kept], "bio-calc/1");
  assert.notEqual(key, calculationKey(SHARE, [input()], "bio-calc/1"));
  assert.notEqual(key, calculationKey(SHARE, [{ ...kept, name: "rent" }], "bio-calc/1"));
});

// canon:36ne80 — A sort orders by one numeric or date field, or by a combined measure only for things other than people
test("a table whose rows are people is given as one, so the engine refuses what it refuses of people", () => {
  const rows: TableInput = {
    fields: [
      { name: "who", type: "string" },
      { name: "score", type: "number", composed: "combined_measure" },
    ],
    rows: [{ who: "Ana", score: "2" }],
  };
  const sorted = recipe({
    inputs: [{ name: "all", kind: "table" }],
    steps: [{ as: "s", op: "sort", from: "all", by: "score", order: "asc" }],
    output: "s",
  });
  const file = writeCalculationInput(rows);
  const of = (people: boolean) =>
    again(
      calculation({
        recipe: sorted,
        inputs: [input({ name: "all", sha256: digest(file), people })],
        results: resultsOf(sorted, { all: rows }),
      }),
      [file],
    ).made;
  assert.equal(typeof of(false), "object");
  assert.equal(of(true), "sort_not_quantity");
});

// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
test("a result that is undetermined says why, and a ratio over zero keeps its two amounts", () => {
  const zero: Figure = { value: "0", sign: "+", precision: "exact" };
  const over = recipe({
    inputs: [
      { name: "a", kind: "figure" },
      { name: "b", kind: "figure" },
    ],
    steps: [
      { as: "r", op: "ratio", numerator: "a", denominator: "b" },
      { as: "d", op: "difference", a: "r", b: "b" },
    ],
    output: "d",
  });
  const { output, steps } = resultsOf(over, { a: { ...zero, value: "3" }, b: zero });
  assert.deepEqual(output, { is: "undetermined", why: "input_undetermined" });
  assert.deepEqual(steps[0]?.output, {
    is: "ratio",
    value: { undetermined: true, why: "division_by_zero" },
    numerator: { ...zero, value: "3" },
    denominator: zero,
  });
});
