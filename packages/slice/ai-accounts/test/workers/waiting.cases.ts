// What waits for a caller and what they are told once; exploring asked every day; and what the upkeep finishes.
import assert from "node:assert/strict";
import { reactivateMember, setProjectSight } from "@civicsmith/kernel-authority";
import { type OwnerGiven, switchRetests } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AccountLimit,
  type AiAccountId,
  type AiAttention,
  agreeToRecipient,
  aiAttention,
  aiUse,
  answerExploring,
  confirmKeyEntered,
  type Exploring,
  type KeyPlace,
  markAttentionSeen,
  myAi,
  reconnectAccount,
  setExploring,
  setLimits,
} from "../../contract.ts";
import { from, KEYS, LARGE, NORTH, withAi, withPlan } from "./lists.ts";
import {
  actor,
  at,
  DAY,
  HOUR,
  MINUTE,
  OTHER_QUESTION,
  PASSWORD,
  QUESTION,
  refusedWith,
  value,
  type World,
  world,
} from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const seen = (w: World, who: string) => w.look(who, aiAttention, {});
const items = (told: readonly AiAttention[]) => told.flatMap((one) => ("item" in one ? [one.item] : []));

/** Asks for an account to explore a question, as the scheduler does. */
const explore = async (w: World, account: AiAccountId, change: object = {}) =>
  w.seam.chooseToExplore(await w.admit(w.scheduler), {
    account,
    act: "explore-1",
    question: QUESTION,
    asker: null,
    project: null,
    room: { tokens: 100, calls: 1 },
    ...change,
  });
const setting = (w: World, session: string, account: AiAccountId, exploring: Exploring) =>
  w.done(session, setExploring, { account, exploring });

export const Cases = casesObject({
  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  "exploring is refused at no, goes ahead at yes within the account's limits, and is counted as nobody's": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, TEAM);
    refusedWith(await explore(w, account), "use_switched_off");
    await setting(w, w.fay, account, "yes");
    const { hold } = value(await explore(w, account));
    value(w.seam.count(w.made(hold)));
    w.seam.end(hold);
    const day = from<never>("2026-12-22");
    const [line] = await w.look(w.fay, aiUse, { of: { kind: "account", account }, from: day, to: day });
    assert.deepEqual([line?.member, line?.use], [null, "explore"]);
    const limit: AccountLimit = {
      covers: "explore",
      counts: "everyone",
      per: "day",
      amount: { in: "calls", most: 1 },
      does: "stop",
    };
    await w.done(w.fay, setLimits, { account, limits: [limit] });
    refusedWith(await explore(w, account), "limit_reached");
    value(await w.choose(w.fay, w.asked("fay")));
    refusedWith(await explore(w, account, { act: "" }), "arguments_malformed");
    refusedWith(await explore(w, from("AIACCT-2026-none")), "account_absent");
  },

  // canon:bg3m67 — Each account’s owner sets exploring on it to No, Ask every day or Yes
  "asked every day, one question is put before the owners, one yes pays for one exploring, and silence is no": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(w.fay, TEAM);
    await setting(w, w.fay, account, "ask_every_day");
    const day = from<never>("2026-12-22");
    const answer = (session: string, change: object = {}) =>
      w.act(session, answerExploring, { account, question: QUESTION, day, explore: true, ...change } as never);
    refusedWith(await answer(w.fay), "nothing_asked");
    refusedWith(await explore(w, account), "not_answered");
    refusedWith(await explore(w, account, { question: OTHER_QUESTION }), "not_answered");
    assert.deepEqual(await seen(w, w.fay), [
      { about: "exploring", account, question: QUESTION, day, estimate: { known: false } },
    ]);
    assert.deepEqual(await seen(w, ann), []);
    refusedWith(await answer(ann), "not_an_administrator");
    refusedWith(await answer(w.fay, { question: OTHER_QUESTION }), "nothing_asked");
    refusedWith(await answer(w.fay, { day: "2026-12-21" }), "nothing_asked");
    value(await answer(w.fay));
    refusedWith(await answer(w.fay, { explore: false }), "nothing_asked");
    assert.deepEqual(await seen(w, w.fay), []);
    value(await explore(w, account));
    value(await explore(w, account));
    refusedWith(await explore(w, account, { act: "explore-2" }), "not_answered");
    refusedWith(await explore(w, account, { question: OTHER_QUESTION }), "not_answered");
    await w.later(DAY);
    refusedWith(await explore(w, account, { question: OTHER_QUESTION }), "not_answered");
    await w.later(DAY);
    refusedWith(await answer(w.fay, { question: OTHER_QUESTION, day: "2026-12-23" }), "nothing_asked");
  },

  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "each account explores only what is its owner's, and a hidden project's question is never put before administrators":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor");
      const own = await w.account(bob, OWN);
      const harbor = await w.account(ann, { kind: "project", project });
      const team = await w.account(w.fay, TEAM);
      for (const [who, one] of [
        [bob, own],
        [ann, harbor],
        [w.fay, team],
      ] as const)
        await setting(w, who, one.account, "ask_every_day");
      refusedWith(await explore(w, own.account, { asker: actor("ann") }), "not_this_accounts");
      refusedWith(await explore(w, own.account), "not_this_accounts");
      refusedWith(await explore(w, own.account, { asker: actor("bob"), project }), "not_a_participant");
      refusedWith(await explore(w, own.account, { asker: actor("bob") }), "not_answered");
      refusedWith(await explore(w, harbor.account), "not_this_accounts");
      refusedWith(await explore(w, harbor.account, { project }), "not_answered");
      assert.equal((await seen(w, ann))[0]?.about, "exploring");
      refusedWith(await explore(w, team.account, { project }), "not_answered");
      assert.equal((await seen(w, w.fay)).length, 1);
      // Hidden since it was put, it is put before administrators no more.
      w.pass(MINUTE);
      await w.done(ann, setProjectSight, { project, sight: "hidden", reason: null });
      assert.deepEqual(await seen(w, w.fay), []);
      refusedWith(
        await w.act(w.fay, answerExploring, {
          account: team.account,
          question: QUESTION,
          day: from<never>("2026-12-22"),
          explore: true,
        }),
        "nothing_asked",
      );
      refusedWith(await explore(w, team.account, { project }), "question_hidden");
      refusedWith(await explore(w, harbor.account, { project }), "not_answered");
    },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit reached waits until it passes, and an alert is told once to each owner": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const limit = (does: "stop" | "alert", most: number): AccountLimit => ({
      covers: "all",
      counts: "everyone",
      per: "day",
      amount: { in: "calls", most },
      does,
    });
    await w.done(w.fay, setLimits, { account, limits: [limit("alert", 1), limit("stop", 2)] });
    assert.deepEqual(await seen(w, w.fay), []);
    await w.used(w.fay, "fay");
    const [alert] = await seen(w, w.fay);
    assert.ok(alert?.about === "alert");
    assert.deepEqual(alert.limit.used, { in: "calls", most: 1 });
    await w.used(w.fay, "fay");
    const told = await seen(w, w.fay);
    assert.deepEqual(
      told.map((one) => one.about),
      ["alert", "limit"],
    );
    assert.equal(items(told)[0], alert.item);
    await w.done(w.fay, markAttentionSeen, { items: [alert.item] });
    await w.done(w.fay, markAttentionSeen, { items: [alert.item] });
    assert.deepEqual(
      (await seen(w, w.fay)).map((one) => one.about),
      ["limit"],
    );
    await w.later(DAY);
    assert.deepEqual(await seen(w, w.fay), []);
    await w.used(w.fay, "fay");
    assert.deepEqual(
      (await seen(w, w.fay)).map((one) => one.about),
      ["alert"],
    );
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  // canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict nothing
  "an owner is told once of an AI or plan of theirs that ends and of a term about to take effect, and nobody else is":
    async (state) => {
      const term = {
        document: "Terms",
        quote: "We may",
        page: "https://north.example.com/terms",
        read: from<never>("2026-12-01"),
        takesEffect: from<never>("2027-01-10"),
      };
      const far = { ...term, quote: "Later", takesEffect: from<never>("2027-06-01") };
      const plans = withPlan(KEYS, { terms: [term, far, { ...term, takesEffect: null }] });
      const ends = {
        known: true,
        value: "2027-02-01",
        by: "provider",
        page: "https://north.example.com/",
        read: "2026-12-01",
        quote: null,
      };
      const w = await world(state, { list: withAi(LARGE, { endsOn: ends as never }, plans) });
      const ann = await w.member("ann");
      await w.account(ann, OWN);
      const told = await seen(w, ann);
      assert.deepEqual(
        told.map((one) => [one.about, "on" in one ? one.on : "term" in one ? one.term.quote : null]),
        [
          ["ai_ending", "2027-02-01"],
          ["term", "We may"],
        ],
      );
      assert.deepEqual(await seen(w, w.fay), []);
      await w.done(ann, markAttentionSeen, { items: items(told) });
      const lapsed = { standing: "lapsed", from: from<never>("2026-12-23T00:00:00Z"), because: "other" } as const;
      w.published.list = await w.key.sign({ ...withPlan(KEYS, { standing: lapsed }, plans), number: 2 });
      await w.fire(HOUR);
      const later = await seen(w, ann);
      assert.deepEqual(
        later.map((one) => one.about),
        ["plan_ending"],
      );
      refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered");
    },

  // canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
  "administrators are reminded for as long as re-testing is off": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    refusedWith(await w.act(ann, switchRetests, { on: false }), "not_an_administrator");
    await w.done(w.fay, switchRetests, { on: false });
    assert.deepEqual(await seen(w, w.fay), [{ about: "retests_off", since: at(w.now()) }]);
    assert.deepEqual(await seen(w, ann), []);
    await w.done(w.fay, switchRetests, { on: true });
    assert.deepEqual(await seen(w, w.fay), []);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a member who left has their key place emptied, and on return finds the account waiting to be connected again":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account, place } = await w.account(ann, OWN);
      await w.leave("ann");
      refusedWith(await w.choose(w.scheduler, w.asked("ann")), "member_not_served");
      await w.done(w.fay, reactivateMember, { member: actor("ann"), reason: null } as never);
      // Before the upkeep has run, too, what they had presents nothing.
      refusedWith(await w.choose(w.scheduler, w.asked("ann")), "not_connected");
      assert.ok(w.keys.has(place as KeyPlace));
      await w.fire(DAY);
      await w.fire(HOUR);
      assert.equal(w.keys.size, 0);
      const back = await w.signedIn("ann");
      const [held] = (await w.look(back, myAi, { project: null })).accounts;
      assert.deepEqual([held?.account, held?.connection, held?.place], [account, "refused", null]);
      assert.equal((await seen(w, back))[0]?.about, "reconnect");
    },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "a member who came back has the key they are entering waited for, and what they gave before they left goes": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(ann, OWN);
    const atGateway = { way: "key_at_gateway" } as const;
    const unfinished = await w.account(ann, OWN, { given: atGateway, on: false });
    w.keys.set(unfinished.keyDue as KeyPlace, "entered before");
    await w.leave("ann");
    await w.done(w.fay, reactivateMember, { member: actor("ann"), reason: null } as never);
    w.pass(MINUTE);
    const { account: waiting } = await w.done(await w.signedIn("ann"), reconnectAccount, {
      ...{ account, password: PASSWORD, given: atGateway, limitsTold: [] },
    });
    const due = waiting.keyDue as KeyPlace;
    w.keys.set(due, "entered since");
    await w.fire(DAY);
    await w.fire(HOUR);
    assert.deepEqual([...w.keys.keys()], [due]);
    const now = await w.done(await w.signedIn("ann"), confirmKeyEntered, { account });
    assert.deepEqual([now.connection, now.place, now.keyDue], ["held", due, null]);
  },

  "a project purged has its accounts and key places go, and each member's own use of them stays": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const { account } = await w.account(ann, { kind: "project", project });
    await setting(w, ann, account, "ask_every_day");
    await w.used(ann, "ann", {}, { project });
    refusedWith(await explore(w, account, { project }), "not_answered");
    await w.purge(project);
    await w.fire(DAY);
    await w.fire(HOUR);
    assert.equal(w.keys.size, 0);
    assert.ok(!w.everything().includes(project));
    const back = await w.signedIn("ann");
    const day = from<never>("2026-12-22");
    const mine = await w.look(back, aiUse, { of: { kind: "mine" }, from: day, to: day });
    assert.equal(mine[0]?.totals.calls, 1);
  },

  // canon:0c6kn6 — Purge
  "a project purged is named no more in what the team's and a member's accounts paid for or were asked": async (
    state,
  ) => {
    const w = await world(state, { reach: { fetchList: null } });
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const { account } = await w.account(w.fay, TEAM);
    await w.done(ann, agreeToRecipient, NORTH);
    await setting(w, w.fay, account, "ask_every_day");
    // The wake set as the key was handed over passes with nothing to do.
    await w.fire(15 * MINUTE);
    assert.equal(w.alarm(), null);
    await w.used(ann, "ann", {}, { project });
    refusedWith(await explore(w, account, { project }), "not_answered");
    assert.ok(w.alarm() !== null);
    await w.purge(project);
    assert.ok(w.everything().includes(project));
    await w.fire(DAY);
    assert.ok(!w.everything().includes(project));
    // Its question does not come before administrators without the project it stood in.
    assert.deepEqual(await seen(w, await w.signedIn("fay")), []);
  },

  "with no account and nothing to fetch, neither consumer keeps the alarm set": async (state) => {
    const w = await world(state, { reach: { fetchList: null } });
    assert.equal(w.alarm(), null);
    await w.account(w.fay, OWN);
    assert.ok(w.alarm() !== null);
  },
});
