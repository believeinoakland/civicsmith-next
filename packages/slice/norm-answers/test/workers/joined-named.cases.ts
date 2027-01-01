// What a member may still name of what they did for an act, once every paper that they saw of it was removed and another
// was joined to it: nothing, before a norm of the other, or the answer would tell that the two are one.
import assert from "node:assert/strict";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { leaveOut, sayHanded, takeBackHanded } from "../../contract.ts";
import {
  begun,
  contract,
  eventAlso,
  eventOn,
  expunge,
  type Lays,
  laid,
  laying,
  leaving,
  questionOf,
} from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a member laid or said for an act whose papers went is left out or taken back by its id before no norm of one that it was joined to since":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w, contract("£48,000"));
      const { document: note } = await bring(w, "The award is of 3 March 2026.");
      const twin = { ...of, event: await eventOn(w, note, "2026-03-03") };
      const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
      const { laid: his } = await laid(w, twin, "over_limit", await laying(w, other, "signed_contract", 1, [0]), "bo");
      const { document } = await bring(w, "10 March 2026.\n\nI certify:\n\nNo vote was taken.");
      const lays = await laying(w, document, "clerks_certificate", 2, [1]);
      const keeps = { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } };
      await laid(w, twin, "approved_first", keeps as never as Lays);
      const { norm } = await w.done("bo", sayHanded, {
        ...twin,
        ...{ document, from: "the Town Clerk's office", on: "2026-03-11" },
      });
      const word = String(questionOf(norm, "approved_first")?.laid[0]?.handed?.said?.act);
      // By this paper, which Bo doesn't see, Ann sees that act still, as joining the two asks.
      const { document: hidden } = await bring(w, "The award of 3 March 2026 was noted.");
      await eventAlso(w, twin.event, hidden, "2026-03-03");
      await limit(w, hidden, [DUES]);
      await w.pass(SECOND);
      await expunge(w, note);
      await w.pass(SECOND);
      await w.done("ann", mergeEvents, { keep: of.event, absorb: twin.event, reason: "They are one signing." });
      await w.pass(SECOND);

      const out = leaving(of, "over_limit", { laid: his }, "another_act", "It is of another signing.");
      assert.equal(await w.refused("bo", leaveOut, out), "nothing_to_leave_out");
      assert.equal(await w.refused("bo", takeBackHanded, { ...of, document, word }), "handed_changed");
      const { norm: hers } = await w.done("ann", leaveOut, out);
      assert.equal(questionOf(hers, "over_limit")?.leftOut.length, 1);
    },
});
