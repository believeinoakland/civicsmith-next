// A reading that a member stops while a run works on it: nothing of what it had set aside is left, and what it had filed
// is told of.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { importRegister, stopReading } from "../../contract.ts";
import {
  brought,
  cellsOf,
  DAY,
  filed,
  importOf,
  listing,
  plan,
  search,
  serve_,
  THREE,
  type World,
  world,
} from "./support.ts";

const rowsIn = (w: World, table: string) =>
  w.state.storage.sql.exec(`SELECT * FROM "${w.table(table)}"`).toArray().length;

export const Cases = casesObject({
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a reading stopped at any use of the bucket leaves nothing set aside, and no rows untold": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    let uses = 0;
    let at = 0;
    let stopping: Promise<unknown> | null = null;
    let running = "";
    w.failing(() => {
      uses += 1;
      // The member's act is done while the bucket answers.
      if (uses === at) stopping = w.ask("ann", stopReading, { import: running });
      return false;
    });
    let isAll = false;
    for (at = 1; !isAll; at += 1) {
      const key = `r${at}`;
      const address = `https://filings.example.gov/${key}.csv`;
      w.here.listed[0] = listing({ key, files: [{ name: "all", address, inside: null, bytes: null, rows: null }] });
      serve_(w, filed(...THREE), '"1"', address);
      const { plan: id } = await plan(w, { register: key });
      running = (await w.done("ann", importRegister, { plan: id })).import.import;
      uses = 0;
      stopping = null;
      await w.settle();
      await stopping;
      isAll = stopping === null;
      const { last } = await importOf(w, running);
      assert.ok(last.doing === "cut" || last.doing === "done", `use ${at}: ${last.doing}`);
      assert.equal(rowsIn(w, "piece"), 0, `use ${at}`);
      const told = await search(w, {}, { registers: [key] });
      assert.ok([0, 3].includes(told.items.length), `use ${at}: ${told.items.length}`);
      assert.equal(told.items.length, 3 * last.documents.length, `use ${at}`);
    }
    assert.ok(at > 4, String(at));
    await w.pass(2 * DAY);
    assert.equal(rowsIn(w, "loose_file"), 0);
    // It is read again as though never stopped.
    w.here.listed[0] = listing();
    serve_(w, filed(...THREE));
    assert.equal((await brought(w)).last.rows.added, 3);
    assert.deepEqual(cellsOf(await search(w, {}, { registers: ["filings"] }), "first"), ["Jane", "Edgar", "Janet"]);
  },
});
