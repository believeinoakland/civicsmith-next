// A figure typed into a calculation with its passage is asked of that passage once, as it is entered: what was found is
// kept beside the calculation and told with it, no key turns on it, and what counts one that wasn't found says so.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AnalysisStart,
  addWorkbook,
  bindWorkbookInput,
  calculationForCase,
  calculationsOf,
  createCalculation,
  readCalculation,
  readWorkbook,
  unbindWorkbookInput,
} from "../../contract.ts";
import { capture, captured, forgetRead, looked, page, spreadsheet, value, world, wrote, YEAR } from "./support.ts";

const exact = (digits: string) => ({ value: digits, sign: "+", precision: "exact" }) as const;
/** What no passage has, as the reader below tells it: this number, and this year. */
const [LACKING, OTHER_YEAR] = ["9", "2024"];
const finds: AnalysisStart["figures"] = async (_ctx, _passage, { figure, period }) => ({
  amount: "value" in figure && figure.value !== LACKING,
  period: period.period?.value !== OTHER_YEAR,
});
const findsAll: AnalysisStart["figures"] = async () => ({ amount: true, period: true });

/** What a member read of a figure of permits for a year. */
const ofYear = (year: string) => ({
  measures: "permits given",
  period: { ...YEAR, value: year },
  standing: { standing: "undetermined" },
});
/** A figure typed in with its passage, and the year read there, where one was. */
const typed = (digits: string, document: string, year?: string) => ({
  ...{ figure: exact(digits), cites: page(document) },
  ...(year !== undefined && { says: ofYear(year) }),
});
/** A calculation that rounds one of its inputs, set beside a threshold where one is given. */
const rounds = (
  name: string,
  inputs: readonly { readonly name: string; readonly ref: object }[],
  {
    threshold = null,
    named = [],
    recipe = {},
  }: {
    readonly threshold?: object | null;
    readonly named?: readonly string[];
    readonly recipe?: { readonly inputs?: readonly object[]; readonly steps?: readonly object[] };
  } = {},
) => ({
  ...{ question: "How many?", period: YEAR, kind: "count", inputs, threshold },
  terms: { counts: "permits", population: null, definition: null, measuresOn: null, figures: { named } },
  recipe: {
    method: "bio-calc/1",
    inputs: [{ name, kind: "figure" }],
    steps: [{ as: "m", op: "round", of: name, places: 0, mode: "half_even" }],
    output: "m",
    ...recipe,
  },
  ...{ methodNote: null, evidenceOf: [], focus: null },
});

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what was found of an input and of a threshold's value is kept and told, moves no key, and marks whatever counts it":
    async (s) => {
      const w = await world(s);
      const [one, two] = [captured(w), captured(w)];
      const value_ = (digits: string) => ({ value: exact(digits), cites: page(two) });
      const given = rounds("n", [{ name: "n", ref: typed("1", one, OTHER_YEAR) }], { threshold: value_(LACKING) });
      // Until a case says otherwise the world's reader answers `null` of both, and a threshold is never asked its period.
      const untold = await wrote(w, createCalculation, given);
      const unknown = { n: { amount: null, period: null }, threshold: { amount: null } };
      assert.deepEqual([untold.inText, untold.countsUnfound], [unknown, undefined]);

      w.fakes.figures = finds;
      const told = await wrote(w, createCalculation, given);
      const inText = { n: { amount: true, period: false }, threshold: { amount: false } };
      assert.deepEqual([told.inText, told.countsUnfound], [inText, true]);
      // The bytes of a figure cited are its own with its passage (`fingerprintOf` of `bindInput`), and the key's are these.
      assert.deepEqual([told.resultKey, told.inputs], [untold.resultKey, untold.inputs]);
      assert.deepEqual(await looked(w, readCalculation, { calculation: told.id }), told);
      const carried = value(calculationForCase(w.analysis, w.ctx.ann, told.id)).calculation;
      assert.deepEqual([carried.inText, carried.countsUnfound], [inText, true]);
      // A list tells what was found, and not what it comes to.
      const { items } = await looked(w, calculationsOf, { focus: null, input: one, after: null, limit: 10 });
      assert.deepEqual(
        items.map((item) => [item.inText, item.countsUnfound]),
        [
          [inText, undefined],
          [unknown, undefined],
        ],
      );

      // Either alone marks it, and one beneath marks what takes it in; a figure given no period is told of its number alone.
      const marked = async (...args: Parameters<typeof rounds>) => {
        const made = await wrote(w, createCalculation, rounds(...args));
        return [made.inText, made.countsUnfound];
      };
      const found = { amount: true };
      assert.deepEqual(await marked("n", [{ name: "n", ref: typed("1", one) }], { threshold: value_("1") }), [
        { n: found, threshold: found },
        undefined,
      ]);
      assert.deepEqual(await marked("n", [{ name: "n", ref: typed("1", one) }], { threshold: value_(LACKING) }), [
        { n: found, threshold: { amount: false } },
        true,
      ]);
      assert.deepEqual(await marked("n", [{ name: "n", ref: typed("1", one, OTHER_YEAR) }]), [
        { n: { amount: true, period: false } },
        true,
      ]);
      assert.deepEqual(await marked("n", [{ name: "n", ref: { calculation: told.id } }]), [undefined, true]);

      // A limit that a figure was only set beside is no part of the figure that another takes from it (`outOf`).
      const inputs = [{ name: "n", ref: typed("1", one) }];
      const beneath = async (more: NonNullable<Parameters<typeof rounds>[2]>) => {
        const made = await wrote(w, createCalculation, rounds("n", inputs, { threshold: value_(LACKING), ...more }));
        const [, above] = await marked("n", [{ name: "n", ref: { calculation: made.id } }]);
        return [made.countsUnfound, above];
      };
      assert.deepEqual(await beneath({}), [true, undefined]);
      const overLimit = {
        inputs: ["n", "threshold"].map((name) => ({ name, kind: "figure" })),
        steps: [{ as: "m", op: "difference", a: "n", b: "threshold" }],
      };
      assert.deepEqual(await beneath({ recipe: overLimit }), [true, true]);

      // One made before anything was asked reads as one of which it can't be told, though its own year was given.
      forgetRead(s, "in_text");
      const before = await looked(w, readCalculation, { calculation: told.id });
      assert.deepEqual([before.inText, before.countsUnfound], [unknown, undefined]);
    },

  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a figure left out whole, another state of the same being counted, marks no result, though it says it wasn't found":
    async (s) => {
      const w = await world(s);
      w.fakes.figures = finds;
      const inputs = [
        { name: "n", ref: typed("1", captured(w), YEAR.value) },
        { name: "other", ref: typed(LACKING, captured(w), YEAR.value) },
      ];
      const inText = { n: { amount: true, period: true }, other: { amount: false, period: true } };
      const sound = await wrote(w, createCalculation, rounds("n", inputs, { named: ["n"] }));
      assert.deepEqual([sound.inText, sound.countsUnfound], [inText, undefined]);
      const unsound = await wrote(w, createCalculation, rounds("other", inputs, { named: ["other"] }));
      assert.deepEqual([unsound.inText, unsound.countsUnfound], [inText, true]);
    },

  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:ttgdfy — Binding, of a workbook
  "what was found of a figure that cells are tied to is told with the tie and with the calculation while it stands, and asked again of a new one":
    async (s) => {
      const w = await world(s);
      w.fakes.figures = finds;
      const book = capture(w, spreadsheet([{ name: "Model", rows: [[{ number: LACKING }]] }]));
      const question = { question: "What is it?", period: YEAR, focus: null };
      const { calculation } = await wrote(w, addWorkbook, { capture: book, ...question });
      const source = typed(LACKING, captured(w));
      const tie = () => wrote(w, bindWorkbookInput, { calculation, sheet: "Model", range: "A1", source });
      const tied = async () => {
        const { inText, countsUnfound } = await looked(w, readCalculation, { calculation });
        return [inText, countsUnfound];
      };
      const ties = async () => (await looked(w, readWorkbook, { calculation })).bindings.map(({ inText }) => inText);
      assert.deepEqual(await tied(), [undefined, undefined], "tied to nothing");

      const first = await tie();
      assert.deepEqual(first.inText, { amount: false });
      assert.deepEqual([await ties(), await tied()], [[{ amount: false }], [{ [first.id]: { amount: false } }, true]]);
      const carried = value(calculationForCase(w.analysis, w.ctx.ann, calculation));
      assert.deepEqual(
        [carried.inputs.map(({ name }) => carried.calculation.inText?.[name]), carried.calculation.countsUnfound],
        [[{ amount: false }], true],
      );

      await wrote(w, unbindWorkbookInput, { calculation, binding: first.id, reason: "The wrong passage." });
      assert.deepEqual([await ties(), await tied()], [[{ amount: false }], [undefined, undefined]]);
      w.fakes.figures = findsAll;
      const second = await tie();
      assert.deepEqual(
        [await ties(), await tied()],
        [
          [{ amount: false }, { amount: true }],
          [{ [second.id]: { amount: true } }, undefined],
        ],
      );
      forgetRead(s, "in_text");
      assert.deepEqual(
        [await ties(), (await tied())[0]],
        [[{ amount: null }, { amount: null }], { [second.id]: { amount: null } }],
      );
    },
});
