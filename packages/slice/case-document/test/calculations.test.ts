// A calculation made again from a case alone: its inputs' bytes, its results, their key and its settings.
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import {
  calculationKey,
  calculationResults,
  evaluationOptions,
  type RecipeCalculation,
  readCalculationInput,
  readCaseDocument,
  writeCalculationInput,
  writeCaseDocument,
} from "../contract.ts";
import { calculation, caseOf, digest, input, RENTS, RENTS_FILE, resultsOf, SHARE } from "./support.ts";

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

/** What a stranger has of a calculation: its case as signed, and the files the case carries by their digests. */
function again(one: RecipeCalculation, files: readonly string[]) {
  const read = readCaseDocument(writeCaseDocument(caseOf({ calculations: [one] })));
  assert.ok(read.ok);
  const [stated] = read.value.calculations;
  assert.ok(stated?.recipe);
  const held = new Map<Sha256Hex, string>(files.map((text) => [sha256(text), text]));
  const file = (of: Sha256Hex) => {
    const text = held.get(of);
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
      input({ name, is: "figure", sha256: digest(files[place] as string) }),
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
const everyWeekend = (year: number): string[] => {
  const days: string[] = [];
  for (const day = new Date(Date.UTC(year, 0, 1)); day.getUTCFullYear() === year; day.setUTCDate(day.getUTCDate() + 1))
    if ([0, 6].includes(day.getUTCDay())) days.push(day.toISOString().slice(0, 10));
  return days;
};

// canon:fp4kz9 — What the case file holds
test("business days are counted from the closed days the case states as from the calendar they came from, and not over a year it does not state", () => {
  const file = writeCalculationInput(DAYS);
  const one = calculation({
    recipe: COUNTED,
    inputs: [input({ name: "requests", sha256: digest(file) })],
    settings: {
      calendar: { office: "clerk", years: [{ year: 2024, closed: [...everyWeekend(2024), "2024-07-04"] }] },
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
