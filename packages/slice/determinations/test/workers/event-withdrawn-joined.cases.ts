// By which id a determination names its act once that was found to be one with another event, and then withdrawn by a member
// who doesn't see that a paper of another project attests it too.
import assert from "node:assert/strict";
import { askForDate, attest, holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { begun, day, determined, event, seenBy } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an act withdrawn goes by the id it had then, whether or not a hidden paper still holds it": async (state, env) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    for (const isHeld of [false, true]) {
      const [act, same] = [await event(w, day("2024-06-05")), await event(w, day("2024-06-05"))];
      const determination = await determined(w, { ...of, event: act, norms: [its] });
      await w.done("ann", mergeEvents, { keep: same, absorb: act, reason: "They are one award." });
      if (isHeld) {
        const { document } = await bring(w, "It was done on 5 June 2024.", { limitedTo: [DUES] });
        const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day("2024-06-05") };
        const { id: datedFact } = await w.done("ann", askForDate, { ...read, method: "read" } as never);
        await w.done("ann", attest, { event: same, attestation: { datedFact, passage: null } });
      }
      await w.pass(SECOND);
      await w.done("bo", withdrawEvent, { event: same, reason: "It was never made." });
      const { act: shown, stirred } = await seenBy(w, determination, "bo");
      assert.deepEqual([shown.event, stirred.includes("event_moved")], [same, true]);
    }
  },
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one joined to another after it was withdrawn, by who reads both in hidden papers, keeps its id for the rest": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const hidden = async (words: string, on: string) => {
      const { document } = await bring(w, words, { limitedTo: [DUES] });
      const read = { passage: { document, extent: paragraph(0) }, kind: "meeting", value: day(on), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      return { datedFact, passage: null };
    };
    const act = await event(w, day("2024-06-05"));
    const determination = await determined(w, { ...of, event: act, norms: [its] });
    await w.done("ann", attest, { event: act, attestation: await hidden("It was done on 5 June 2024.", "2024-06-05") });
    const more = { kind: "award", status: "scheduled", where: null, concerns: [], within: null } as const;
    const attestation = await hidden("The award is of 6 June 2024.", "2024-06-06");
    const { id: other } = await w.done("ann", holdEvent, { ...more, attestation } as never);
    // What was made of the act in the very instant of the withdrawal would read to him as made since (`tellsOfAct`).
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event: act, reason: "It was never made." });
    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: other, absorb: act, reason: "They are one award." });
    const shown = async (who: "ann" | "bo") => (await seenBy(w, determination, who)).act.event;
    assert.deepEqual([await shown("bo"), await shown("ann")], [act, other]);
  },
});
