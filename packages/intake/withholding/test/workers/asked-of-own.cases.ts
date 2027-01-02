// A member's own paper, where they were told of a dispute: whoever removes it is asked first whether it bears on that.
import assert from "node:assert/strict";
import { documentFacts } from "@civicsmith/intake-capture";
import { isLocked, type LockAsked, type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeDocument } from "../../contract.ts";
import { value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a paper of their own waits for what its owner says of a dispute, and goes for good where it doesn't bear on that":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.bring("ann", "a note that only ann ever saw");
      const asked: LockAsked[] = [];
      let hasAnswered = false;
      // As `slice/litigation-holds` judges what is its owner's alone: one given no ground is a schedule's, and is locked.
      const judge = async (one: LockAsked): Promise<LockJudged> => {
        asked.push(one);
        return one.ground === null ? "locked" : hasAnswered ? "free" : "unknown";
      };
      value(registerLocks(w.store, judge));
      const given = { document, ground: { ground: "confidential" }, reason: "Told in confidence." } as const;
      assert.equal(await w.refused("ann", expungeDocument, given), "hold_unknown");
      assert.notEqual(documentFacts(w.capturing, [document])[0], null);

      hasAnswered = true;
      assert.equal((await w.done("ann", expungeDocument, given)).underHold, false);
      assert.equal(documentFacts(w.capturing, [document])[0], null);
      assert.equal(isLocked(w.readings.store, null), false);
      const over = { form: "bundle", bundle: document } as const;
      assert.deepEqual(
        asked.map((one) => [one.over, one.ground]),
        [
          [over, "confidential"],
          [over, "confidential"],
        ],
      );
    },
});
