// A case that states a determination of a hidden event, once that was joined to one that everybody sees: an owner who didn't
// know that event isn't told by the case which act it is of, which the determination's own page withholds from them.
import assert from "node:assert/strict";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { caseOf, rulesOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the case waits for an owner who knew that event, as it did before, and is given to one who did": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const { document } = await bring(w, "It was signed on 3 June 2024.", { limitedTo: [DUES] });
    const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-06-03") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const { determination } = await w.done("ann", beginDetermination, {
      ...{ project: TIPS, act: { event: hidden, office: its.office, shownBy: [its.minutes] }, findings: its.findings },
      ...{ norms: [{ norm: its.norm, portion: null, rows: [] }], cause: null, comparison: null },
    } as never);
    const given = caseOf(w, its.found);
    given.chosen.rules = rulesOf(w, determination);
    const told = async (who: Who) => {
      const made = await given.read(who);
      return [made?.determinations.length, made?.acts.length, made?.unseen];
    };
    const before = await told("bo");
    assert.deepEqual(before, [0, 0, true]);

    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: its.act, absorb: hidden, reason: "They are one signing." });
    await w.pass(SECOND);
    assert.deepEqual([await told("bo"), await told("ann")], [before, [1, 1, false]]);
  },
});
