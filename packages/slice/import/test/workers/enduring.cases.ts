// What stops and starts again: a run stopped at any instant, a bucket that fails for a while, and a copy put back.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CasesEnv,
  caseOf,
  DAY,
  LEASED,
  newKey,
  type Packed,
  Publisher,
  pack,
  type World,
  world,
} from "./support.ts";

/** Every file an edition of a packed case has, and its manifest. */
const filesOf = ({ files }: Packed): number => new Set([...files.values()].map(String)).size + 1;
const ask = (w: World, theirs: Publisher) =>
  w.done("ann", C.importFromAddress, { address: theirs.casePage(), edition: null, into: "beside", again: false });
async function newest(w: World): Promise<C.Bringing> {
  const [first] = (await w.done("ann", C.bringings, { after: null, limit: 1 })).items;
  return first ?? assert.fail("no bringing in is listed");
}

export const Cases = casesObject({
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a copy put back goes on: what was unchecked is checked, and a docket is read from its start": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    await theirs.place({ kind: "withdrawal", reason: "We misread the minutes." });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    await w.done("ann", C.watchDocket, { imported: at.imported, publisher: null });
    await w.settle();
    const other = w.editionIn(
      await w.send((await pack(caseOf({ title: "Another" }), await newKey())).parts, {
        for: "edition",
        into: "apart",
        again: false,
      }),
    );
    await w.accepts(at);
    const before = { edition: await w.shown(at), findings: await w.findings(at), changes: w.changes() };
    w.forgets(other);
    assert.equal((await w.shown(other)).checking, true);
    await w.pass(DAY);
    assert.equal((await w.shown(other)).marks.findings, 3);
    assert.equal((await w.shown(other)).checking, false);
    const { items, last } = await w.done("ann", C.docketSeen, { imported: at.imported, after: null, limit: 5 });
    assert.ok(last?.outcome === "read" && last.newEntries === 0 && items.length === 1);
    assert.deepEqual(w.changes(), before.changes);
    assert.deepEqual(await w.findings(at), before.findings);
    const [first] = await w.findings(at);
    assert.ok(first !== undefined && String(first.ref.finding) === LEASED && w.accepted(first.ref)?.inForce === true);
  },
});
