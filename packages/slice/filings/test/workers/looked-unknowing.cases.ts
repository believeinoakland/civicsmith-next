// What an approval given once more by somebody who sees another part of the record tells the others: of an event withdrawn
// before it nothing, or they would learn that its giver sees the event by a paper hidden from them; and, of what moved
// hidden from its giver, still that it did, to whoever sees it.
import assert from "node:assert/strict";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { askForDate, attest, holdEvent, mergeEvents, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { basisApproved, basisMoved, basisNow } from "../../src/basis.ts";
import { Eyes } from "../../src/eyes.ts";
import { stateOf } from "./kept.ts";
import { approve, prepare, readAs } from "./saying.ts";
import { actionsOf, opened, words, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a letter approved anew by one who sees the withdrawn event by a hidden paper reads to another as if its giver had known":
    async (state, env) => {
      const w = world(state, env);
      const { office, determination, event } = await oneOfEach(w);
      // The paper, its limit, the day and the attestation as `withdrawn-alike.cases.ts` has them.
      const { document } = await bring(w, "The office did it on 2026-05-01.");
      await limit(w, document, [DUES]);
      const passage = { document, extent: paragraph(0) };
      const day = { value: "2026-05-01", precision: "day", zone: "America/Halifax" };
      const { id: datedFact } = await w.done("ann", askForDate, {
        ...{ passage, kind: "meeting", value: day, method: "read" },
      } as never);
      await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      // prepare_text and approve_text: as `looked-again.cases.ts` has them, here by ann, who sees all that bo does and more.
      const action = await opened(w, office, { rests, tier: "file_freely" });
      const { text } = await prepare(w, action, "Please answer us in writing.");
      const told = async (who: Who) => (await readAs(w, text, who)).approvals.map(({ moved }) => moved);
      await approve(w, text);
      assert.deepEqual(await told("bo"), [false]);

      await w.pass(SECOND);
      // withdraw_event: withdrawn.ts:46-55, a member, an event held by ann's own word for bo, a reason given.
      await w.done("bo", withdrawEvent, { event, reason: "It was never done." });
      assert.deepEqual(await told("bo"), [true]);
      await w.pass(SECOND);
      await approve(w, text);
      assert.deepEqual(
        [await told("ann"), await told("bo")],
        [
          [false, false],
          [false, false],
        ],
      );

      // hold_event: as tools/world-actions `oneOfEach` has it, by ann's word, which bo sees too.
      const { id: other } = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
        attestation: { testimony: { basis: "I was there too.", date: day } },
      } as never);
      await w.pass(SECOND);
      // merge_events: event-acts.ts:717-725, ann sees the one by her paper and the other by her word; two events; a reason.
      await w.done("ann", mergeEvents, { keep: event, absorb: other, reason: "They are one lease." });
      await w.pass(SECOND);
      assert.deepEqual(await told("bo"), [false, false]);
    },

  // canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what moved hidden from whoever approves once more stays told to those who see it, and is told to the giver by nothing":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const rests = [{ on: { determination: theirs.determination }, as: "rests_on" }] as never;
      const action = await opened(w, theirs.office, { rests }, { project: null });
      const of = { action, cites: [], answerBy: null };
      const eyesOf = async (who: Who) =>
        Eyes.on(stateOf(w), await w.as(who), action) ?? assert.fail(`${who} sees the action`);
      const first = basisApproved(await eyesOf("dee"), of, null);
      assert.equal(first, basisNow(stateOf(w), of));
      // The write of what an action rests on, as `given.cases.ts` has it.
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      const says = { rests: [] } as never;
      value(await wrote(w, action, { write: "says", set: "rests", says, seen, why: words("It changed.") }));
      const moved = async (basis: string) => [
        basisMoved(await eyesOf("ann"), of, basis),
        basisMoved(await eyesOf("dee"), of, basis),
      ];
      assert.deepEqual(await moved(first), [true, false]);
      const unknowing = basisApproved(await eyesOf("dee"), of, first);
      assert.deepEqual(await moved(unknowing), [true, false]);
      assert.deepEqual(await moved(basisApproved(await eyesOf("dee"), of, unknowing)), [true, false]);
      assert.deepEqual(await moved(basisApproved(await eyesOf("ann"), of, unknowing)), [false, false]);
    },
});
