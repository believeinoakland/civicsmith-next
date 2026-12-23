// What a team and its projects keep from AI, and require of it, in the team's copy put back.
import assert from "node:assert/strict";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import { AI_ACCOUNTS_PACKAGE, allowAis, keepFromAi, requireCheck } from "../../contract.ts";
import { LARGE } from "./lists.ts";
import { world } from "./support.ts";

const BY = AI_ACCOUNTS_PACKAGE.name;

export const Cases = casesObject({
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "a project's material stays kept from AI in a copy put back, with the checks it requires and the AIs it allows":
    async (state) => {
      const old = await world(state);
      const project = await old.project(old.fay, "Harbor lease");
      const own = { kind: "project", project } as const;
      await old.done(old.fay, keepFromAi, { what: own, on: true, reason: "Sources asked" });
      await old.done(old.fay, requireCheck, {
        for: own,
        check: "no_training",
        required: true,
        acceptsExceptions: false,
      });
      await old.done(old.fay, allowAis, { for: own, ais: [LARGE] });
      const kept = { team: false, projects: [project] };
      assert.deepEqual(old.kept(), kept);
      const copy = takeCopy(kernelStore, state, old.store, BY);
      assert.equal(copy.held["head/slice-ai-accounts/project_setting"]?.length, 3);

      await state.storage.deleteAll();
      const w = await world(state, { session: "nobody can sign in yet" });
      putBack(kernelStore, w.store, BY, copy);
      assert.deepEqual(w.kept(), kept);
      assert.ok(!differing(state, copy).includes("head/slice-ai-accounts/project_setting"));
    },
});
