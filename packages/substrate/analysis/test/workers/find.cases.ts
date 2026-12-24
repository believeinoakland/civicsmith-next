// What analysis answers to a search, through the registry that judges each answer.
import assert from "node:assert/strict";
import { countIn, dimensions, type FindAsk, findIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ANALYSIS_PACKAGE,
  acceptCalculation,
  addWorkbook,
  bindWorkbookInput,
  createCalculation,
  unbindWorkbookInput,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  entity,
  later,
  PROJECT_A,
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
  ZONE,
} from "./support.ts";

const OWNER = ANALYSIS_PACKAGE.name;
const CSV = "office,closed\r\nClerk,yes\r\nPorts,no\r\n";
const COLUMNS = [column("office"), column("closed")];
const figure = (value: string) => ({ value, sign: "+", precision: "exact" });

const args = (inputs: readonly unknown[], over: Record<string, unknown> = {}) => ({
  question: "How many requests were closed?",
  terms: { counts: "requests closed within the year", population: null, definition: null, measuresOn: null },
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

const ask = (over: Partial<FindAsk> = {}): FindAsk => ({
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [],
  on: null,
  order: null,
  after: null,
  limit: 50,
  ...over,
});
const word = (text: string) => ({ op: "term", text, prefix: false }) as const;
const found = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) =>
  value(findIn(w.reader, ctx, OWNER, ask(over)));
const ids = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) =>
  found(w, over, ctx).items.map((one) => one.record as string);
const count = (w: World, over: Partial<FindAsk> = {}, ctx = w.ctx.ann) => {
  const { order: _o, after: _a, limit: _l, ...asked } = ask(over);
  return value(countIn(w.reader, ctx, OWNER, asked));
};
const where = (name: string, is: string, value: string) => ({ fields: [{ field: name, is, value } as never] });

/** A total over a payment of the town's to the vendor, with its fact. */
async function paid(w: World, over: Record<string, unknown> = {}) {
  const town = await entity(w, "body", "Town of Ellery");
  const vendor = await entity(w, "institution", "Acme Paving");
  const fact = await payment(w, town, vendor);
  const inputs = [{ name: "paid", ref: { moneyFacts: [fact] } }];
  const made = await wrote(
    w,
    createCalculation,
    args(inputs, { kind: "total", question: "What was Acme paid?", ...over }),
  );
  return { town, vendor, made };
}

export const Cases = casesObject({
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "a calculation is found by its words, and answered with its value, its grades, whom it concerns and what it rests on":
    async (s) => {
      const w = await world(s);
      const { town, vendor, made } = await paid(w, { methodNote: "Summed from the warrants." });
      const address = capture(w, CSV);
      const t = value(await table(w, CSV, COLUMNS, { capture: address })).written;
      const goal = captured(w);
      const counted = await wrote(
        w,
        createCalculation,
        args([{ name: "requests", ref: { table: t.key } }], {
          threshold: { value: figure("5"), cites: page(goal, 2) },
        }),
      );
      assert.deepEqual(ids(w, { terms: word("acme") }), [made.id]);
      assert.deepEqual(ids(w, { terms: word("warrants") }), [made.id]);
      assert.deepEqual(ids(w, { terms: word("requests") }), [counted.id, made.id].sort());
      assert.deepEqual(ids(w, { entities: [vendor as never] }), [made.id]);
      const document = w.fakes.captures.get(address)?.document as string;
      assert.deepEqual(ids(w, { documents: [document as never] }), [counted.id]);
      assert.deepEqual(ids(w, { documents: [goal as never] }), [counted.id]);
      const [one] = found(w, { terms: word("acme") }).items;
      assert.deepEqual(Object.fromEntries((one?.shown ?? []).map(({ part, value }) => [part, value])), {
        question: "What was Acme paid?",
        counts: "requests closed within the year",
        method_note: "Summed from the warrants.",
        value: "1000.00",
        currency: "USD",
        engine: "recipe",
        kind: "total",
        status: "unchecked",
        grade: made.grade.grade.letter,
        parties: made.grade.parties?.letter,
        made: made.at,
      });
      assert.deepEqual([...(one?.concerns ?? [])].sort(), [town, vendor].sort());
      assert.equal(one?.cites.length, 1);
      assert.deepEqual(one?.grounds.grade, made.grade.grade);
      assert.deepEqual(one?.valid, { valid: { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: ZONE } });
      const listed = dimensions(w.reader).find((entry) => entry.owner === OWNER);
      assert.deepEqual([listed?.recordTypes, listed?.find?.recordedAt], [["calculation"], true]);
    },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a calculation out of a caller's sight, or made in a project fenced from them, is neither found nor counted": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const open = await wrote(w, createCalculation, args([{ name: "n", ref: { table: t.key } }]));
    const bo = () => [found(w, { limit: 1 }, w.ctx.bo), count(w, {}, w.ctx.bo)];
    const before = bo();
    const hidden = captured(w, true);
    const secret = await wrote(
      w,
      createCalculation,
      args([{ name: "n", ref: { figure: figure("3"), cites: page(hidden) } }], {
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "n", kind: "figure" }],
          steps: [{ as: "m", op: "round", of: "n", places: 0, mode: "half_even" }],
          output: "m",
        },
      }),
    );
    const fenced = await wrote(
      w,
      createCalculation,
      args([{ name: "m", ref: { table: t.key } }], { focus: PROJECT_A }),
    );
    assert.deepEqual(bo(), before);
    assert.deepEqual(ids(w), [open.id, secret.id, fenced.id].sort());
    assert.deepEqual([count(w).n, count(w, {}, w.ctx.bo).n], [3, 1]);
    const at = { document: hidden as never, extents: [page(hidden).extent] as never, limit: 10 };
    assert.deepEqual(value(recordedAtIn(w.reader, w.ctx.bo, OWNER, at)), { items: [], bounded: false });
    assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, at)).items.length, 1);
    w.fakes.discoverable.add(PROJECT_A);
    assert.deepEqual(ids(w, {}, w.ctx.bo), [open.id, fenced.id].sort());
  },

  // canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "calculations are found and ordered by their fields, one whose grade is undetermined marked so and counted apart":
    async (s) => {
      const w = await world(s);
      const { made } = await paid(w);
      later(w, 24 * 60);
      const book = capture(
        w,
        spreadsheet([{ name: "Model", rows: [[{ number: "1" }, { formula: "A1*2", cached: null }]] }]),
      );
      const added = { capture: book, question: "What does it total?", period: YEAR, focus: null };
      const { calculation } = await wrote(w, addWorkbook, added);
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
      assert.deepEqual(ids(w, where("engine", "=", "workbook")), [calculation]);
      assert.deepEqual(ids(w, where("kind", "=", "total")), [made.id]);
      assert.deepEqual(ids(w, where("status", "=", "agrees")), [made.id]);
      assert.deepEqual(ids(w, { fields: [{ field: "accepted", is: "present" }] }), [made.id]);
      assert.deepEqual(ids(w, { ...where("made", "=", made.at.slice(0, 10)) }), [made.id]);
      const letter = made.grade.grade.letter as string;
      const graded = found(w, where("grade", "=", letter)).items;
      assert.deepEqual(
        graded.map((one) => [one.record as string, one.undetermined]).sort(),
        [
          [made.id, []],
          [calculation, ["grade"]],
        ].sort(),
      );
      assert.deepEqual(count(w, where("grade", "=", letter)), { n: 1, undetermined: 1, bounded: false });
      assert.deepEqual(ids(w, where("grade", "=", "undetermined")), [calculation]);
      // A workbook names no party, which is not one undetermined.
      assert.deepEqual(ids(w, { fields: [{ field: "parties", is: "present" }] }), [made.id]);
      const order = (field: string, descending: boolean) => ids(w, { order: { field, descending } });
      assert.deepEqual(
        [order("made", false), order("made", true)],
        [
          [made.id, calculation],
          [calculation, made.id],
        ],
      );
      assert.deepEqual([order("grade", false)[1], order("grade", true)[1]], [calculation, calculation]);
      const first = found(w, { order: { field: "made", descending: true }, limit: 1 });
      const second = found(w, { order: { field: "made", descending: true }, limit: 1, after: first.next });
      assert.deepEqual([second.items[0]?.record, second.next], [made.id, null]);
      refusedWith(findIn(w.reader, w.ctx.ann, OWNER, ask({ after: "x" as never })), "position_malformed");
    },

  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "a calculation is found on the days its period covers, undetermined only where an end it leaves open could settle it":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const over = (period: unknown) =>
        wrote(w, createCalculation, args([{ name: "n", ref: { table: t.key } }], { period }));
      const year = await over(YEAR);
      const onward = await over({ value: "2024-06-01/..", precision: "edtf", zone: ZONE });
      const on = (from: string, to: string) =>
        Object.fromEntries(found(w, { on: { from, to } }).items.map((one) => [one.record, one.undeterminedAt]));
      assert.deepEqual(on("2025-12-31", "2026-01-31"), { [year.id]: false, [onward.id]: true });
      assert.deepEqual(on("2024-05-01", "2024-06-01"), { [onward.id]: false });
      assert.deepEqual(on("2024-01-01", "2024-05-31"), {});
    },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "the calculations citing a passage are answered with who cited it: an input's, a threshold's and a workbook's binding's":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const doc = captured(w);
      const requests = { name: "requests", ref: { table: t.key } };
      const input = await wrote(
        w,
        createCalculation,
        args([requests, { name: "goal", ref: { figure: figure("3"), cites: page(doc, 1) } }], { kind: "difference" }),
      );
      const threshold = await wrote(
        w,
        createCalculation,
        args([requests], { threshold: { value: figure("5"), cites: page(doc, 2) } }),
      );
      const book = capture(w, spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]));
      const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
      const source = { figure: figure("1"), cites: page(doc, 3) };
      value(await act(w, bindWorkbookInput, { calculation, sheet: "Model", range: "A1", source }, w.ctx.bo));
      const at = (extents: readonly unknown[], limit = 10) =>
        value(recordedAtIn(w.reader, w.ctx.ann, OWNER, { document: doc as never, extents: extents as never, limit }));
      const by = (n: number) => at([page(doc, n).extent]).items.map((one) => [one.record, one.recordedBy]);
      assert.deepEqual(
        [by(1), by(2), by(3), by(4)],
        [[[input.id, "ann"]], [[threshold.id, "ann"]], [[calculation, "bo"]], []],
      );
      const whole = { kind: "document", ref: "the whole document" };
      assert.deepEqual([at([whole]).items.length, at([whole], 2).items.length, at([whole], 2).bounded], [3, 2, true]);
    },

  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "a workbook's grounds name what its standing bindings rest on, and no longer what a withdrawn one did": async (s) => {
    const w = await world(s);
    const [first, second] = [captured(w), captured(w)];
    const book = capture(w, spreadsheet([{ name: "Model", rows: [[{ number: "1" }, { number: "2" }]] }]));
    const { calculation } = await wrote(w, addWorkbook, { capture: book, question: "q", period: YEAR, focus: null });
    const bind = (range: string, document: string) =>
      wrote(w, bindWorkbookInput, {
        calculation,
        sheet: "Model",
        range,
        source: { figure: figure("1"), cites: page(document) },
      });
    const withdrawn = await bind("A1", first);
    await bind("B1", second);
    const grounds = () => found(w).items[0]?.grounds.basis.cites;
    assert.deepEqual(grounds(), [first, second].sort());
    await wrote(w, unbindWorkbookInput, { calculation, binding: withdrawn.id, reason: "the wrong page" });
    assert.deepEqual(grounds(), [second]);
    assert.deepEqual(ids(w, { documents: [first as never] }), []);
  },

  // canon:13fwm1 — The tally is bounded and publishes its bound
  // canon:m3nb22 — A count is a disclosure
  "one look goes through 1,000 calculations the caller may see, says where it was cut, and is taken up from there":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const make = async (over: Record<string, unknown> = {}) =>
        (await wrote(w, createCalculation, args([{ name: "n", ref: { table: t.key } }], over))).id as string;
      const all: string[] = [];
      for (let i = 0; i < 1000; i++) all.push(await make());
      all.push(await make({ focus: PROJECT_A }));
      // Bo may see 1,000, so nothing he may see was left; what he may not see is no reason to say otherwise.
      assert.deepEqual(count(w, {}, w.ctx.bo), { n: 1000, undetermined: 0, bounded: false });
      assert.deepEqual(count(w), { n: 1000, undetermined: 0, bounded: true });
      const last = [...all].sort().at(-1) as string;
      const first = found(w, { terms: word("nowhere") });
      assert.deepEqual([first.items, first.scanned, first.next === null], [[], "bounded", false]);
      const rest = found(w, { after: first.next });
      assert.deepEqual([rest.items.map((one) => one.record), rest.next], [[last], null]);
      assert.equal(found(w, { order: { field: "made", descending: false } }).scanned, "bounded");
    },
});
