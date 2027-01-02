// What an approval says once something under the letter moved: that it did, until the member approves the letter once more,
// though the version was written before the move and says so for good; also where the event of the act was withdrawn, which
// nothing but bringing it back undoes.
import assert from "node:assert/strict";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value } from "@civicsmith/world";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { FILINGS_PACKAGE } from "../../contract.ts";
import { approve, prepare, readAs } from "./saying.ts";
import { actionsOf, opened, words, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:vfprv3 — Each filing and communication is approved by the member who sends it, apart from recording the sending
  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  "an approval says that something moved since it was given, until the member approves once more, and so of a withdrawn event":
    async (state, env) => {
      const w = world(state, env);
      const { office, determination, event } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, office, { rests, tier: "file_freely" });
      // prepare_text: may-prepare.ts:16-26 refuses none, the action goes on at the first tier and it is its own letter.
      const { text } = await prepare(w, action, "Please answer us in writing.", { who: "bo" });
      const told = async () => {
        const { approvals, basisMoved, movedBy } = await readAs(w, text, "bo");
        const codes = (await w.items("bo", FILINGS_PACKAGE)).map(({ summary }) => summary.code);
        return [approvals.map(({ moved }) => moved), basisMoved, movedBy, codes];
      };
      // approve_text: approving.ts:86-148, no mark, no blank, no day owed, and bo sees all that is printed.
      await approve(w, text, "bo");
      assert.deepEqual(await told(), [[false], false, null, ["approved_unsent"]]);

      // The write of laws as `texts.cases.ts` has it.
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      const laws = [{ law: null, level: "local", citation: words("§ 4"), norm: null }] as never;
      value(await wrote(w, action, { write: "says", set: "laws", says: { laws }, seen, why: words("It changed.") }));
      assert.deepEqual(await told(), [[true], true, null, ["approved_basis_moved"]]);
      await approve(w, text, "bo");
      assert.deepEqual(await told(), [[false, false], true, null, ["approved_unsent"]]);

      await w.pass(SECOND);
      // withdraw_event: withdrawn.ts:46-55, a member, an event held by ann's own word and by no source's row, a reason given.
      await w.done("bo", withdrawEvent, { event, reason: "It was never done." });
      assert.deepEqual(await told(), [[false, true], true, "event_withdrawn", ["approved_basis_moved"]]);
      await approve(w, text, "bo");
      assert.deepEqual(await told(), [[false, false, false], true, "event_withdrawn", ["approved_unsent"]]);
    },
});
