// What a case carries of a calculation: its inputs as computed over, what its evaluation read besides them, and what a
// workbook's cells are tied to, enough to make it again whatever became of its inputs.
import assert from "node:assert/strict";
import { type Bindings, evaluate, type Recipe } from "@civicsmith/found-calc";
import type { WriteTable } from "@civicsmith/found-formats";
import { freezeSet, recordDraw, recordVisit } from "@civicsmith/substrate-datasets";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addWorkbook,
  bindWorkbookInput,
  type CalculationForCase,
  calculationForCase,
  createCalculation,
  readCalculation,
  recomputeWorkbook,
  unbindWorkbookInput,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  entity,
  forgetRead,
  looked,
  page,
  payment,
  refusedWith,
  remade,
  spreadsheet,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const TERMS = { counts: "what was counted", population: null, definition: null, measuresOn: null };
const NOTHING_READ = { people: [], businessDays: null, week: null, fiscalYears: [], spaces: [] };
const figure = (value: string) => ({ value, sign: "+", precision: "exact" });
const recipe = (inputs: readonly string[], steps: readonly Record<string, unknown>[]) => ({
  method: "bio-calc/1",
  inputs: inputs.map((name) => ({ name, kind: "table" })),
  steps,
  output: steps.at(-1)?.as,
});
const create = (w: World, inputs: readonly unknown[], over: Record<string, unknown> = {}) =>
  wrote(w, createCalculation, {
    question: "How many?",
    terms: TERMS,
    period: YEAR,
    kind: "count",
    inputs,
    recipe: null,
    threshold: null,
    methodNote: null,
    evidenceOf: [],
    focus: null,
    ...over,
  });
const carried = (w: World, id: string, ctx = w.ctx.ann) => calculationForCase(w.analysis, ctx, id);

/** The value the recipe gives over the inputs a case carries, read from nothing else. */
function again({ calculation, inputs }: CalculationForCase) {
  const bound = Object.fromEntries(inputs.map((one) => [one.name, "table" in one ? one.table : one.figure]));
  const made = evaluate(calculation.recipe as unknown as Recipe, bound as unknown as Bindings, {});
  if (!made.ok) assert.fail(`the calculation was not made again: ${made.code}`);
  return { figure: made.result };
}

export const Cases = casesObject({
  // canon:fp4kz9 — What the case file holds
  // canon:v9cwcd — Publication refuses only a load-bearing calculation that differs or is unbound and is not disclosed as such
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a total is carried with the money rows it was computed over, though a fact has been withdrawn since, and said to be stale":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      // Of one document, so nobody has to say whether they are one payment.
      const source = { source: { passage: page(captured(w)) } };
      const facts = [
        await payment(w, town, vendor, "$1,000.00", false, source),
        await payment(w, town, vendor, "$250.00", false, source),
      ];
      const made = await create(w, [{ name: "paid", ref: { moneyFacts: facts } }], {
        kind: "total",
        threshold: { value: figure("5"), cites: page(captured(w)) },
      });
      const over = await create(w, [{ name: "total", ref: { calculation: made.id } }], {
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "total", kind: "figure" }],
          steps: [{ as: "rounded", op: "round", of: "total", places: 0, mode: "half_even" }],
          output: "rounded",
        },
      });
      const before = value(carried(w, made.id));
      const { figuresRemoved, ...read } = await looked(w, readCalculation, { calculation: made.id });
      assert.deepEqual([before.calculation, figuresRemoved], [read, []]);
      assert.deepEqual([before.workbook, before.settings], [null, NOTHING_READ]);
      const [paid, threshold, ...more] = before.inputs;
      assert.deepEqual([threshold, more], [{ name: "threshold", figure: figure("5") }, []]);
      assert.deepEqual(paid !== undefined && "table" in paid && paid.table.rows.map((row) => [row.fact, row.payee]), [
        [facts[0], vendor],
        [facts[1], vendor],
      ]);
      assert.deepEqual(again(before), made.results.value);
      await wrote(w, withdrawFact, { fact: facts[1], reason: "entered twice" });
      // Said at once, before the background has marked it.
      const after = value(carried(w, made.id));
      assert.equal((await looked(w, readCalculation, { calculation: made.id })).status, "unchecked");
      assert.deepEqual(after, { ...before, calculation: { ...before.calculation, status: "stale" } });
      assert.equal(value(carried(w, over.id)).calculation.status, "stale", "it rests on the one that moved");
    },

  // canon:fp4kz9 — What the case file holds
  "a count over a draw's visits is carried as they stood, and a target with the figure its policy stated": async (
    s,
  ) => {
    const w = await world(s);
    const ids = [captured(w), captured(w)];
    const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
    const draw = await wrote(w, recordDraw, { set: set.key, n: 2, seed: "s", question: "Is it?", focus: null });
    const visit = (item: string | undefined, finding: string) =>
      wrote(w, recordVisit, {
        draw: draw.key,
        item,
        testimony: captured(w, false, "ann"),
        finding,
        exhibits: [],
        observedAt: null,
      });
    const [first, second] = draw.sample;
    await visit(first, "yes");
    const made = await create(w, [{ name: "drawn", ref: { draw: draw.key } }]);
    const before = value(carried(w, made.id));
    await visit(second, "no");
    const after = value(carried(w, made.id));
    assert.equal(after.calculation.status, "stale");
    assert.deepEqual(after.inputs, before.inputs);
    const [drawn] = after.inputs;
    assert.deepEqual(drawn !== undefined && "table" in drawn && drawn.table.rows, [
      { item: first, standing: "yes" },
      { item: second, standing: "not_visited" },
    ]);
    const policy = await targetPolicy(w, await entity(w));
    const rows = value(await table(w, "office\r\nClerk\r\n", [column("office")])).written.key;
    const target = await create(w, [{ name: "all", ref: { table: rows } }], {
      kind: "target",
      terms: { ...TERMS, population: "requests", definition: "closed means answered" },
      recipe: recipe(
        ["all"],
        [
          { as: "n", op: "count", from: "all" },
          { as: "share", op: "ratio", numerator: "n", denominator: "n" },
        ],
      ),
      threshold: { norm: policy.id, path: null },
    });
    assert.deepEqual(value(carried(w, target.id)).inputs.at(-1), {
      name: "threshold",
      figure: { value: "90", sign: "+", precision: "exact", unit: "percent" },
    });
  },

  // canon:fp4kz9 — What the case file holds
  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  // canon:3r1jr9 — Rows may be keyed by person, and joined to registered people only through an identifier or a captured crosswalk
  "rows join where their identifiers are one in their space, an enactment's only with its kind, and the space's reading is carried":
    async (s) => {
      const w = await world(s);
      const joined = async (space: string, left: readonly string[], right: readonly string[]) => {
        const side = async (cells: readonly string[]) =>
          value(await table(w, `id\r\n${cells.join("\r\n")}\r\n`, [column("id")])).written.key;
        const inputs = [
          { name: "a", ref: { table: await side(left) } },
          { name: "b", ref: { table: await side(right) } },
        ];
        return create(w, inputs, {
          recipe: recipe(
            ["a", "b"],
            [
              { as: "met", op: "join", left: "a", right: "b", on: { left: "id", right: "id" }, space },
              { as: "n", op: "count", from: "met" },
            ],
          ),
        });
      };
      const vendors = await joined("vendor", ["V-000500", "V-501"], ["v 500", "Acme"]);
      assert.deepEqual(vendors.results.value, { figure: figure("1") });
      const acts = await joined("enactment", ["act 1234", "act 1300", "1400"], ["Act No. 1234", "bylaw 1300", "1400"]);
      assert.deepEqual(acts.results.value, { figure: figure("1") });
      const [space, ...more] = value(carried(w, vendors.id)).settings.spaces;
      // What a case carries of how each was read, by which its reader joins the same rows.
      const formOf = new Map(space?.readings.map(({ written, normal }) => [written, normal]));
      assert.deepEqual([...formOf.keys()].sort(), ["Acme", "V-000500", "V-501", "v 500"]);
      assert.equal(formOf.get("V-000500"), formOf.get("v 500"));
      assert.notEqual(formOf.get("V-000500"), formOf.get("V-501"));
      assert.equal(formOf.get("Acme"), null);
      assert.deepEqual([space?.space, space?.profiles, more], ["vendor", ["test-port-ellery"], []]);
      const [other] = value(carried(w, acts.id)).settings.spaces;
      assert.notEqual(space?.version, other?.version);
    },

  // canon:fp4kz9 — What the case file holds
  "the days that were not working days are carried where a step counted business days, and people where one was sorted":
    async (s) => {
      const w = await world(s);
      const spans = async (rows: string) => {
        const dated = value(
          await table(w, `asked,answered\r\n${rows}\r\n`, [column("asked", "date"), column("answered", "date")]),
        ).written.key;
        const span = { op: "span", from: "asks", start: "asked", end: "answered", unit: "business days", into: "days" };
        const steps = [
          { as: "spans", ...span },
          { as: "n", op: "count", from: "spans" },
        ];
        const made = await create(w, [{ name: "asks", ref: { table: dated } }], { recipe: recipe(["asks"], steps) });
        return value(carried(w, made.id)).settings.businessDays;
      };
      assert.deepEqual(await spans("2026-12-20,2027-01-04"), {
        office: null,
        weekend: ["sun"],
        from: 2026,
        to: 2027,
        closures: [
          { day: "2026-01-01", name: "New Year's Day" },
          { day: "2026-03-17", name: "Harbour Day" },
          { day: "2026-07-03", name: "Founders' Day (observed)" },
          { day: "2026-12-25", name: "Christmas Day" },
          { day: "2027-01-01", name: "New Year's Day" },
          { day: "2027-03-17", name: "Harbour Day" },
          { day: "2027-12-24", name: "Christmas Day (observed)" },
        ],
        unsettled: [],
      });
      const unsettled = await spans("2031-02-03,2031-02-10");
      assert.deepEqual([unsettled?.closures, unsettled?.unsettled], [[], [{ year: 2031, why: "uncovered_office" }]]);
      const none = await spans("soon,later");
      assert.deepEqual([none?.from, none?.to, none?.closures], [null, null, []]);
      const people = value(
        await table(w, "person,pay\r\nV-1,10\r\nV-2,20\r\n", [
          column("person", "string", { role: "person_key", resolves: { space: "vendor" } }),
          column("pay", "number"),
        ]),
      ).written.key;
      const over = async (steps: readonly Record<string, unknown>[]) => {
        const made = await create(w, [{ name: "staff", ref: { table: people } }], { recipe: recipe(["staff"], steps) });
        return value(carried(w, made.id)).settings.people;
      };
      const paid = { as: "paid", op: "select", from: "staff", where: [{ field: "pay", test: "gt", value: 5 }] };
      assert.deepEqual(await over([paid, { as: "n", op: "count", from: "paid" }]), []);
      assert.deepEqual(await over([paid, { as: "ranked", op: "sort", from: "paid", by: "pay", order: "desc" }]), [
        "staff",
      ]);
    },

  // canon:fp4kz9 — What the case file holds
  "the day a week begins on and a body's fiscal year are carried where rows were combined over one": async (s) => {
    const w = await world(s);
    const paid = value(
      await table(w, "day,amount\r\n2025-06-30,1\r\n2025-07-01,2\r\n", [
        column("day", "date", { role: "period" }),
        column("amount", "number"),
      ]),
    ).written.key;
    const over = async (over: Record<string, unknown>) => {
      const step = { as: "s", op: "group", from: "paid", by: [], over, measure: { op: "sum", field: "amount" } };
      const made = await create(w, [{ name: "paid", ref: { table: paid } }], {
        terms: { ...TERMS, figures: { resolution: { by: "asked", over }, combining: "sum" } },
        recipe: { ...recipe(["paid"], [step]), method: "bio-calc/2" },
      });
      const { week, fiscalYears } = value(carried(w, made.id)).settings;
      return [made.results.value, week, fiscalYears];
    };
    assert.deepEqual(await over({ unit: "week" }), [{ rows: 1 }, { begins: "mon" }, []]);
    const HARBOUR = "Port Ellery Harbour District";
    for (const [body, start, namedBy] of [
      ["*", "04-01", "start"],
      [HARBOUR, "10-01", "end"],
    ])
      assert.deepEqual(await over({ unit: "fiscal_year", body }), [
        { rows: 1 },
        null,
        [{ body, year: { start, namedBy } }],
      ]);
    assert.deepEqual(await over({ unit: "month" }), [{ rows: 2 }, null, []]);
  },

  // canon:fp4kz9 — What the case file holds
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  "a workbook is carried with what its cells are tied to, how many agree, and what its latest recompute found": async (
    s,
  ) => {
    const w = await world(s);
    const book = capture(
      w,
      spreadsheet([{ name: "Model", rows: [[{ number: "100" }], [{ number: "7" }], [{ number: "9" }]] }]),
    );
    const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
    const fees = value(
      await table(w, "line,amount\r\nfees,100.00\r\n", [column("line"), column("amount", "number")]),
    ).written;
    const bind = (range: string, source: unknown) =>
      wrote(w, bindWorkbookInput, { calculation, sheet: "Model", range, source });
    const cites = page(captured(w));
    const tied = await bind("A1", { table: fees.key, range: "B2" });
    const cited = await bind("A2", { figure: figure("8"), cites });
    const withdrawn = await bind("A3", { figure: figure("9"), cites });
    await wrote(w, unbindWorkbookInput, { calculation, binding: withdrawn.id, reason: "the wrong page" });
    const before = value(carried(w, calculation));
    assert.equal(before.workbook?.recompute, null);
    const recompute = await wrote(w, recomputeWorkbook, { calculation });
    const { inputs, workbook, settings } = value(carried(w, calculation));
    assert.deepEqual(settings, NOTHING_READ);
    assert.deepEqual(inputs, [
      {
        name: fees.key,
        table: {
          fields: [
            { name: "line", type: "string" },
            { name: "amount", type: "number" },
          ],
          rows: [{ line: "fees", amount: "100.00" }],
        },
      },
      { name: cited.id, figure: figure("8") },
    ]);
    const at = (binding: string, range: string) => ({ binding, sheet: "Model", range });
    assert.deepEqual(workbook, {
      capture: book,
      document: w.fakes.captures.get(book)?.document,
      bindings: [
        { ...at(tied.id, "A1"), source: { input: fees.key, range: "B2", cites: null }, agree: 1, differ: 0 },
        { ...at(cited.id, "A2"), source: { input: cited.id, range: null, cites }, agree: 0, differ: 1 },
      ],
      results: { cells: [], more: 0, untold: 0, allRead: true },
      recompute,
    });
  },

  // canon:fp4kz9 — What the case file holds
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a workbook's results are the cells no formula takes further, a checked total among them, and once cells are bound those that rest on them":
    async (s) => {
      const w = await world(s);
      const number = (number: string) => ({ number });
      const month = (name: string, fees: string, twice: string) => ({
        name,
        rows: [[number(fees), { formula: "A1*2", cached: number(twice) }]],
      });
      const total = [
        [{ formula: "SUM(Jan:Feb!B1)", cached: number("300") }],
        [{ formula: "A1-Jan!B1-Feb!B1", cached: number("0") }],
        [{ formula: 'IF(A1=300,"ok","no")', cached: { text: "ok" } }],
        [{ formula: "Jan!C1+7", cached: number("7") }],
        [{ formula: 'Jan!A1&""', cached: { text: "Call 510-555-0123" } }],
        [{ formula: "A1/2", cached: number("150.0000000000") }],
      ];
      const shown = spreadsheet([
        month("Jan", "100", "200"),
        month("Feb", "50", "100"),
        { name: "Total", rows: total },
      ]);
      const book = capture(
        w,
        remade(shown, "xl/worksheets/sheet3.xml", "worksheet", (sheet) =>
          sheet.replace('<row r="6">', '<row r="6" hidden="1">').replace("150.0000000000", "150"),
        ),
      );
      const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
      const results = () => value(carried(w, calculation)).workbook?.results;
      const told = (cells: Readonly<Record<string, string>>) =>
        Object.entries(cells).map(([cell, value]) => ({ sheet: "Total", cell, value }));
      assert.deepEqual(results(), {
        cells: told({ A1: "300", A2: "0", A3: "ok", A4: "7" }),
        more: 0,
        untold: 1,
        allRead: true,
      });
      const source = { figure: figure("50"), cites: page(captured(w)) };
      await wrote(w, bindWorkbookInput, { calculation, sheet: "Feb", range: "A1", source });
      assert.deepEqual(results(), { cells: told({ A1: "300", A2: "0", A3: "ok" }), more: 0, untold: 0, allRead: true });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "of many results the first thousand are told, figures before words, and a formula whose cells can't be told is said":
    async (s) => {
      const w = await world(s);
      const word = { formula: 'C1&""', cached: { text: "over" } };
      // The last names its cells as an OpenDocument spreadsheet does.
      const last = { formula: 'of:=[.B1]+INDIRECT("C1")', cached: { number: "8" } };
      const rows = [[word, { formula: "C1*2", cached: { number: "8" } }], ...Array(1_000).fill([word]), [last]];
      const book = capture(w, spreadsheet([{ name: "Model", rows }]));
      const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
      const results = value(carried(w, calculation)).workbook?.results;
      assert.deepEqual([results?.cells.length, results?.more, results?.allRead], [1_000, 2, false]);
      assert.deepEqual(results?.cells.slice(-2), [
        { sheet: "Model", cell: "A999", value: "over" },
        { sheet: "Model", cell: "A1002", value: "8" },
      ]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a formula reads through a name or of a sheet that is gone is told, a hidden result where no shown one can be, a sum that reads past its cells is said, and a circle's figures are told":
    async (s) => {
      const w = await world(s);
      const results = async (rows: WriteTable["rows"], names: Readonly<Record<string, string>> = {}) => {
        const spare = Array.from({ length: 24 }, (_, i) => ({ name: `Spare sheet ${i}`, rows: [] }));
        // The writer writes no names, which take the place of the spare sheets, nor a hidden row, for
        // which the zeros of a value make room.
        const defined = Object.entries(names).map(([name, to]) => `<definedName name="${name}">${to}</definedName>`);
        const written = remade(spreadsheet([{ name: "M", rows }, ...spare]), "xl/workbook.xml", "workbook", (book) =>
          book.replace(/<sheet name="Spare.*<\/sheets>/, (whole) =>
            `</sheets><definedNames>${defined.join("")}</definedNames>`.padEnd(whole.length),
          ),
        );
        const hidden = remade(written, "xl/worksheets/sheet1.xml", "worksheet", (sheet) =>
          sheet.includes("150.0000000000")
            ? sheet.replace('<row r="2">', '<row r="2" hidden="1">').replace("150.0000000000", "150")
            : sheet,
        );
        const book = capture(w, hidden);
        const { calculation } = await wrote(w, addWorkbook, {
          capture: book,
          question: "q",
          period: YEAR,
          focus: null,
        });
        const told = value(carried(w, calculation)).workbook?.results;
        return { ...told, cells: told?.cells.map(({ cell }) => cell) };
      };
      const gives = (formula: string, number: string) => ({ formula, cached: { number } });
      // Each name calls the one before it twice, and the first is written as a cell past a sheet's last.
      const doubled = Array.from({ length: 20 }, (_, i) => [`n_${i}`, i === 0 ? "YTD2024" : `n_${i - 1}+n_${i - 1}`]);
      const names = {
        YTD2024: "M!$A$1",
        Share: "_xlfn.LAMBDA(_xlpm.x,_xlpm.x/M!$A$2)",
        ...Object.fromEntries(doubled),
      };
      const rows = [
        [gives("SUM(D1:D5)", "10"), gives("n_19*2", "20")],
        [gives("SUM(E1:E5)", "5"), gives("Share(D1)", "2")],
        [gives("SUM(F1:F5)", "3"), gives("IFERROR(#REF!A3,5)", "5")],
      ];
      assert.deepEqual(await results(rows, names), {
        cells: ["B1", "B2", "A3", "B3"],
        more: 0,
        untold: 0,
        allRead: true,
      });
      const past = [[gives('SUMIF(D1:D9,"x"&TEXT(1,"0"),E1)', "4")]];
      assert.deepEqual(await results(past), { cells: ["A1"], more: 0, untold: 0, allRead: false });
      // A function of the workbook's own macros may read any cell, one added to the program since only those named.
      const own = (formula: string) => results([[gives("SUM(D1:D5)", "10")], [gives(formula, "4")]]);
      assert.equal((await own("NetOwed(D1)")).allRead, false);
      assert.equal((await own("_xlfn.STDEV.S(D1:D5)")).allRead, true);
      const left = [[{ formula: 'C1&""', cached: { text: "Call 510-555-0123" } }], [gives("C1/2", "150.0000000000")]];
      assert.deepEqual(await results(left), { cells: ["A2"], more: 0, untold: 1, allRead: true });
      // A total read only by a formula with no value is the furthest one held.
      const unheld = [[gives("SUM(D1:D5)", "10"), { formula: 'IF(A1=10,"ok","")', cached: null }]];
      assert.deepEqual(await results(unheld), { cells: ["A1"], more: 0, untold: 1, allRead: true });
      // A total and the fee on it that it holds, beside a figure of its own.
      const circle = [[gives("B1+100", "110"), gives("A1/11", "10"), gives("D1*2", "8")]];
      assert.deepEqual(await results(circle), { cells: ["A1", "B1", "C1"], more: 0, untold: 0, allRead: true });
    },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation a caller may not see whole is carried to them as an absent one, and one made before what it read was kept is refused":
    async (s) => {
      const w = await world(s);
      const hidden = value(
        await table(w, "office\r\nClerk\r\n", [column("office")], { capture: capture(w, "office\r\nClerk\r\n", true) }),
      ).written.key;
      const made = await create(w, [{ name: "n", ref: { table: hidden } }]);
      value(carried(w, made.id));
      const absent = carried(w, "CALC-2026-9999", w.ctx.bo);
      refusedWith(absent, "calculation_unknown");
      assert.deepEqual(carried(w, made.id, w.ctx.bo), absent);
      forgetRead(s);
      refusedWith(carried(w, made.id), "calculation_stale");
      value(await act(w, readCalculation, { calculation: made.id }));
    },
});
