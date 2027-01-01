// Splitting an event that another was joined into: what the one had or the other goes by a parting alone, and who sees
// one side only isn't told that there is another.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForDate, attest, holdEvent, mergeEvents, partEvents, splitEvent } from "../../contract.ts";
import { act, document, event, onPage, refusedWith, testimony, world, wrote } from "./support.ts";

const reason = "They are two.";

export const Cases = casesObject({
  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "all the papers of either of two joined are refused, a part of them isn't, nor any to who sees one side alone":
    async (s) => {
      const w = await world(s);
      const { bo } = w.ctx;
      const asked = {
        passage: onPage(document(w, true), 1),
        kind: "meeting",
        value: "2026-12-03",
        method: "I read it.",
      };
      const { id: datedFact } = await wrote(w, askForDate, asked);
      const kept = await wrote(w, holdEvent, {
        ...{ kind: "meeting", status: "scheduled", attestation: { datedFact, passage: null } },
        ...{ where: null, concerns: [], within: null },
      });
      const other = await event(w);
      const more = await wrote(w, attest, { event: other.id, attestation: testimony("I heard.", "2026-12-02") });
      const theirs = more.attestations.map(({ id }) => id);
      await wrote(w, mergeEvents, { keep: kept.id, absorb: other.id, reason: "They are one." });
      const split = (attestations: readonly unknown[], ctx = w.ctx.ann) =>
        act(w, splitEvent, { event: kept.id, attestations, reason }, ctx);
      refusedWith(await split(theirs), "events_joined", "all that the one joined in had");
      refusedWith(await split([kept.attestations[0]?.id]), "events_joined", "all that the one kept had");
      refusedWith(await split(theirs, bo), "split_empty", "Bo sees these alone, and nothing tells of more");
      // To Bo they are two papers of one event, of which he may split one off.
      assert.ok((await split(theirs.slice(1), bo)).ok);
      refusedWith(await split(theirs.slice(0, 1)), "events_joined", "what the one joined in has left");
      await wrote(w, partEvents, { event: other.id, theirs: [], reason });
    },
});
