// What analysis newly cites is asked of the record: each document's release for use, and whether it holds the passage;
// and what is held already is read, accepted and exported whatever becomes of its document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptAnalysisProposal,
  acceptCalculation,
  addWorkbook,
  bindWorkbookInput,
  createCalculation,
  declareTable,
  exportCalculation,
  freezeSet,
  openAnalysisProposals,
  proposeToAnalysis,
  readCalculation,
  readTable,
  readWorkbook,
  recordDraw,
  recordVisit,
  spotCheck,
  trialEvaluation,
} from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  looked,
  page,
  refusedWith,
  requestId,
  spreadsheet,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const TERMS = { counts: "requests closed", population: null, definition: null, measuresOn: null };
const ONE = { value: "1", sign: "+", precision: "exact" };
const RECIPE = {
  method: "bio-calc/1",
  inputs: [{ name: "n", kind: "figure" }],
  steps: [{ as: "m", op: "round", of: "n", places: 0, mode: "half_even" }],
  output: "m",
};

/** What a trial takes, over a figure read from one document set against a threshold read from another. */
const asked = (figure: string, threshold: string | null = null) => ({
  question: "How many?",
  terms: TERMS,
  period: YEAR,
  kind: "count",
  inputs: [{ name: "n", ref: { figure: ONE, cites: page(figure) } }],
  recipe: RECIPE,
  threshold: threshold === null ? null : { value: ONE, cites: page(threshold, 1) },
});
const created = (figure: string, threshold: string | null = null) => ({
  ...asked(figure, threshold),
  methodNote: null,
  evidenceOf: [],
  focus: null,
});

const CSV = "office,closed\r\nClerk,yes\r\n";
const tableOf = (address: string) => ({
  capture: address,
  extent: { whole: "file" },
  columns: [column("office"), column("closed")],
  header: ["office", "closed"],
  vintage: null,
  focus: null,
});

const documentOf = (w: World, address: string) => w.fakes.captures.get(address)?.document as string;
const extent = (n: number) => JSON.stringify(page("any", n).extent);
const items = (outcome: unknown) => (outcome as { readonly items?: readonly string[] }).items;

/** A spreadsheet with one constant to bind, held as a workbook. */
async function workbook(w: World) {
  const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
  const address = capture(w, bytes);
  const add = () => act(w, addWorkbook, { capture: address, question: "What is it?", period: YEAR, focus: null });
  return { address, add };
}

const binding = (calculation: string, document: string) => ({
  calculation,
  sheet: "Model",
  range: "A1",
  source: { figure: ONE, cites: page(document) },
});

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "every act that cites a document refuses one not released for use, naming it, and takes it once released": async (
    s,
  ) => {
    const w = await world(s);
    w.fakes.suggesting.add("ann");
    const waiting = captured(w, false, "ann");
    const clear = captured(w, false, "ann");
    const csv = capture(w, CSV);
    const book = await workbook(w);
    const held = value(await book.add()).written.calculation;
    const set = await wrote(w, freezeSet, { query: "all", ids: [clear], focus: null });
    const draw = await wrote(w, recordDraw, { set: set.key, n: 1, seed: "s", question: "Is it?", focus: null });
    const visit = (testimony: string, exhibits: readonly string[]) =>
      act(w, recordVisit, { draw: draw.key, item: clear, testimony, finding: "yes", exhibits, observedAt: null });
    const structure = { structure: { capture: csv, extent: { whole: "file" }, header: ["office", "closed"] } };
    const acts: Readonly<Record<string, readonly [string, () => Promise<unknown>]>> = {
      "an input's figure": [waiting, () => act(w, createCalculation, created(waiting))],
      "a threshold's value": [waiting, () => act(w, createCalculation, created(clear, waiting))],
      "a trial": [waiting, () => act(w, trialEvaluation, asked(waiting))],
      "a table's capture": [documentOf(w, csv), () => act(w, declareTable, tableOf(csv))],
      "a workbook's capture": [documentOf(w, book.address), book.add],
      "a workbook's bound figure": [waiting, () => act(w, bindWorkbookInput, binding(held, waiting))],
      "a set's id": [waiting, () => act(w, freezeSet, { query: "q", ids: [clear, waiting], focus: null })],
      "a visit's testimony": [waiting, () => visit(waiting, [])],
      "a visit's exhibit": [waiting, () => visit(clear, [waiting])],
      "a proposed table's capture": [
        documentOf(w, csv),
        () => act(w, proposeToAnalysis, { request: requestId(1), proposal: structure }, w.ctx.assistant),
      ],
    };
    for (const [what, [document, run]] of Object.entries(acts)) {
      w.fakes.notInUse.add(document);
      const refused = (await run()) as Parameters<typeof refusedWith>[0];
      refusedWith(refused, "document_not_in_use", what);
      assert.deepEqual(items(refused), [document], what);
      assert.equal((refused as { readonly heldFor?: string }).heldFor, "no_verdict", what);
      w.fakes.notInUse.clear();
      const taken = (await run()) as { readonly ok: boolean };
      assert.equal(taken.ok, true, what);
    }
    // Of several, no reason is said, since nothing would say whose it is.
    for (const one of [waiting, clear]) w.fakes.notInUse.add(one);
    assert.deepEqual(await act(w, freezeSet, { query: "q", ids: [clear, waiting], focus: null }), {
      ok: false,
      code: "document_not_in_use",
      items: [waiting, clear],
    });
  },

  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a passage of a document nothing can be cited from yet is refused, saying so": async (s) => {
    const w = await world(s);
    const document = captured(w);
    w.fakes.notCitable.add(document);
    assert.deepEqual(await act(w, createCalculation, created(document)), {
      ok: false,
      code: "document_not_in_use",
      items: [document],
      heldFor: "not_citable_yet",
    });
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until the record can say whether documents are released, or judge a passage, nothing captured is cited": async (
    s,
  ) => {
    const w = await world(s, { useReader: false });
    refusedWith(await act(w, createCalculation, created(captured(w))), "document_not_in_use");
    refusedWith(await act(w, declareTable, tableOf(capture(w, CSV))), "document_not_in_use");
    const unread = await world(s, { passageReader: false });
    refusedWith(await act(unread, createCalculation, created(captured(unread))), "passages_unreadable");
    refusedWith(await act(unread, trialEvaluation, asked(captured(unread))), "passages_unreadable");
    // A table is read whole, so it cites no passage to judge.
    const { key } = value(await act(unread, declareTable, tableOf(capture(unread, CSV)))).written;
    const { calculation } = value(await (await workbook(unread)).add()).written;
    refusedWith(await act(unread, bindWorkbookInput, binding(calculation, captured(unread))), "passages_unreadable");
    unread.fakes.suggesting.add("ann");
    const recipe = { question: "How many?", kind: "count", terms: TERMS, period: YEAR, recipe: RECIPE };
    const proposed = { ...recipe, inputs: [{ name: "n", ref: { table: key } }] };
    const { proposal } = await looked(unread, proposeToAnalysis, {
      request: requestId(1),
      proposal: { recipe: proposed },
    });
    const content = { recipe: { ...recipe, inputs: asked(captured(unread)).inputs } };
    refusedWith(
      await act(unread, acceptAnalysisProposal, {
        proposal,
        taken: { uptake: "edited", content },
        reason: "It is so.",
      }),
      "passages_unreadable",
    );
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a passage its document does not hold is refused, naming the document and what the passage is outside": async (s) => {
    const w = await world(s);
    const [figure, threshold] = [captured(w), captured(w)];
    const outside = { code: "extent_outside", field: "page", value: 1, figure: 1 };
    const refused = { ok: false, code: "passage_unknown", items: [threshold], outside };
    w.fakes.missingPassages.add(extent(1));
    assert.deepEqual(await act(w, createCalculation, created(figure, threshold)), refused);
    assert.deepEqual(await act(w, trialEvaluation, asked(figure, threshold)), refused);
    const { calculation } = value(await (await workbook(w)).add()).written;
    const source = { figure: ONE, cites: page(threshold, 1) };
    assert.deepEqual(await act(w, bindWorkbookInput, { ...binding(calculation, threshold), source }), refused);
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a passage the record cannot place is admitted and said to be so, on the trial, the calculation and the binding":
    async (s) => {
      const w = await world(s);
      const [figure, threshold] = [captured(w), captured(w)];
      const unsettled = (passage: unknown) => ({
        passage,
        within: "undetermined",
        level: "page_count",
        why: "not_held",
      });
      w.fakes.untoldPassages.add(extent(1));
      const made = await wrote(w, createCalculation, created(figure, threshold));
      assert.deepEqual(made.passagesUndetermined, [unsettled(page(threshold, 1))]);
      assert.deepEqual(
        (await looked(w, trialEvaluation, asked(figure, threshold))).passagesUndetermined,
        made.passagesUndetermined,
      );
      w.fakes.untoldPassages.clear();
      // What was said of it when it was cited is kept; a calculation whose passages were all placed says nothing.
      assert.deepEqual(await looked(w, readCalculation, { calculation: made.id }), made);
      assert.deepEqual((await wrote(w, createCalculation, created(figure))).passagesUndetermined, []);
      const calculation = value(await (await workbook(w)).add()).written.calculation;
      w.fakes.untoldPassages.add(extent(0));
      const bound = await wrote(w, bindWorkbookInput, binding(calculation, figure));
      assert.deepEqual(bound.passagesUndetermined, [unsettled(page(figure))]);
      assert.deepEqual((await looked(w, readWorkbook, { calculation })).bindings, [bound]);
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "what was held before a document's release was withdrawn is still read, accepted, exported and estimated over":
    async (s) => {
      const w = await world(s);
      w.fakes.suggesting.add("ann");
      const document = captured(w, false, "ann");
      const made = await wrote(w, createCalculation, created(document));
      const csv = capture(w, CSV);
      const t = await wrote(w, declareTable, tableOf(csv));
      const set = await wrote(w, freezeSet, { query: "all", ids: [document], focus: null });
      const draw = await wrote(w, recordDraw, { set: set.key, n: 1, seed: "s", question: "Is it?", focus: null });
      const seen = {
        draw: draw.key,
        item: document,
        testimony: document,
        finding: "yes",
        exhibits: [],
        observedAt: null,
      };
      await wrote(w, recordVisit, seen);
      const structure = { structure: { capture: csv, extent: { whole: "file" }, header: ["office", "closed"] } };
      const { proposal } = await looked(w, proposeToAnalysis, { request: requestId(1), proposal: structure });
      for (const one of [document, documentOf(w, csv)]) w.fakes.notInUse.add(one);
      assert.equal((await looked(w, readCalculation, { calculation: made.id })).id, made.id);
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
      await looked(w, exportCalculation, { calculation: made.id });
      assert.equal((await looked(w, readTable, { table: t.key, after: null, limit: 1 })).rows.items.length, 1);
      assert.equal((await looked(w, spotCheck, { draw: draw.key, confidence: null })).estimate.yes, 1);
      // An open proposal is still read; taking it up would cite the capture anew.
      const open = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 10 });
      assert.deepEqual(
        open.items.map((one) => one.id),
        [proposal],
      );
      refusedWith(
        await act(w, acceptAnalysisProposal, { proposal, taken: { uptake: "as_proposed" }, reason: "It is so." }),
        "document_not_in_use",
      );
    },
});
