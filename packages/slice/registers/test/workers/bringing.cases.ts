// Bringing a register in: what a plan says, what an import keeps, and what a later reading makes of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { importReadings, readingRows, registers } from "../../contract.ts";
import {
  brought,
  cellsOf,
  FILINGS,
  filed,
  listing,
  paged,
  plan,
  search,
  serve_,
  THREE,
  TIPS,
  WEEK,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a register is planned, brought in whole, and its rows are read by the whole team": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const planned = await plan(w, { project: TIPS });
    assert.deepEqual(
      [planned.adds, planned.changes, planned.holds].map((one) => [one.figure, "how" in one && one.how]),
      [
        [3, "counted"],
        [0, "counted"],
        [0, "counted"],
      ],
    );
    assert.deepEqual(planned.leftOut, [{ heading: "phone", why: "phone" }]);
    assert.deepEqual(planned.watched, { watched: true, every: "weekly", asks: planned.asks });
    const made = await brought(w, { project: TIPS });
    assert.equal(made.last.cut, null);
    assert.equal(made.last.doing, "done");
    assert.deepEqual(made.last.rows, {
      added: 3,
      changed: 0,
      gone: 0,
      notFound: 0,
      held: 0,
      undetermined: 0,
      passedOver: 0,
    });
    const rows = await search(w, {}, {}, "cy");
    assert.deepEqual(cellsOf(rows, "last"), ["Roe", "Poe", "Róe"]);
    const [known] = (await w.done("cy", registers, { which: "held", ...paged })).items;
    assert.deepEqual([known?.register, known?.held?.rows], [FILINGS, 3]);
  },

  "a later reading keeps what is new or otherwise, marks what is gone, and stores nothing again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const made = await brought(w, { project: TIPS });
    const [one, two] = THREE;
    if (one === undefined || two === undefined) return;
    serve_(w, filed(one, { ...two, amount: "900" }, { id: 4, last: "Loe", amount: "5" }), '"2"');
    await w.pass(WEEK + 60_000);
    const { items } = await w.done("ann", importReadings, { import: made.import, ...paged });
    const last = items[0];
    assert.deepEqual([items.length, last?.because, last?.doing], [2, "watched", "done"]);
    assert.deepEqual([last?.rows.added, last?.rows.changed, last?.rows.gone, last?.rows.held], [1, 1, 1, 1]);
    const read = async (which: "added" | "changed" | "gone") =>
      (await w.done("ann", readingRows, { import: made.import, reading: String(last?.reading), which, ...paged }))
        .items;
    const other = { import: made.import, reading: "none", which: "added", ...paged } as const;
    assert.equal(await w.refused("ann", readingRows, other), "reading_unknown");
    const nowhere = { ...other, reading: String(last?.reading), after: "x" };
    assert.equal(await w.refused("ann", readingRows, nowhere), "position_malformed");
    const [changed] = await read("changed");
    assert.deepEqual(
      [changed?.row.versions, changed?.before?.cells[5]?.written, changed?.row.latest.cells[5]?.written],
      [2, "1,000", "900"],
    );
    const [gone] = await read("gone");
    assert.deepEqual([gone?.row.standing.standing, gone?.row.latest.cells[2]?.written], ["gone", "Róe"]);
    assert.deepEqual(
      (await read("added")).map(({ row }) => row.latest.cells[2]?.written),
      ["Loe"],
    );
    assert.deepEqual(cellsOf(await search(w, {}, { standing: true }), "last").sort(), ["Loe", "Poe", "Roe"]);
  },
});
