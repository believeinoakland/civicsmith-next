// What a determination of a hidden event tells once that was joined to one that everybody sees: what it told before.
import assert from "node:assert/strict";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { determinations } from "../../contract.ts";
import { begun, day, determined, event, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the act of a determination stays withheld, with how its norms read, and neither is found by the open event": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const { document } = await bring(w, "The award is of 5 June 2024.", { limitedTo: [DUES] });
    const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-06-05") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
    const { id: hidden } = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { datedFact, passage: null },
    } as never);
    const open = await event(w, day("2024-06-05"));
    const ofHidden = await determined(w, { ...of, event: hidden, norms: [its] });
    const ofOpen = await determined(w, { ...of, event: open, norms: [its] });
    const acts = async (who: Who) => [
      (await seenBy(w, ofHidden, who)).act.event,
      (await seenBy(w, ofOpen, who)).act.event,
    ];
    const withheld = async () => {
      const { norms, causesSaid, withheld: is } = await seenBy(w, ofHidden, "bo");
      return [norms.map(({ shows }) => shows), causesSaid, is];
    };
    const found = async (who: Who) => {
      const by = { project: null, event: open, office: null, norm: null, finding: null, outcome: null };
      const { items } = await w.done(who, determinations, { ...by, superseded: false, after: null, limit: 10 });
      return items.map(({ determination }) => determination);
    };
    const before = await withheld();
    assert.deepEqual([await acts("bo"), before[2], await found("bo")], [[null, open], true, [ofOpen]]);

    // Whichever of the two stands from then on.
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: hidden, absorb: open, reason: "They are one award." });
    await w.pass(SECOND);
    assert.deepEqual([await acts("bo"), await withheld(), await found("bo")], [[null, open], before, [ofOpen]]);
    assert.deepEqual(
      [await acts("ann"), await found("ann")],
      [
        [hidden, hidden],
        [ofOpen, ofHidden],
      ],
    );
  },
});
