// What a call leaves behind: counted once and filled in later, an account stopped, another model's answer, a token
// traded, a credential refused, and a connection tested.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiAttention,
  beginSignIn,
  clearStop,
  finishSignIn,
  keepFromAi,
  myAi,
  type OwnerGiven,
  ownersAi,
  reconnectAccount,
  removeAccount,
  shareCounts,
  switchAccount,
} from "../../contract.ts";
import { dollars, from, KEYS, LARGE, NORTH, SEAT, SMALL, withAi, withPlan } from "./lists.ts";
import { at, DAY, HOUR, MINUTE, PASSWORD, PLANTED, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const choose = (w: World) => w.choose(w.fay, w.asked("fay"));
const credential = async (w: World, hold: Parameters<World["seam"]["credential"]>[1], who: unknown = w.fay) =>
  w.seam.credential(await w.admit(who), hold);

/** An account by sign-in, on, whose token ends in eight hours. */
async function seat(w: World, session: string) {
  const { signIn } = await w.done(session, beginSignIn, {
    for: { owner: OWN, plan: SEAT, name: "Seat" },
    password: PASSWORD,
    told: [NORTH],
  });
  const { account } = await w.done(session, finishSignIn, { signIn, code: "c" });
  return w.done(session, switchAccount, { account, on: true });
}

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

  "a credential the provider refused serves nothing until its owner connects again, and a report on the old one is not taken of the new":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const { hold } = value(await choose(w));
      const old = value(await choose(w)).hold;
      value(w.seam.trouble(hold, { what: "credential_refused" }));
      refusedWith(await choose(w), "not_connected");
      refusedWith(await credential(w, hold), "not_connected");
      refusedWith(await w.act(w.fay, switchAccount, { account, on: true }), "not_connected");
      const told = await w.look(w.fay, aiAttention, {});
      assert.deepEqual(told, [{ about: "reconnect", account, since: at(w.now()) }]);
      await w.done(w.fay, reconnectAccount, { account, password: PASSWORD, given: { way: "key", key: "new" } });
      value(w.seam.trouble(old, { what: "credential_refused" }));
      value(await choose(w));
    },

  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  "a token about to end is traded once for the next, though two calls want it at the same time, in the assistant's call too":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      await seat(w, ann);
      w.pass(7 * HOUR + 50 * MINUTE);
      const again = await w.signedIn("ann");
      const run = await w.assistant(again);
      const { hold } = value(await w.choose(again, w.asked("ann")));
      const opened = async (who: unknown) => {
        const presents = value(await credential(w, hold, who));
        return presents.by === "secret" ? presents.secret.reveal() : presents.by;
      };
      assert.equal(await opened(run), `${PLANTED}-token-1`);
      assert.deepEqual(
        w.provider.heard.filter((said) => said.startsWith("renew")),
        [],
      );
      w.pass(6 * MINUTE);
      w.provider.gives = { gives: "token", token: "second", ends: at(w.now() + 8 * HOUR) };
      const both = await Promise.all([opened(run), opened(run)]);
      assert.deepEqual(
        w.provider.heard.filter((said) => said.startsWith("renew")),
        [`renew ${PLANTED}-token-1`],
      );
      assert.ok(both.every((token) => token === "second" || token === `${PLANTED}-token-1`));
      assert.equal(await opened(run), "second");
    },

  "a token the provider will not trade ends the connection, and one it cannot be asked about serves while it lasts":
    async (state) => {
      const w = await world(state);
      await seat(w, w.fay);
      await w.later(8 * HOUR - 2 * MINUTE);
      const { hold } = value(await choose(w));
      w.provider.gives = "provider_unavailable";
      value(await credential(w, hold));
      w.pass(3 * MINUTE);
      refusedWith(await credential(w, hold), "provider_unavailable");
      w.provider.gives = "sign_in_refused_by_provider";
      refusedWith(await credential(w, hold), "not_connected");
      refusedWith(await choose(w), "not_connected");
      assert.equal((await w.look(w.fay, myAi, { project: null })).accounts[0]?.connection, "refused");
    },

  "a token traded for a key has the key go to the gateway's store, and the token destroyed": async (state) => {
    const w = await world(state);
    await seat(w, w.fay);
    await w.later(8 * HOUR);
    const { hold } = value(await choose(w));
    w.provider.gives = { gives: "key", key: "sold-by-key" };
    const presents = value(await credential(w, hold));
    assert.equal(presents.by === "gateway" && w.keys.get(presents.place), "sold-by-key");
    assert.deepEqual(w.sealed(), []);
    // The step that presents the key now is believed of it.
    value(w.seam.trouble(hold, { what: "credential_refused" }));
    refusedWith(await choose(w), "not_connected");
  },

  "a step told of the token before is not believed of the key it was traded for": async (state) => {
    const w = await world(state);
    await seat(w, w.fay);
    const old = value(await choose(w)).hold;
    value(await credential(w, old));
    w.pass(29 * MINUTE);
    await w.later(8 * HOUR - 40 * MINUTE);
    const before = value(await choose(w)).hold;
    const { hold } = value(await choose(w));
    w.pass(9 * MINUTE);
    w.provider.gives = { gives: "key", key: "sold-by-key" };
    assert.equal(value(await credential(w, hold)).by, "gateway");
    value(w.seam.trouble(before, { what: "credential_refused" }));
    value(await choose(w));
  },

  "with the seal key gone from the copy, a step on a sealed token and a sign-in under way are both told so": async (
    state,
  ) => {
    const w = await world(state);
    await seat(w, w.fay);
    const { hold } = value(await choose(w));
    const { signIn } = await w.done(w.fay, beginSignIn, {
      for: { owner: OWN, plan: SEAT, name: "Another" },
      password: PASSWORD,
      told: [],
    });
    const again = await world(state, { sealKey: undefined, session: w.fay });
    refusedWith(await credential(again, hold), "seal_key_missing");
    refusedWith(await again.act(again.fay, finishSignIn, { signIn, code: "c" }), "seal_key_missing");
  },

  "a sealed token that will not open says so, and does not have its owner connect again": async (state) => {
    const w = await world(state);
    await seat(w, w.fay);
    const { hold } = value(await choose(w));
    w.spoil("sealed");
    refusedWith(await credential(w, hold), "secret_unreadable");
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
  },

  "a reference that no longer opens says so": async (state) => {
    const reach = { references: async () => (gone ? ({ ok: false, code: "reference_unreachable" } as const) : there) };
    let gone = false;
    const there = { ok: true, value: { reveal: () => "s" } } as const;
    const w = await world(state, { reach });
    await w.account(w.fay, OWN, { given: { way: "reference", reference: { store: "vault", name: "k" } } });
    const { hold } = value(await choose(w));
    gone = true;
    refusedWith(await credential(w, hold), "reference_unreachable");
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
      const later = { adapter: { name: "north", atLeast: 9, settings: null } };
      const w = await world(state, { list: withAi(LARGE, later, withAi(SMALL, later)) });
      const waiting = await w.account(w.fay, OWN, { given: { way: "key_at_gateway" }, on: false });
      refusedWith(await w.seam.chooseToTest(await w.admit(w.fay), waiting.account), "not_connected");
      const { account } = await w.account(w.fay, OWN);
      refusedWith(await w.seam.chooseToTest(await w.admit(w.fay), account), "no_ai_offered");
    },
});
