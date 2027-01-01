// What went of a letter that says of an event that it concerns another, which the reader doesn't see: it is told at the id
// that the letter named, as what it said was, and not at that of one that somebody joined to it.
import assert from "node:assert/strict";
import { relationshipsRemoved } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForDate, holdEvent, mergeEvents, TIME_PACKAGE } from "../../contract.ts";
import { datedFact, document, givesWay, onPage, type World, world, wrote } from "./support.ts";

const own = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
/** An event that a limited paper alone attests. */
async function hidden(w: World) {
  const passage = onPage(document(w, true), 1);
  const asked = { passage, kind: "meeting", value: "2026-12-03", method: "a member's reading" };
  const attestation = { datedFact: (await wrote(w, askForDate, asked)).id, passage: null };
  return (await wrote(w, holdEvent, { ...own, attestation })).id;
}

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what went of a letter about a hidden event is told at the id it named, and at the other's only to who sees them":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const letter = document(w);
      const [named, other] = [await hidden(w), await hidden(w)];
      const attestation = { datedFact: (await datedFact(w, letter, "2026-12-04")).id, passage: null };
      await wrote(w, holdEvent, { ...own, kind: "statement", concerns: [named], attestation });
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: other, absorb: named, reason: "They are one." });
      await givesWay(w, letter, { ground: "confidential" });
      const went = (ctx: CallContext) =>
        [named, other].map((node) =>
          relationshipsRemoved(w.reader, ctx, TIME_PACKAGE.name, { node: node as Id<string>, kinds: null }).map(
            ({ document: one }): string => one,
          ),
        );
      assert.deepEqual(
        [went(ann), went(bo)],
        [
          [[letter], [letter]],
          [[letter], []],
        ],
      );
    },
});
