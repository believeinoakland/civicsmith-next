// Calculations made again: recipes over what the case carries, and a workbook's cells against their sources.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Figure, Recipe, TableInput } from "@civicsmith/found-calc";
import {
  type CalculationInput,
  calculationKey,
  type RecipeCalculation,
  type WorkbookCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-facts";
import type { CalculationCheck } from "../contract.ts";
import {
  at,
  BY_SHEET,
  CALCULATION,
  calculated,
  calculation,
  checked,
  checkOf,
  codes,
  digest,
  LEASE,
  of,
  pack,
  RENTS_FILE,
  results,
  resultsOf,
  SHARE,
  SHEET,
  sheet,
  tampered,
  workbook,
} from "./support.ts";

async function made(one: RecipeCalculation | WorkbookCalculation, bytes: readonly string[] = []) {
  const check = await checkOf(calculated(one), { bytes });
  const [answer] = check.calculations as readonly [CalculationCheck];
  return { answer, finding: of(check, "dredging"), check };
}
/** Where a calculation parts, the publication checks' own faults of it aside. */
const parts = ({ differs }: Pick<CalculationCheck, "differs">) =>
  differs.flatMap((one) => (one.code === "calculation_differs" ? [one.why] : []));
/** What is not shown of a calculation but that its inputs were not compared with their documents, true of every one. */
const unmade = ({ unconfirmed }: Pick<CalculationCheck, "unconfirmed">) =>
  unconfirmed.filter(({ code }) => code !== "input_not_compared");
const input = (over: Partial<CalculationInput>): CalculationInput =>
  ({ ...calculation().inputs[0], ...over }) as CalculationInput;

// canon:bkm3w8 — Civicsmith recreates each finding and calculation from the case file
test("a recipe over the inputs carried gives what the case states, and has a result of its own", async () => {
  const { answer, finding } = await made(calculation());
  assert.deepEqual(answer, {
    calculation: CALCULATION,
    result: "recreated",
    differs: [],
    missing: [],
    // canon:renb8p — Recreating is not endorsing
    unconfirmed: [{ code: "input_not_compared", calculation: CALCULATION, input: "rents" }],
  });
  assert.equal(finding.result, "recreated");
  assert.ok(codes(finding.unconfirmed).includes("input_not_compared"));
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a recipe that would make more rows than are made for one is not recomputed, which is never said as differing", async () => {
  const many: TableInput = { fields: [{ name: "k", type: "string" }], rows: () => Array(20_000).fill(["x"]).values() };
  const pairs: TableInput = {
    fields: [
      { name: "from", type: "string" },
      { name: "to", type: "string" },
    ],
    rows: [{ from: "x", to: "x" }],
  };
  const recipe: Recipe = {
    method: "bio-calc/1",
    inputs: ["left", "right", "pairs"].map((name) => ({ name, kind: "table" })),
    steps: [
      {
        ...{ as: "joined", op: "join", left: "left", right: "right", on: { left: "k", right: "k" } },
        crosswalk: { input: "pairs", left: "from", right: "to" },
      },
    ],
    output: "joined",
  };
  const [rows, crosswalk] = [many, pairs].map(writeCalculationInput) as [string, string];
  const inputs = [
    input({ name: "left", sha256: digest(rows) }),
    input({ name: "right", sha256: digest(rows) }),
    input({ name: "pairs", sha256: digest(crosswalk) }),
  ];
  const step = {
    step: "joined",
    op: "join",
    inputRows: 40_000,
    apart: [],
    output: { is: "rows", rows: 400_000_000 },
  } as const;
  const results = {
    output: { is: "table", fields: many.fields, rows: [] },
    undeterminedRows: 0,
    steps: [step],
  } as const;
  const { answer, finding } = await made(calculation({ recipe, inputs, results }), [rows, crosswalk]);
  assert.deepEqual(answer.differs, []);
  assert.deepEqual(unmade(answer), [
    { code: "calculation_not_recomputed", calculation: CALCULATION, why: "work_over_bound" },
  ]);
  assert.deepEqual([answer.result, finding.result], ["recreated_in_part", "recreated"]);
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
test("results other than the recipe gives differ, at the first place they part, and so does another key", async () => {
  const stated = calculation().results;
  const { answer, finding } = await made(
    calculation({ results: { ...stated, steps: stated.steps.map((step) => ({ ...step, inputRows: 4 })) } }),
  );
  assert.deepEqual(parts(answer), [{ on: "results", at: "steps[0].inputRows" }]);
  assert.equal(answer.result, "did_not_recreate");
  assert.equal(finding.result, "did_not_recreate");
  const keyed = await made(calculation({ resultKey: digest("another") }));
  assert.deepEqual(parts(keyed.answer), [{ on: "result_key" }]);
});

test("an input of no form the format has, and a recipe the engine refuses, are told apart", async () => {
  const text = '{"rows":[]}';
  const malformed = await made(calculation({ inputs: [input({ sha256: digest(text) })] }), [text]);
  assert.deepEqual(parts(malformed.answer), [{ on: "input", input: "rents" }]);
  const sorted: Recipe = { ...SHARE, steps: [{ as: "share", op: "sort", from: "rents", by: "berth", order: "asc" }] };
  const refused = await made(calculation({ recipe: sorted }));
  assert.deepEqual(parts(refused.answer), [{ on: "engine", refused: "sort_not_quantity" }]);
});

test("an input missing or altered is said of its file, and the calculation is not judged", async () => {
  const packed = await pack(calculated(calculation()));
  const path = at({ is: "calculation_input", sha256: RENTS_FILE });
  const missing = await checked(tampered(packed, { [path]: null }));
  assert.deepEqual(codes(missing.calculations[0]?.missing ?? []), ["file_missing"]);
  assert.equal(missing.calculations[0]?.result, "recreated_in_part");
  assert.deepEqual(results(missing), { lease: "recreated", dredging: "recreated_in_part" });
  const altered = await checked(tampered(packed, { [path]: "[]" }));
  assert.deepEqual(codes(altered.calculations[0]?.differs ?? []), ["file_altered"]);
});

test("an input that may not travel leaves the calculation in part and its finding whole, and says so", async () => {
  const { answer, finding } = await made(
    calculation({ inputs: [input({ sha256: null, carried: { notCarried: LEASE } })] }),
  );
  assert.deepEqual(unmade(answer), [
    { code: "calculation_not_recomputed", calculation: CALCULATION, why: "input_not_carried" },
  ]);
  assert.deepEqual(parts(answer), []);
  assert.ok(codes(finding.unconfirmed).includes("calculation_not_recomputed"));
});

// canon:v9cwcd — A calculation that differs or is tied to no source isn't published, disclosed or not
test("a recipe the case itself says differs is told as stated, and a case with one isn't sound, whatever it says of it", async () => {
  const stated = calculation().results;
  const other = { ...stated, undeterminedRows: 2 };
  const { answer, finding } = await made(
    calculation({ results: other, recomputed: "differs", disclosed: "It is off." }),
  );
  assert.deepEqual(unmade(answer), [
    {
      code: "calculation_differs_as_stated",
      calculation: CALCULATION,
      why: { on: "results", at: "undeterminedRows" },
    },
  ]);
  const refused = answer.differs.map((one) => (one.code === "check_fails" ? one.fault.check : one.code));
  assert.deepEqual(refused, ["calculation_not_borne_out"]);
  assert.deepEqual([answer.result, finding.result], ["did_not_recreate", "did_not_recreate"]);
  // What it says covers its results, and no other place it could part.
  const keyed = await made(calculation({ resultKey: digest("another"), recomputed: "differs", disclosed: "Off." }));
  assert.deepEqual(parts(keyed.answer), [{ on: "result_key" }]);
  const unbound = await made(calculation({ results: other, recomputed: "unbound", disclosed: "Off." }));
  assert.deepEqual(parts(unbound.answer), [{ on: "results", at: "undeterminedRows" }]);
});

test("a recipe said to differ, or to be unbound, that recomputes the same differs from what the case says", async () => {
  for (const recomputed of ["differs", "unbound"] as const) {
    const { answer, finding } = await made(calculation({ recomputed, disclosed: "It is off." }));
    assert.deepEqual(parts(answer), [{ on: "stated_otherwise" }]);
    assert.equal(finding.result, "did_not_recreate");
  }
});

test("an input the case lists no source for is told as the case states it, and otherwise as a fault", async () => {
  const under = (recomputed: "agrees" | "unbound") => {
    const one = calculation({ inputs: [], recomputed, disclosed: "Nobody has the table." });
    return { ...one, resultKey: calculationKey(SHARE, [], "bio-calc/1") };
  };
  const stated = await made(under("unbound"));
  assert.deepEqual(
    unmade(stated.answer).map((one) => "why" in one && one.why),
    [{ on: "engine", refused: "input_unbound" }],
  );
  assert.deepEqual(parts((await made(under("agrees"))).answer), [{ on: "engine", refused: "input_unbound" }]);
});

test("a recipe that counts business days and joins on identifiers is made again from the settings the case states", async () => {
  const filings: TableInput = {
    fields: [
      { name: "parcel", type: "string" },
      { name: "filed", type: "date" },
      { name: "heard", type: "date" },
    ],
    rows: [{ parcel: "12-A", filed: "2024-01-12", heard: "2024-01-17" }],
  };
  const owners: TableInput = {
    fields: [
      { name: "lot", type: "string" },
      { name: "owner", type: "string" },
    ],
    rows: [{ lot: "0012a", owner: "Pier One" }],
  };
  const readings: TableInput = {
    fields: [
      { name: "written", type: "string" },
      { name: "normal", type: "string" },
    ],
    rows: [
      { written: "12-A", normal: "12A" },
      { written: "0012a", normal: "12A" },
    ],
  };
  const recipe: Recipe = {
    method: "bio-calc/1",
    inputs: [
      { name: "filings", kind: "table" },
      { name: "owners", kind: "table" },
    ],
    steps: [
      { as: "days", op: "span", from: "filings", start: "filed", end: "heard", unit: "business days", into: "days" },
      {
        as: "joined",
        op: "join",
        left: "days",
        right: "owners",
        on: { left: "parcel", right: "lot" },
        space: "parcel",
      },
    ],
    output: "joined",
  };
  const [filed, owned, read] = [filings, owners, readings].map(writeCalculationInput) as [string, string, string];
  // The fifteenth is closed, and the two days before it are no working days of any week.
  const calendar = { office: null, weekend: ["sat", "sun"], years: [{ year: 2024, closed: ["2024-01-15"] }] } as const;
  const jurisdiction = {
    view: {
      ...{ id: "x", name: "x", covers: [], test: false, profiles: [], weekend: { days: calendar.weekend } },
      holidays: [{ year: 2024, days: [{ date: "2024-01-15" }] }],
    },
    conflicts: [],
  };
  const stated = resultsOf(recipe, { filings, owners }, { jurisdiction, resolveId: () => "12A" });
  assert.deepEqual(stated.undeterminedRows, 0);
  const one = calculation({
    recipe,
    inputs: [input({ name: "filings", sha256: digest(filed) }), input({ name: "owners", sha256: digest(owned) })],
    settings: { calendar, identifiers: [{ space: "parcel", version: "May 2026", sha256: digest(read) }] },
    results: stated,
  });
  const { answer } = await made(one, [filed, owned, read]);
  assert.deepEqual([answer.result, answer.differs], ["recreated", []]);
  const other = { ...calendar, years: [{ year: 2024, closed: [] }] };
  const under = await made({ ...one, settings: { ...one.settings, calendar: other } }, [filed, owned, read]);
  assert.equal(parts(under.answer)[0]?.on, "results");
  const unread = "[]";
  const malformed = { space: "parcel", version: "May 2026", sha256: digest(unread) };
  const bad = await made({ ...one, settings: { calendar, identifiers: [malformed] } }, [filed, owned, unread]);
  assert.deepEqual(parts(bad.answer), [{ on: "input", input: "parcel" }]);
});

// canon:r1qrnb — The stranger's checker recomputes recipes and bindings, and stays one self-contained file
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
test("a recipe of the later method that combines rows over fiscal years is made again under it", async () => {
  const paid: TableInput = {
    fields: [
      { name: "day", type: "date", role: "period" },
      { name: "amount", type: "number" },
    ],
    rows: [
      { day: "2024-06-30", amount: "1" },
      { day: "2024-07-01", amount: "2" },
    ],
  };
  const recipe: Recipe = {
    method: "bio-calc/2",
    inputs: [{ name: "paid", kind: "table" }],
    steps: [
      {
        ...{ as: "years", op: "group", from: "paid", by: [] },
        over: { unit: "fiscal_year", body: "*" },
        measure: { op: "highest", field: "amount" },
      },
    ],
    output: "years",
  };
  const view = { id: "x", name: "x", covers: [], test: false, profiles: [] };
  const jurisdiction = {
    view: { ...view, fiscal_year: [{ body: "*", start: "07-01", named_by: "start" }] },
    conflicts: [],
  };
  const file = writeCalculationInput(paid);
  const one = calculation({
    recipe,
    method: "bio-calc/2",
    inputs: [input({ name: "paid", sha256: digest(file) })],
    settings: { calendar: null, identifiers: [], fiscalYears: [{ body: "*", start: "07-01" }] },
    results: resultsOf(recipe, { paid }, { jurisdiction }),
  });
  const { answer } = await made(one, [file]);
  assert.deepEqual([answer.result, answer.differs], ["recreated", []]);
});

// ---- workbooks ----

// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("a workbook's cells are compared by value with their sources, and its formulas said not to be run", async () => {
  const { answer, finding } = await made(workbook());
  assert.deepEqual([answer.differs, answer.missing], [[], []]);
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  assert.deepEqual(unmade(answer), [{ code: "calculation_not_recomputed", calculation: BY_SHEET, why: "workbook" }]);
  assert.deepEqual([answer.result, finding.result], ["recreated_in_part", "recreated"]);
});

test("the first cell that is not its source's is named, and as the case states it where the binding says so", async () => {
  const copy = sheet(["1050000", "3000001", "15"]);
  const [amounts, rate] = workbook().workbook.bindings;
  assert.ok(amounts && rate);
  const differs = { on: "binding", sheet: "Paid", range: "B2:B4", cell: "B3" } as const;
  const value = [{ sheet: "Paid", cell: "B3", value: "3000001" }];
  const silent = await made(workbook({}, { copy, results: value }));
  assert.deepEqual(parts(silent.answer), [differs]);
  assert.equal(silent.finding.result, "did_not_recreate");

  const bindings = [{ ...amounts, agreed: false }, rate];
  const stated = await made(
    workbook({ recomputed: "differs", disclosed: "Two are off." }, { copy, bindings, results: value }),
  );
  assert.deepEqual(parts(stated.answer), []);
  assert.deepEqual(unmade(stated.answer)[0], {
    code: "calculation_differs_as_stated",
    calculation: BY_SHEET,
    why: differs,
  });
  assert.deepEqual([stated.answer.result, stated.finding.result], ["did_not_recreate", "did_not_recreate"]);
  // It says that the other binding is the one that is off.
  const wrong = await made(
    workbook(
      { recomputed: "differs", disclosed: "One is off." },
      { copy, bindings: [amounts, { ...rate, agreed: false }], results: value },
    ),
  );
  assert.deepEqual(parts(wrong.answer), [differs, { on: "stated_otherwise" }]);
});

test("a range the workbook lacks, one of another size than its source, and a value the file does not hold, differ", async () => {
  const bound = async (over: Record<string, unknown>) => {
    const [amounts, rate] = workbook().workbook.bindings;
    return parts((await made(workbook({}, { bindings: [{ ...amounts, ...over }, rate] as never }))).answer);
  };
  const at = (sheet: string, range: string, cell: string) => [{ on: "binding", sheet, range, cell }];
  assert.deepEqual(await bound({ sheet: "Gone" }), at("Gone", "B2:B4", "B2"));
  assert.deepEqual(await bound({ range: "B2:B3" }), at("Paid", "B2:B3", "B2"));
  // The names of the fields are the source's first row.
  assert.deepEqual(await bound({ inputRange: "C1:C3" }), at("Paid", "B2:B4", "B2"));
  const results = await made(workbook({}, { results: [{ sheet: "Paid", cell: "B9", value: "12" }] }));
  assert.deepEqual(parts(results.answer), [{ on: "results", at: "Paid!B9" }]);
});

test("a binding to what is not carried, or of a workbook not read here, is said not to be compared", async () => {
  const rents = input({ sha256: null, carried: { notCarried: LEASE } });
  const rate = workbook().inputs[1] as CalculationInput;
  const { answer, finding } = await made(workbook({ inputs: [rents, rate] }));
  const uncompared = answer.unconfirmed.filter(({ code }) => code === "binding_not_compared");
  assert.deepEqual(uncompared, [
    { code: "binding_not_compared", calculation: BY_SHEET, sheet: "Paid", range: "B2:B4" },
  ]);
  assert.ok(codes(finding.unconfirmed).includes("binding_not_compared"));
  const text = "a workbook in some format not known here";
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  const unread = await made(workbook({}, { copy: digest(text) }), [text]);
  assert.deepEqual(parts(unread.answer), []);
  assert.equal(unread.answer.unconfirmed.filter(({ code }) => code === "binding_not_compared").length, 2);
});

test("a missing workbook is said of its file, for the calculation and the finding on it", async () => {
  const packed = await pack(calculated(workbook()));
  const check = await checked(tampered(packed, { [at({ is: "workbook", sha256: SHEET })]: null }));
  assert.deepEqual(codes(check.calculations[0]?.missing ?? []), ["file_missing"]);
  assert.equal(results(check)["dredging"], "recreated_in_part");
});

// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("a cell that states another currency, a percentage or an approximation is not its source's, and a bare number is", async () => {
  const amounts = ["1050000", "3,000,000", "150000.00"];
  const rateIs = async (text: string) => parts((await made(workbook({}, { copy: sheet(amounts, text) }))).answer);
  const differs = [{ on: "binding", sheet: "Paid", range: "C1", cell: "C1" }];
  for (const same of ["93.50", "$93.50", "USD 93.5", "93.5 USD"]) assert.deepEqual(await rateIs(same), [], same);
  for (const other of ["€93.50", "93.5%", "about 93.5", "93.5 to 500", "-93.5", "93.51"])
    assert.deepEqual(await rateIs(other), differs, other);
  // A table's cell takes the currency of its field.
  const paid = async (text: string) =>
    parts((await made(workbook({}, { copy: sheet([text, "3000000", "150000"]) }))).answer);
  assert.deepEqual(await paid("$1,050,000"), []);
  for (const other of ["€1,050,000", "about 1,050,000"])
    assert.deepEqual(await paid(other), [{ on: "binding", sheet: "Paid", range: "B2:B4", cell: "B2" }], other);
});

test("a stated result says neither more nor less than the cell it was read from", async () => {
  const stated = async (value: string) =>
    parts((await made(workbook({}, { results: [{ sheet: "Paid", cell: "B3", value }] }))).answer);
  assert.deepEqual(await stated("3,000,000.0"), []);
  for (const other of ["3000000%", "$3,000,000", "about 3,000,000", "3 million", "3000000 to 4000000"])
    assert.deepEqual(await stated(other), [{ on: "results", at: "Paid!B3" }], other);
});

test("a figure that is a range is its source's cell only with both its ends", async () => {
  const range: Figure = { low: "93.5", high: "500", sign: "+", precision: "range", currency: "USD" };
  const text = writeCalculationInput(range);
  const [rents] = workbook().inputs;
  assert.ok(rents);
  const rate = input({ name: "rate", is: "figure", figure: range, sha256: digest(text) } as Partial<CalculationInput>);
  const under = async (cell: string) => {
    const copy = sheet(["1050000", "3000000", "150000"], cell);
    return parts((await made(workbook({ inputs: [rents, rate] }, { copy }), [text])).answer);
  };
  assert.deepEqual(await under("93.5 to 500"), []);
  for (const other of ["93.50", "500", "93.5 to 501"])
    assert.deepEqual(await under(other), [{ on: "binding", sheet: "Paid", range: "C1", cell: "C1" }], other);
});

// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
test("a figure's own characters are its cell's though two locales would read them differently", async () => {
  const figure: Figure = { value: "1050", sign: "+", precision: "exact", currency: "USD", asRead: "$1,050" };
  const text = writeCalculationInput(figure);
  const [rents] = workbook().inputs;
  assert.ok(rents);
  const rate = input({ name: "rate", is: "figure", figure, sha256: digest(text) } as Partial<CalculationInput>);
  const under = async (cell: string) => {
    const copy = sheet(["1050000", "3000000", "150000"], cell);
    return parts((await made(workbook({ inputs: [rents, rate] }, { copy }), [text])).answer);
  };
  for (const same of ["$1,050", "1.05E+3"]) assert.deepEqual(await under(same), [], same);
  assert.deepEqual(await under("1,050"), [{ on: "binding", sheet: "Paid", range: "C1", cell: "C1" }]);
});

test("many bindings of one workbook are each compared, and a range of whole columns costs what its cells do", async () => {
  const [amounts, rate] = workbook().workbook.bindings;
  assert.ok(amounts && rate);
  const many = Array.from({ length: 3000 }, () => amounts);
  const { answer } = await made(workbook({}, { bindings: [...many, rate] }));
  assert.deepEqual([parts(answer), codes(unmade(answer))], [[], ["calculation_not_recomputed"]]);
  // Nothing is in either past the third column.
  const whole = { ...amounts, range: "D1:XFC1048576", inputRange: "D1:XFC1048576" };
  assert.deepEqual(parts((await made(workbook({}, { bindings: [whole] }))).answer), []);
  const off = { ...amounts, range: "XFE1", inputRange: "C1" };
  assert.deepEqual(parts((await made(workbook({}, { bindings: [off] }))).answer), [
    { on: "binding", sheet: "Paid", range: "XFE1", cell: "XFE1" },
  ]);
});

test("cells past what is compared for one workbook are said not to be compared, and those before them are", async () => {
  const table: TableInput = {
    fields: [{ name: "n", type: "number" }],
    rows: () => Array(20_000).fill(["7"]).values(),
  };
  const text = writeCalculationInput(table);
  const copy = sheet(Array(20_000).fill("7"));
  const binding = { sheet: "Paid", range: "B2:B20001", input: "rents", inputRange: "A2:A20001", agreed: true };
  const one = workbook(
    { inputs: [input({ sha256: digest(text) })] },
    { copy, bindings: Array(500).fill(binding), results: [] },
  );
  const { answer } = await made(one, [text]);
  assert.deepEqual(parts(answer), []);
  const uncompared = answer.unconfirmed.filter(({ code }) => code === "binding_not_compared").length;
  assert.ok(uncompared > 0 && uncompared < 500);
});
