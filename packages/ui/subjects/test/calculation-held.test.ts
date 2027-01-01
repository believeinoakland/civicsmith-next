// What a total or a count is held to: the dates that it is worked out for, where its table says which day each row is for;
// and what is said beside a result whose figures aren't all within its dates, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import { evaluate } from "@civicsmith/found-calc";
import type { Calculation, FiguresChosen, InputFigures } from "@civicsmith/substrate-analysis";
import type { Reading } from "@civicsmith/ui-shell";
import { calculation } from "../src/calculation.ts";
import { type HeldTo, heldTo } from "../src/calculation-figures.ts";
import type { Memory } from "../src/calculation-page.ts";
import { OPS } from "../src/ops.ts";
import { shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const SEPTEMBER = { unit: "named", start: "2026-09-01", end: "2026-09-30" } as const;
const NATURAL: FiguresChosen = { resolution: { by: "natural" }, combining: null, states: null, named: [] };
const overOf = (over: { readonly unit: "named"; readonly start: string; readonly end: string }): FiguresChosen => ({
  ...{ resolution: { by: "asked", over }, combining: "sum", states: null, named: [] },
});
const VALUE: Calculation["results"]["value"] = { figure: { value: "81500.00", sign: "+", precision: "exact" } };
/** What a result tells of one input: how many are counted, from when to when, and how many have no known day. */
const input = (count: number, span: readonly [string, string] | null, unplaced = 0): InputFigures => ({
  ...{ input: "rows", count, standings: {}, unplaced, listed: [], chosen: null },
  span: span === null ? null : { from: span[0], to: span[1] },
  leftOut: { count: 0, listed: [] },
});
const told = (
  value: string,
  figures: readonly InputFigures[] | null,
  chosen: FiguresChosen | null = NATURAL,
  came: Calculation["results"]["value"] = VALUE,
  inputs: Parameters<typeof heldTo>[0]["inputs"] = [],
): Partial<HeldTo> =>
  // Only what there is to say.
  Object.fromEntries(
    Object.entries(
      heldTo({ period: { value }, inputs, results: { value: came, figures }, terms: { figures: chosen } }),
    ).filter(([, one]) => one !== null && one !== 0 && one !== false),
  );

// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:8ghvb1 — Undetermined is a first-class answer
test("what is counted beyond a result's dates, on no known day, or without a look at its day is told, and nothing where all lies within", () => {
  const span = "2026-09-01/2026-09-30";
  assert.deepEqual(told(span, [input(1, ["2026-09-04", "2026-09-04"])]), {});
  assert.deepEqual(told("2026-09", [input(1, ["2026-09-01", "2026-09-30"])]), {});
  assert.deepEqual(told(span, [input(0, null)]), {});
  // Beyond, and at which end: an end left open holds nothing out.
  const wide = input(3, ["2026-09-04", "2026-12-04"]);
  const beyond = { from: "2026-09-04", to: "2026-12-04" };
  assert.deepEqual(told(span, [wide]), { beyond });
  assert.deepEqual(told("2026-09-01/..", [wide]), {});
  assert.deepEqual(told("2026-10-01/..", [wide]), { beyond });
  // On no known day: of every input together, and beside what is beyond.
  assert.deepEqual(told(span, [input(1, null, 1)]), { unplaced: 1 });
  assert.deepEqual(told(span, [input(4, ["2026-08-01", "2026-09-04"], 1), input(2, null, 2)]), {
    beyond: { from: "2026-08-01", to: "2026-09-04" },
    unplaced: 3,
  });
  // Things that are no figures, figures that aren't told, and dates that aren't known as days.
  for (const [value, figures] of [
    [span, [input(7, null)]],
    [span, null],
    ["2026-09~", [wide]],
    ["2026-09-01/", [wide]],
  ] as const)
    assert.deepEqual(told(value, figures), { unlooked: true });
  // Held to other days than its own.
  const within = [input(1, ["2026-09-04", "2026-09-04"])];
  assert.deepEqual(told("2026-09", within, overOf(SEPTEMBER)), {});
  assert.deepEqual(told("2026-09/2026-10", within, overOf(SEPTEMBER)), {
    only: { start: "2026-09-01", end: "2026-09-30" },
  });
  // Of a calculation it is made from, only what that one was held to by its days is known, never what it is stated for.
  const beneath = [{ name: "rows", ref: { calculation: "CALC-2" as Calculation["id"] } }];
  const made = (chosen: FiguresChosen | null, stated: readonly [string, string] = ["2026-09-01", "2026-09-30"]) =>
    told(span, [{ ...input(1, stated), chosen }], NATURAL, VALUE, beneath);
  assert.deepEqual(made(overOf(SEPTEMBER)), {});
  assert.deepEqual(made(overOf({ ...SEPTEMBER, end: "2026-10-31" })), { unlooked: true });
  assert.deepEqual([made(NATURAL), made(null)], [{ unlooked: true }, { unlooked: true }]);
  // One held to days within these dates counts nothing outside them, though it is stated for a whole year.
  const year = ["2026-01-01", "2026-12-31"] as const;
  assert.deepEqual(made(overOf(SEPTEMBER), year), {});
  assert.deepEqual(made(NATURAL, year), { beyond: { from: year[0], to: year[1] } });
  const none = { undetermined: { undetermined: true, why: "division_by_zero" } } as const;
  assert.deepEqual(told(span, [wide], NATURAL, none), {});
});

const KEY = "a".repeat(64);
const COLUMNS = [
  { name: "Date", type: "date", role: "period" },
  { name: "Sum", type: "number", role: null, locale: "decimal_point" },
  { name: "Contract", type: "string", role: null },
];
const table = (columns: readonly object[]) => ({
  ...{ key: KEY, extent: { whole: "file" }, header: [], rows: 4, vintage: null, supersededBy: null, columns },
  ...{ undetermined: { count: 0, listed: [] }, leftOut: null, unordered: null },
  ...{
    standing: { standing: "undetermined", why: "not_stated", said: null },
    standingRemoved: [],
    editionsRemoved: [],
  },
  ...{ resolution: { undetermined: "not_stated", said: null }, sourceDate: null, frozen: null },
  ...{ by: "ana", at: "2026-10-05T10:00:00.000Z" },
});
const PAGE = { items: [], next: null, removed: [] };
const names = { entity: () => null, document: () => null, event: () => null };
/** The form over a table of payments, with what is chosen in it. */
const over = (memory: Partial<Memory>, columns: readonly object[] = COLUMNS) =>
  shown(
    calculation,
    `table-${KEY}`,
    {
      table: yes({ given: { table: table(columns), rows: PAGE }, more: { from: yes({ given: PAGE, names }) } }),
      ...{ over: yes(PAGE), zone: yes("Europe/London") },
    },
    { form: "work", kind: "total", about: "Contract", test: "eq", ...memory },
  );
const typing = (from: string, to: string) => ({
  typed: (name: string) =>
    ({ "question-0": "q", "counts-0": "c", "from-0": from, "to-0": to, "value-0": "2026-14" })[name] ?? "",
  chosen: (name: string) => ({ "column-0": "Sum" })[name] ?? null,
  reason: "",
});
type Asked = {
  readonly missing?: string;
  readonly terms: { readonly figures: FiguresChosen };
  readonly recipe: Parameters<typeof evaluate>[0];
};
const sentBy = (page: ReturnType<typeof over>, from: string, to: string): Asked =>
  page.of(OPS.createCalculation)[0]?.args(typing(from, to)) as Asked;

// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
test("a total for September adds up the payments of September alone, unless the member chooses otherwise", () => {
  const sent = sentBy(over({ combining: "sum" }), "2026-09-01", "2026-09-30");
  assert.deepEqual(sent.terms.figures, overOf(SEPTEMBER));
  const rows = [
    ["2026-09-04", "36000.00", "2026-14"],
    ["2026-11-27", "36000.00", "2026-14"],
    ["2026-12-04", "9500.00", "2026-14"],
    ["2026-09-04", "100.00", "2026-02"],
  ].map(([Date = "", Sum = "", Contract = ""]) => ({ Date, Sum, Contract }));
  const fields = [
    { name: "Date", type: "date", role: "period" },
    { name: "Sum", type: "number" },
    { name: "Contract", type: "string" },
  ];
  const totalOf = ({ recipe }: Asked) => {
    const came = evaluate(recipe, { rows: { fields, rows } } as Parameters<typeof evaluate>[1], {});
    return came.ok && typeof came.result === "object" && "value" in came.result ? Number(came.result.value) : null;
  };
  assert.equal(totalOf(sent), 36_000);
  // A month stands for its days, and so does a count; what the member chooses instead stands.
  assert.deepEqual(sentBy(over({ combining: "sum" }), "2026-09", "2026-09").terms.figures, overOf(SEPTEMBER));
  assert.deepEqual(sentBy(over({ kind: "count" }), "2026-09", "2026-09").terms.figures, {
    ...overOf(SEPTEMBER),
    combining: null,
  });
  assert.deepEqual(sentBy(over({ over: "natural" }), "2026-09", "2026-09").terms.figures, NATURAL);
  // How payments are made one is never chosen for the member, and an open end holds nothing.
  assert.equal(sentBy(over({}), "2026-09", "2026-09").missing, "screen.calculation.combining-needed");
  assert.equal(sentBy(over({ combining: "sum" }), "2026-09", "").missing, "screen.calculation.within-needed");
});

// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
test("a table that says no row's day, and a share, are said beforehand not to be held to the dates", () => {
  const [loose, share] = ["screen.calculation.dates-loose", "screen.calculation.dates-share"];
  const says = (page: ReturnType<typeof over>) => [loose, share].filter((key) => page.says(key) === 1);
  assert.deepEqual(says(over({})), []);
  assert.deepEqual(says(over({ kind: "share" })), [share]);
  // One that is only called so isn't said to be that.
  const undated = [{ name: "period", type: "date", role: null }, ...COLUMNS.slice(1)];
  assert.deepEqual(says(over({}, undated)), [loose]);
  assert.deepEqual(sentBy(over({}, undated), "2026-09", "2026-09").terms.figures, NATURAL);
});

const RECIPE = {
  ...{ method: "bio-calc/2", inputs: [{ name: "rows", kind: "table" }], output: "result" },
  steps: [
    { as: "by_period", op: "group", from: "rows", by: [], over: SEPTEMBER, measure: { op: "sum", field: "Sum" } },
    { as: "result", op: "sum", from: "by_period", field: "sum" },
  ],
};
/** The page of a total that was held to September, and stated for a span. */
const kept = (value: string, figures: readonly InputFigures[] | null, memory: Partial<Memory> = {}) => {
  const given = {
    ...{ id: "CALC-1", engine: "recipe", kind: "total", question: "q", recipe: RECIPE, methodNote: null, target: null },
    terms: { counts: "c", population: null, definition: null, measuresOn: null, figures: overOf(SEPTEMBER) },
    period: { value, precision: "edtf", zone: "Europe/London" },
    inputs: [{ name: "rows", ref: { table: KEY }, fingerprint: "" }],
    results: {
      ...{ value: VALUE, denominator: null, transfersBetweenFunds: false, figures, trace: [] },
      apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
    },
    ...{ computedAt: "2026-10-05T10:00:00.000Z", grade: { inputs: [], parties: null }, passagesUndetermined: [] },
    ...{
      method: "bio-calc/2",
      status: "agrees",
      accepted: null,
      threshold: null,
      evidenceOf: [],
      focus: null,
      by: "ana",
    },
  };
  return shown(
    calculation,
    "CALC-1",
    { read: yes({ given, names }), zone: yes("Europe/London") },
    { form: "work", ...memory },
  );
};
// canon:55y2x9 — Totals and rankings are calculations naming their quantity, scope and period
test("a total held to its dates follows them when it is worked out again, and one held to others stays and says so", () => {
  const all = [input(1, ["2026-09-04", "2026-09-04"])];
  const October = { ...SEPTEMBER, end: "2026-10-31" };
  const again = sentBy(kept("2026-09", all), "2026-09", "2026-10");
  assert.deepEqual(again.terms.figures, overOf(October));
  assert.deepEqual(
    again.recipe.steps.flatMap((one) => (one.op === "group" ? [one.over] : [])),
    [October],
  );
  // Of the same days nothing is chosen anew, however they are written.
  assert.deepEqual(sentBy(kept("2026-09", all), "2026-09-01", "2026-09-30").recipe, RECIPE);
  const only = "screen.calculation.held-only";
  assert.equal(kept("2026-09", all).says(only), 0);
  const other = kept("2026", all);
  assert.equal(other.says(only), 1);
  assert.deepEqual(sentBy(other, "2026", "2026").terms.figures, overOf(SEPTEMBER));
  // What the page tells already of an older result isn't told twice.
  const untold = kept("2026-09", null);
  assert.deepEqual(
    [untold.says("screen.calculation.figures-untold"), untold.says("screen.calculation.held-unlooked")],
    [1, 0],
  );
});

// canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
test("a table is read in with the column of its rows' days, which is asked for where they are said to have them", () => {
  const columns = ["Date", "Supplier", "Contract"];
  const passage = { document: "INFO-1", extent: { kind: "document", ref: "document" } };
  const table_ = { words: "", chosen: { passage, document: { name: "Payments", address: null }, excerpt: null } };
  const args = (chosen: Readonly<Record<string, string>>, resolution = "day") => {
    const page = shown(
      calculation,
      null,
      { chosen: yes({ document: "INFO-1", capture: "c".repeat(64) }), zone: yes("Europe/London") },
      {
        ...{ form: "table", columns, resolution },
        source: { ...calculation.memory.source, table: table_ } as unknown as Memory["source"],
      },
    );
    return page.of(OPS.declareTable)[0]?.args({
      typed: () => "",
      chosen: (name: string) => (name.startsWith("type-") ? "string" : (chosen[name] ?? null)),
    }) as { readonly missing?: unknown; readonly columns: readonly { readonly role: string | null }[] };
  };
  const roles = (...given: Parameters<typeof args>) => args(...given).columns.map(({ role }) => role);
  assert.equal(args({}).missing, "screen.calculation.dated-needed");
  assert.deepEqual(roles({ "dated-0": "none" }), [null, null, null]);
  assert.deepEqual(roles({}, ""), [null, null, null]);
  assert.deepEqual(roles({ "dated-0": "column 0" }), ["period", null, null]);
  // One column for a person and one for another thing stand together, two of one kind don't, nor a day with either.
  const dated = { "dated-0": "column 0" };
  assert.deepEqual(roles({ ...dated, "identifies-Supplier-0": "person", "identifies-Contract-0": "contract" }), [
    ...["period", "person_key", "entity_key"],
  ]);
  assert.deepEqual(args({ ...dated, "identifies-Supplier-0": "vendor", "identifies-Contract-0": "contract" }).missing, {
    key: "screen.calculation.identifies-twice",
    values: { names: "Supplier, Contract" },
  });
  assert.deepEqual(args({ ...dated, "identifies-Date-0": "contract" }).missing, {
    key: "screen.calculation.dated-identifies",
    values: { name: "Date" },
  });
});
