// Which figures a result is told to be made from, and what is never told as a sum: those that a period asked for leaves
// out, those of a group, those of periods a member spoke for, and tables a later one passed.
import assert from "node:assert/strict";
import { sayWhetherSame, withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptCalculation,
  type Calculation,
  calculationForCase,
  createCalculation,
  exportCalculation,
  gradeFactsOf,
  proposeToAnalysis,
  suggestResolution,
} from "../../contract.ts";
import {
  act,
  column,
  entity,
  fireOnce,
  forgetFigures,
  issued,
  later,
  looked,
  payment,
  refusedWith,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
  ZONE,
} from "./support.ts";

const TERMS = { counts: "what was paid", population: null, definition: null, measuresOn: null };
const NAME = "paid";

const over = (unit: string, combining: string | null = "sum") => ({
  resolution: { by: "asked", over: unit === "fiscal_year" ? { unit, body: "*" } : { unit } },
  combining,
});

const args = (ref: unknown, figures: unknown, more: Record<string, unknown> = {}) => ({
  question: "What was paid?",
  terms: { ...TERMS, figures },
  period: YEAR,
  kind: "total",
  inputs: [{ name: NAME, ref }],
  recipe: null,
  threshold: null,
  methodNote: null,
  evidenceOf: [],
  focus: null,
  ...more,
});

/** Steps over the one input, in the later version of the grammar. */
const recipe = (steps: readonly { readonly as: string }[]) => ({
  method: "bio-calc/2",
  inputs: [{ name: NAME, kind: "table" }],
  steps,
  output: steps.at(-1)?.as,
});

/** A table of a period and an amount in each row, with what is said of it. */
const amounts = async (w: World, rows: readonly string[], resolution: unknown = null, name = "month") => {
  const role = name === "month" ? { role: "period" } : {};
  const columns = [column(name, "string", role), column("amount", "number"), column("k")];
  const said = { standing: null, resolution, sourceDate: null };
  return value(await table(w, `${name},amount,k\r\n${rows.join("\r\n")}\r\n`, columns, { said })).written.key;
};

const digits = ({ results }: Calculation) =>
  "figure" in results.value && "value" in results.value.figure ? results.value.figure.value : results.value;
/** Of the one input: how many counted, and the rows left out with why. */
const told = ({ results }: Calculation) => {
  const [figures] = results.figures ?? [];
  return [
    figures?.count,
    figures?.leftOut.listed.map(({ of, why }) => [of !== null && "row" in of ? of.row : of, why]),
  ];
};
const facts = (refused: unknown) =>
  (refused as { readonly facts?: readonly { readonly value?: unknown; readonly code?: string }[] }).facts?.map(
    ({ value: one, code }) => one ?? code,
  );

export const Cases = casesObject({
  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a sum of figures of which none counts is refused and names them, and is never zero": async (s) => {
    const w = await world(s);
    const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
    const of = (value: string, more: Record<string, unknown> = {}) => ({
      ...more,
      period: { period: { value, precision: "edtf", zone: ZONE }, fiscal: null },
    });
    const yearly = await payment(w, town, vendor, "$900.00", false, of("2025"));
    const last = await act(w, createCalculation, args({ moneyFacts: [yearly] }, over("month", "last")));
    refusedWith(last, "recipe_refused");
    assert.deepEqual(facts(last), ["nothing_counts", "total", NAME, yearly, "2025", "period_coarser"]);

    const adopted = await payment(w, town, vendor, "$800.00", false, of("2025-01", { phase: "adopted", stage: null }));
    const inputs = [
      { name: "adopted", ref: { moneyFacts: [adopted] } },
      { name: "actual", ref: { moneyFacts: [yearly] } },
    ];
    const compared = await act(
      w,
      createCalculation,
      args(null, over("month"), { kind: "budget_against_actuals", inputs }),
    );
    assert.deepEqual(facts(compared)?.slice(0, 4), ["nothing_counts", "actual_total", "actual", yearly]);
  },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "an adjustment of an adjustment goes with the amount that one adjusts, though the input doesn't name that one":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const paid = (amount: string, adjusts: string | null = null) =>
        payment(w, town, vendor, amount, false, { adjusts });
      const [early, late] = [await paid("$1,000.00"), await paid("$1,200.00")];
      await wrote(w, sayWhetherSame, { facts: [early, late], same: true, reason: "One invoice." });
      const second = await paid("$5.00", await paid("$50.00", early));
      const made = await wrote(w, createCalculation, args({ moneyFacts: [late, second] }, { named: [late] }));
      assert.deepEqual(
        made.results.figures?.[0]?.leftOut.listed.map(({ of, why }) => [of, why]),
        [
          [{ fact: early }, "other_state"],
          [{ fact: second }, "adjusted_left_out"],
        ],
      );
    },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "an adjustment that two sources give alike counts with whichever of their amounts does, named or not": async (s) => {
    const w = await world(s);
    const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
    const paid = (amount: string, adjusts: string | null = null) =>
      payment(w, town, vendor, amount, false, { adjusts });
    const [early, late] = [await paid("$1,000.00"), await paid("$1,200.00")];
    await wrote(w, sayWhetherSame, { facts: [early, late], same: true, reason: "One invoice." });
    const [ofEarly, ofLate] = [await paid("$50.00", early), await paid("$50.00", late)];
    await wrote(w, sayWhetherSame, { facts: [ofEarly, ofLate], same: true, reason: "One credit." });
    const further = await paid("$5.00", ofEarly);
    const sumOf = async (moneyFacts: readonly string[]) =>
      digits(await wrote(w, createCalculation, args({ moneyFacts }, { named: [late] })));
    assert.equal(await sumOf([late, ofEarly]), "1250.00");
    assert.equal(await sumOf([late, further]), "1205.00");
    assert.equal(await sumOf([early, late, ofEarly, ofLate, further]), "1255.00");
    // Of two amounts of one adjustment, the one that goes with what was chosen counts, with nothing more to choose.
    const [more, less] = [await paid("$70.00", early), await paid("$80.00", late)];
    await wrote(w, sayWhetherSame, { facts: [more, less], same: true, reason: "One fee." });
    assert.equal(await sumOf([late, more, less]), "1280.00");
  },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "an adjustment of a withdrawn amount counts while another source gives that amount, and else doesn't": async (s) => {
    const w = await world(s);
    const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
    const paid = (amount: string, adjusts: string | null = null) =>
      payment(w, town, vendor, amount, false, { adjusts });
    const [read, again] = [await paid("$1,000.00"), await paid("$1,000.00")];
    await wrote(w, sayWhetherSame, { facts: [read, again], same: true, reason: "One invoice." });
    const change = await paid("$50.00", read);
    const sumOf = async (moneyFacts: readonly string[]) =>
      digits(await wrote(w, createCalculation, args({ moneyFacts }, {})));
    await wrote(w, withdrawFact, { fact: read, reason: "Its page was read badly." });
    assert.deepEqual([await sumOf([again, change]), await sumOf([change])], ["1050.00", "50.00"]);
    await wrote(w, withdrawFact, { fact: again, reason: "Its page was read badly." });
    const other = await paid("$7.00");
    assert.equal(await sumOf([other, change]), "7.00");
  },

  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  "an adjustment named with the withdrawn amount it adjusts waits for which of the amounts left counts, and goes by it":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const paid = (amount: string, adjusts: string | null = null) =>
        payment(w, town, vendor, amount, false, { adjusts });
      const [read, again, late] = [await paid("$1,000.00"), await paid("$1,000.00"), await paid("$1,200.00")];
      await wrote(w, sayWhetherSame, { facts: [read, again, late], same: true, reason: "One invoice." });
      const change = await paid("$50.00", read);
      await wrote(w, withdrawFact, { fact: read, reason: "Its page was read badly." });
      const made = (figures: unknown) => act(w, createCalculation, args({ moneyFacts: [read, change] }, figures));
      const waits = await made({});
      refusedWith(waits, "figures_wait");
      assert.deepEqual([facts(waits)?.[0], facts(waits)?.includes(late)], ["choice_needed", true]);
      const refused = await made({ named: [late] });
      refusedWith(refused, "recipe_refused");
      assert.deepEqual(facts(refused)?.slice(3), [change, "2025-03-01", "adjusted_left_out"]);
      const counts = await wrote(w, createCalculation, args({ moneyFacts: [read, change] }, { named: [again] }));
      assert.deepEqual([digits(counts), counts.results.figures?.[0]?.leftOut.count], ["50.00", 0]);
    },

  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  "an adjustment waits while the amount it adjusts, which the input doesn't name, may be one payment with one that it does":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const paid = (amount: string, adjusts: string | null = null) =>
        payment(w, town, vendor, amount, false, { adjusts });
      const [early, late] = [await paid("$1,000.00"), await paid("$1,200.00")];
      const change = await paid("$50.00", early);
      const given = args({ moneyFacts: [late, change] }, {});
      const waits = await act(w, createCalculation, given);
      refusedWith(waits, "figures_wait");
      const told = facts(waits) ?? [];
      assert.deepEqual(
        [told[0], [early, late, change].map((one) => told.includes(one))],
        ["one_or_two_unsaid", [true, true, false]],
      );
      await wrote(w, sayWhetherSame, { facts: [early, late], same: false, reason: "Two invoices." });
      assert.equal(digits(await wrote(w, createCalculation, given)), "1250.00");
    },

  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  "a period chosen that the answer doesn't rest on is refused, though an unused step combines over it": async (s) => {
    const w = await world(s);
    const key = await amounts(w, ["2025-01,2,a", "2025-02,9,a"]);
    const average = { op: "average", field: "amount", places: 2, mode: "half_even" };
    const monthly = { as: "monthly", op: "group", from: NAME, by: [], over: { unit: "year" }, measure: average };
    const counted = { as: "n", op: "count", from: NAME };
    const refused = await act(
      w,
      createCalculation,
      args({ table: key }, over("year", "average"), { recipe: recipe([monthly, counted]) }),
    );
    assert.deepEqual(facts(refused), ["resolution_differs"]);
  },

  // canon:rwz6hm — A coarser figure is never turned into finer ones
  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  "the rows of a group that a period leaves out are left out with it, and one a share sets aside isn't told as counted":
    async (s) => {
      const w = await world(s);
      const key = await amounts(w, ["2025-01,1,a", "2025-02,11,b", "2025,9,a"]);
      const grouped = await wrote(
        w,
        createCalculation,
        args({ table: key }, over("quarter"), {
          recipe: recipe([
            { as: "by", op: "group", from: NAME, by: ["month"], measure: { op: "sum", field: "amount" } },
            {
              as: "q",
              op: "group",
              from: "by",
              by: [],
              over: { unit: "quarter" },
              measure: { op: "sum", field: "sum" },
            },
            { as: "total", op: "sum", from: "q", field: "sum" },
          ] as never),
        }),
      );
      assert.deepEqual([digits(grouped), told(grouped)], ["12", [2, [[4, "period_coarser"]]]]);

      const mixed = await amounts(w, ["2025-01,1,b", "2025-01,2,b", "2025-01,,a", "2025-01,4,a", "2025-01,5,b"]);
      const shared = await wrote(
        w,
        createCalculation,
        args({ table: mixed }, null, {
          kind: "share",
          recipe: recipe([
            { as: "a", op: "select", from: NAME, where: [{ field: "k", test: "eq", value: "a" }] },
            { as: "share", op: "share", part: "a", whole: NAME, field: "amount" },
          ] as never),
        }),
      );
      const [figures] = shared.results.figures ?? [];
      assert.deepEqual(
        figures?.listed.map(({ of }) => of),
        [2, 3, 5, 6].map((row) => ({ row })),
      );
    },

  // canon:afjdth — Each dataset starts with its natural resolution, that of the data in the captured document
  // canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
  "a year that a member said is a fiscal one is combined and told as that one, and each row by its own period": async (
    s,
  ) => {
    const w = await world(s);
    const key = await amounts(w, ["2025,900,a"], { rows: { unit: "fiscal_year", body: "*" } });
    const suggested = await looked(w, suggestResolution, { inputs: [{ name: NAME, ref: { table: key } }] });
    assert.deepEqual(suggested.resolutions[0]?.over, { unit: "fiscal_year", body: "*" });
    const made = await wrote(w, createCalculation, args({ table: key }, over("fiscal_year")));
    const [figures] = made.results.figures ?? [];
    assert.deepEqual([digits(made), figures?.span], ["900", { from: "2025-04-01", to: "2026-03-31" }]);
    const [input] = value(calculationForCase(w.analysis, w.ctx.ann, made.id)).inputs;
    assert.deepEqual("table" in (input ?? {}) && (input as { table: { rows: unknown } }).table.rows, [
      { month: "2025", amount: "900", k: "a", "month (first and last day)": "2025-04-01/2026-03-31" },
    ]);
    await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
    const calendar = await act(w, createCalculation, args({ table: key }, over("year")));
    assert.deepEqual(facts(calendar)?.slice(-2), ["2025-04-01 to 2026-03-31", "period_crosses_edge"]);

    const whole = { whole: { start: "2025-01-01", end: "2025-12-31" } };
    const months = await amounts(w, ["2025-01,1,a", "2026-01,5,a"], whole);
    const within = { resolution: { by: "asked", over: { unit: "named", start: "2025-01-01", end: "2025-12-31" } } };
    const own = await wrote(w, createCalculation, args({ table: months }, { ...within, combining: "sum" }));
    const [each] = own.results.figures ?? [];
    assert.deepEqual(
      [each?.listed[0]?.period, each?.leftOut.listed[0]?.period],
      [{ written: "2025-01" }, { written: "2026-01" }],
    );
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a table chosen among states of the same is stale by a later one that wasn't among them, and by none of those that were":
    async (s) => {
      const w = await world(s);
      const valid = { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: ZONE };
      const states = async (csv: string, on: string) => {
        const more = { vintage: { key: "paid", valid: { valid } }, capture: await issued(w, csv, on) };
        return { table: value(await table(w, csv, [column("k")], more)).written.key };
      };
      const [first, second, third] = [
        await states("k\r\na\r\n", "2025-02-03"),
        await states("k\r\na\r\nb\r\n", "2025-03-03"),
        await states("k\r\na\r\nb\r\nc\r\n", "2025-04-03"),
      ];
      const among = async (refs: readonly unknown[]) => {
        const inputs = refs.map((ref, nth) => ({ name: `t${nth}`, ref }));
        const more = { kind: "count", inputs };
        return (await wrote(w, createCalculation, args(null, { states: { by: "latest" } }, more))).id;
      };
      const [passed, all] = [await among([first, second]), await among([first, second, third])];
      later(w, 61);
      await fireOnce(w);
      const status = (id: string) => value(gradeFactsOf(w.analysis, w.ctx.ann, id)).status;
      assert.deepEqual([status(passed), status(all)], ["stale", "unchecked"]);
    },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
  "a step's trace names the first hundred rows left out, and an exported spreadsheet says what was chosen and left out":
    async (s) => {
      const w = await world(s);
      const key = await amounts(w, ["2025-01,1,a", ...Array.from({ length: 101 }, () => "2025,5,a")]);
      const made = await wrote(w, createCalculation, args({ table: key }, over("month")));
      const [left] = made.results.trace.flatMap(({ leftOut }) => leftOut ?? []).slice(-1);
      assert.deepEqual([made.results.figures?.[0]?.leftOut.count, left?.row], [101, 100]);
      const { file } = await looked(w, exportCalculation, { calculation: made.id });
      const parts = atob(file);
      for (const words of ["asked", "month", "2025-01", "row 3", "left out: period coarser", "1 more"])
        assert.ok(parts.includes(`>${words}</t>`), words);
    },

  // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
  "a recipe proposed carries a longer period as a suggestion, never as one that somebody asked for": async (s) => {
    const w = await world(s);
    const key = await amounts(w, ["2025-01,1,a"]);
    const { question, kind, period, inputs } = args({ table: key }, null);
    const measure = { op: "sum", field: "amount" };
    const steps = [{ as: "y", op: "group", from: NAME, by: [], over: { unit: "year" }, measure }];
    const propose = (by: string) => {
      const figures = { resolution: { by, over: { unit: "year" } }, combining: "sum" };
      const proposed = { question, kind, period, inputs, terms: { ...TERMS, figures }, recipe: recipe(steps) };
      return act(w, proposeToAnalysis, { request: null, proposal: { recipe: proposed } }, w.ctx.assistant);
    };
    refusedWith(await propose("asked"), "arguments_malformed");
    assert.ok((await propose("accepted")).ok);
  },

  // canon:jfn9af — A result is keyed by recipe, inputs and method version together
  "a table's column named period has no role in a calculation made before figures were judged": async (s) => {
    const w = await world(s);
    const key = await amounts(w, ["2025-01,1,a"], null, "period");
    const made = await wrote(w, createCalculation, args({ table: key }, null));
    const roles = () => {
      const [input] = value(calculationForCase(w.analysis, w.ctx.ann, made.id)).inputs;
      return input !== undefined && "table" in input ? input.table.fields.map(({ role }) => role ?? null) : [];
    };
    const now = roles();
    forgetFigures(s);
    assert.deepEqual(
      [now, roles()],
      [
        ["period", null, null],
        [null, null, null],
      ],
    );
  },
});
