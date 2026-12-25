// What stops and starts again: a run stopped at any instant, a bucket that fails for a while, and a copy put back.
import assert from "node:assert/strict";
import { START } from "@civicsmith/clock";
import { registerMandateReader } from "@civicsmith/intake-fetch";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CasesEnv,
  caseOf,
  DAY,
  HOUR,
  LEASED,
  MINUTE,
  newKey,
  type Packed,
  Publisher,
  pack,
  TIPS,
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
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "runs stopped anywhere are gone on with, come to the same, and leave no file that nothing names": async (
    state,
    env: CasesEnv,
  ) => {
    // Import's own clock, which stops a run by throwing where it is looked at.
    let look = (): number => START;
    const w = await world(state, env, { start: { clock: { now: () => look() } } });
    look = () => w.clock.now();
    const theirs = await Publisher.at(w);
    const packed = await pack(caseOf(), theirs.key, { partOf: (path) => (path.includes("material") ? 2 : 1) });
    theirs.publish(packed);
    await ask(w, theirs);
    // Each run is stopped after a few more looks at the clock than the one before, and leaves its claim behind.
    let [left, stops] = [Number.POSITIVE_INFINITY, 0];
    const stopping = (): number => {
      left -= 1;
      if (left === 0) {
        stops += 1;
        throw new Error("stopped");
      }
      return w.clock.now();
    };
    for (let i = 0; i < 400; i += 1) {
      left = 12 + ((i * 7) % 90);
      look = stopping;
      await w.fireAnyhow();
      look = () => w.clock.now();
      w.clock.advance(MINUTE);
      await C.armImports(w.importing);
      if ((await newest(w)).state === "done") break;
    }
    assert.ok(stops > 3, `${stops} stops`);
    const at = w.editionIn(await newest(w));
    assert.equal((await w.shown(at)).marks.recreated, 3);
    await w.pass(HOUR);
    assert.deepEqual(
      (await w.materials(at)).map(({ held }) => held.state),
      ["filed", "filed"],
    );
    assert.equal((await w.filesHeld()).length, filesOf(packed));
    assert.deepEqual(
      (await w.history(at)).map(({ did }) => did),
      ["checked", "brought_in"],
    );
  },

  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  "a bucket that fails for a while costs a wait, and is never taken for a fault of the case": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key));
    let requests = 0;
    w.here.bucketDown = () => {
      requests += 1;
      return requests % 97 === 0;
    };
    await ask(w, theirs);
    for (let i = 0; i < 60 && (await newest(w)).state !== "done"; i += 1) await w.pass(HOUR);
    const at = w.editionIn(await newest(w));
    const edition = await w.shown(at);
    assert.deepEqual([edition.marks.recreated, edition.check?.lists.missing], [3, 0]);
    assert.ok((await w.findings(at)).every(({ check }) => check?.missing.length === 0 && check.differs.length === 0));
    w.here.bucketDown = () => true;
    const read = await C.importedDocument(w.importing, await w.as("ann"), at);
    assert.ok(!read.ok && read.code === "files_unavailable");
    assert.equal(await w.refused("ann", C.weighImported, { at, lens: "removed", under: null }), "files_unavailable");
    // Its signed text gone from the store is said as that, and not as a bucket that fails.
    w.here.bucketDown = () => false;
    const [text] = (await w.filesHeld()).filter((digest) => digest === edition.document);
    await env.FILES.delete(`${w.importedPrefix}${text ?? ""}`);
    assert.equal(await w.refused("ann", C.weighImported, { at, lens: "removed", under: null }), "text_lost");
    const { rerun } = await w.done("ann", C.startRerun, { project: TIPS, at });
    assert.equal(await w.refused("ann", C.readRerun, { rerun, after: null, limit: 1 }), "text_lost");
    w.here.bucketDown = () => true;
    const what = { for: "edition", into: "beside", again: false } as const;
    const { bringing } = await w.done("ann", C.openBringing, { what, publisher: null });
    const { file } = await w.done("ann", C.addFile, { bringing, name: null, bytes: 1 });
    const piece = { bringing, file, index: 0, bytes: new Uint8Array(1) };
    assert.equal(await w.refused("ann", C.putPiece, piece), "files_unavailable");
  },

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

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "a start is refused where another package refuses it, which is named": async (state, env: CasesEnv) => {
    // The mandates of an import are read by somebody else already.
    const before = ({ fetching }: C.ImportStart) => {
      assert.ok(registerMandateReader(fetching, "import", () => null).ok);
    };
    await assert.rejects(world(state, env, { before }), /registration_refused.*"package":"intake\/fetch"/);
  },
});
