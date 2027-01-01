// What a hold kept of an AI's words here, taken for good once no hold stands. Ann sees all that the run had read; Bo, who
// removes, and Cy, who wrote a reason, don't.
import assert from "node:assert/strict";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import { leftWordsTakers } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Who } from "@civicsmith/world";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  type ActionProposal,
  acceptForAction,
  actionHistory,
  expungeFromAction,
  openActionProposals,
  proposeForAction,
  setActionProposalAside,
} from "../../contract.ts";
import { runsOf } from "./runs.ts";
import { day, opened, sent, shown, words, world } from "./world.ts";

const AI = { ai: "ann", over: { kind: "record" } } as const;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "what a hold kept as a member removed the rest goes once none stands, in their name, and nobody who isn't told it sees that":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office, { project: null });
      const { entry } = await sent(w, action, "2026-12-21");
      const propose = async (proposal: ActionProposal) =>
        (await w.done(AI, proposeForAction, { request: null, proposal })).proposal ?? assert.fail("it is held");
      const basis = { basis: "window", date: day("2027-01-20") } as const;
      const dated = await propose({
        ...{ action, propose: "clock", entry, says: "Ask about Zanzibar", basis, owedBy: "them", law: null },
      });
      const risky = await propose({ action, propose: "tier", tier: "file_with_caution", why: "They speak of a pier." });
      await w.done("cy", setActionProposalAside, { proposal: dated, reason: "There is no quay." });
      await w.done("bo", setActionProposalAside, { proposal: risky, reason: "There is no dock." });

      runsOf(w).seesAll = (caller) => caller === "ann";
      w.here.hold = "elsewhere";
      for (const what of [{ entry }, { proposal: risky }])
        assert.equal(
          await w.refused("bo", expungeFromAction, {
            ...{ what: [what], ground: { ground: "confidential" }, reason: "It is secret." },
          }),
          "accepted",
        );
      // Ann, who is told it, takes one up since: her words then stand on the action.
      const { seen } = await shown(w, action);
      const reason = words("A fine may follow.");
      await w.done("ann", acceptForAction, { proposal: risky, taken: { uptake: "as_proposed" }, seen, reason });
      const kept = () =>
        ["Zanzibar", "no quay", "a pier", "no dock"].map((one) => w.keeps(ACTION_DATES_PACKAGE, one).length > 0);
      assert.deepEqual(kept(), [true, true, true, false]);

      const history = async (who: Who) =>
        (await w.done(who, actionHistory, { action, after: null, limit: 50 })).items.map((one) => JSON.stringify(one));
      const reads = async (who: Who) => {
        const asked = { request: null, after: null, limit: 50 };
        const open = await w.done(who, openActionProposals, asked);
        const aside = await w.done(who, openActionProposals, { ...asked, aside: true });
        return [JSON.stringify(open), JSON.stringify(aside), ...(await history(who))];
      };
      const before = [await reads("bo"), await reads("cy")];
      w.here.hold = false;
      const { store } = w.holds(ACTION_DATES_PACKAGE);
      const { take } = leftWordsTakers(runsOf(w).work)[0] ?? assert.fail("nothing was given that takes them");
      const taken = () => askHold(store, { form: "whole" }, (hold) => take(hold, 20));
      assert.deepEqual([await taken(), await taken()], [2, 0]);
      assert.deepEqual(kept(), [false, false, false, false]);
      assert.deepEqual([await reads("bo"), await reads("cy")], before);
      assert.ok((await history("ann")).some((one) => one.includes(reason.words)));
      const left = tombstones(store, 0, 100).tombstones.slice(-2);
      assert.deepEqual(
        left.map(({ by, ground }) => [by, ground.ground]),
        [
          ["bo", "confidential"],
          ["bo", "confidential"],
        ],
      );
    },
});
