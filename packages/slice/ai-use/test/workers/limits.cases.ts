// An account's limits, the room steps hold against them, what calls cost and who paid, and the estimate before.
import assert from "node:assert/strict";
import { setProjectSight } from "@civicsmith/kernel-authority";
import { setTeamZone } from "@civicsmith/kernel-instance";
import {
  type AccountLimit,
  type AiAccountId,
  type AiUse,
  acceptWarning,
  agreeToRecipient,
  openAccount,
  orderAccounts,
  setAccountAis,
  setLimits,
  switchAccount,
} from "@civicsmith/slice-ai-accounts";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, aiUse, type CallMade, myAi } from "../../contract.ts";
import {
  dollars,
  FREE,
  from,
  KEYS,
  LARGE,
  listOf,
  NORTH,
  PRICES,
  reached,
  SEAT,
  SMALL,
  SOUTH,
  SOUTHERN,
  stated,
  withAi,
  withPlan,
} from "./lists.ts";
import { DAY, HOUR, MINUTE, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };

const limit = (most: number | string, change: Partial<AccountLimit> & { readonly unit?: "tokens" | "calls" } = {}) => {
  const { unit = "tokens", ...rest } = change;
  const amount = typeof most === "string" ? { in: "money", most: dollars(most) } : { in: unit, most };
  return { covers: "all", counts: "everyone", per: "day", does: "stop", amount, ...rest } as AccountLimit;
};
const set = (w: World, account: AiAccountId, ...limits: AccountLimit[]) =>
  w.done(w.fay, setLimits, { account, limits });
const metered = (input: number | null, output: number | null, more: object = {}): Partial<CallMade> => ({
  metered: { input, output, cache_read: null, cache_write: null, cache_write_long: null, search: null, ...more },
});
const standing = async (w: World) => {
  const [held] = (await w.look(w.fay, myAi, { project: null })).accounts;
  return held?.limits[0];
};
const choose = (w: World, room = { tokens: 1000, calls: 2 }) => w.choose(w.fay, w.asked("fay", { room }));

export const Cases = casesObject({
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "steps running together share what a limit leaves, one more waits, and what a step did not use is given back": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit(1500), limit(3, { unit: "calls" }));
    const first = value(await choose(w));
    const second = value(await choose(w));
    assert.deepEqual(
      [first.room, second.room],
      [
        { tokens: 1000, calls: 2, money: null },
        { tokens: 500, calls: 1, money: null },
      ],
    );
    assert.deepEqual(refusedWith(await choose(w), "room_taken").limit, {
      covers: "all",
      counts: "everyone",
      per: "day",
    });
    value(w.seam.count(w.made(first.hold, metered(100, 100))));
    refusedWith(await choose(w), "room_taken");
    w.seam.end(first.hold);
    assert.deepEqual(value(await choose(w)).room, { tokens: 800, calls: 1, money: null });
    // A step cut short gives its room back at its instant.
    w.pass(30 * MINUTE);
    const long = value(await choose(w));
    assert.deepEqual(long.room, { tokens: 1000, calls: 2, money: null });
    // One that goes on holds it while a call it was allowed late may be under way.
    w.pass(20 * MINUTE);
    value(await w.seam.credential(await w.admit(w.fay), long.hold, true));
    w.pass(29 * MINUTE);
    refusedWith(await choose(w), "room_taken");
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a limit reached refuses, for its own use alone where it covers one, and for each member apart where it says so":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = await w.account(w.fay, TEAM);
      await w.done(w.fay, openAccount, { account, to: { projects: false, members: true } });
      await w.done(ann, orderAccounts, { owner: OWN, accounts: [account] });
      await w.account(ann, OWN, { on: false });
      await set(w, account, limit(1, { covers: "draft", unit: "calls" }));
      await w.used(w.fay, "fay", {}, { part: "draft" });
      refusedWith(await w.choose(w.fay, w.asked("fay", { part: "draft" })), "limit_reached");
      await w.used(w.fay, "fay");
      const each = { counts: "each_member", unit: "calls" } as const;
      await set(w, account, limit(2, each));
      refusedWith(await w.choose(w.fay, w.asked("fay")), "limit_reached");
      assert.deepEqual(value(await w.choose(ann, w.asked("ann"))).room.calls, 2);
      const held = (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === "limit");
      assert.deepEqual(
        held.map((one) => "limit" in one && one.limit.used),
        [{ in: "calls", most: 2 }],
      );
    },

  // canon:0c78dx — Set a limit on your account, if you want one: for everything or for one use, a day or a month
  "a day is the team's own, and UTC's while it has stated no zone; a call keeps its instant, so a zone set later moves it":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      // 23:30 of the 22nd in UTC, and 15:30 there; then 01:30 of the 23rd, which is still the 22nd in Oakland.
      await w.later(5.5 * HOUR);
      await w.used(w.fay, "fay");
      await w.later(2 * HOUR);
      await set(w, account, limit(1, { unit: "calls" }));
      const before = await standing(w);
      assert.deepEqual([before?.used, before?.begins], [{ in: "calls", most: 0 }, "2026-12-23T00:00:00.000Z"]);
      await w.done(w.fay, setTeamZone, { zone: "America/Los_Angeles" });
      const after = await standing(w);
      assert.deepEqual(
        [after?.used, after?.begins, after?.ends],
        [{ in: "calls", most: 1 }, "2026-12-22T08:00:00.000Z", "2026-12-23T08:00:00.000Z"],
      );
      refusedWith(await choose(w), "limit_reached");
      await w.later(DAY);
      value(await choose(w));
      await set(w, account, limit(1, { unit: "calls", per: "month" }));
      const month = await standing(w);
      assert.deepEqual([month?.begins, month?.ends], ["2026-12-01T08:00:00.000Z", "2027-01-01T08:00:00.000Z"]);
      refusedWith(await choose(w), "limit_reached");
      await w.later(9 * DAY);
      value(await choose(w));
    },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit in money holds room by the plan's prices, and counts what each call cost by them, exactly": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit("0.012"));
    // A thousand tokens cost at most a cent, at ten dollars a million.
    const first = value(await choose(w));
    assert.deepEqual(first.room.money, dollars("0.01"));
    assert.deepEqual(value(await choose(w)).room.money, dollars("0.002"));
    refusedWith(await choose(w), "room_taken");
    value(w.seam.count(w.made(first.hold, metered(300, 100))));
    w.seam.end(first.hold);
    const held = await standing(w);
    assert.deepEqual([held?.used, held?.unstated], [{ in: "money", most: dollars("0.0016") }, null]);
    assert.deepEqual(w.seam.costOf("none"), []);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a call may write and search no more than the money left buys once it has read, all of its step's calls together":
    async (state) => {
      const search = { metered: "search", units: 1_000, price: dollars("10"), aboveInput: null } as const;
      const w = await world(state, { list: withAi(LARGE, { plans: [reached(KEYS, stated([...PRICES, search]))] }) });
      const { account } = await w.account(w.fay, OWN);
      await w.done(w.fay, setAccountAis, { account, ais: [LARGE] });
      await set(w, account, limit("0.05"));
      const { hold, room } = value(await choose(w, { tokens: 100_000, calls: 9 }));
      assert.deepEqual(room, { tokens: 100_000, calls: 9, money: dollars("0.05") });
      const wants = { reads: 5_000, writes: 16_000, searches: 0, opens: false };
      const fits = (made: Parameters<typeof w.seam.fits>[2], more: object = {}) =>
        w.seam.fits(hold, room, made, { ...wants, ...more });
      // A cent for the reading leaves four, at a cent a thousand written; a statement goes out with as long an answer.
      assert.deepEqual(value(fits([])), { writes: 4_000, searches: 0 });
      assert.deepEqual(value(fits([], { opens: true })), { writes: 2_000, searches: 0 });
      assert.deepEqual(value(fits([], { searches: 8 })), { writes: 2_000, searches: 2 });
      refusedWith(fits([], { reads: 25_000 }), "room_taken");
      // One under way counts for all it had leave for, and once counted for what it cost.
      const before = w.made(hold, metered(500, 100));
      const made = [{ call: before.call, reads: 5_000, writes: 3_000, searches: 0 }];
      refusedWith(fits(made), "room_taken");
      assert.deepEqual(value(fits(made, { reads: 1_000 })), { writes: 800, searches: 0 });
      value(w.seam.count(before));
      assert.deepEqual(value(fits(made)), { writes: 3_800, searches: 0 });
    },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  // canon:pt2ag7 — The owner of a project's or the team's AI account can give each member a budget on it for a day or a month
  "a limit that leaves too little for what a step must send is reached for it, and the next account serves; room that others hold is waited for":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const needs = (reads: number) => w.choose(w.fay, w.asked("fay", { reads }));
      const each = { covers: "all", counts: "everyone", per: "day" } as const;
      const ends = "2026-12-23T00:00:00.000Z";
      for (const [one, most] of [
        [limit(500), { in: "tokens", most: 500 }],
        // Five hundred tokens cost more than this.
        [limit("0.0005"), { in: "money", most: dollars("0.0005") }],
      ] as const) {
        await set(w, account, one);
        const refusal = refusedWith(await needs(500), "limit_reached");
        assert.deepEqual([refusal.limit, refusal.leaves], [each, { most, ends }]);
        const { hold } = value(await needs(0));
        w.seam.end(hold);
      }
      await set(w, account, limit(1500));
      const { hold } = value(await needs(800));
      refusedWith(await needs(600), "room_taken");
      w.seam.end(hold);
      await set(w, account, limit(500));
      const { account: other } = await w.account(w.fay, OWN);
      const chosen = value(await needs(600));
      assert.deepEqual([chosen.account, chosen.movedFrom], [other, { account, why: "limit" }]);
    },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a call that took nothing counts as a call and nothing else, where nothing prices it too": async (state) => {
    const w = await world(state, { list: withPlan(KEYS, { money: "reported" }) });
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit("0.015"));
    const { hold } = value(await choose(w));
    const none = { cache_read: 0, cache_write: 0, cache_write_long: 0, search: 0 };
    value(w.seam.count({ ...w.made(hold, metered(0, 0, none)), ended: "failed" }));
    w.seam.end(hold);
    const held = await standing(w);
    assert.deepEqual([held?.used, held?.unstated], [{ in: "money", most: dollars("0") }, null]);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "where nothing prices a call, the next waits for what the one before cost": async (state) => {
    const w = await world(state, { list: withPlan(FREE, { trainsOnContent: null }) });
    const { account } = await w.account(w.fay, OWN, { plan: FREE, told: [SOUTHERN] });
    await set(w, account, limit("1"));
    const { hold, room } = value(await choose(w, { tokens: 100_000, calls: 9 }));
    const fits = (...calls: readonly string[]) =>
      w.seam.fits(
        hold,
        room,
        calls.map((call) => ({ call, reads: 10, writes: 10, searches: 0 })),
        { reads: 5_000, writes: 16_000, searches: 1, opens: false },
      );
    assert.deepEqual(value(fits()), { writes: 16_000, searches: 1 });
    const [first, last] = [w.made(hold), w.made(hold)];
    refusedWith(fits(first.call), "room_taken");
    value(w.seam.count({ ...first, cost: dollars("0.4") }));
    value(fits(first.call));
    value(w.seam.count({ ...last, cost: dollars("0.7") }));
    refusedWith(fits(first.call, last.call), "room_taken");
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a call whose cost nobody states keeps its room counted against a limit in money, until its cost is reported": async (
    state,
  ) => {
    const w = await world(state, { list: withPlan(KEYS, { money: "reported" }) });
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit("0.015"));
    const { hold } = value(await choose(w));
    const silent = w.made(hold, metered(null, null));
    value(w.seam.count(silent));
    w.seam.end(hold);
    const held = await standing(w);
    assert.deepEqual(
      [held?.used, held?.unstated],
      [
        { in: "money", most: dollars("0") },
        { calls: 1, counted: { in: "money", most: dollars("0.01") } },
      ],
    );
    assert.deepEqual(value(await choose(w)).room.money, dollars("0.005"));
    value(w.seam.count({ ...silent, cost: dollars("0.001") }));
    const told = await standing(w);
    assert.deepEqual([told?.used, told?.unstated], [{ in: "money", most: dollars("0.001") }, null]);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a call whose tokens nobody states keeps its room counted against a limit in tokens": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN, { plan: SEAT });
    await set(w, account, limit(1500));
    await w.used(w.fay, "fay", metered(null, null));
    const held = await standing(w);
    assert.deepEqual(
      [held?.used, held?.unstated],
      [
        { in: "tokens", most: 0 },
        { calls: 1, counted: { in: "tokens", most: 1000 } },
      ],
    );
    assert.equal(value(await choose(w)).room.tokens, 500);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a limit in money binds no account one of whose AIs is priced in another currency, at setting it or after": async (
    state,
  ) => {
    const euros = PRICES.map((line) => ({ ...line, price: { amount: line.price.amount, currency: "EUR" } }));
    const list = withAi(LARGE, { plans: [reached(KEYS, stated(euros))] });
    const w = await world(state, { list });
    const { account } = await w.account(w.fay, OWN);
    for (const currency of ["USD", "EUR"])
      refusedWith(
        await w.act(w.fay, setLimits, {
          account,
          limits: [limit("5", { amount: { in: "money", most: { amount: "5", currency } } })],
        }),
        "money_not_measurable",
        currency,
      );
    await w.done(w.fay, setAccountAis, { account, ais: [SMALL] });
    await set(w, account, limit("5"));
    assert.deepEqual(value(await choose(w)).room.money, dollars("0.01"));
    await w.done(w.fay, setAccountAis, { account, ais: [LARGE, SMALL] });
    refusedWith(await choose(w), "money_not_measurable");
    assert.equal((await standing(w))?.measurable, false);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a step begun before a limit in money, whose cost nothing tells, holds all the limit leaves until it is stated":
    async (state) => {
      const w = await world(state, { list: withPlan(FREE, { trainsOnContent: null }) });
      const { account } = await w.account(w.fay, OWN, { plan: FREE, told: [SOUTHERN] });
      const { hold } = value(await choose(w));
      await set(w, account, limit("1"));
      refusedWith(await choose(w), "room_taken");
      const silent = w.made(hold);
      value(w.seam.count(silent));
      w.seam.end(hold);
      assert.deepEqual((await standing(w))?.unstated, { calls: 1, counted: { in: "money", most: dollars("1") } });
      refusedWith(await choose(w), "limit_reached");
      value(w.seam.count({ ...silent, cost: dollars("0.25") }));
      assert.deepEqual(value(await choose(w)).room.money, dollars("0.75"));
    },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "without prices, room is held by what the list says such work costs, before this copy's own steps stated any and after":
    async (state) => {
      const typical = {
        ...listOf().ais[0]?.forms[0]?.typical,
        ask: {
          calls: { low: 1, high: 1 },
          tokens: { low: 100, high: 200 },
          money: { low: dollars("0.01"), high: dollars("0.02") },
          over: 9,
        },
      };
      const w = await world(state, {
        list: withAi(SOUTH, { typical: typical as never }, withPlan(FREE, { trainsOnContent: null })),
      });
      const { account } = await w.account(w.fay, OWN, { plan: FREE, told: [SOUTHERN] });
      // Begun before the limit, it counts for what such work costs.
      await w.used(w.fay, "fay");
      await set(w, account, limit("1"));
      assert.deepEqual((await standing(w))?.unstated, { calls: 1, counted: { in: "money", most: dollars("0.02") } });
      for (let step = 0; step < 5; step += 1) await w.used(w.fay, "fay");
      assert.deepEqual(value(await choose(w)).room.money, dollars("0.02"));
    },

  "with neither prices nor past use, a limit in money lets one step go at a time": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN, { plan: FREE, on: false, told: [SOUTHERN] });
    refusedWith(
      await w.act(w.fay, setLimits, {
        account,
        limits: [
          limit("1"),
          limit("1", { per: "month", amount: { in: "money", most: { amount: "1", currency: "EUR" } } }),
        ],
      }),
      "money_not_measurable",
    );
    await set(w, account, limit("1"));
    await w.done(w.fay, acceptWarning, { account, version: "warning-1" });
    await w.done(w.fay, switchAccount, { account, on: true });
    const { hold, room } = value(await choose(w));
    assert.deepEqual(room.money, dollars("1"));
    refusedWith(await choose(w), "room_taken");
    value(w.seam.count(w.made(hold, { cost: dollars("0.25") })));
    w.seam.end(hold);
    assert.deepEqual(value(await choose(w)).room.money, dollars("0.75"));
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit in money that a later list leaves with no way to measure refuses until the limits are set again": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit("5"));
    w.published.list = await w.key.sign({ ...withPlan(KEYS, { money: "none" }), number: 2 });
    await w.fire();
    refusedWith(await choose(w), "money_not_measurable");
    assert.equal((await standing(w))?.measurable, false);
    assert.ok((await w.look(w.fay, aiAttention, {})).some((one) => one.about === "limit_unmeasurable"));
    await set(w, account, limit(5000));
    value(await choose(w));
  },

  "an alert stops nothing": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    await set(w, account, limit(1, { unit: "calls", does: "alert" }));
    await w.used(w.fay, "fay");
    assert.deepEqual(value(await choose(w)).room, { tokens: 1000, calls: 2, money: null });
  },

  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "use is answered by day, member, type and AI, to the payer's owners and to each member of their own": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(w.fay, TEAM);
    await w.done(ann, agreeToRecipient, NORTH);
    await w.used(ann, "ann", metered(1000, 100));
    await w.used(ann, "ann", metered(1000, 100));
    await w.used(ann, "ann", { ...metered(5, null), cost: null }, { part: "draft" });
    await w.later(DAY);
    await w.used(w.fay, "fay", { ...metered(10, 10), cost: { amount: "0.5", currency: "EUR" } });
    const span = { from: from<never>("2026-12-22"), to: from<never>("2026-12-23") };
    const line = (day: string, member: string, use: AiUse, totals: object) => ({
      day,
      account,
      member,
      use,
      ai: LARGE,
      totals,
    });
    const anns = [
      line("2026-12-22", "ann", "ask", {
        calls: 2,
        tokens: 2200,
        callsWithoutTokens: 0,
        money: [dollars("0.006")],
        callsWithoutMoney: 0,
      }),
      line("2026-12-22", "ann", "draft", {
        calls: 1,
        tokens: 5,
        callsWithoutTokens: 0,
        money: [],
        callsWithoutMoney: 1,
      }),
    ];
    const fays = line("2026-12-23", "fay", "ask", {
      calls: 1,
      tokens: 20,
      callsWithoutTokens: 0,
      money: [{ amount: "0.5", currency: "EUR" }],
      callsWithoutMoney: 0,
    });
    assert.deepEqual(await w.look(w.fay, aiUse, { of: { kind: "account", account }, ...span }), [...anns, fays]);
    const annAgain = await w.signedIn("ann");
    assert.deepEqual(await w.look(annAgain, aiUse, { of: { kind: "mine" }, ...span }), anns);
    refusedWith(await w.act(annAgain, aiUse, { of: { kind: "account", account }, ...span }), "not_an_administrator");
    refusedWith(await w.act(annAgain, aiUse, { of: { kind: "mine" }, from: span.to, to: span.from }), "span_malformed");
    refusedWith(
      await w.act(annAgain, aiUse, { of: { kind: "mine" }, from: from<never>("2025-11-01"), to: span.to }),
      "span_malformed",
    );
  },

  // canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
  "an act's cost is answered by account and AI, over all its steps": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const act = "one act";
    for (const part of ["ask", "draft"] as const) await w.used(w.fay, "fay", metered(1000, 100), { act, part });
    await w.used(w.fay, "fay");
    assert.deepEqual(w.seam.costOf(act), [
      {
        account,
        payer: { kind: "member", member: "fay" },
        ai: LARGE,
        totals: { calls: 2, tokens: 2200, callsWithoutTokens: 0, money: [dollars("0.006")], callsWithoutMoney: 0 },
      },
    ]);
  },

  "a price above a number of tokens sent holds once they pass it, and what has no price leaves the cost unsaid": async (
    state,
  ) => {
    const line = (kind: string, price: string, aboveInput: number | null) => ({
      metered: kind,
      units: 1000,
      price: dollars(price),
      aboveInput,
    });
    const prices = [line("input", "1", null), line("input", "2", 5000), line("output", "3", null)];
    const w = await world(state, {
      list: withAi(LARGE, { plans: [reached(KEYS, stated(prices as never))] }),
    });
    await w.account(w.fay, OWN);
    const cost = async (given: Partial<CallMade>) => {
      const act = `act of ${JSON.stringify(given)}`;
      await w.used(w.fay, "fay", given, { act });
      return w.seam.costOf(act)[0]?.totals.money;
    };
    assert.deepEqual(await cost(metered(5000, 1000)), [dollars("8")]);
    assert.deepEqual(await cost(metered(5001, 0)), [dollars("10.002")]);
    assert.deepEqual(await cost(metered(100, 0, { search: 1 })), []);
    assert.deepEqual(await cost(metered(100, null)), []);
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  // canon:agmh6r — One act may start several AI steps under one estimate, each within the limits
  "an estimate covers every step, from the list until this copy has five steps of its own like it, and names what it leaves out":
    async (state) => {
      const typical = {
        ...listOf().ais[0]?.forms[0]?.typical,
        ask: {
          calls: { low: 1, high: 2 },
          tokens: { low: 100, high: 200 },
          money: { low: dollars("0.01"), high: dollars("0.02") },
          over: 9,
        },
      };
      const w = await world(state, { list: withAi(LARGE, { typical: typical as never }) });
      await w.member("ann");
      await w.account(w.fay, OWN);
      const steps = () => [
        { asked: w.asked("fay"), times: 3 },
        { asked: w.asked("fay", { part: "draft" }), times: 1 },
        { asked: w.asked("ann"), times: 1 },
      ];
      const admitted = await w.admit(w.fay);
      const told = await w.seam.estimate(admitted, steps());
      assert.deepEqual(told, {
        estimate: {
          known: true,
          from: "list",
          calls: { low: 3, high: 6 },
          tokens: { low: 300, high: 600 },
          money: [{ low: dollars("0.03"), high: dollars("0.06") }],
          callsWithoutMoney: { low: 0, high: 0 },
        },
        notEstimated: [1],
        notServed: [{ step: 2, code: "member_not_served" }],
      });
      for (const tokens of [1000, 2000, 3000, 4000]) await w.used(w.fay, "fay", metered(tokens, 0));
      assert.equal((await w.seam.estimate(admitted, steps().slice(0, 1))).estimate.known, true);
      await w.used(w.fay, "fay", metered(null, null));
      assert.deepEqual((await w.seam.estimate(admitted, steps().slice(0, 1))).estimate, {
        known: true,
        from: "own_acts",
        calls: { low: 3, high: 3 },
        tokens: { low: 3000, high: 12000 },
        money: [{ low: dollars("0"), high: dollars("0.024") }],
        callsWithoutMoney: { low: 0, high: 3 },
      });
      assert.deepEqual((await w.seam.estimate(admitted, [])).estimate, { known: false });
    },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "tokens nobody stated are told as not stated, in an estimate and in what was used, and never as none": async (
    state,
  ) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    const act = "one act";
    for (let step = 0; step < 5; step += 1) await w.used(w.fay, "fay", metered(null, null), { act });
    const { estimate } = await w.seam.estimate(await w.admit(w.fay), [{ asked: w.asked("fay"), times: 2 }]);
    assert.ok(estimate.known);
    assert.equal(estimate.tokens, null);
    const totals = { calls: 5, tokens: 0, callsWithoutTokens: 5, money: [], callsWithoutMoney: 5 };
    assert.deepEqual(w.seam.costOf(act)[0]?.totals, totals);
    const day = from<never>("2026-12-22");
    const [line] = await w.look(w.fay, aiUse, { of: { kind: "mine" }, from: day, to: day });
    assert.deepEqual(line?.totals, totals);
  },

  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "who paid for an act so far is not named once that is a project hidden from the member, and is to one who joined it":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor");
      await w.join(project, ann, "bob", bob);
      const yard = await w.project(ann, "The Yard");
      const { account } = await w.account(ann, { kind: "project", project: yard });
      await w.done(ann, openAccount, { account, to: { projects: true, members: false } });
      await w.done(ann, orderAccounts, { owner: { kind: "project", project }, accounts: [account] });
      for (const session of [ann, bob]) await w.account(session, OWN);
      const people = [
        [ann, "ann", { kind: "project", project: yard }],
        [bob, "bob", null],
      ] as const;
      for (const [session, who] of people) {
        const { payer } = await w.used(session, who, {}, { project, act: `act of ${who}` });
        assert.deepEqual(payer, { kind: "project", project: yard });
      }
      w.pass(MINUTE);
      await w.done(ann, setProjectSight, { project: yard, sight: "hidden", reason: null });
      for (const [session, who, named] of people) {
        const act = `act of ${who}`;
        const refusal = refusedWith(await w.choose(session, w.asked(who, { project, act })), "payer_not_agreed");
        assert.deepEqual(refusal.payer ?? null, named, who);
        assert.deepEqual(w.seam.costOf(act)[0]?.payer, named, who);
        if (named === null) assert.ok(!JSON.stringify([refusal, w.seam.costOf(act)]).includes(yard));
      }
    },
});
