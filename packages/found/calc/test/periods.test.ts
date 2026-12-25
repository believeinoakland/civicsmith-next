// Which state of a figure counts, and the later method version: rows combined over a period, each evaluation also run
// over its table streamed, answering the same.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as c from "../contract.ts";
import { bothWays, checkRecipe, evaluate, fig, hashing, resultKey } from "./support.ts";

type Loose = any;

// ---- which state counts ----

const state = (id: string, amount: string, standing: c.FigureStanding, place: number | null): c.StateGiven => ({
  id,
  figure: fig(amount, { currency: "USD" }),
  standing,
  place,
});
const NIGHT = state("night", "100", "preliminary", 1);
const CERTIFIED = state("certified", "120", "final", 2);
const UNDATED = state("undated", "130", "undetermined", null);
const LATEST: c.StateChosen = { by: "latest" };

// Every way the states of one figure stand that the judgment answers, by the table of what a figure goes through.
const STATES: readonly [
  how: string,
  states: readonly [c.StateGiven, ...c.StateGiven[]],
  chosen: c.StateChosen | null,
  answer: Loose,
][] = [
  ["a figure in one state counts", [NIGHT], null, { counts: "night", alike: [], leftOut: [] }],
  [
    "equal amounts count once",
    [NIGHT, state("again", "100.00", "final", 2)],
    null,
    { counts: "night", alike: ["again"], leftOut: [] },
  ],
  [
    "amounts that differ wait, all shown",
    [NIGHT, CERTIFIED],
    null,
    { code: "choice_needed", among: ["night", "certified"] },
  ],
  [
    "the latest chosen counts, the other is left out",
    [NIGHT, CERTIFIED],
    LATEST,
    { counts: "certified", alike: [], leftOut: [{ state: "night", why: "earlier_state" }] },
  ],
  [
    "the latest can't be told beside one out of order",
    [NIGHT, CERTIFIED, UNDATED],
    LATEST,
    { code: "latest_untold", among: ["certified", "undated"] },
  ],
  [
    "a standing chosen counts",
    [NIGHT, CERTIFIED],
    { by: "standing", standing: "preliminary" },
    { counts: "night", alike: [], leftOut: [{ state: "certified", why: "other_standing" }] },
  ],
  [
    "a standing no state has is met by none",
    [NIGHT, CERTIFIED],
    { by: "standing", standing: "amended" },
    { code: "choice_meets_none", among: ["night", "certified"] },
  ],
  [
    "equal amounts ask nothing, though none is what was chosen",
    [NIGHT, state("again", "100.00", "final", 2)],
    { by: "standing", standing: "amended" },
    { counts: "night", alike: ["again"], leftOut: [] },
  ],
  [
    "a standing several have that differ waits",
    [NIGHT, CERTIFIED, state("recount", "121", "final", 3)],
    { by: "standing", standing: "final" },
    { code: "choice_meets_several", among: ["certified", "recount"] },
  ],
  [
    "one state chosen by itself counts",
    [NIGHT, CERTIFIED, UNDATED],
    { by: "state", state: "undated" },
    {
      counts: "undated",
      alike: [],
      leftOut: [
        { state: "night", why: "other_state" },
        { state: "certified", why: "other_state" },
      ],
    },
  ],
];

// canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
test("which state of a figure counts, for every way its states stand and every choice", () => {
  for (const [how, states, chosen, answer] of STATES)
    assert.deepEqual(c.statesCounted(states, chosen), { ok: "counts" in answer, ...answer }, how);
});

// ---- combining over a period ----

const FIELDS = [
  { name: "of", type: "string", role: "period" },
  { name: "v", type: "number", currency: "USD" },
];
const table = (...rows: readonly [string, string][]) => ({ fields: FIELDS, rows: rows.map(([of, v]) => ({ of, v })) });
const recipe = (step: object, method = "bio-calc/2"): Loose => ({
  method,
  inputs: [{ name: "t", kind: "table" }],
  steps: [{ as: "r", from: "t", ...step }],
  output: "r",
});
const run = (step: object, t: object, opts?: object, method?: string): Loose => {
  const { objects, compared, streams } = bothWays(recipe(step, method), { t }, opts);
  assert.deepEqual(streams, compared, "the same answer over the streamed table");
  return objects;
};
const group = (measure: object, over: object, rest: object = {}) => ({ op: "group", by: [], over, measure, ...rest });
const MONTH = { unit: "month" };
const SUM = { op: "sum", field: "v" };
const values = (r: Loose, name: string) =>
  r.result.rows.map((row: Loose) => [row.of, row[name] === null ? null : (row[name].value ?? row[name])]);

// canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
test("each measure over a period asked for: the last and the first by the rows' own periods, an average with its rounding and its count", () => {
  // Out of the order of their days.
  const t = table(["2024-06-03", "4"], ["2024-06-20", "3"], ["2024-06-01", "10"], ["2024-07-04", "7"]);
  const june = "2024-06-01/2024-06-30";
  const july = "2024-07-01/2024-07-31";
  for (const [measure, inJune] of [
    [{ op: "count" }, "3"],
    [SUM, "17"],
    [{ op: "last", field: "v" }, "3"],
    [{ op: "first", field: "v" }, "10"],
    [{ op: "average", field: "v", places: 2, mode: "half_even" }, "5.67"],
    [{ op: "highest", field: "v" }, "10"],
    [{ op: "lowest", field: "v" }, "3"],
  ] as const) {
    const r = run(group(measure, MONTH), t);
    assert.deepEqual(
      values(r, measure.op),
      [
        [june, inJune],
        [july, measure.op === "count" ? "1" : measure.op === "average" ? "7.00" : "7"],
      ],
      measure.op,
    );
    if (measure.op === "average")
      assert.deepEqual(values(r, "count"), [
        [june, "3"],
        [july, "1"],
      ]);
  }
  const cycle = { unit: "named", start: "2024-06-02", end: "2024-07-31" };
  // A row wholly outside the period named is no row of the answer.
  const named = run(group(SUM, cycle), t);
  assert.deepEqual([values(named, "sum"), named.trace[0].leftOut], [[["2024-06-02/2024-07-31", "14"]], []]);
  const tied = run(group({ op: "last", field: "v" }, MONTH), table(["2024-06-20", "3"], ["2024-06-20", "4"]));
  assert.deepEqual(values(tied, "last"), [[june, null]]);
  assert.deepEqual(tied.trace[0].setAside, [
    { row: 0, why: "time_undetermined" },
    { row: 1, why: "time_undetermined" },
  ]);
  // canon:nc5nfq — Rounding states its mode, and rounding with no stated mode is refused
  assert.deepEqual(checkRecipe(recipe(group({ op: "average", field: "v", places: 2 }, MONTH))).errors, [
    { code: "recipe_invalid", step: "r", field: "measure.mode" },
  ]);
  for (const by of [["last"], ["a", "a"]])
    assert.deepEqual(checkRecipe(recipe(group({ op: "last", field: "v" }, MONTH, { by }))).errors, [
      { code: "recipe_invalid", step: "r", field: "by" },
    ]);
});

// canon:rwz6hm — A coarser figure is never turned into finer ones
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a row across an edge or of a coarser period is left out and named; one whose period can't be told is set aside, and no total it may belong to is told", () => {
  const t = table(["2024-06", "1"], ["2024-06-20/2024-07-10", "2"], ["2024", "4"], ["2024-07-04", "8"]);
  const r = run(group(SUM, MONTH), t);
  assert.deepEqual(values(r, "sum"), [
    ["2024-06-01/2024-06-30", "1"],
    ["2024-07-01/2024-07-31", "8"],
  ]);
  assert.deepEqual(r.trace[0].leftOut, [
    { row: 1, why: "period_crosses_edge" },
    { row: 2, why: "period_coarser" },
  ]);
  assert.equal(r.undeterminedRows, 0);
  const blank = run(group(SUM, MONTH), table(["2024-06", "1"], ["", "2"]));
  assert.deepEqual(values(blank, "sum"), [["2024-06-01/2024-06-30", null]]);
  assert.deepEqual(blank.trace[0].setAside, [{ row: 1, why: "cell_empty" }]);
  // On which day a week begins is a fact of the jurisdiction, and none is given.
  const week = run(group(SUM, { unit: "week" }), table(["2024-06-03", "1"]));
  assert.deepEqual([week.result.rows, week.trace[0].setAside], [[], [{ row: 0, why: "time_undetermined" }]]);
});

test("the periods asked for are of the column's zone, whatever zone a cell states", () => {
  const rows = [
    // The evening of 30 June in Los Angeles.
    { of: "2024-07-01T03:00:00Z", v: "1" },
    { of: "2024-06-30T12:00:00", v: "2" },
    // A day of Tokyo lies in two of Los Angeles.
    { of: { value: "2024-07-01", precision: "day", zone: "Asia/Tokyo" }, v: "4" },
  ];
  const t = { fields: [{ ...FIELDS[0], zone: "America/Los_Angeles" }, FIELDS[1]], rows };
  for (const over of [MONTH, { unit: "named", start: "2024-06-01", end: "2024-06-30" }]) {
    const r = run(group(SUM, over), t);
    assert.deepEqual(values(r, "sum"), [["2024-06-01/2024-06-30", "3"]]);
    assert.deepEqual(r.trace[0].leftOut, [{ row: 2, why: "period_crosses_edge" }]);
  }
});

test("a highest or a lowest is told wherever every reading of the figures settles it, and else its rows are named", () => {
  const of = "2024-06-03";
  const highest = (...rows: string[]) =>
    run(group({ op: "highest", field: "v" }, MONTH), table(...rows.map((v): [string, string] => [of, v])));
  assert.equal(highest("1-5", "5").result.rows[0].highest.value, "5");
  assert.equal(highest("5", "5-8").result.rows[0].highest.high, "8");
  const open = highest("1-2", "4-6", "5-8");
  assert.equal(open.result.rows[0].highest, null);
  assert.deepEqual(open.trace[0].setAside, [
    { row: 1, why: "readings_overlap" },
    { row: 2, why: "readings_overlap" },
  ]);
  const lowest = run(group({ op: "lowest", field: "v" }, MONTH), table([of, "5-9"], [of, "5"]));
  assert.equal(lowest.result.rows[0].lowest.value, "5");
});

// canon:z0mxf9 — Each evaluation yields a trace of every step, what it set aside and why, and the method version
test("a group that sets aside more rows than a call takes arguments is answered, each row named", () => {
  const many = { fields: FIELDS, rows: Array(150_000).fill({ of: "2024-06-03", v: "" }) };
  assert.equal(evaluate(recipe(group(SUM, MONTH)), { t: many }).trace[0].setAside.length, 150_000);
});

// canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
test("rows whose own periods overlap without being the same are never added, over whatever period; equal ones are", () => {
  const YEAR = { unit: "year" };
  const r = run(group(SUM, YEAR), table(["2024-06", "1"], ["2024-06-20", "2"]));
  assert.deepEqual([r.ok, r.code, r.step], [false, "sum_periods_overlap", "r"]);
  const same = table(["2024-06", "1"], ["2024-06-01/2024-06-30", "2"]);
  assert.deepEqual(values(run(group(SUM, YEAR), same), "sum"), [["2024-01-01/2024-12-31", "3"]]);
  assert.equal(run({ op: "sum", field: "v" }, same).result.value, "3");
  // Two written alike are of one period only where what is written says exactly which.
  const about = table(["2024-06~", "1"], ["2024-06~", "2"]);
  const named = [0, 1].map((row) => ({ row, why: "time_undetermined" }));
  const over = run(group(SUM, YEAR), about);
  assert.deepEqual([values(over, "sum"), over.trace[0].setAside], [[["2024-01-01/2024-12-31", null]], named]);
  const plain = run({ op: "sum", field: "v" }, about);
  assert.deepEqual([plain.result.why, plain.trace[0].setAside], ["total_undetermined", named]);
});

test("amounts of different periods aren't added by way of a grouping without their period, nor of a table joined to them", () => {
  const paid = (...days: string[]) => ({
    fields: [{ name: "payer", type: "string" }, ...FIELDS],
    rows: days.map((of, i) => ({ payer: `V-${i}`, of, v: String(i + 1) })),
  });
  const made = (t: object, ...steps: object[]) => {
    const vendor = {
      fields: [{ name: "id", type: "string" }, { ...FIELDS[0] }],
      rows: [0, 1].map((i) => ({ id: `V-${i}`, of: "2024" })),
    };
    const bound = { t, vendor };
    const inputs = Object.keys(bound).map((name) => ({ name, kind: "table" }));
    const { objects, compared, streams } = bothWays(
      { method: "bio-calc/2", inputs, steps, output: "r" } as Loose,
      bound,
      {
        resolveId: (_space: string, id: string) => id,
      },
    );
    assert.deepEqual(streams, compared);
    return objects as Loose;
  };
  const [mixed, one, about] = [
    paid("2024-06", "2024-07"),
    paid("2024-06", "2024-06-01/2024-06-30"),
    paid("2024-06~", "2024-06~"),
  ];
  for (const op of ["sum", "highest"]) {
    const grouped = { as: "g", op: "group", from: "t", by: ["payer"], measure: { op, field: "v" } };
    const sum = { as: "r", op: "sum", from: "g", field: op };
    assert.equal(made(mixed, grouped, sum).code, "sum_mixed_period");
    assert.equal(made(one, grouped, sum).result.value, "3");
    assert.equal(made(about, grouped, sum).result.why, "total_undetermined");
    // How many rows there are is no amount of a period.
    const count = { ...grouped, measure: { op: "count" } };
    assert.equal(made(mixed, count, { ...sum, field: "count" }).result.value, "2");
  }
  const join = { as: "j", op: "join", left: "vendor", right: "t", on: { left: "id", right: "payer" }, space: "vendor" };
  assert.equal(made(mixed, join, { as: "r", op: "sum", from: "j", field: "t.v" }).code, "sum_mixed_period");
  assert.equal(made(one, join, { as: "r", op: "sum", from: "j", field: "t.v" }).result.value, "3");
  const months = { as: "r", op: "group", from: "j", by: ["of"], over: MONTH, measure: { op: "sum", field: "t.v" } };
  const joined = made(mixed, join, months).result;
  assert.deepEqual(
    joined.rows.map((row: Loose) => [row.of, row["t.of"], row.sum.value]),
    [
      ["2024", "2024-06-01/2024-06-30", "1"],
      ["2024", "2024-07-01/2024-07-31", "2"],
    ],
  );
  assert.deepEqual(
    joined.fields.map((f: Loose) => f.role),
    [undefined, "period", undefined],
  );
});

test("a sum finds the period by the column's role in the later version, and by its name in the older", () => {
  const rows = [
    { of: "2024-06", period: "a", v: "1" },
    { of: "2024-07", period: "a", v: "2" },
  ];
  const t = { fields: [...FIELDS, { name: "period", type: "string" }], rows };
  const sum = { op: "sum", field: "v" };
  assert.equal(run(sum, t).code, "sum_mixed_period");
  assert.equal(run(sum, t, {}, "bio-calc/1").result.value, "3");
});

// canon:xkehs3 — A new kind of step is a change of method version
// canon:jfn9af — A result is keyed by recipe, inputs and method version together
test("what the later version brought is refused in a recipe of the older, naming it; each is traced and keyed by its own version", () => {
  const faults = (step: object) =>
    checkRecipe(recipe(step, "bio-calc/1")).errors.map((e: Loose) => [e.code, e.step, e.field]);
  assert.deepEqual(faults(group(SUM, MONTH, { by: ["of"] })), [["recipe_invalid", "r", "over"]]);
  assert.deepEqual(faults({ op: "group", by: ["of"], measure: { op: "highest", field: "v" } }), [
    ["recipe_invalid", "r", "measure"],
  ]);
  for (const method of c.methodVersions) {
    const r = recipe({ op: "count" }, method);
    assert.equal(evaluate(r, { t: table() }).trace[0].method, method);
    assert.equal(resultKey(r, {}, hashing), resultKey(r, {}, hashing, method));
  }
});
