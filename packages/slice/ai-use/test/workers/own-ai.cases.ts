// A team's own AI in use: the parts it serves, the door its key goes by, and what administrators are told to do for it.
import assert from "node:assert/strict";
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import { confirmKeyEntered, reconnectAccount } from "@civicsmith/slice-ai-accounts";
import {
  type AiId,
  type AiTest,
  aiCatalog,
  aiTestHolds,
  aiTests,
  allowAis,
  type OwnAi,
  removeOwnAi,
  saveOwnAi,
  startTest,
} from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, markAttentionSeen } from "../../contract.ts";
import { found, measured, spent } from "./gate.ts";
import { dollars, from, LARGE, MET, PRICES } from "./lists.ts";
import { LIMITS, MINUTE, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

const fact = <T>(value: T) => ({
  known: true as const,
  value,
  by: "team" as const,
  page: null,
  read: from<never>("2026-12-22"),
  quote: null,
});
const STATED = {
  name: "Our own",
  address: "https://ai.oakland-watch.org/v1",
  takesKey: true,
  gateway: null as GatewayProvider | null,
  model: "local-7",
  adapter: "south",
  host: "Oakland Watch",
  developer: "A lab",
  checks: Object.fromEntries(
    [
      "no_training",
      "no_human_reading",
      "retention_stated",
      "place_and_law_stated",
      "no_onward_passing",
      "limits_and_notice_hold",
      "developer_origin",
    ].map((check) => [check, fact(MET)]),
  ) as unknown as OwnAi["checks"],
  prices: fact(PRICES),
};
const saved = (w: World, change: object = {}, ai: AiId | null = null) =>
  w.done(w.fay, saveOwnAi, { ai, own: { ...STATED, ...change } });
const start = (w: World, ai: AiId, change: object = {}) =>
  w.act(w.fay, startTest, {
    ai,
    parts: ["ask"],
    withKey: true,
    ceiling: dollars("5"),
    named: null,
    limitsTold: LIMITS,
    password: PASSWORD,
    ...change,
  });

export const Cases = casesObject({
  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "it serves only the parts it passed, through the address stated, once each member is told who hosts it": async (
    state,
  ) => {
    const w = await world(state);
    const own = await saved(w);
    assert.equal(own.result, null);
    const given = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [own.recipient] });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
    // A connection can be tested before the AI is.
    assert.equal(value(await w.seam.chooseToTest(await w.admit(w.fay), given.account)).address, STATED.address);

    const begun = value(await start(w, own.ai)).written as {
      readonly test: AiTest;
      readonly give: { readonly form: { readonly action: string; readonly ticket: string } } | null;
    };
    assert.equal(begun.test.state, "running");
    // The key goes from the browser to the tester, by the form.
    assert.deepEqual(
      [begun.give?.form.action, begun.give?.form.ticket],
      ["https://keyholder.example.org/give-test", begun.test.test],
    );
    refusedWith(await start(w, own.ai), "test_running");
    const [asked] = w.tests.started;
    assert.deepEqual([asked?.withKey, asked?.parts, asked?.ceiling], [true, ["ask"], dollars("5")]);
    const disclosure = { said: "How this key is used.", replied: "I would rather not." };
    w.tests.reads = { state: "running", partsDone: ["ask"], spent, disclosure };
    await w.fire(MINUTE);
    const [under] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([under?.state, under?.partsDone, under?.disclosure], ["running", ["ask"], disclosure]);
    w.tests.reads = found(measured({ ask: 10 }));
    await w.fire(MINUTE);
    const [done] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([done?.state, done?.spent, done?.partsDone, done?.sent], ["found", spent, ["ask"], null]);
    assert.deepEqual([done?.parts?.ask.verdict, done?.unsealed, done?.because], ["passes", null, null]);
    assert.deepEqual(await w.look(w.fay, aiTestHolds, { test: begun.test.test }), { holds: { questions: 12 } });
    assert.ok((await w.look(w.fay, aiAttention, {})).some((one) => one.about === "test_done"));

    const chosen = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(
      [chosen.ai, chosen.address, chosen.adapter.name, chosen.recipient],
      [own.ai, STATED.address, "south", own.recipient],
    );
    // The gateway adds the key by its own name for who serves the AI, which goes with each step.
    // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
    assert.ok(own.atGateway.state === "told");
    assert.deepEqual(chosen.door, { gateway: own.atGateway.gateway });
    refusedWith(await w.choose(w.fay, w.asked("fay", { part: "draft" })), "no_ai_offered");
    const { plans, providers } = await w.look(w.fay, aiCatalog, { project: null });
    assert.ok(plans.some((plan) => plan.plan === own.plan && plan.money === "priced"));
    assert.ok(providers.some((one) => one.provider === own.recipient.provider));

    // A second test of another part leaves what the first found.
    const second = value(await start(w, own.ai, { parts: ["draft"], withKey: false, limitsTold: [] })).written;
    assert.equal((second as { readonly give: unknown }).give, null);
    w.tests.reads = found(measured({ draft: 9 }));
    await w.fire(MINUTE);
    value(await w.choose(w.fay, w.asked("fay")));
    value(await w.choose(w.fay, w.asked("fay", { part: "draft" })));
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [LARGE] });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "administrators are asked for its name at the gateway, and a step under way presents nothing once that is corrected":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      w.ownAis.tells = "gateway-not-granted";
      const own = await saved(w);
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "gateway_name", ai: own.ai }]);
      assert.deepEqual(await w.look(ann, aiAttention, {}), []);
      const [item] = await w.queued(w.fay);
      assert.deepEqual(
        [item?.subject, item?.raised],
        [
          { kind: "ai", id: own.ai, title: STATED.name },
          { at: null, why: "since_unknown" },
        ],
      );
      assert.deepEqual(await w.queued(ann), []);
      const named = (gateway: string) => saved(w, { gateway: gateway as GatewayProvider }, own.ai);
      await named("custom-ours");
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
      assert.deepEqual(await w.queued(w.fay), []);

      const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [] });
      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold, door } = value(await test());
      assert.deepEqual(door, { gateway: "custom-ours" });
      await named("custom-others");
      refusedWith(await test(), "not_connected");
      // A step under way was given the door there was.
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "no_ai_offered");
      const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: entered } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(entered.keyDue as string, "k");
      await w.done(w.fay, confirmKeyEntered, { account });
      assert.deepEqual(value(await test()).door, { gateway: "custom-others" });
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "what Civicsmith made at the gateway for one since removed, and could not take away, is told once": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    w.ownAis.forgets = "gateway-not-granted";
    assert.equal((await w.done(w.fay, removeOwnAi, { ai: own.ai })).atGateway, "left");
    const [left] = await w.look(w.fay, aiAttention, {});
    assert.ok(left?.about === "left_at_gateway" && own.atGateway.state === "told");
    assert.deepEqual([left.gateway, left.aiName], [own.atGateway.gateway, STATED.name]);
    await w.done(w.fay, markAttentionSeen, { items: [left.item] });
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
  },

  "one removed takes the accounts on its plan with it, and each owner is told once": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [], name: "Ann's" });
    await w.done(w.fay, removeOwnAi, { ai: own.ai });
    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
    const [told] = await w.look(ann, aiAttention, {});
    assert.ok(told?.about === "account_removed");
    assert.deepEqual([told.aiName, told.removed.account], [STATED.name, account]);
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    await w.done(ann, markAttentionSeen, { items: [told.item] });
    assert.deepEqual(await w.look(ann, aiAttention, {}), []);
  },

  // canon:jg6v82 — Test an AI that isn't listed
  "one whose host no longer serves its model is offered again once saved, and a late report on the old model is not taken":
    async (state) => {
      const w = await world(state, { reach: { fetchList: null } });
      const own = await saved(w);
      const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [own.recipient] });
      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold } = value(await test());
      value(w.trouble(hold, { what: "model_gone" }));
      refusedWith(await test(), "no_ai_offered");
      await saved(w, { model: "local-8" }, own.ai);
      assert.equal(value(await test()).model, "local-8");
      value(w.trouble(hold, { what: "model_gone" }));
      value(await test());
    },
});
