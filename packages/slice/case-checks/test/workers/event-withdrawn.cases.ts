// What a look at a prepared case tells once an event was withdrawn as recorded by mistake, on which a finding of it rests or
// that is linked to that one: a cause by what the project itself may see, and else that the case is to be judged again.
import assert from "node:assert/strict";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity } from "@civicsmith/substrate-entities";
import { askForDate, holdEvent, holdEventFound, relateEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { lookedAt } from "./judged-act.ts";
import { derivedOf, dutyOf, matched } from "./matched-duty.ts";
import { day, first } from "./rules-by.ts";
import { CODE, composed, drafted, finding, kept, normIn, pause, worded } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an event of another project that was withdrawn, linked to one a finding rests on, is told by no cause and has the case judged again; that one withdrawn itself voids it":
    async (state, env) => {
      const w = world(state, env);
      const given = { kind: "office", label: "Port Board", aliases: [] };
      const office = (await w.done("ann", createEntity, given)).entity;
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const duty = await dutyOf(w, office, await normIn(w, code, {}));
      const held = { status: "scheduled", where: null, concerns: [office], within: null };
      const { document: page } = await capture(w, "https://port.example.gov/visit", "The visit was on 2026-11-20.");
      const passage = first(page);
      const { id: visit } = await w.done("ann", holdEventFound, {
        ...{ ...held, kind: "inspection", passage, directness: "direct" },
        date: { passage, kind: "meeting", value: day("2026-11-20"), method: "typed" },
      } as never);
      await matched(w, duty, String(visit));

      const { document: letter } = await bring(w, "A notice of 2026-11-02 led to it.", { limitedTo: [DUES] });
      const read = { passage: first(letter), kind: "meeting", value: day("2026-11-02"), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      const attestation = { datedFact, passage: first(letter) };
      const { id: notice } = await w.done("ann", holdEvent, {
        ...held,
        concerns: [],
        kind: "communication",
        attestation,
      } as never);
      const link = { from: visit, to: notice, kind: "answers", attestation: { datedFact, passage: null } };
      await w.done("ann", relateEvents, link as never);

      const target = { target: await derivedOf(w, duty, "metBy") } as never;
      const question = await finding(w, [target], { about: [] });
      const draft = await drafted(w, [question], [code, page]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      await pause();
      await w.pass(SECOND);
      const prepared = kept(await composed(w, draft, { as }, "ann", worded(question)));
      assert.deepEqual(lookedAt(w, prepared), [[], false]);
      const reason = "It was of another year.";
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, { event: notice, reason });
      await w.settle();
      assert.deepEqual(lookedAt(w, prepared), [[], true]);
      await pause();
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, { event: visit, reason });
      await w.settle();
      const [causes] = lookedAt(w, prepared);
      assert.ok((causes as readonly string[]).includes("finding_moved"));
    },
});
