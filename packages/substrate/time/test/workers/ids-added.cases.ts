// Since when what was kept by an event's id is the call's, where the call sees only a paper that was added to it later.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { askForDate, attest, eventIdsSeen, holdEventFound, splitEvent, withdrawEvent } from "../../contract.ts";
import { document, onPage, otherProject, world, wrote } from "./support.ts";

const ADDED = "2026-12-21T18:01:59.999Z";
const asRead = (doc: string) => ({
  ...{ passage: onPage(doc, 1), kind: "meeting", value: "2026-12-01", method: "I read it." },
});

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "by a paper added later what was kept before is nobody's, nor once the first was split off or all was withdrawn":
    async (s) => {
      const w = await world(s);
      const { admin, bo } = w.ctx;
      const at = (n: number) => w.clock.set(Date.parse(`2026-12-21T18:0${n}:00.000Z`));
      at(1);
      const [first, added] = [document(w, [otherProject(1)]), document(w, [otherProject(2)])];
      const given = {
        ...{ kind: "vote", status: "scheduled", passage: onPage(first, 2), date: asRead(first), directness: "direct" },
        ...{ where: null, concerns: [], within: null },
      };
      const vote = await wrote(w, holdEventFound, given, admin);
      at(2);
      const more = await wrote(w, askForDate, asRead(added), admin);
      await wrote(w, attest, { event: vote.id, attestation: { datedFact: more.id, passage: null } }, admin);
      at(3);
      const seen = (numbers: readonly number[], id: string = vote.id) => {
        const ctx = { ...bo, sight: { ...bo.sight, projects: numbers.map(otherProject) } } as CallContext;
        return eventIdsSeen(w.time, ctx, id as Id<string>);
      };
      const [byFirst, byAdded] = [
        { since: null, documents: [first] },
        { since: ADDED, documents: [added] },
      ];
      const one = { id: vote.id, joined: {} };
      const later = [{ ...one, since: ADDED, by: [byAdded] }];
      assert.deepEqual(seen([1]), [{ ...one, since: null, by: [byFirst] }]);
      assert.deepEqual(seen([2]), later);
      assert.deepEqual(seen([1, 2]), [{ ...one, since: null, by: [byFirst, byAdded] }]);
      assert.deepEqual(seen([]), []);

      const attestations = [vote.attestations[0]?.id ?? ""];
      const { split } = await wrote(w, splitEvent, { event: vote.id, attestations, reason: "They are two." }, admin);
      at(4);
      assert.deepEqual([seen([2]), seen([1])], [later, []]);
      assert.deepEqual(seen([1], split.id), [{ id: split.id, joined: {}, since: null, by: [] }]);
      await wrote(w, withdrawEvent, { event: vote.id, reason: "It was another year's." }, admin);
      assert.deepEqual(seen([2]), later);
    },
});
