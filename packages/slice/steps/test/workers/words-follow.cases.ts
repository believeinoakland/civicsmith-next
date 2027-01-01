// What an AI wrote of a step goes the way that the document went which its run had read: into a locked copy that is found by
// that document, though nobody can say whether a hold stands.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { destroyLocked, isLocked, type LockJudged, registerLocks, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, TIPS, value, world } from "./support.ts";
import { at } from "./world.ts";

const WHY = "Zanzibar told the clerk.";
const DOCUMENT = "INFO-2026-0001" as Id<string>;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2fvj3r — Expunging
  "why an AI proposed a step is locked with what its run had read, where the holds can't be read too, and destroyed with it":
    async (state, env) => {
      const w = await world(state, env);
      const proposal = { propose: "step", work: "Phone Ramirez", place: { on: "project", project: TIPS }, why: WHY };
      await w.done("run", C.proposeStep, { request: null, proposal: proposal as C.StepProposal });
      value(registerLocks(w.store, async (): Promise<LockJudged> => "unknown"));
      const on = { ground: { ground: "confidential" }, by: actor("ann"), follows: DOCUMENT } as const;
      assert.deepEqual(await w.forget({ by: "ai-1", from: at(0) }, on), { ok: true, value: true });
      assert.deepEqual([w.keeps(WHY), isLocked(w.stepsStore, null)], [[], true]);

      const by = { producedBy: { component: C.STEPS_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
      const gone = transact(w.stepsStore, by, (tx) => {
        destroyLocked(tx, DOCUMENT, { ground: "unlawful_to_hold" }, actor("ann"));
        return { ok: true, value: true } as const;
      });
      assert.equal(gone.ok, true);
      assert.equal(isLocked(w.stepsStore, null), false);
    },
});
