// What is newly cited here is asked of the record: whether each document is released for use; and what is held already is
// read and estimated over whatever becomes of its document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { declareTable, freezeSet, readTable, recordDraw, recordVisit, spotCheck } from "../../contract.ts";
import { act, capture, captured, column, looked, refusedWith, type World, world, wrote } from "./support.ts";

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
const items = (outcome: unknown) => (outcome as { readonly items?: readonly string[] }).items;

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "every act that cites a document refuses one not released for use, naming it, and takes it once released": async (
    s,
  ) => {
    const w = await world(s);
    const waiting = captured(w, false, "ann");
    const clear = captured(w, false, "ann");
    const csv = capture(w, CSV);
    const set = await wrote(w, freezeSet, { query: "all", ids: [clear], focus: null });
    const draw = await wrote(w, recordDraw, { set: set.key, n: 1, seed: "s", question: "Is it?", focus: null });
    const visit = (testimony: string, exhibits: readonly string[]) =>
      act(w, recordVisit, { draw: draw.key, item: clear, testimony, finding: "yes", exhibits, observedAt: null });
    const acts: Readonly<Record<string, readonly [string, () => Promise<unknown>]>> = {
      "a table's capture": [documentOf(w, csv), () => act(w, declareTable, tableOf(csv))],
      "a set's id": [waiting, () => act(w, freezeSet, { query: "q", ids: [clear, waiting], focus: null })],
      "a visit's testimony": [waiting, () => visit(waiting, [])],
      "a visit's exhibit": [waiting, () => visit(clear, [waiting])],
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

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "until the record can say whether documents are released, nothing captured is cited": async (s) => {
    const w = await world(s, { useReader: false });
    refusedWith(await act(w, declareTable, tableOf(capture(w, CSV))), "document_not_in_use");
    refusedWith(await act(w, freezeSet, { query: "q", ids: [captured(w)], focus: null }), "document_not_in_use");
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "what was held before a document's release was withdrawn is still read and estimated over": async (s) => {
    const w = await world(s);
    const document = captured(w, false, "ann");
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
    for (const one of [document, documentOf(w, csv)]) w.fakes.notInUse.add(one);
    assert.equal((await looked(w, readTable, { table: t.key, after: null, limit: 1 })).rows.items.length, 1);
    assert.equal((await looked(w, spotCheck, { draw: draw.key, confidence: null })).estimate.yes, 1);
  },
});
