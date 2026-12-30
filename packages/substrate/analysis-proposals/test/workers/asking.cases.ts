// A member asks for the assistant's work in analysis: from what they chose, where a run that does it could read that.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { addWorkbook } from "@civicsmith/substrate-analysis";
import { casesObject } from "@civicsmith/workers-test/cases";
import { analysisWorkStands, askForAnalysis, openAnalysisProposals } from "../../contract.ts";
import {
  act,
  capture,
  captured,
  column,
  entity,
  erring,
  looked,
  PROJECT_A,
  payment,
  refusedWith,
  spreadsheet,
  table,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./world.ts";

const CSV = "office,closed\r\nClerk,yes\r\nPorts,no\r\n";
const COLUMNS = [column("office"), column("closed")];
const documentOf = (w: World, address: string) => w.fakes.captures.get(address)?.document ?? null;
const recipe = (more: object = {}) => ({
  recipe: { question: "How many were closed?", tables: [], documents: [], facts: [], calculations: [], ...more },
});
const asks = (w: World, ask: unknown, project: string | null = null, ctx = w.ctx.ann) =>
  act(w, askForAnalysis, { project, ask }, ctx);
const workbook = async (w: World, restricted = false) => {
  const file = capture(w, erring(spreadsheet([{ name: "M", rows: [[{ text: "#N/A" }]] }])), restricted);
  const { calculation } = await wrote(w, addWorkbook, { capture: file, question: "q", period: YEAR, focus: null });
  return { calculation, document: documentOf(w, file) };
};

export const Cases = casesObject({
  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "only a member whose suggestions are on asks, and the request names what they chose, with its document": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const document = documentOf(w, t.capture as string);
    const types = { types: { table: t.key } };
    refusedWith(await asks(w, types), "suggestions_off");
    w.suggesting.add("ann");
    refusedWith(await asks(w, types, null, w.ctx.assistant), "assistant_fenced");
    const book = await workbook(w);
    const fact = await payment(w, await entity(w), await entity(w, "office", "Ports"));
    const own = captured(w);
    const lint = { calculation: book.calculation, kind: "error_value", sheet: "M", cell: "A1" };
    const chosen = recipe({ tables: [t.key], documents: [own], facts: [fact], calculations: [book.calculation] });
    const asked: readonly (readonly [object, object, string, string | null])[] = [
      [chosen, chosen, "analysis_recipe", PROJECT_A],
      [types, { types: { table: t.key, document } }, "analysis_table", null],
      [{ structure: { capture: t.capture } }, { structure: { capture: t.capture, document } }, "analysis_table", null],
      [{ lint }, { lint: { ...lint, document: book.document } }, "analysis_lint", null],
    ];
    for (const [ask, holds, kind, project] of asked) {
      const { request } = value(await asks(w, ask, project)).written;
      const { receiver, ...taken } = w.requests.at(-1) ?? assert.fail("it reached the member's route");
      assert.deepEqual(taken, { id: request, kind, ask: holds, subject: project });
      assert.equal(receiver, "propose_to_analysis");
    }
    const none = await looked(w, openAnalysisProposals, { request: null, after: null, limit: 9 });
    assert.deepEqual(none.items, [], "asking proposes nothing");
  },

  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "nothing is asked for from nothing, or from what isn't there or is held back": async (s) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS)).written;
    const book = await workbook(w);
    const waiting = captured(w);
    w.fakes.notInUse.add(waiting);
    const back = value(await table(w, "office\r\nClerk\r\n", [column("office")])).written;
    w.fakes.notInUse.add(documentOf(w, back.capture as string) ?? assert.fail("it came from a document"));
    const lint = { calculation: book.calculation, kind: "error_value", sheet: "M", cell: "A1" };
    for (const [ask, code] of [
      [recipe(), "nothing_chosen"],
      [recipe({ tables: Array.from({ length: 201 }, () => t.key) }), "too_many"],
      [recipe({ tables: [t.key], question: " " }), "text_malformed"],
      [recipe({ tables: [t.key], question: "Who answers 510-555-0123?" }), "phone_in_text"],
      [recipe({ tables: [sha256("x")] }), "table_unknown"],
      [recipe({ facts: [waiting] }), "input_unknown"],
      [recipe({ documents: [book.calculation] }), "input_unknown"],
      [recipe({ documents: [waiting] }), "document_not_in_use"],
      [{ types: { table: sha256("x") } }, "table_unknown"],
      [{ types: { table: back.key } }, "document_not_in_use"],
      [{ structure: { capture: sha256("x") } }, "capture_unknown"],
      [{ lint: { ...lint, calculation: "CALC-2026-9999" } }, "workbook_unknown"],
      [{ lint: { ...lint, sheet: "N" } }, "finding_unknown"],
      [{ lint: { ...lint, words: "It is so." } }, "arguments_malformed"],
      [{ ...recipe({ tables: [t.key] }), types: { table: t.key } }, "arguments_malformed"],
    ] as const)
      refusedWith(await asks(w, ask), code);
    refusedWith(await asks(w, { types: { table: t.key } }, "PRJ-2026-0009"), "project_unknown");
    assert.deepEqual(w.requests, []);
    const alone = await world(s, { route: false });
    alone.suggesting.add("ann");
    refusedWith(await asks(alone, { structure: { capture: capture(alone, CSV) } }), "route_absent");
  },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:2fvj3r — Expunging
  "what is limited to a project is asked for in that project alone, and must still stand as it is handed over": async (
    s,
  ) => {
    const w = await world(s);
    w.suggesting.add("ann");
    const t = value(await table(w, CSV, COLUMNS, { capture: capture(w, CSV, true) })).written;
    const book = await workbook(w, true);
    const limited = [
      recipe({ tables: [t.key] }),
      recipe({ documents: [captured(w, true)] }),
      { types: { table: t.key } },
      { structure: { capture: t.capture } },
      { lint: { calculation: book.calculation, kind: "error_value", sheet: "M", cell: "A1" } },
    ];
    for (const ask of limited) {
      refusedWith(await asks(w, ask), "out_of_reach");
      value(await asks(w, ask, PROJECT_A));
      const held = w.requests.at(-1)?.ask;
      const stands = (project: typeof PROJECT_A | null) => analysisWorkStands(w.proposals, w.ctx.ann, project, held);
      assert.deepEqual([await stands(PROJECT_A), await stands(null)], [true, false], JSON.stringify(ask));
    }
    const own = captured(w);
    value(await asks(w, recipe({ documents: [own] })));
    w.fakes.notInUse.add(own);
    assert.equal(await analysisWorkStands(w.proposals, w.ctx.ann, null, w.requests.at(-1)?.ask), false);
  },
});
