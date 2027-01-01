// The events that the facts by which a norm may bind name, for a package that asks who knew each as that was recorded.
import assert from "node:assert/strict";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { factEvents, recordAdoption, recordImposition, recordOutside, recordReliance } from "../../contract.ts";
import { attestedEvent, captured, entity, event, norm, whole, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an adoption and a reliance name their events by the ids they were kept by, each with its own time; an imposition and a record as outside name none":
    async (s) => {
      const w = await world(s);
      const [board, library] = [await entity(w), await entity(w, "office", "Library")];
      const doc = captured(w);
      const reason = "It says so.";
      const [code, policy, statute] = [
        await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc),
        await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc),
        await norm(w, { kind: "statute", citation: "Harbour Act s. 4" }, doc),
      ];
      const vote = (await attestedEvent(w, doc, "2024-02-01", "vote", [board])).id;
      const [start, other] = [(await event(w, "2024-03-01")).id, (await event(w, "2024-03-01")).id];
      const adoption = await wrote(w, recordAdoption, {
        ...{ norm: code.id, body: board, act: { event: vote }, cites: whole(doc), from: { event: start } },
        ...{ takes: { whole: true }, detail: null, reason },
      });
      w.clock.advance(1000);
      const reliance = await wrote(w, recordReliance, {
        ...{ norm: policy.id, body: board, decision: vote, cites: whole(doc), reason },
      });
      const imposition = await wrote(w, recordImposition, {
        ...{ norm: code.id, body: board, by: { norm: statute.id, path: null }, cites: whole(doc) },
        ...{ takes: { whole: true }, reason },
      });
      const outside = await wrote(w, recordOutside, {
        ...{ of: { norm: policy.id }, body: library, cites: whole(doc), from: null, to: null, reason },
      });
      w.clock.advance(1000);
      await wrote(w, mergeEvents, { keep: other, absorb: start, reason: "They are one." });

      assert.notEqual(adoption.at, reliance.at);
      assert.deepEqual(
        factEvents(w.bindings, [
          { fact: adoption.id, is: "adoption" },
          { fact: imposition.id, is: "imposition" },
          { fact: reliance.id, is: "reliance" },
          { fact: outside.id, is: "outside" },
        ]),
        [
          { event: vote, at: adoption.at },
          { event: start, at: adoption.at },
          { event: vote, at: reliance.at },
        ],
      );
    },
});
