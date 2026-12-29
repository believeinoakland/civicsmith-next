// What a call goes out with and leaves behind: counted once and filled in later, an account stopped, another model's
// answer, what an account's AI is told first, a credential refused, an empty credit, and a connection tested.
import assert from "node:assert/strict";
import {
  type AiAccount,
  agreeToRecipient,
  aiChanges,
  clearStop,
  confirmKeyEntered,
  openingStatement,
  ownersAi,
  reconnectAccount,
  removeAccount,
  setExploring,
  switchAccount,
} from "@civicsmith/slice-ai-accounts";
import { keepFromAi, type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, markAttentionSeen, myAi, shareCounts } from "../../contract.ts";
import { adapter, BUILT_IN, CLOUD, dollars, from, KEYS, LARGE, NORTH, SMALL, withAi, withPlan } from "./lists.ts";
import { actor, at, DAY, HOUR, LIMITS, MINUTE, QUESTION, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const choose = (w: World) => w.choose(w.fay, w.asked("fay"));
const credential = async (w: World, hold: Parameters<World["seam"]["credential"]>[1], who: unknown = w.fay) =>
  w.seam.credential(await w.admit(who), hold, true);

/** Connects an account again by a key. */
async function anew(w: World, { account }: Pick<AiAccount, "account">, session = w.fay) {
  const given = { way: "key" } as const;
  const args = { account, given, limitsTold: LIMITS };
  const { account: due } = await w.done(session, reconnectAccount, args);
  w.keys.set(due.keyDue as string, "new");
  return w.done(session, confirmKeyEntered, { account });
}
const mine = async (w: World) => (await w.look(w.fay, myAi, { project: null })).accounts[0];

export const Cases = casesObject({
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "a call reported again counts once, its later report filling in only what the first left unsaid": async (state) => {
    const w = await world(state, { list: withPlan(KEYS, { money: "reported" }) });
    await w.account(w.fay, OWN);
    const act = "one act";
    const { hold } = value(await w.choose(w.fay, w.asked("fay", { act })));
    const silent = {
      input: null,
      output: 7,
      cache_read: null,
      cache_write: null,
      cache_write_long: null,
      search: null,
    };
    const first = w.made(hold, { metered: silent, cost: null, charged: "not_said" });
    value(w.seam.count(first));
    const totals = () => w.seam.costOf(act)[0]?.totals;
    assert.deepEqual(totals(), { calls: 1, tokens: 7, callsWithoutTokens: 0, money: [], callsWithoutMoney: 1 });
    const later = { ...first, metered: { ...silent, input: 100, output: 999 }, cost: dollars("0.2") };
    value(w.seam.count(later));
    assert.deepEqual(totals(), {
      calls: 1,
      tokens: 107,
      callsWithoutTokens: 0,
      money: [dollars("0.2")],
      callsWithoutMoney: 0,
    });
    value(w.seam.count({ ...later, cost: dollars("9") }));
    assert.deepEqual(totals()?.money, [dollars("0.2")]);
  },

  "a call counts though its hold lapsed or was ended or its account removed, and none counts to no hold": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const act = "one act";
    const { hold } = value(await w.choose(w.fay, w.asked("fay", { act })));
    w.seam.end(hold);
    w.seam.end(hold);
    value(w.seam.count(w.made(hold)));
    w.pass(HOUR);
    await w.done(w.fay, removeAccount, { account });
    await w.fire(HOUR);
    value(w.seam.count(w.made(hold)));
    assert.equal(w.seam.costOf(act)[0]?.totals.calls, 2);
    refusedWith(w.seam.count(w.made(from("hold-none"))), "hold_absent");
    refusedWith(w.seam.count({ ...w.made(hold), at: "today" } as never), "arguments_malformed");
    refusedWith(await credential(w, hold), "hold_absent");
    refusedWith(await credential(w, from("hold-none")), "hold_absent");
  },

  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  "a call found charged to the gateway's credits, even by a later report, stops its account until an administrator clears it":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const own = await w.account(ann, OWN);
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      const call = w.made(hold, { charged: "not_said", cost: dollars("0.3") });
      assert.deepEqual(value(w.seam.count(call)), { stopped: false, otherModel: false });
      value(await credential(w, hold, ann));
      assert.equal(value(w.seam.count({ ...call, charged: "gateway_credits" })).stopped, true);
      assert.equal(value(w.seam.count({ ...call, charged: "gateway_credits" })).stopped, false);
      refusedWith(await credential(w, hold, ann), "account_stopped");
      refusedWith(await w.choose(ann, w.asked("ann")), "account_stopped");
      refusedWith(await w.seam.chooseToTest(await w.admit(ann), own.account), "account_stopped");
      const stop = { since: at(w.now()), charged: dollars("0.3") };
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told, [{ about: "stopped", account: own.account, whose: "another_owner", stop }]);
      refusedWith(await w.act(ann, clearStop, { account: own.account }), "not_an_administrator");
      await w.done(w.fay, clearStop, { account: own.account });
      value(await credential(w, hold, ann));
      // Another owner's account that is not stopped answers as one that is not there.
      refusedWith(await w.act(w.fay, clearStop, { account: own.account }), "account_absent");
      refusedWith(await w.act(w.fay, clearStop, { account: from("AIACCT-2026-none") }), "account_absent");
      const team = await w.account(w.fay, TEAM);
      refusedWith(await w.act(w.fay, clearStop, { account: team.account }), "not_stopped");
    },

  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  "a call first said to be charged to the account stops it once found charged to the gateway's credits, whatever is said after":
    async (state) => {
      const w = await world(state);
      await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const call = w.made(hold, { charged: "account" });
      assert.equal(value(w.seam.count(call)).stopped, false);
      assert.equal(value(w.seam.count({ ...call, charged: "gateway_credits" })).stopped, true);
      assert.equal(value(w.seam.count({ ...call, charged: "account" })).stopped, false);
      assert.equal(value(w.seam.count({ ...call, charged: "gateway_credits" })).stopped, false);
      refusedWith(await choose(w), "account_stopped");
    },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "an answer under another name than the AI's is kept, told to administrators, and counted in what the team shares":
    async (state) => {
      const w = await world(state, { list: withAi(LARGE, { answersAs: ["north-large@7"] }) });
      const ann = await w.member("ann");
      await w.account(ann, OWN);
      await w.done(w.fay, shareCounts, { on: true });
      const answered = async (answeredBy: string | null, ended: "answered" | "refused" | "failed" = "answered") => {
        const { hold } = value(await w.choose(ann, w.asked("ann")));
        return value(w.seam.count(w.made(hold, { answeredBy, ended }))).otherModel;
      };
      assert.deepEqual(
        [await answered("north-large@7"), await answered("north-large-2026-10-01"), await answered(null)],
        [false, false, false],
      );
      assert.equal(await answered("north-tiny", "refused"), true);
      assert.equal(await answered(null, "failed"), false);
      const [other] = (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === "another_model");
      assert.ok(other?.about === "another_model");
      assert.deepEqual([other.ai, other.answeredBy, other.since], [LARGE, "north-tiny", at(w.now())]);
      assert.deepEqual(await w.look(ann, aiAttention, {}), []);

      w.service.receives = false;
      await w.fire(DAY);
      assert.deepEqual(w.sent, []);
      // Switched on again while it is on, it sends what was still to be sent.
      await w.done(await w.signedIn("fay"), shareCounts, { on: true });
      w.service.receives = true;
      await w.fire(DAY);
      const counts = [{ ai: LARGE, day: "2026-12-22", calls: 5, errors: 1, refusals: 1, otherModel: 1 }];
      assert.deepEqual(w.sent, [{ what: "counts", counts }]);
      await w.fire(DAY);
      assert.equal(w.sent.length, 1);
    },

  "nothing is counted out to the service until an administrator chooses it": async (state) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    const ann = await w.member("ann");
    refusedWith(await w.act(ann, shareCounts, { on: true }), "not_an_administrator");
    await w.used(w.fay, "fay");
    await w.fire(DAY);
    assert.deepEqual(w.sent, []);
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "counts a service could not take for weeks are all sent once it does, some at each run and none twice": async (
    state,
  ) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    await w.done(w.fay, shareCounts, { on: true });
    await w.used(w.fay, "fay");
    w.pass(777);
    await w.used(w.fay, "fay");
    w.service.receives = false;
    await w.later(40 * DAY);
    await w.used(w.fay, "fay");
    await w.later(DAY);
    await w.fire();
    w.service.receives = true;
    await w.fire(DAY);
    await w.fire(DAY);
    await w.fire(DAY);
    const days = w.sent.flatMap((one) =>
      one.what === "counts" ? one.counts.map(({ day, calls }) => [day, calls]) : [],
    );
    assert.deepEqual(days, [
      ["2026-12-22", 2],
      ["2027-01-31", 1],
    ]);
  },

  "a credential the provider refused serves nothing until its owner connects again, and a report on the old one is not taken of the new":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const old = value(await choose(w)).hold;
      const { connecting } = value(await credential(w, old));
      value(w.trouble(hold, { what: "credential_refused" }));
      refusedWith(await choose(w), "not_connected");
      refusedWith(await credential(w, hold), "not_connected");
      refusedWith(await w.act(w.fay, switchAccount, { account, on: true }), "not_connected");
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told, [{ about: "reconnect", account, since: at(w.now()) }]);
      const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(w.fay, reconnectAccount, again);
      w.keys.set(due.keyDue as string, "new");
      refusedWith(await choose(w), "not_connected");
      await w.done(w.fay, confirmKeyEntered, { account });
      value(w.seam.trouble(old, connecting, { what: "credential_refused" }));
      value(await choose(w));
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an account's AI is told first whom it was connected for, in each call until one is reported to have carried it, and anew once connected again":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const own = await w.account(ann, OWN);
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      const opening = async () => value(await credential(w, hold, ann)).opening;
      const statement = { for: "one_member", statement: openingStatement("one_member") } as const;
      assert.deepEqual([await opening(), await opening()], [statement, statement]);
      // A call that went out without it leaves it to be said.
      value(w.seam.count(w.made(hold)));
      assert.deepEqual(await opening(), statement);
      const sent = at(w.now());
      const call = w.made(hold, { opening: { reply: null, objected: false } });
      value(w.seam.count(call));
      assert.equal(await opening(), null);
      const mine = async () => (await w.look(ann, myAi, { project: null })).accounts[0]?.opening;
      assert.deepEqual(await mine(), { ...statement, sent, reply: null, objected: false });
      // A later report of the call fills in what its AI said to it, and the first to say so stands.
      value(w.seam.count({ ...call, opening: { for: "one_member", reply: "Understood.", objected: false } }));
      value(w.seam.count(w.made(hold, { opening: { reply: "Again.", objected: false } })));
      assert.deepEqual(await mine(), { ...statement, sent, reply: "Understood.", objected: false });
      assert.deepEqual(await w.look(ann, aiAttention, {}), []);
      const { changes } = await w.look(ann, aiChanges, { of: OWN, after: null, limit: 1 });
      assert.deepEqual(
        [changes[0]?.what, changes[0]?.account, changes[0]?.set],
        ["opening_sent", own.account, { for: "one_member", objected: false }],
      );

      const given = { way: "key" } as const;
      await w.done(ann, reconnectAccount, { account: own.account, given, limitsTold: LIMITS });
      const [due] = (await w.look(ann, myAi, { project: null })).accounts;
      w.keys.set(due?.keyDue as string, "new");
      await w.done(ann, confirmKeyEntered, { account: own.account });
      assert.deepEqual([await mine(), await opening()], [null, statement]);
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a group's account says it is a group's, names nobody, and one that nothing was given to connect says nothing":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const project = await w.project(ann, "The Harbor");
      const accounts = [
        [ann, await w.account(ann, { kind: "project", project })],
        [w.fay, await w.account(w.fay, TEAM)],
      ] as const;
      for (const [who, { account }] of accounts) {
        const { hold } = value(await w.seam.chooseToTest(await w.admit(who), account));
        const { opening } = value(await credential(w, hold, who));
        assert.deepEqual(opening, { for: "group_of_members", statement: openingStatement("group_of_members") });
      }
      for (const whom of ["one_member", "group_of_members"] as const)
        for (const name of ["ann", "fay", "Harbor", "oakland"]) assert.ok(!openingStatement(whom).includes(name), name);
      // Every use an account may pay for is said: asked for, unasked, exploring, with nobody present, and looking by itself.
      for (const whom of ["one_member", "group_of_members"] as const)
        for (const use of [
          /work they ask for/,
          /suggest things they did not ask for/,
          /explore questions/,
          /while/,
          /read documents that/,
        ])
          assert.match(openingStatement(whom), use);
      assert.notEqual(openingStatement("one_member"), openingStatement("group_of_members"));
      const none = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
      const built = await w.account(w.fay, TEAM, none);
      const { hold } = value(await w.seam.chooseToTest(await w.admit(w.fay), built.account));
      assert.deepEqual(value(await credential(w, hold)), {
        presents: { by: "built_in" },
        connecting: 1,
        opening: null,
      });
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an AI's objection is told once to the account's owners, with its words, and use goes on": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(w.fay, TEAM);
    const { hold } = value(await choose(w));
    const reply = "This use may not be allowed.";
    value(w.seam.count(w.made(hold, { opening: { reply, objected: true } })));
    const [told, ...rest] = await w.look(w.fay, aiAttention, {});
    assert.ok(told?.about === "objection");
    assert.deepEqual([told.account, told.opening.reply, told.opening.objected, rest], [account, reply, true, []]);
    assert.deepEqual(await w.look(ann, aiAttention, {}), []);
    value(await credential(w, hold));
    value(await choose(w));
    await w.done(w.fay, markAttentionSeen, { items: [told.item] });
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    const [held] = (await w.look(w.fay, ownersAi, { of: { kind: "team" } })).accounts;
    assert.equal(held !== undefined && "opening" in held && held.opening?.reply, reply);
  },

  "a long reply is kept as far as it goes, and the call counts": async (state) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    const { hold } = value(await choose(w));
    value(w.seam.count(w.made(hold, { opening: { reply: "y".repeat(10_001), objected: false } })));
    const [held] = (await w.look(w.fay, myAi, { project: null })).accounts;
    assert.equal(held?.opening?.reply?.length, 10_000);
  },

  "an account with no credit left serves nothing, however long it waits, until its owner's test is answered": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const { hold } = value(await choose(w));
    value(w.trouble(hold, { what: "no_credit" }));
    const since = at(w.now());
    assert.equal(refusedWith(await choose(w), "no_credit").account, account);
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "no_credit", account, since }]);
    await w.later(3 * DAY);
    refusedWith(await choose(w), "no_credit");
    assert.deepEqual((await w.look(w.fay, myAi, { project: null })).accounts[0]?.health, { state: "no_credit", since });
    const test = async () => value(await w.seam.chooseToTest(await w.admit(w.fay), account)).hold;
    value(w.seam.count(w.made(await test(), { ended: "failed" })));
    refusedWith(await choose(w), "no_credit");
    value(w.seam.count(w.made(await test())));
    value(await choose(w));
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    // With another account to go on with, the work does not wait.
    const second = await w.account(w.fay, OWN, { name: "Second" });
    value(w.trouble(value(await choose(w)).hold, { what: "no_credit" }));
    const next = value(await choose(w));
    assert.deepEqual([next.account, next.movedFrom], [second.account, { account, why: "no_credit" }]);
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "an empty credit and a provider's limit last as long as they do though the provider was also said to be down since":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const until = from<never>(at(w.now() + 5 * HOUR));
      value(w.trouble(hold, { what: "limit", until }));
      const since = at(w.now());
      value(w.trouble(hold, { what: "no_credit" }));
      value(w.trouble(hold, { what: "limit", until: null }));
      value(w.trouble(hold, { what: "down" }));
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), [{ about: "no_credit", account, since }]);
      w.pass(2 * MINUTE);
      refusedWith(await choose(w), "no_credit");
      // A call that answered before the credit was found empty again says nothing of it, and does of the limit.
      const answered = w.made(hold);
      w.pass(1);
      value(w.trouble(hold, { what: "no_credit" }));
      value(w.seam.count(answered));
      refusedWith(await choose(w), "no_credit");
      value(w.seam.count(w.made(hold)));
      value(w.trouble(hold, { what: "limit", until }));
      value(w.trouble(hold, { what: "down" }));
      w.pass(2 * MINUTE);
      assert.equal(refusedWith(await choose(w), "limit_reached").until, until);
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "each member goes by one name with a provider, drawn at random and another with another, and work of no one's by none":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      await w.account(w.fay, TEAM);
      await w.done(ann, agreeToRecipient, NORTH);
      const name = async (session: string, who: string) => value(await w.choose(session, w.asked(who))).endUser;
      const [anns, again, fays] = [await name(ann, "ann"), await name(ann, "ann"), await name(w.fay, "fay")];
      assert.ok(anns !== null && /^user-[0-9a-f]{32}$/.test(anns));
      assert.equal(again, anns);
      assert.notEqual(fays, anns);
      await w.account(ann, OWN, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] });
      assert.notEqual(await name(ann, "ann"), anns);
      assert.equal(value(await w.choose(w.scheduler, w.asked("ann", { for: "team" }))).endUser, null);
    },

  "an answer cut short counts as a call that worked, and as neither an error nor a refusal": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, TEAM);
    await w.done(w.fay, shareCounts, { on: true });
    const { hold } = value(await w.seam.chooseToTest(await w.admit(w.fay), account));
    value(w.seam.count(w.made(hold, { ended: "cut_short" })));
    const [held] = (await w.look(w.fay, ownersAi, { of: { kind: "team" } })).accounts;
    assert.deepEqual(held !== undefined && "tested" in held && held.tested, { at: at(w.now()), worked: true });
    await w.fire(DAY);
    const counts = [{ ai: LARGE, day: "2026-12-22", calls: 1, errors: 0, refusals: 0, otherModel: 0 }];
    assert.deepEqual(w.sent, [{ what: "counts", counts }]);
  },

  // canon:7gsw18 — Connect an AI
  "one harmless call tests a connection, on or off and whatever is kept from AI, and the account says how it went":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = await w.account(w.fay, TEAM, { on: false });
      const test = async (who: string) => w.seam.chooseToTest(await w.admit(who), account);
      refusedWith(await test(ann), "not_an_administrator");
      refusedWith(await w.seam.chooseToTest(await w.admit(ann), from("AIACCT-2026-none")), "account_absent");
      refusedWith(await w.seam.chooseToTest(await w.admit(w.scheduler), account), "not_a_session");
      await w.done(w.fay, keepFromAi, { what: { kind: "team" }, on: true, reason: "Not yet" });
      const chosen = value(await test(w.fay));
      assert.deepEqual([chosen.room.calls, chosen.ai], [1, LARGE]);
      value(await credential(w, chosen.hold));
      const tested = async () => {
        const [held] = (await w.look(w.fay, ownersAi, { of: { kind: "team" } })).accounts;
        return held !== undefined && "tested" in held ? held.tested : null;
      };
      assert.equal(await tested(), null);
      value(w.seam.count(w.made(chosen.hold, { ended: "failed" })));
      assert.deepEqual(await tested(), { at: at(w.now()), worked: false });
      value(w.seam.count(w.made(value(await test(w.fay)).hold)));
      assert.deepEqual(await tested(), { at: at(w.now()), worked: true });
    },

  "a connection's test refuses an account with nothing to present, and one none of whose AIs this release can reach":
    async (state) => {
      const later = { adapter: adapter("north", 9) };
      const w = await world(state, { list: withAi(LARGE, later, withAi(SMALL, later)) });
      const waiting = await w.account(w.fay, OWN, { given: { way: "key_at_gateway" }, on: false });
      refusedWith(await w.seam.chooseToTest(await w.admit(w.fay), waiting.account), "not_connected");
      const { account } = await w.account(w.fay, OWN);
      refusedWith(await w.seam.chooseToTest(await w.admit(w.fay), account), "no_ai_offered");
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "what comes of a call is taken of the connecting it presented, though its step asked again after the account was connected again":
    async (state) => {
      const w = await world(state);
      const made = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const old = value(await credential(w, hold)).connecting;
      await anew(w, made);
      const now = value(await credential(w, hold));
      assert.ok(now.connecting > old && now.opening !== null);
      for (const what of ["credential_refused", "no_credit", "down"] as const)
        value(w.seam.trouble(hold, old, { what }));
      value(w.seam.trouble(hold, old, { what: "limit", until: null }));
      assert.deepEqual([(await mine(w))?.connection, (await mine(w))?.health], ["held", { state: "answering" }]);
      // Said to the AI of the old key, the statement is still to be said to the new one's.
      const opening = { reply: "Understood.", objected: false };
      value(w.seam.count(w.made(hold, { connecting: old, opening })));
      assert.deepEqual([value(await credential(w, hold)).opening, (await mine(w))?.opening], [now.opening, null]);
      value(w.seam.trouble(hold, now.connecting, { what: "no_credit" }));
      // An answer the old key had says nothing of the new one's credit.
      value(w.seam.count(w.made(hold, { connecting: old })));
      assert.equal((await mine(w))?.health.state, "no_credit");
      value(w.seam.trouble(hold, now.connecting, { what: "credential_refused" }));
      assert.equal((await mine(w))?.connection, "refused");
      for (const none of [0, now.connecting + 1])
        refusedWith(w.seam.count(w.made(hold, { connecting: none })), "arguments_malformed");
      assert.throws(() => w.seam.trouble(hold, -1, { what: "down" }), TypeError);
    },

  // canon:7gsw18 — Connect an AI
  "a connection's test is of what the account presented then: connected again, it was not tested": async (state) => {
    const w = await world(state);
    const made = await w.account(w.fay, OWN);
    const test = async () => value(await w.seam.chooseToTest(await w.admit(w.fay), made.account)).hold;
    value(w.seam.count(w.made(await test())));
    assert.equal((await mine(w))?.tested?.worked, true);
    const late = await test();
    const { connecting } = value(await credential(w, late));
    await anew(w, made);
    assert.equal((await mine(w))?.tested, null);
    value(w.seam.count(w.made(late, { connecting })));
    assert.equal((await mine(w))?.tested, null);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "of calls that each carried the statement, an objection is shown with its own words, whichever is reported first":
    async (state) => {
      const w = await world(state);
      await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const said = (reply: string | null, objected: boolean) => ({
        opening: { for: "one_member" as const, reply, objected },
      });
      const first = w.made(hold, said("Understood.", false));
      value(w.seam.count(first));
      assert.equal((await mine(w))?.opening?.reply, "Understood.");
      w.pass(1);
      const second = w.made(hold, said(null, true));
      value(w.seam.count(second));
      const told = async () => {
        const [one] = await w.look(w.fay, aiAttention, {});
        return one?.about === "objection" ? [one.opening.reply, one.opening.sent] : null;
      };
      assert.deepEqual(await told(), [null, second.at]);
      value(w.seam.count({ ...second, ...said("I object to this.", true) }));
      value(w.seam.count(w.made(hold, said("Fine by me.", false))));
      assert.deepEqual(await told(), ["I object to this.", second.at]);
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an objection waits to be seen though its account was connected again or removed, before it was reported or after":
    async (state) => {
      const w = await world(state);
      const made = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const objects = async (reply: string) => {
        const { connecting } = value(await credential(w, hold));
        return () => value(w.seam.count(w.made(hold, { connecting, opening: { reply, objected: true } })));
      };
      const told = async () =>
        (await w.look(w.fay, aiAttention, {})).map((one) => one.about === "objection" && one.opening.reply);
      (await objects("Before."))();
      await anew(w, made);
      assert.deepEqual(await told(), ["Before."]);
      const late = await objects("After.");
      await anew(w, made);
      late();
      const gone = await objects("Gone.");
      await w.done(w.fay, removeAccount, { account: made.account });
      gone();
      assert.deepEqual((await told()).sort(), ["After.", "Before.", "Gone."]);
      const items = (await w.look(w.fay, aiAttention, {})).flatMap((one) => ("item" in one ? [one.item] : []));
      await w.done(w.fay, markAttentionSeen, { items });
      assert.deepEqual(await told(), []);
    },

  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  // canon:g9d4dd — A member's own subscription serves only that member
  "a member's step presents nothing in another's session or run, and does in a run of theirs or the scheduler's call":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = await w.account(ann, OWN);
      await w.done(ann, setExploring, { account, exploring: "yes" });
      const question = { question: QUESTION, asker: actor("ann"), project: null } as const;
      const asked = { account, act: "explore-1", ...question, room: { tokens: 100, calls: 1 }, reads: 0 };
      const exploring = await w.seam.chooseToExplore(await w.admit(w.scheduler), asked);
      // Her account's exploring of her own question is hers too, though it is counted as nobody's.
      for (const { hold } of [value(await w.choose(ann, w.asked("ann"))), value(exploring)]) {
        for (const other of [w.fay, await w.assistant(w.fay)])
          refusedWith(await credential(w, hold, other), "hold_absent");
        for (const by of [ann, await w.assistant(ann), w.scheduler]) value(await credential(w, hold, by));
      }
    },
});
