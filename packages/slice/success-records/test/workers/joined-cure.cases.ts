// What goes beside a breach once a later act put it right, where the determination of that act names an event which not all
// the project knew before it was joined to one that everybody sees.
import assert from "node:assert/strict";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { curesBeside } from "../../contract.ts";
import { breach, cured, day, event } from "./support.ts";
import { successesOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  "a cure by it keeps the breach from nobody, and is told apart to who knew that event": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const open = await event(w, day("2024-09-10"));
    await its.determined("compliant", open);
    const { document } = await bring(w, "The next one was signed on 10 September 2024.", { limitedTo: [DUES] });
    const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-09-10") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const { determination } = await w.done("ann", beginDetermination, {
      ...{ project: TIPS, act: { event: hidden, office: its.office, shownBy: [its.minutes] }, findings: its.findings },
      ...{ norms: [{ norm: its.norm, portion: null, rows: [] }], cause: null, comparison: null },
    } as never);
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "They are one signing." });
    await w.pass(SECOND);
    const told = async (who: Who) => {
      const of = { determination: its.id, norm: its.norm, portion: null };
      const { stand, isTold, apart } = curesBeside(successesOf(w), await w.as(who), of);
      return [stand.length, isTold, apart.length];
    };
    const before = await told("bo");
    assert.deepEqual(before, [0, true, 0]);
    await cured(w, its, determination);
    assert.deepEqual([await told("bo"), await told("ann")], [before, [0, true, 1]]);
  },
});
