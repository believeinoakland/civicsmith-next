// Which events Explore says met a duty: of each occurrence that the reader reads, what governs it; and nothing to whoever
// sees what was matched, and not what set that occurrence off.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, OBLIGATIONS_PACKAGE, obligationKinds, occurrencesOf } from "../../contract.ts";
import {
  day,
  declared,
  entity,
  event,
  fields,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";
import { town } from "./vote-town.ts";

/** What a duty was met by, as the exploration tells a call, from the node given. */
function metBy(w: World, ctx: CallContext, node: string): readonly string[] {
  const kinds = [obligationKinds(w.obligations).metBy];
  const ask = { node: node as Id<string>, kinds, at: null, after: null, limit: 100 };
  return value(neighbours(w.reader, ctx, OBLIGATIONS_PACKAGE.name, ask as never))
    .items.map(({ to }) => to as string)
    .sort();
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "what met a duty is told from either end to whoever sees the vote that set it off, one line for one occurrence once two votes are one, and to nobody who sees the letter alone":
    async (s) => {
      const { w, ann, bo, eve, ada, at, duty, kept, joined, ...does } = await town(s, PROJECT_A, PROJECT_B);
      const letter = async () => (await event(w, "communication", "2026-02-26")).id;
      const [first, second, third] = [await letter(), await letter(), await letter()];
      await does.met(ada, kept, first, "Of the kept.");
      await does.met(ada, joined, second, "Of the joined.");
      const told = () => [ada, ann, eve, bo].map((ctx) => metBy(w, ctx, duty));
      assert.deepEqual(told(), [[first, second].sort(), [first], [second], []]);
      assert.deepEqual([metBy(w, ann, first), metBy(w, bo, first)], [[first], []]);
      at("01:00");
      await does.join();
      at("02:00");
      assert.deepEqual(told(), [[second], [first], [second], []]);
      await does.met(ann, kept, third, "Since.");
      assert.deepEqual(told(), [[third], [third], [third], []]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what met a duty that an item of a source set off is told to whoever is answered that item, and by a date to all":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const inForce = await norm(w);
      w.fakes.requests = [{ ref: "ACT-1" as Id<string>, when: day("2026-02-02") as never, label: null, documents: [] }];
      const met = async (trigger: object) => {
        const duty = await declared(w, fields(clerk, inForce, { trigger }));
        const asked = { obligation: duty, asOf: "2026-03-09T16:00:00Z", from: null, to: null };
        const [one = assert.fail("it has one occurrence")] = (await looked(w, occurrencesOf, asked)).occurrences;
        const letter = (await event(w, "communication", "2026-02-16")).id;
        const match = { obligation: duty, occurrence: one.key, event: letter, exception: null, payment: null };
        await wrote(w, matchOccurrence, { ...match, reason: "It was answered." });
        return { told: () => [metBy(w, w.ctx.ann, duty), metBy(w, w.ctx.bo, duty)], letter };
      };
      const byItem = await met({ kind: "source", source: "requests" });
      const byDate = await met({ kind: "date", date: day("2026-02-02") });
      assert.deepEqual(byItem.told(), [[byItem.letter], [byItem.letter]]);
      w.fakes.withheldFrom.add("bo");
      assert.deepEqual(byItem.told(), [[byItem.letter], []]);
      assert.deepEqual(byDate.told(), [[byDate.letter], [byDate.letter]]);
    },
});
