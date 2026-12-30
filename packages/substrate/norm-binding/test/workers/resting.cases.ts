// Limiting a document afterward: which norms rest on it, by what is recorded here of whom they bind, outside the projects
// it is to be limited to.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bindingResting, declareBenchmark, recordAdoption, recordImposition, withdrawBinding } from "../../contract.ts";
import { attestedEvent, captured, entity, hiddenEvent, norm, PROJECT_A, page, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a norm rests on a document by its adoption, imposition or adopting meeting, seen outside the projects, until withdrawn":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const resting = () => {
        const told = bindingResting(w.bindings)([doc], [PROJECT_A], [PROJECT_A]);
        return [...new Set<string>(told ?? assert.fail("it can be told"))].sort();
      };
      const code = (n: number) => norm(w, { kind: "standard", citation: `MHS ${n}`, detail: {} });
      const law = await norm(w, { kind: "statute", issuer: { entity: board } }, doc);
      const order = await norm(
        w,
        { kind: "policy", citation: "HSO 4/21", issuer: { entity: board }, restrictedTo: [PROJECT_A] },
        doc,
      );
      const [adopted, imposed, atMeeting, hidden] = [await code(1), await code(2), await code(3), await code(4)];
      const adopting = (of: string, act: string, from: object, cites = page(doc, 0)) =>
        wrote(w, recordAdoption, {
          takes: { whole: true },
          norm: of,
          body: null,
          act: { norm: act },
          cites,
          from,
          detail: null,
          reason: "Adopted.",
        });
      const adoption = await adopting(adopted.id, law.id, { date: "2025-01-01" });
      const imposing = { by: { norm: law.id, path: null }, cites: page(doc, 1), reason: "It says so." };
      const imposition = await wrote(w, recordImposition, {
        takes: { whole: true },
        ...imposing,
        norm: imposed.id,
        body: board,
      });
      const meeting = await attestedEvent(w, doc, "2025-02-01", "vote");
      const elsewhere = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" });
      const minutes = elsewhere.held.state === "text" ? elsewhere.held.text[0] : undefined;
      const begun = await adopting(atMeeting.id, elsewhere.id, { event: meeting.id }, minutes);
      await adopting(hidden.id, order.id, { date: "2025-01-01" });
      await wrote(w, declareBenchmark, { norm: hidden.id, body: board, reason: "Compared." });
      assert.deepEqual(resting(), [adopted.id, imposed.id, atMeeting.id].sort());
      for (const { id } of [adoption, imposition, begun])
        await wrote(w, withdrawBinding, { fact: id, reason: "Read wrongly." });
      assert.deepEqual(resting(), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an adoption nobody outside the projects sees, for the event it starts at, leaves nothing behind": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const law = await norm(w, { kind: "statute", issuer: { entity: board } }, doc);
    const code = await norm(w, { kind: "standard", citation: "MHS 1", detail: {} });
    const begins = await hiddenEvent(w);
    await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: law.id },
      cites: page(doc, 0),
      from: { event: begins.id },
      detail: null,
      reason: "Adopted.",
    });
    assert.deepEqual(bindingResting(w.bindings)([doc], [PROJECT_A], [PROJECT_A]), []);
  },
});
