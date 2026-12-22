// A team's own AI: what an administrator states of it, its test in the locked container, how it serves, and its going.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiId,
  type AiTest,
  agreeToRecipient,
  aiAttention,
  aiCatalog,
  aiTests,
  allowAis,
  chooseAssistant,
  confirmKeyEntered,
  connectAccount,
  estimateTest,
  type OwnAi,
  ownersAi,
  reconnectAccount,
  removeOwnAi,
  type SharedResult,
  saveOwnAi,
  sendTestResults,
  startTest,
  stopTest,
} from "../../contract.ts";
import { BUILT_IN, dollars, from, LARGE, listOf, PARTS, PRICES, withAi } from "./lists.ts";
import { at, LIMITS, MINUTE, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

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
    ].map((check) => [check, fact(true)]),
  ) as unknown as OwnAi["checks"],
  prices: fact(PRICES),
};
const spent = { calls: 4, tokens: 900, callsWithoutTokens: 0, money: [dollars("0.4")], callsWithoutMoney: 0 };
const partsOf = (passed: readonly string[]): SharedResult["parts"] =>
  Object.fromEntries(
    PARTS.map((part) => [part, { verdict: passed.includes(part) ? "passes" : "not_tested", limits: [], tested: null }]),
  ) as unknown as SharedResult["parts"];
const found = (passed: readonly string[]) => ({
  state: "found" as const,
  found: { parts: partsOf(passed), spent, sealed: "sealed-bytes", holds: { questions: 12 } },
});

const save = (w: World, change: object = {}, ai: AiId | null = null) =>
  w.act(w.fay, saveOwnAi, { ai, own: { ...STATED, ...change } });
const saved = (w: World, change: object = {}, ai: AiId | null = null) =>
  w.done(w.fay, saveOwnAi, { ai, own: { ...STATED, ...change } });
const start = (w: World, ai: AiId, change: object = {}) =>
  w.act(w.fay, startTest, {
    ai,
    parts: ["ask"],
    withKey: true,
    ceiling: dollars("5"),
    limitsTold: LIMITS,
    password: PASSWORD,
    ...change,
  });

const started = async (w: World, ai: AiId): Promise<AiTest> =>
  (value(await start(w, ai)).written as { readonly test: AiTest }).test;

export const Cases = casesObject({
  // canon:jg6v82 — Test an AI that isn't listed
  "an administrator's statement of an AI is held to its form, and each fault has its code": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    refusedWith(await w.act(ann, saveOwnAi, { ai: null, own: STATED }), "not_an_administrator");
    refusedWith(await save(w, { name: " " }), "name_malformed");
    refusedWith(await save(w, { adapter: "nobody" }), "adapter_unknown");
    refusedWith(await save(w, {}, from("own-none")), "ai_unknown");
    refusedWith(await save(w, { checks: {} }), "arguments_malformed");
    for (const address of [
      "http://ai.example.org/",
      "https://localhost/",
      "https://ai.local/v1",
      "https://10.0.0.1/",
      "https://[::1]/",
      "https://0x7f000001/",
      "https://metadata.internal/",
      "https://user:pass@ai.example.org/",
      "https://intranet/",
      "ai.example.org",
    ])
      refusedWith(await save(w, { address }), "address_refused", address);
    value(await save(w));
  },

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
    w.tests.reads = { state: "running", partsDone: ["ask"], spent };
    await w.fire(MINUTE);
    assert.deepEqual((await w.look(w.fay, aiTests, {}))[0]?.partsDone, ["ask"]);
    w.tests.reads = found(["ask"]);
    await w.fire(MINUTE);
    const [done] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([done?.state, done?.spent, done?.holds, done?.sent], ["found", spent, { questions: 12 }, null]);
    assert.ok((await w.look(w.fay, aiAttention, {})).some((one) => one.about === "test_done"));

    const chosen = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(
      [chosen.ai, chosen.address, chosen.adapter.name, chosen.recipient],
      [own.ai, STATED.address, "south", own.recipient],
    );
    refusedWith(await w.choose(w.fay, w.asked("fay", { part: "draft" })), "no_ai_offered");
    const { plans, providers } = await w.look(w.fay, aiCatalog, { project: null });
    assert.ok(plans.some((plan) => plan.plan === own.plan && plan.money === "priced"));
    assert.ok(providers.some((one) => one.provider === own.recipient.provider));

    // A second test of another part leaves what the first found.
    const second = value(await start(w, own.ai, { parts: ["draft"], withKey: false, limitsTold: [] })).written;
    assert.equal((second as { readonly give: unknown }).give, null);
    w.tests.reads = found(["draft"]);
    await w.fire(MINUTE);
    value(await w.choose(w.fay, w.asked("fay")));
    value(await w.choose(w.fay, w.asked("fay", { part: "draft" })));
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [LARGE] });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
  },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "a changed address takes its result away and makes a new recipient; a changed name takes neither": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    value(await start(w, own.ai));
    w.tests.reads = found(["ask"]);
    await w.fire(MINUTE);
    const renamed = await saved(w, { name: "Renamed", developer: "Another lab" }, own.ai);
    assert.deepEqual(
      [renamed.recipient, renamed.plan, renamed.result?.parts.ask.verdict],
      [own.recipient, own.plan, "passes"],
    );
    const moved = await saved(w, { address: "https://two.oakland-watch.org/" }, own.ai);
    assert.equal(moved.result, null);
    assert.notDeepEqual(moved.recipient, own.recipient);
    refusedWith(await w.act(w.fay, agreeToRecipient, own.recipient), "arguments_malformed");
    // What a test of the old one finds is not taken for the new.
    value(await start(w, own.ai));
    await saved(w, {}, own.ai);
    await w.fire(MINUTE);
    const { entries } = await w.look(w.fay, aiCatalog, { project: null });
    const held = entries.find((entry) => entry.ai.ai === own.ai)?.ai;
    assert.ok(held !== undefined && "result" in held && held.result === null);
  },

  // canon:jg6v82 — Test an AI that isn't listed
  // canon:er5np5 — The founder chooses how members reach the assistant
  "one that asks for no key leaves the team its built-in AI, and waits to be connected again once its host asks for one":
    async (state) => {
      const w = await world(state);
      const own = await saved(w);
      const none = { way: "built_in" } as const;
      const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, given: none, told: [] });
      await w.done(w.fay, chooseAssistant, { reach: "team" });
      const { accounts } = await w.look(w.fay, ownersAi, { of: { kind: "team" } });
      assert.deepEqual(
        accounts.map((one) => one.plan),
        [own.plan, BUILT_IN],
      );
      const test = async () => w.seam.chooseToTest(await w.admit(w.fay), account);
      const { hold } = value(await test());
      value(w.trouble(hold, { what: "credential_refused" }));
      refusedWith(await test(), "not_connected");
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told, [{ about: "reconnect", account, since: at(w.now()) }]);
      const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(due.keyDue as string, "k");
      await w.done(w.fay, confirmKeyEntered, { account });
      value(await test());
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

  "a test that cannot start leaves none running, and each other fault has its code": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { ai } = await saved(w);
    refusedWith(
      await w.act(ann, startTest, {
        ...{ ai, parts: ["ask"], withKey: false, ceiling: dollars("5") },
        ...{ limitsTold: [], password: PASSWORD },
      }),
      "not_an_administrator",
    );
    // A key goes to the keyholder, so its limits are told first; with none there is nothing to tell.
    refusedWith(await start(w, ai, { limitsTold: LIMITS.slice(1) }), "limits_not_told");
    refusedWith(await start(w, from("own-none")), "ai_unknown");
    refusedWith(await start(w, ai, { parts: [] }), "arguments_malformed");
    refusedWith(await start(w, ai, { parts: ["ask", "ask"] }), "arguments_malformed");
    refusedWith(await start(w, ai, { ceiling: dollars("0") }), "arguments_malformed");
    refusedWith(await start(w, ai, { password: "wrong" }), "password_wrong");
    w.tests.starts = false;
    refusedWith(await start(w, ai), "tester_unavailable");
    assert.deepEqual(await w.look(w.fay, aiTests, {}), []);
    w.tests.starts = true;
    const { test } = await started(w, ai);
    // A test the tester knows nothing of failed, once it has had time to start.
    await w.fire(MINUTE);
    assert.equal((await w.look(w.fay, aiTests, {}))[0]?.state, "running");
    await w.fire(10 * MINUTE);
    assert.equal((await w.look(w.fay, aiTests, {}))[0]?.state, "failed");
    refusedWith(await w.act(w.fay, stopTest, { test }), "test_absent");
    refusedWith(await w.act(w.fay, sendTestResults, { test, send: true }), "test_absent");
  },

  // canon:jg6v82 — Test an AI that isn't listed
  "a test is stopped, and results are sent only where an administrator says so, and once": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const first = await started(w, ai);
    w.tests.reads = { state: "running", partsDone: [], spent };
    const stopped = await w.done(w.fay, stopTest, { test: first.test });
    assert.deepEqual([stopped.state, stopped.spent, w.tests.stopped], ["stopped", spent, [first.test]]);
    const { test } = await started(w, ai);
    w.tests.reads = found(["ask"]);
    await w.fire(MINUTE);
    const send = (go: boolean) => w.act(w.fay, sendTestResults, { test, send: go });
    assert.equal((value(await send(false)).written as { readonly sent: boolean }).sent, false);
    assert.deepEqual(w.sent, []);
    w.service.receives = false;
    refusedWith(await send(true), "service_unavailable");
    w.service.receives = true;
    assert.equal((value(await send(true)).written as { readonly sent: boolean }).sent, true);
    assert.deepEqual(w.sent, [{ what: "test_results", sealed: "sealed-bytes" }]);
    refusedWith(await send(true), "test_absent");
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a test's estimate rests on what the listed AIs take for its parts, at the prices stated": async (state) => {
    const typical = {
      ...listOf().ais[0]?.typical,
      ask: { calls: { low: 2, high: 4 }, tokens: { low: 1000, high: 2000 }, money: null, over: 7 },
    };
    const w = await world(state, { list: withAi(LARGE, { typical: typical as never }) });
    const { ai } = await saved(w);
    const estimate = (parts: ("ask" | "draft")[], of = ai) => w.act(w.fay, estimateTest, { ai: of, parts });
    assert.deepEqual(value(await estimate(["ask"])), {
      known: true,
      from: "list",
      calls: { low: 2, high: 4 },
      tokens: { low: 1000, high: 2000 },
      money: [{ low: dollars("0.002"), high: dollars("0.02") }],
      callsWithoutMoney: { low: 0, high: 0 },
    });
    assert.deepEqual(value(await estimate(["ask", "draft"])), { known: false });
    const { ai: free } = await saved(w, { prices: { known: false } });
    const unpriced = value(await estimate(["ask"], free)) as {
      readonly money: unknown;
      readonly callsWithoutMoney: unknown;
    };
    assert.deepEqual([unpriced.money, unpriced.callsWithoutMoney], [[], { low: 2, high: 4 }]);
    refusedWith(await estimate(["ask"], from("own-none")), "ai_unknown");
  },

  "removing it takes the accounts on its plan with it, whoever's, and each owner is told once": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    const { account } = await w.account(ann, { kind: "own" }, { plan: own.plan, told: [], name: "Ann's" });
    refusedWith(await w.act(ann, removeOwnAi, { ai: own.ai }), "not_an_administrator");
    await w.done(w.fay, removeOwnAi, { ai: own.ai });
    assert.equal(w.keys.size, 0);
    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
    const [told] = await w.look(ann, aiAttention, {});
    assert.ok(told?.about === "account_removed");
    assert.deepEqual([told.aiName, told.removed.account, told.removed.name], [STATED.name, account, "Ann's"]);
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    refusedWith(await w.act(w.fay, removeOwnAi, { ai: own.ai }), "ai_unknown");
    refusedWith(
      await w.act(ann, connectAccount, {
        owner: { kind: "own" },
        plan: own.plan,
        name: "n",
        password: PASSWORD,
        given: { way: "key" },
        told: [],
        limitsTold: LIMITS,
      }),
      "plan_unknown",
    );
  },
});
