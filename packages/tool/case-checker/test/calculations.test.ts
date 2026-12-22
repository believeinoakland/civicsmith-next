// Calculations made again: recipes over what the case carries, and a workbook's cells against their sources.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Recipe, TableInput } from "@civicsmith/found-calc";
import {
  type CalculationInput,
  calculationKey,
  type RecipeCalculation,
  type WorkbookCalculation,
  writeCalculationInput,
} from "@civicsmith/slice-case-document";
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
    unconfirmed: [],
  });
  assert.equal(finding.result, "recreated");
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
  assert.deepEqual(answer.unconfirmed, [
    { code: "calculation_not_recomputed", calculation: CALCULATION, why: "input_not_carried" },
  ]);
  assert.deepEqual(parts(answer), []);
  assert.ok(codes(finding.unconfirmed).includes("calculation_not_recomputed"));
});

// canon:v9cwcd — Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such
test("a recipe the case itself says differs lowers its own result and not its finding's", async () => {
  const stated = calculation().results;
  const other = { ...stated, undeterminedRows: 2 };
  const { answer, finding } = await made(
    calculation({ results: other, recomputed: "differs", disclosed: "It is off." }),
  );
  assert.deepEqual(answer.unconfirmed, [
    {
      code: "calculation_differs_as_stated",
      calculation: CALCULATION,
      why: { on: "results", at: "undeterminedRows" },
    },
  ]);
  assert.deepEqual([answer.result, answer.differs, finding.result], ["did_not_recreate", [], "recreated"]);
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
    stated.answer.unconfirmed.map((one) => "why" in one && one.why),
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

// ---- workbooks ----

// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
test("a workbook's cells are compared by value with their sources, and its formulas said not to be run", async () => {
  const { answer, finding } = await made(workbook());
  assert.deepEqual([answer.differs, answer.missing], [[], []]);
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  assert.deepEqual(answer.unconfirmed, [
    { code: "calculation_not_recomputed", calculation: BY_SHEET, why: "workbook" },
  ]);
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
  assert.deepEqual(stated.answer.unconfirmed[0], {
    code: "calculation_differs_as_stated",
    calculation: BY_SHEET,
    why: differs,
  });
  assert.deepEqual([stated.answer.result, stated.finding.result], ["did_not_recreate", "recreated"]);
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
