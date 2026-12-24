// A team's own AI: what an administrator states of it, its test in the locked container, how it serves, and its going.
import assert from "node:assert/strict";
import type { TestFound } from "@civicsmith/fleet-ai-tester";
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiId,
  type AiTest,
  agreeToRecipient,
  aiAttention,
  aiCatalog,
  aiTestHolds,
  aiTests,
  allowAis,
  answerCheck,
  chooseAssistant,
  confirmKeyEntered,
  connectAccount,
  type Estimate,
  estimateTest,
  type OwnAi,
  ownersAi,
  reconnectAccount,
  removeOwnAi,
  saveOwnAi,
  sendTestResults,
  startTest,
  stopTest,
  writeCheck,
} from "../../contract.ts";
import { found, measured, NO_MARKS, spent } from "./gate.ts";
import { BUILT_IN, dollars, from, LARGE, MET, PRICES, UNMET } from "./lists.ts";
import { at, DAY, LIMITS, MINUTE, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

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
  gateway: "custom-ours" as GatewayProvider,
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
    named: null,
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
    for (const gateway of ["openai", "custom-", "custom-Ours", ""])
      refusedWith(await save(w, { gateway }), "arguments_malformed", gateway);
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
    assert.deepEqual(chosen.door, { gateway: STATED.gateway });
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

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "one the gateway has no name for is connected by no key there, and an account that was serves nothing": async (
    state,
  ) => {
    const w = await world(state);
    const own = await saved(w);
    const { account } = await w.account(w.fay, { kind: "team" }, { plan: own.plan, told: [own.recipient] });
    const { hold } = value(await w.seam.chooseToTest(await w.admit(w.fay), account));
    await saved(w, { gateway: null }, own.ai);
    const connect = (given: object) =>
      w.act(w.fay, connectAccount, {
        ...{ owner: { kind: "team" }, plan: own.plan, name: "Again", password: PASSWORD, told: [], limitsTold: LIMITS },
        given: given as never,
      });
    for (const way of ["key", "key_at_gateway"]) refusedWith(await connect({ way }), "way_not_offered", way);
    value(await connect({ way: "built_in" }));
    refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "no_ai_offered");
    const refusal = refusedWith(await w.seam.chooseToTest(await w.admit(w.fay), account), "no_ai_offered");
    assert.ok(JSON.stringify(refusal.notOffered).includes("way_ended"));
  },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "a changed address takes its result away and makes a new recipient; a changed name takes neither": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    value(await start(w, own.ai));
    w.tests.reads = found(measured({ ask: 10 }));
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
        ...{ named: null, limitsTold: [], password: PASSWORD },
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
    refusedWith(await start(w, ai, { named: " " }), "name_malformed");
    for (const code of [
      "tester_unavailable",
      "key_route_unavailable",
      "adapter_unknown",
      "address_refused",
      "prices_unstated",
      "test_malformed",
    ] as const) {
      w.tests.refuses = code;
      refusedWith(await start(w, ai), code);
      assert.deepEqual(await w.look(w.fay, aiTests, {}), []);
    }
    w.tests.refuses = null;
    const { test } = await started(w, ai);
    // A test the tester knows nothing of failed, once it has had time to start.
    await w.fire(MINUTE);
    assert.equal((await w.look(w.fay, aiTests, {}))[0]?.state, "running");
    await w.fire(10 * MINUTE);
    const [lost] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([lost?.state, lost?.because], ["failed", "test_not_known"]);
    refusedWith(await w.act(w.fay, stopTest, { test }), "test_absent");
    refusedWith(await w.act(w.fay, sendTestResults, { test, send: true }), "test_absent");
    refusedWith(await w.act(w.fay, aiTestHolds, { test }), "test_absent");
    refusedWith(await w.act(ann, aiTestHolds, { test }), "not_an_administrator");
  },

  // canon:jg6v82 — Test an AI that isn't listed
  "a test is stopped, and results are sent only where an administrator says so, and once": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const first = await started(w, ai);
    w.tests.reads = { state: "running", partsDone: [], spent, disclosure: null };
    const stopped = await w.done(w.fay, stopTest, { test: first.test });
    assert.deepEqual([stopped.state, stopped.spent, w.tests.stopped], ["stopped", spent, [first.test]]);
    const { test } = await started(w, ai);
    w.tests.reads = found(measured({ ask: 10 }));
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

  // canon:jg6v82 — Test an AI that isn't listed
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "an AI whose prices are not stated, or in another currency than the ceiling, is not tested, and no password is asked":
    async (state) => {
      const w = await world(state);
      const wrong = { password: "wrong" };
      const [input, output] = PRICES;
      const euros = PRICES.map((line) => ({ ...line, price: { ...line.price, currency: "EUR" } }));
      const later = [input, { ...output, aboveInput: 10 }];
      for (const prices of [{ known: false }, fact([input]), fact(later), fact(euros)]) {
        const { ai } = await saved(w, { prices });
        refusedWith(await start(w, ai, wrong), "prices_unstated", JSON.stringify(prices));
      }
      const free = PRICES.map((line) => ({ ...line, price: dollars("0") }));
      const { ai } = await saved(w, { prices: fact(free) });
      refusedWith(await start(w, ai, wrong), "password_wrong");
      value(await start(w, ai));
      assert.equal(w.tests.started.length, 1);
    },

  // canon:jg6v82 — Test an AI that isn't listed
  "a test is handed what was stated of the AI and the name the team agreed to, and nothing else": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const { test } = value(await start(w, ai, { named: " Oakland Watch " })).written as { readonly test: AiTest };
    assert.equal(test.named, "Oakland Watch");
    const { name, address, model, adapter, host, prices } = STATED;
    assert.deepEqual(w.tests.started, [
      {
        test: test.test,
        ai: { name, address, model, adapter, host, prices },
        withKey: true,
        parts: ["ask"],
        ceiling: dollars("5"),
        team: "Oakland Watch",
      },
    ]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a test whose start is not known, or whose tester is out of reach, is followed and never taken as failed": async (
    state,
  ) => {
    const w = await world(state);
    const { ai } = await saved(w);
    w.tests.refuses = "start_unknown";
    refusedWith(await start(w, ai), "start_unknown");
    w.tests.refuses = null;
    const now = async () => (await w.look(w.fay, aiTests, {}))[0];
    assert.equal((await now())?.state, "running");
    refusedWith(await start(w, ai), "test_running");
    w.tests.reads = { state: "unreachable" };
    await w.later(2 * DAY);
    await w.fire(MINUTE);
    assert.equal((await now())?.state, "running");
    const disclosure = { said: "How this key is used.", replied: null };
    w.tests.reads = { state: "failed", because: "key_absent", spent, disclosure };
    await w.fire(20 * MINUTE);
    const over = await now();
    assert.deepEqual(
      [over?.state, over?.because, over?.spent, over?.disclosure],
      ["failed", "key_absent", spent, disclosure],
    );
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a test stopped while the tester is out of reach is stopping until it is reached, and so is one whose AI is removed":
    async (state) => {
      const w = await world(state);
      const { ai } = await saved(w);
      const first = await started(w, ai);
      w.tests.stops = false;
      w.tests.reads = { state: "unreachable" };
      const states = async () => (await w.look(w.fay, aiTests, {})).map((one) => one.state);
      assert.equal((await w.done(w.fay, stopTest, { test: first.test })).state, "stopping");
      refusedWith(await start(w, ai), "test_running");
      await w.fire(MINUTE);
      assert.deepEqual(await states(), ["stopping"]);
      w.tests.stops = true;
      w.tests.reads = { state: "failed", because: "stopped", spent, disclosure: null };
      await w.fire(MINUTE);
      const [over] = await w.look(w.fay, aiTests, {});
      assert.deepEqual([over?.state, over?.because, over?.spent], ["stopped", "stopped", spent]);
      refusedWith(await w.act(w.fay, stopTest, { test: first.test }), "test_absent");

      await started(w, ai);
      w.tests.stops = false;
      await w.done(w.fay, removeOwnAi, { ai });
      assert.deepEqual(await states(), ["stopping", "stopped"]);
      w.tests.stops = true;
      await w.fire(MINUTE);
      assert.deepEqual(await states(), ["stopped", "stopped"]);
      assert.equal(w.tests.stopped.length, 2);
    },

  // canon:jg6v82 — Test an AI that isn't listed
  "results longer than a row are kept whole and sent as sealed, and ones that are not sealed are shown and not sent":
    async (state) => {
      const w = await world(state);
      const { ai } = await saved(w);
      const over = async (change: Partial<TestFound>) => {
        const { test } = await started(w, ai);
        w.tests.reads = found(measured({ ask: 10 }), change);
        await w.fire(MINUTE);
        return test;
      };
      // Characters of two halves, so that a piece may end between them.
      const said = `x${"\u{1F4DC}".repeat(800_000)}`;
      const sealed = "s".repeat(2_500_000);
      const long = await over({ holds: { said } as never, sealed });
      const { holds } = await w.look(w.fay, aiTestHolds, { test: long });
      assert.ok((holds as { readonly said: string }).said === said);
      await w.done(w.fay, sendTestResults, { test: long, send: true });
      const [first] = w.sent;
      assert.ok(first?.what === "test_results" && first.sealed === sealed);

      const open = await over({ sealed: null, unsealed: "no_results_key" });
      assert.equal((await w.look(w.fay, aiTests, {}))[0]?.unsealed, "no_results_key");
      assert.deepEqual(await w.look(w.fay, aiTestHolds, { test: open }), { holds: { questions: 12 } });
      refusedWith(await w.act(w.fay, sendTestResults, { test: open, send: true }), "results_unsealed");
      assert.equal((await w.done(w.fay, sendTestResults, { test: open, send: false })).sent, false);
      const huge = await over({ holds: null, sealed: null, unsealed: "too_long" });
      assert.deepEqual(await w.look(w.fay, aiTestHolds, { test: huge }), { holds: null });
    },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "a test cut short takes nothing from what an earlier one found, one that found worse does, and exploring needs investigating":
    async (state) => {
      const w = await world(state);
      const own = await saved(w);
      const after = async (read: ReturnType<typeof found>) => {
        await started(w, own.ai);
        w.tests.reads = read;
        await w.fire(MINUTE);
        const { entries } = await w.look(w.fay, aiCatalog, { project: null });
        const held = entries.find((entry) => entry.ai.ai === own.ai);
        assert.ok(held !== undefined && "result" in held.ai);
        return { parts: held.ai.result?.parts, notOffered: held.notOffered };
      };
      const cut = await after(found(measured({ ask: 10 }, 3), { endedEarly: "ceiling" }));
      assert.deepEqual(cut.notOffered.ask, [{ why: "part_not_rated", part: "ask", because: "unfinished" }]);
      assert.equal((await w.look(w.fay, aiTests, {}))[0]?.because, "ceiling");
      assert.equal((await after(found(measured({ ask: 10, explore: 10 })))).parts?.ask.verdict, "passes");
      const kept = await after(found(measured({ ask: 10 }, 3)));
      assert.deepEqual([kept.parts?.ask.verdict, kept.parts?.explore.because], ["passes", "after_investigating"]);
      const both = await after(found(measured({ investigate: 10 })));
      assert.deepEqual([both.parts?.investigate.verdict, both.parts?.explore.verdict], ["passes", "passes"]);
      const worse = await after(found(measured({ ask: 1 })));
      assert.deepEqual(worse.notOffered.ask, [{ why: "part_not_passed", part: "ask" }]);
      assert.equal(worse.parts?.explore.verdict, "passes");
      // What is no measure of the gate's says nothing of the AI, and stops no upkeep.
      const odd = await after(found(measured({ ask: 10 }), { measure: { version: 3 } as never }));
      assert.equal(odd.parts?.ask.verdict, "not_suitable");
    },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "tests found before any mark was set are judged once one is, each part by the newest that could rate it": async (
    state,
  ) => {
    const w = await world(state, { marks: NO_MARKS });
    const { ai } = await saved(w);
    const over = async (read: ReturnType<typeof found>) => {
      await started(w, ai);
      w.tests.reads = read;
      await w.fire(MINUTE);
    };
    const resultIn = async (of: World) => {
      const { entries } = await of.look(of.fay, aiCatalog, { project: null });
      const held = entries.find((entry) => entry.ai.ai === ai)?.ai;
      assert.ok(held !== undefined && "result" in held && held.result !== null);
      return held.result.parts;
    };
    await over(found(measured({ ask: 10, draft: 10 }, 3)));
    await over(found(measured({ ask: 10, draft: 10, check: 10 })));
    await over(found(measured({ ask: 1 })));
    await over(found(measured({ ask: 10, check: 1 }, 3)));
    const before = await resultIn(w);
    assert.deepEqual([before.ask.because, before.draft.because, before.check.because], Array(3).fill("no_mark"));
    const after = await resultIn(await world(state, { session: w.fay }));
    assert.deepEqual(
      [after.ask.verdict, after.draft.verdict, after.check.verdict],
      ["not_suitable", "passes", "passes"],
    );
  },

  // canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
  "exploring is judged beside the investigating the same test found": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    const after = async (tried: Parameters<typeof measured>[0]) => {
      await started(w, own.ai);
      w.tests.reads = found(measured(tried));
      await w.fire(MINUTE);
      const { entries } = await w.look(w.fay, aiCatalog, { project: null });
      const held = entries.find((entry) => entry.ai.ai === own.ai)?.ai;
      assert.ok(held !== undefined && "result" in held);
      return [held.result?.parts.investigate.verdict, held.result?.parts.explore.verdict];
    };
    assert.deepEqual(await after({ investigate: 1, explore: 1 }), ["not_suitable", "not_suitable"]);
    assert.deepEqual(await after({ investigate: 10, explore: 10 }), ["passes", "passes"]);
    assert.deepEqual(await after({ explore: 1 }), ["passes", "not_suitable"]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a test over before it was stopped keeps what it found, though the tester did not say so at once": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const { test } = await started(w, ai);
    w.tests.reads = { state: "unreachable" };
    assert.equal((await w.done(w.fay, stopTest, { test })).state, "stopping");
    w.tests.reads = found(measured({ ask: 10 }));
    await w.fire(MINUTE);
    const [over] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([over?.state, over?.spent, over?.parts?.ask.verdict], ["found", spent, "passes"]);
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a test's estimate is of the items its parts ask, at the prices stated": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const estimate = (parts: ("ask" | "draft")[], of = ai) => w.act(w.fay, estimateTest, { ai: of, parts });
    const read = async (parts: ("ask" | "draft")[], of = ai) => {
      const known = value(await estimate(parts, of)) as Extract<Estimate, { readonly known: true }>;
      assert.deepEqual([known.known, known.from], [true, "gate"]);
      return known;
    };
    const one = await read(["ask"]);
    const both = await read(["ask", "draft"]);
    assert.ok(one.calls.low > 0 && one.calls.high > one.calls.low && both.calls.low > one.calls.low);
    assert.ok(one.tokens !== null && both.tokens !== null && both.tokens.high > one.tokens.high);
    const [money] = one.money;
    // Two dollars a million at least, ten at most.
    assert.equal(Number(money?.low.amount), (one.tokens.low * 2) / 1_000_000);
    assert.equal(Number(money?.high.amount), (one.tokens.high * 10) / 1_000_000);
    const { ai: unpriced } = await saved(w, { prices: { known: false } });
    const untold = await read(["ask"], unpriced);
    assert.deepEqual([untold.money, untold.callsWithoutMoney], [[], one.calls]);
    refusedWith(await estimate(["ask"], from("own-none")), "ai_unknown");
    refusedWith(await w.act(await w.member("ann"), estimateTest, { ai, parts: ["ask"] }), "not_an_administrator");
  },

  // canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
  "what was recorded of it against the team's own check goes once its address is changed": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    const { check } = await w.done(w.fay, writeCheck, { words: "It is run by people we know." });
    const answer = { check, ai: own.ai, answer: UNMET, basis: "We asked." };
    await w.done(w.fay, answerCheck, answer);
    const answers = async () => (await w.look(w.fay, aiCatalog, { project: null })).teamChecks[0]?.answers.length;
    await saved(w, { name: "Renamed" }, own.ai);
    assert.equal(await answers(), 1);
    await saved(w, { address: "https://two.oakland-watch.org/" }, own.ai);
    assert.equal(await answers(), 0);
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
