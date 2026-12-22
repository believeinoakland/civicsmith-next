// A calculation as a case carries it: what a stranger is given is enough to compute its results again.

import assert from "node:assert/strict";
import { type Bindings, evaluate, type Recipe } from "@civicsmith/found-calc";
import { sha256 } from "@civicsmith/kernel-grammar";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addWorkbook,
  bindWorkbookInput,
  type CalculationForCase,
  calculationForCase,
  createCalculation,
  recomputeWorkbook,
  unbindWorkbookInput,
} from "../../contract.ts";
import {
  capture,
  captured,
  column,
  entity,
  page,
  payment,
  refusedWith,
  spreadsheet,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const args = (inputs: readonly unknown[], over: Record<string, unknown> = {}) => ({
  question: "How long did the clerk take?",
  terms: { counts: "requests answered", population: null, definition: null, measuresOn: null },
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

const forCase = (w: World, id: string, ctx = w.ctx.ann) => calculationForCase(w.analysis, ctx, id);

/** The inputs a case carries, bound by name as an evaluator takes them. */
const boundAgain = (carried: CalculationForCase): Bindings =>
  Object.fromEntries(carried.inputs.map((one) => [one.name, "table" in one ? one.table : one.figure])) as Bindings;

export const Cases = casesObject({
  // canon:fp4kz9 — What the case file holds
  "a calculation is given with every input's rows or figure and its threshold, and computes to its results again":
    async (s) => {
      const w = await world(s);
      const held = value(
        await table(w, "office,cost\r\nClerk,100.50\r\nPorts,\r\n", [column("office"), column("cost", "number")]),
      );
      const cites = page(captured(w));
      const figure = { value: "90", sign: "+", precision: "exact" };
      const recipe = {
        method: "bio-calc/1",
        inputs: [
          { name: "costs", kind: "table" },
          { name: "threshold", kind: "figure" },
        ],
        steps: [
          { as: "total", op: "sum", from: "costs", field: "cost" },
          { as: "stands", op: "compare", a: "total", b: "threshold" },
        ],
        output: "stands",
      };
      const inputs = [
        { name: "costs", ref: { table: held.written.key } },
        { name: "agreed", ref: { figure, cites } },
      ];
      const made = await wrote(
        w,
        createCalculation,
        args(inputs, {
          kind: "comparison",
          recipe: { ...recipe, inputs: [...recipe.inputs, { name: "agreed", kind: "figure" }] },
          threshold: { value: { ...figure, value: "100" }, cites },
        }),
      );
      const carried = value(forCase(w, made.id));
      assert.deepEqual(carried.calculation, made);
      assert.deepEqual(carried.inputs, [
        {
          name: "costs",
          table: {
            fields: [
              { name: "office", type: "string" },
              { name: "cost", type: "number" },
            ],
            rows: [
              { office: "Clerk", cost: "100.50" },
              { office: "Ports", cost: "" },
            ],
          },
        },
        { name: "agreed", figure },
        { name: "threshold", figure: { ...figure, value: "100" } },
      ]);
      assert.deepEqual([carried.settings, carried.workbook], [{ people: [], businessDays: null, spaces: [] }, null]);
      const again = evaluate(made.recipe as unknown as Recipe, boundAgain(carried), {});
      assert.deepEqual(again.trace, made.results.trace);
    },

  // canon:fp4kz9 — What the case file holds
  "business days are given as the days that were not working days, year by year, and a year the profiles do not settle is named":
    async (s) => {
      const w = await world(s);
      const csv = "asked,answered\r\nSPAN\r\n1999-06-01,1999-06-08\r\n";
      const t = value(
        await table(w, csv.replace("SPAN", "2026-06-26,2026-07-06"), [
          column("asked", "date"),
          column("answered", "date"),
        ]),
      ).written;
      const recipe = {
        method: "bio-calc/1",
        inputs: [{ name: "requests", kind: "table" }],
        steps: [{ as: "took", op: "span", from: "requests", start: "asked", end: "answered", unit: "business days" }],
        output: "took",
      };
      const made = await wrote(
        w,
        createCalculation,
        args([{ name: "requests", ref: { table: t.key } }], { kind: "span", recipe }),
      );
      const carried = value(forCase(w, made.id));
      const days = carried.settings.businessDays;
      assert.ok(days !== null);
      assert.deepEqual([days.office, days.weekend, days.from, days.to], [null, ["sun"], 1999, 2026]);
      assert.deepEqual(
        days.closures.map((one) => one.day),
        ["2026-01-01", "2026-03-17", "2026-07-03", "2026-12-25"],
      );
      assert.deepEqual(days.unsettled[0], { year: 1999, why: "calendar_uncovered" });
      // The same days written as a jurisdiction of their own count the same spans.
      const rebuilt = {
        view: {
          weekend: { days: days.weekend },
          holidays: [{ year: 2026, days: days.closures.map(({ day: date, name }) => ({ date, name })) }],
        },
        conflicts: [],
      };
      const again = evaluate(recipe as unknown as Recipe, boundAgain(carried), { jurisdiction: rebuilt as never });
      assert.deepEqual(again.trace, made.results.trace);
      assert.equal(made.results.trace[0]?.setAside.length, 1);
    },

  // canon:ygwm1a — A join runs only through an identifier space or a captured crosswalk, never on a name alone
  // canon:fp4kz9 — What the case file holds
  "a join runs through its identifier space, whose profiles and version are given, and the inputs of people are named":
    async (s) => {
      const w = await world(s);
      const paid = value(
        await table(w, "supplier,staff\r\nV-0012,Lee\r\nnobody,Ito\r\n", [
          column("supplier"),
          column("staff", "string", { role: "person_key", resolves: { space: "vendor" } }),
        ]),
      );
      const listed = value(
        await table(w, "number,name\r\nv 12,Acme\r\nV-13,Bolt\r\n", [column("number"), column("name")]),
      );
      const recipe = {
        method: "bio-calc/1",
        inputs: [
          { name: "paid", kind: "table" },
          { name: "listed", kind: "table" },
        ],
        steps: [
          {
            as: "met",
            op: "join",
            left: "paid",
            right: "listed",
            on: { left: "supplier", right: "number" },
            space: "vendor",
          },
          { as: "n", op: "count", from: "met" },
        ],
        output: "n",
      };
      const inputs = [
        { name: "paid", ref: { table: paid.written.key } },
        { name: "listed", ref: { table: listed.written.key } },
      ];
      const made = await wrote(w, createCalculation, args(inputs, { kind: "count", recipe }));
      assert.deepEqual(made.results.value, { figure: { value: "1", sign: "+", precision: "exact" } });
      assert.equal(made.results.apart.undetermined, 1, "one written in no form of the space is set aside");
      const { settings } = value(forCase(w, made.id));
      assert.deepEqual(settings.people, ["paid"]);
      assert.deepEqual(
        settings.spaces.map(({ space, profiles }) => [space, profiles]),
        [["vendor", ["test-port-ellery"]]],
      );
      assert.match(settings.spaces[0]?.version ?? "", /^[0-9a-f]{64}$/);
    },

  // canon:fp4kz9 — What the case file holds
  // canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
  "a workbook is given with its file, each standing binding with its source and whether it agrees, and its latest recompute":
    async (s) => {
      const w = await world(s);
      const file = capture(
        w,
        spreadsheet([{ name: "Model", rows: [[{ text: "100" }], [{ text: "200" }], [{ text: "7" }]] }]),
      );
      const { calculation } = await wrote(w, addWorkbook, {
        question: "What did it cost?",
        period: YEAR,
        capture: file,
        focus: null,
      });
      const t = value(
        await table(w, "line,amount\r\nfees,100\r\nfines,250\r\n", [column("line"), column("amount", "number")]),
      ).written;
      const cites = page(captured(w));
      const figure = { value: "7", sign: "+", precision: "exact" };
      const bind = (range: string, source: unknown) =>
        wrote(w, bindWorkbookInput, { calculation, sheet: "Model", range, source });
      const ranged = await bind("A1:A2", { table: t.key, range: "B2:B3" });
      const figured = await bind("A3", { figure, cites });
      const gone = await bind("B1", { table: t.key, range: "B1" });
      await wrote(w, unbindWorkbookInput, { calculation, binding: gone.id, reason: "The wrong cell." });
      const before = value(forCase(w, calculation));
      assert.equal(before.workbook?.recompute, null);
      await wrote(w, recomputeWorkbook, { calculation });
      const { workbook, inputs } = value(forCase(w, calculation));
      assert.deepEqual(workbook?.bindings, [
        {
          binding: ranged.id,
          sheet: "Model",
          range: "A1:A2",
          source: { input: t.key, range: "B2:B3", cites: null },
          agree: 1,
          differ: 1,
        },
        {
          binding: figured.id,
          sheet: "Model",
          range: "A3",
          source: { input: figured.id, range: null, cites },
          agree: 1,
          differ: 0,
        },
      ]);
      assert.deepEqual(
        inputs.map((one) => one.name),
        [t.key, figured.id],
      );
      assert.equal(workbook?.capture, file);
      assert.equal(workbook?.recompute?.outcome, "not_recomputed_here");
    },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "one not held, or resting on what the call may not see, is refused as one; and one whose input has changed is stale":
    async (s) => {
      const w = await world(s);
      const figure = { value: "1", sign: "+", precision: "exact" };
      const secret = await wrote(
        w,
        createCalculation,
        args([{ name: "one", ref: { figure, cites: page(captured(w, true)) } }], {
          kind: "difference",
          recipe: {
            method: "bio-calc/1",
            inputs: [{ name: "one", kind: "figure" }],
            steps: [{ as: "same", op: "round", of: "one", places: 0, mode: "half_even" }],
            output: "same",
          },
        }),
      );
      assert.equal(forCase(w, secret.id).ok, true);
      for (const id of [secret.id, "CALC-2026-9999", sha256("x")])
        refusedWith(forCase(w, id, w.ctx.bo), "calculation_unknown");
      refusedWith(calculationForCase(w.analysis, w.ctx.ann, null), "calculation_unknown");
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const fact = await payment(w, town, vendor);
      const paid = await wrote(
        w,
        createCalculation,
        args([{ name: "paid", ref: { moneyFacts: [fact] } }], { kind: "total" }),
      );
      const [facts] = value(forCase(w, paid.id)).inputs;
      assert.ok(facts !== undefined && "table" in facts);
      assert.equal(facts.table.rows[0]?.fact, fact);
      await wrote(w, withdrawFact, { fact, reason: "a duplicate" });
      refusedWith(forCase(w, paid.id), "calculation_stale");
    },
});
