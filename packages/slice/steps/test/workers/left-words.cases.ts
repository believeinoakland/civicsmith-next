// What an AI wrote beneath a step's words, which a hold kept as somebody removed those, taken for good once no hold stands.
import assert from "node:assert/strict";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type CallerName, TIPS, world } from "./support.ts";

const WHY = "Zanzibar told the clerk.";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why an AI proposed a step, and why a member set that aside, go once no hold stands, and nobody reads anything else for it":
    async (state, env) => {
      const w = await world(state, env);
      const work = "Phone Ramirez";
      const states = { propose: "step", work, place: { on: "project", project: TIPS } } as const;
      const proposed = await w.done("run", C.proposeStep, { request: null, proposal: { ...states, why: WHY } });
      const proposal = proposed.proposal ?? assert.fail("it was not held");
      await w.done("ann", C.declineStep, { proposal, reason: "Not by phone." });
      const taken = { uptake: "edited", content: { ...states, why: "We need it." } } as const;
      const { step } = (await w.done("ann", C.acceptStep, { proposal, taken, apart: [], project: null })).step;
      const { act } = (await w.shown(step)).work;

      w.here.hold = "PROJ-other";
      w.here.blind.add("bo");
      const removal = { step, what: [act], ground: { ground: "confidential" }, reason: "It is secret." } as const;
      assert.equal(await w.refused("bo", C.expungeFromStep, removal), "accepted");
      const kept = () => [work, WHY, "Not by phone."].map((one) => w.keeps(one).length > 0);
      assert.deepEqual(kept(), [false, true, true]);
      const reads = async (who: CallerName) => {
        const asked = { question: null, request: null, after: null, limit: 50, aside: true };
        return [await w.shown(step, who), await w.history(step, who), await w.done(who, C.openStepProposals, asked)];
      };
      const before = [await reads("ann"), await reads("bo")];

      w.here.hold = false;
      const takes = () => askHold(w.stepsStore, { form: "whole" }, (hold) => w.takeLeft(hold, 20));
      assert.deepEqual([await takes(), await takes()], [1, 0]);
      assert.deepEqual(kept(), [false, false, false]);
      assert.deepEqual([await reads("ann"), await reads("bo")], before);
      const last = tombstones(w.stepsStore, 0, 100).tombstones.at(-1);
      assert.deepEqual([last?.by, last?.ground], ["bo", { ground: "confidential" }]);
    },
});
