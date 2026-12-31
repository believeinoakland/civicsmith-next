// A team's own AI: what an administrator states of it, its test in the locked container, and its going.
import assert from "node:assert/strict";
import type { TestFound } from "@civicsmith/fleet-ai-tester";
import { type GatewayProvider, keyDoors } from "@civicsmith/fleet-keyholder";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiId,
  type AiTest,
  aiCatalog,
  aiTestHolds,
  aiTests,
  answerCheck,
  type Estimate,
  estimateTest,
  type OwnAi,
  removeOwnAi,
  saveOwnAi,
  sendTestResults,
  startTest,
  stopTest,
  writeCheck,
} from "../../contract.ts";
import { found, measured, NO_MARKS, spent } from "./gate.ts";
import { dollars, from, PRICES, UNMET } from "./lists.ts";
import { fact, STATED } from "./stated.ts";
import { actor, at, DAY, LIMITS, MINUTE, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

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

  // canon:jg6v82 — Test an AI that isn't listed
  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  "it is asked at its address on a plan of its own, and offered only for the parts a test found it to pass": async (
    state,
  ) => {
    const w = await world(state);
    const own = await saved(w);
    assert.equal(own.result, null);
    const on = { plan: own.plan, way: "key" } as const;
    const offered = (part: "ask" | "draft") =>
      w.held.now().offered(own.ai, on, { part, project: null, member: actor("fay") });
    assert.deepEqual(offered("ask"), [{ why: "part_not_tested", part: "ask" }]);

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
    assert.deepEqual(w.held.now().testsOver, []);
    w.tests.reads = found(measured({ ask: 10 }));
    await w.fire(MINUTE);
    const [done] = await w.look(w.fay, aiTests, {});
    assert.deepEqual([done?.state, done?.spent, done?.partsDone, done?.sent], ["found", spent, ["ask"], null]);
    assert.deepEqual([done?.parts?.ask.verdict, done?.unsealed, done?.because], ["passes", null, null]);
    assert.deepEqual(await w.look(w.fay, aiTestHolds, { test: begun.test.test }), { holds: { questions: 12 } });
    assert.deepEqual(w.held.now().testsOver, [begun.test.test]);

    assert.deepEqual([offered("ask"), offered("draft")], [[], [{ why: "part_not_tested", part: "draft" }]]);
    const [served] = w.held.now().asked(on);
    assert.deepEqual(
      [served?.ai, served?.address, served?.form?.adapter.name, served?.recipient],
      [own.ai, STATED.address, "south", own.recipient],
    );
    const { plans, providers, ownForms } = await w.look(w.fay, aiCatalog, { project: null });
    // Of the adapters this copy speaks through, only one that the tester has is offered.
    assert.deepEqual(
      ownForms.map(({ adapter }) => adapter),
      ["openai-chat"],
    );
    const plan = plans.find((one) => one.plan === own.plan);
    // The gateway adds the key by its own name for who serves the AI, which goes with each step.
    // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
    const { atGateway } = own;
    assert.ok(atGateway.state === "told");
    assert.deepEqual([plan?.money, plan?.keyDoor], ["priced", { gateway: atGateway.gateway }]);
    assert.ok(providers.some((one) => one.provider === own.recipient.provider));

    // A second test of another part leaves what the first found.
    const second = value(await start(w, own.ai, { parts: ["draft"], withKey: false, limitsTold: [] })).written;
    assert.equal((second as { readonly give: unknown }).give, null);
    // It is of the day it ended, though it is read a day later.
    w.tests.reads = found(measured({ draft: 9 }), { day: "2026-12-21" });
    await w.fire(MINUTE);
    const { result } = w.held.now().ai(own.ai) as OwnAi;
    assert.deepEqual([result?.day, result?.parts.draft.tested?.day], ["2026-12-21", "2026-12-21"]);
    assert.deepEqual([offered("ask"), offered("draft")], [[], []]);
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  // canon:jg6v82 — Test an AI that isn't listed
  "adding one that takes a key has the gateway told of its address, each by a name of its own, and one that takes none does not":
    async (state) => {
      const w = await world(state);
      const [one, two] = [await saved(w), await saved(w, { name: "Its twin" })];
      const names = w.gateway.told.map(({ name }) => name);
      assert.deepEqual(
        w.gateway.told.map(({ address }) => address),
        [STATED.address, STATED.address],
      );
      assert.ok(names[0] !== names[1] && names.every((name) => /^civicsmith-own-[0-9a-f]{32}$/.test(name)));
      assert.deepEqual(
        [one.atGateway, two.atGateway],
        names.map((name) => ({ state: "told", gateway: `custom-${name}` })),
      );
      assert.ok(w.held.now().plan(one.plan)?.ways.includes("key"));
      assert.deepEqual((await saved(w, { takesKey: false })).atGateway, { state: "not_needed" });
      // Saved again, it is not told of again.
      assert.deepEqual((await saved(w, { name: "Renamed" }, one.ai)).atGateway, one.atGateway);
      assert.equal(w.gateway.told.length, 2);
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "its address, and whether it takes a key, stay as they were added": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    refusedWith(await save(w, { address: "https://two.oakland-watch.org/" }, ai), "address_fixed");
    refusedWith(await save(w, { takesKey: false }, ai), "key_use_fixed");
    const { ai: keyless } = await saved(w, { takesKey: false });
    refusedWith(await save(w, { takesKey: true }, keyless), "key_use_fixed");
  },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  // canon:jg6v82 — Test an AI that isn't listed
  "where Civicsmith cannot tell the gateway it says why, and an administrator gives the name made there, and corrects it":
    async (state) => {
      const w = await world(state);
      const ours = (gateway: string) => ({ gateway: gateway as GatewayProvider });
      refusedWith(await save(w, ours("custom-ours")), "gateway_name_refused");
      const told = await saved(w);
      refusedWith(await save(w, ours("custom-ours"), told.ai), "gateway_name_refused");
      const { ai: keyless } = await saved(w, { takesKey: false });
      refusedWith(await save(w, { ...ours("custom-ours"), takesKey: false }, keyless), "gateway_name_refused");
      for (const [tells, because] of [
        ["gateway-not-granted", "declined"],
        ["store-not-installed", "not_installed"],
        ["lasting-key-absent", "not_installed"],
        ["not-installed", "not_installed"],
        ["keyholder-absent", "not_installed"],
        ["gateway-refused", "refused"],
        ["address-not-public", "refused"],
        ["gateway-changed", "changed_there"],
      ] as const) {
        w.gateway.tells = tells;
        const { ai, atGateway } = await saved(w);
        assert.deepEqual(atGateway, { state: "to_be_typed", because }, tells);
        await w.done(w.fay, removeOwnAi, { ai });
      }
      w.gateway.tells = "gateway-not-granted";
      const { ai, plan } = await saved(w);
      assert.deepEqual(w.held.now().atGateway, [{ needs: "name", ai }]);
      const asked = w.gateway.told.length;
      await w.fire(DAY);
      await w.later(0);
      assert.equal(w.gateway.told.length, asked);
      const door = keyDoors.find(({ gateway }) => gateway.startsWith("custom-"))?.gateway;
      assert.ok(door !== undefined && told.atGateway.state === "told");
      for (const gateway of ["openai", "custom-", "custom-Ours", "", door, told.atGateway.gateway])
        refusedWith(await save(w, ours(gateway), ai), "gateway_name_refused", gateway);
      w.accounts.told.length = 0;
      const typed = { state: "typed", gateway: "custom-ours" };
      assert.deepEqual((await saved(w, ours("custom-ours"), ai)).atGateway, typed);
      assert.deepEqual(w.held.now().plan(plan)?.keyDoor, ours("custom-ours"));
      assert.deepEqual((await saved(w, {}, ai)).atGateway, typed);
      await saved(w, ours("custom-ours"), ai);
      assert.deepEqual([w.held.now().atGateway, w.accounts.told], [[], []]);
      // A corrected name reaches the accounts connected by the one before.
      await saved(w, ours("custom-others"), ai);
      assert.deepEqual(w.accounts.told, [`${plan} known by another name, by fay`, "settled by fay"]);
      // What an administrator made there is left alone.
      const forgotten = w.gateway.forgotten.length;
      assert.equal((await w.done(w.fay, removeOwnAi, { ai })).atGateway, "nothing");
      assert.equal(w.gateway.forgotten.length, forgotten);
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a copy with no keyholder leaves the telling to an administrator, and an ask that was not answered is made again by the same name":
    async (state) => {
      const w = await world(state);
      for (const tells of [
        "gateway-unavailable",
        "keyholder-unreachable",
        "answer-unreadable",
        "request-unknown",
      ] as const) {
        w.gateway.tells = tells;
        const own = await saved(w);
        assert.deepEqual(own.atGateway, { state: "to_be_told", since: at(w.now()) }, tells);
        assert.ok(!w.held.now().plan(own.plan)?.ways.includes("key"));
        w.gateway.tells = "ok";
        await w.fire(15 * MINUTE);
        const [first, again] = w.gateway.told.slice(-2);
        assert.deepEqual(again, first);
        const now = w.held.now().ai(own.ai) as OwnAi;
        assert.deepEqual(now.atGateway, { state: "told", gateway: `custom-${first?.name}` });
      }
      const none = await world(state, { session: w.fay, reach: { gateway: null } });
      assert.deepEqual((await saved(none)).atGateway, { state: "to_be_typed", because: "not_installed" });
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "what the gateway was told is taken away once the keys are out, and never while an ask to tell may still arrive":
    async (state) => {
      const w = await world(state);
      const removed = async (ai: AiId) => (await w.done(w.fay, removeOwnAi, { ai })).atGateway;
      const { ai: first } = await saved(w);
      assert.equal(await removed(first), "gone");
      assert.deepEqual(w.gateway.forgotten, [w.gateway.told[0]?.name]);

      const { ai: keyed } = await saved(w);
      w.accounts.keysGone = false;
      assert.equal(await removed(keyed), "to_be_taken_away");
      await w.fire(15 * MINUTE);
      assert.equal(w.gateway.forgotten.length, 1);
      w.accounts.keysGone = true;
      w.gateway.forgets = "gateway-unavailable";
      await w.fire(15 * MINUTE);
      w.gateway.forgets = "ok";
      await w.fire(15 * MINUTE);
      await w.fire(DAY);
      assert.deepEqual(w.gateway.forgotten.slice(1), Array(2).fill(w.gateway.told[1]?.name));

      // Cloudflare may still do what it did not answer to, though another ask was refused since.
      await w.later(0);
      w.gateway.tells = "gateway-unavailable";
      const { ai: unanswered } = await saved(w);
      w.gateway.tells = "gateway-refused";
      await w.fire(15 * MINUTE);
      assert.equal(await removed(unanswered), "gone");
      w.gateway.tells = "gateway-unavailable";
      const { ai: late } = await saved(w);
      assert.equal(await removed(late), "to_be_taken_away");
      const before = w.gateway.forgotten.length;
      await w.fire(4 * MINUTE);
      assert.equal(w.gateway.forgotten.length, before);
      await w.fire(MINUTE + 1);
      assert.equal(w.gateway.forgotten.length, before + 1);
      assert.deepEqual(w.held.now().atGateway, []);
    },

  // canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
  "what cannot be taken away is left, and administrators are told by what name it stands there": async (state) => {
    const w = await world(state);
    const left: string[] = [];
    const removed = async (ai: AiId) => (await w.done(w.fay, removeOwnAi, { ai })).atGateway;
    const isLeft = () =>
      assert.deepEqual(
        w.held.now().atGateway,
        left.map((name) => ({ needs: "left", gateway: `custom-${name}`, aiName: STATED.name })),
      );
    for (const forgets of [
      "gateway-not-granted",
      "store-not-installed",
      "lasting-key-absent",
      "gateway-refused",
    ] as const) {
      const { ai } = await saved(w);
      w.gateway.forgets = forgets;
      assert.equal(await removed(ai), "left", forgets);
      left.push(String(w.gateway.told.at(-1)?.name));
      w.pass(1);
      isLeft();
    }
    // The keys are waited for no longer than a day.
    w.gateway.forgets = "ok";
    w.accounts.keysGone = false;
    const { ai } = await saved(w);
    assert.equal(await removed(ai), "to_be_taken_away");
    await w.fire(DAY);
    left.push(String(w.gateway.told.at(-1)?.name));
    isLeft();
    const asked = w.gateway.forgotten.length;
    await w.fire(DAY);
    assert.equal(w.gateway.forgotten.length, asked);
  },

  "one removed while the gateway is being told of it is taken away there afterwards": async (state) => {
    const w = await world(state);
    w.gateway.meanwhile = async () => {
      const [entry] = w.held.now().plans.slice(-1);
      const [own] = w.held.now().asked({ plan: entry?.plan as OwnAi["plan"], way: "built_in" });
      assert.equal((await w.done(w.fay, removeOwnAi, { ai: own?.ai as AiId })).atGateway, "to_be_taken_away");
    };
    refusedWith(await save(w), "ai_unknown");
    assert.deepEqual(w.gateway.forgotten, []);
    await w.fire(5 * MINUTE + 1);
    assert.deepEqual(w.gateway.forgotten, [w.gateway.told[0]?.name]);
    // One refused then left nothing there.
    w.gateway.tells = "gateway-not-granted";
    refusedWith(await save(w), "ai_unknown");
    await w.fire(DAY);
    assert.equal(w.gateway.forgotten.length, 1);
    assert.deepEqual(w.held.now().atGateway, []);
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "one that takes no key has no way by a key at the gateway": async (state) => {
    const w = await world(state);
    const own = await saved(w, { takesKey: false });
    const plan = w.held.now().plan(own.plan);
    assert.deepEqual([plan?.ways, plan !== null && "keyDoor" in plan], [["federated", "reference", "built_in"], false]);
    const work = { part: "ask", project: null, member: null } as const;
    const why = w.held.now().offered(own.ai, { plan: own.plan, way: "key" }, work);
    assert.deepEqual(why, [{ why: "way_ended" }]);
  },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "a changed host takes its result away and makes a new recipient; a changed name takes neither": async (state) => {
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
    const moved = await saved(w, { host: "Another host" }, own.ai);
    assert.equal(moved.result, null);
    assert.notDeepEqual(moved.recipient, own.recipient);
    assert.deepEqual(
      [own, moved].map(({ recipient }) => w.held.now().knows(recipient)),
      [false, true],
    );
    // What a test of the old one finds is not taken for the new.
    value(await start(w, own.ai));
    await saved(w, {}, own.ai);
    await w.fire(MINUTE);
    const { entries } = await w.look(w.fay, aiCatalog, { project: null });
    const held = entries.find((entry) => entry.ai.ai === own.ai)?.ai;
    assert.ok(held !== undefined && "result" in held && held.result === null);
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
  "what was recorded of it against the team's own check goes once its host is changed": async (state) => {
    const w = await world(state);
    const own = await saved(w);
    const { check } = await w.done(w.fay, writeCheck, { words: "It is run by people we know." });
    const answer = { check, ai: own.ai, answer: UNMET, basis: "We asked." };
    await w.done(w.fay, answerCheck, answer);
    const answers = async () => (await w.look(w.fay, aiCatalog, { project: null })).teamChecks[0]?.answers.length;
    await saved(w, { name: "Renamed" }, own.ai);
    assert.equal(await answers(), 1);
    await saved(w, { host: "Another host" }, own.ai);
    assert.equal(await answers(), 0);
  },

  "removing it takes the accounts on its plan with it in one act, and what they presented after it": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const own = await saved(w);
    await w.held.ready();
    refusedWith(await w.act(ann, removeOwnAi, { ai: own.ai }), "not_an_administrator");
    w.accounts.told.length = 0;
    w.accounts.fails = true;
    await assert.rejects(w.act(w.fay, removeOwnAi, { ai: own.ai }));
    assert.equal(w.held.now().ai(own.ai)?.ai, own.ai);
    w.accounts.fails = false;
    await w.done(w.fay, removeOwnAi, { ai: own.ai });
    assert.deepEqual(w.accounts.told, [`${own.plan} of ${STATED.name} gone by fay`, "settled by fay"]);
    assert.deepEqual([w.held.now().ai(own.ai), w.held.now().plan(own.plan)], [null, null]);
    refusedWith(await w.act(w.fay, removeOwnAi, { ai: own.ai }), "ai_unknown");
  },

  "a test stopped while the upkeep is reading it is still asked to end": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const { test } = await started(w, ai);
    w.tests.reads = { state: "running", partsDone: [], spent, disclosure: null };
    w.tests.stops = false;
    w.tests.meanwhile = async () => {
      w.tests.meanwhile = async () => {};
      assert.equal((await w.done(w.fay, stopTest, { test })).state, "stopping");
    };
    await w.fire(MINUTE);
    assert.equal((await w.look(w.fay, aiTests, {}))[0]?.state, "stopping");
    w.tests.stops = true;
    await w.fire(MINUTE);
    assert.equal((await w.look(w.fay, aiTests, {}))[0]?.state, "stopped");
    assert.deepEqual(w.tests.stopped, [test]);
  },

  "a test stopped while its start is being refused is absent": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    let refused = () => {};
    w.tests.starting = () => new Promise((done) => (refused = done));
    w.tests.refuses = "key_route_unavailable";
    w.tests.reads = { state: "unreachable" };
    const starting = start(w, ai);
    let test: AiTest | undefined;
    for (let turn = 0; test === undefined && turn < 1000; turn++) [test] = await w.look(w.fay, aiTests, {});
    assert.ok(test !== undefined);
    // Its start is refused after the test is marked to be stopped, while the tester is asked of it once more.
    w.tests.meanwhile = async () => {
      w.tests.meanwhile = async () => {
        refused();
        refusedWith(await starting, "key_route_unavailable");
      };
    };
    refusedWith(await w.act(w.fay, stopTest, { test: test.test }), "test_absent");
  },

  "results sent twice at once go once": async (state) => {
    const w = await world(state);
    const { ai } = await saved(w);
    const { test } = await started(w, ai);
    w.tests.reads = found(measured({ ask: 10 }));
    await w.fire(MINUTE);
    const send = () => w.act(w.fay, sendTestResults, { test, send: true });
    const both = await Promise.all([send(), send()]);
    assert.deepEqual(both.map((one) => one.ok).sort(), [false, true]);
    assert.equal(w.sent.length, 1);
  },
});
