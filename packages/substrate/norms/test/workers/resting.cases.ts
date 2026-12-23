// What of the norms rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { normsResting, recordAdoption, recordForce, withdrawFact } from "../../contract.ts";
import {
  attestedEvent,
  captured,
  entity,
  norm,
  on,
  PROJECT_A,
  page,
  portion,
  released,
  UNSTATED,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** What rests on a document about to be limited to Ann's project. */
const resting = (w: World, document: string) =>
  normsResting(w.norms)([document as Id<string>], [PROJECT_A], [PROJECT_A])?.toSorted();

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:j3f7kz — A norm is team-wide, and public law is shared by every project
  "a norm rests on the document its text or its day is in, and not one kept to the project itself": async (s) => {
    const w = await world(s);
    const [doc, dates] = [captured(w), captured(w)];
    const held = await norm(w, { period: { start: on("2025-01-01", whole(dates)), end: UNSTATED } }, doc);
    await norm(w, { citation: "P.E.B.L. § 13" });
    assert.deepEqual(
      [doc, dates, captured(w)].map((one) => resting(w, one)),
      [[held.id], [held.id], []],
    );
    const secret = captured(w, { restrictedTo: [PROJECT_A] });
    const open = captured(w);
    const kept = { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] };
    await norm(w, kept, open);
    assert.deepEqual(resting(w, open), [], "a policy nobody outside sees");
    const told = await released(w, [whole(secret), whole(open)], { citation: "HSO 5/21" });
    assert.deepEqual(resting(w, open), [told.id], "and one released since");
  },

  "a norm rests on the document of what stands recorded of it, or of an event that names, until that is withdrawn":
    async (s) => {
      const w = await world(s);
      const [doc, adopting] = [captured(w), captured(w)];
      const law = await norm(w, {}, doc);
      await portion(w, law, "1");
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
      const vote = await attestedEvent(w, adopting, "2025-02-01", "vote");
      const adopted = await wrote(w, recordAdoption, {
        norm: code.id,
        body: await entity(w),
        act: { event: vote.id },
        cites: whole(adopting),
        from: { event: vote.id },
        detail: null,
        reason: "Adopted at the February meeting.",
      });
      assert.deepEqual(resting(w, adopting), [code.id]);
      await wrote(w, withdrawFact, { fact: adopted.id, reason: "Read the wrong minutes." });
      assert.deepEqual(resting(w, adopting), []);
      const force = {
        norm: law.id,
        path: "1",
        force: "requires",
        cites: page(doc, 0),
        detail: null,
        reason: "It says shall.",
      };
      await wrote(w, recordForce, force);
      assert.deepEqual(resting(w, doc), [law.id], "told once, however often it names it");
    },

  "a policy's detail rests on the document of each part of it that names one": async (s) => {
    const w = await world(s);
    const [doc, part] = [captured(w), captured(w)];
    const policy = await norm(w, { kind: "policy", citation: "HSO 6/21", detail: { cites: [whole(part)] } }, doc);
    assert.deepEqual([resting(w, doc), resting(w, part)], [[policy.id], [policy.id]]);
  },
});
