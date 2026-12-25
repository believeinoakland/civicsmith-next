// What a team and its projects keep from AI, and require of it, in the team's copy put back.
import assert from "node:assert/strict";
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  AI_CATALOG_PACKAGE,
  allowAis,
  keepFromAi,
  type OwnAi,
  removeOwnAi,
  requireCheck,
  saveOwnAi,
} from "../../contract.ts";
import { LARGE } from "./lists.ts";
import { STATED } from "./stated.ts";
import { DAY, world } from "./support.ts";

const BY = AI_CATALOG_PACKAGE.name;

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
      assert.equal(copy.held["head/slice-ai-catalog/project_setting"]?.length, 3);

      await state.storage.deleteAll();
      const w = await world(state, { session: "nobody can sign in yet" });
      putBack(kernelStore, w.store, BY, copy);
      assert.deepEqual(w.kept(), kept);
      assert.ok(!differing(state, copy).includes("head/slice-ai-catalog/project_setting"));
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "a team's own AI in a copy put back waits for its name at the gateway, told of or named before, and what may stand there from before is not touched and not denied":
    async (state) => {
      const old = await world(state);
      const { ai, atGateway } = await old.done(old.fay, saveOwnAi, { ai: null, own: STATED });
      assert.equal(atGateway.state, "told");
      old.gateway.tells = "gateway-not-granted";
      const { ai: byHand } = await old.done(old.fay, saveOwnAi, { ai: null, own: STATED });
      const named = { ...STATED, gateway: "custom-ours" as GatewayProvider };
      const typed = { state: "typed", gateway: "custom-ours" };
      assert.deepEqual((await old.done(old.fay, saveOwnAi, { ai: byHand, own: named })).atGateway, typed);
      const copy = takeCopy(kernelStore, state, old.store, BY);
      await state.storage.deleteAll();
      const w = await world(state, { session: "nobody can sign in yet" });
      putBack(kernelStore, w.store, BY, copy);
      for (const one of [ai, byHand]) {
        const now = w.held.now().ai(one) as OwnAi;
        assert.deepEqual(now.atGateway, { state: "to_be_typed", because: "put_back" });
        assert.ok(!w.held.now().plan(now.plan)?.ways.includes("key"));
      }
      await w.fire(DAY);
      await w.enter();
      assert.deepEqual((await w.done(w.fay, saveOwnAi, { ai: byHand, own: named })).atGateway, typed);
      for (const one of [ai, byHand])
        assert.equal((await w.done(w.fay, removeOwnAi, { ai: one })).atGateway, "not_known");
      assert.deepEqual([w.gateway.told, w.gateway.forgotten], [[], []]);
    },
});
