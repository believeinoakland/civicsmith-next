// What waits for a caller and what they are told once; exploring asked every day; and a purged project's name taken out.
import assert from "node:assert/strict";
import { removeParticipant, setProjectSight } from "@civicsmith/kernel-authority";
import { describeOp } from "@civicsmith/kernel-ops";
import {
  type AccountLimit,
  type AiAccountId,
  acceptWarning,
  agreeToRecipient,
  clearStop,
  confirmKeyEntered,
  connectAccount,
  type Exploring,
  reconnectAccount,
  setExploring,
  setLimits,
  switchAccount,
} from "@civicsmith/slice-ai-accounts";
import { type OwnerGiven, switchRetests } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type AiAttention, aiAttention, aiUse, answerExploring, markAttentionSeen } from "../../contract.ts";
import { from, KEYS, LARGE, listOf, NORTH, withAi, withPlan } from "./lists.ts";
import { listKey } from "./signing.ts";
import {
  actor,
  at,
  DAY,
  HOUR,
  LIMITS,
  MINUTE,
  OTHER_QUESTION,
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
    reads: 0,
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

  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a question put on a member's own account is told no more once its project is hidden from them": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const project = await w.project(ann, "The Harbor", "hidden");
    await w.join(project, ann, "bob", bob);
    const { account } = await w.account(bob, OWN);
    await setting(w, bob, account, "ask_every_day");
    refusedWith(await explore(w, account, { asker: actor("bob"), project }), "not_answered");
    assert.equal((await seen(w, bob))[0]?.about, "exploring");
    w.pass(MINUTE);
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    assert.deepEqual(await seen(w, bob), []);
    const day = from<never>("2026-12-22");
    refusedWith(
      await w.act(bob, answerExploring, { account, question: QUESTION, day, explore: true }),
      "nothing_asked",
    );
  },

  // canon:h6zan6 — Anything can reach a member through the one queue; a member does not learn three inboxes
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "a question to explore is in the queue of those owners who may see it, once for each account, until one of them answers":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor", "hidden");
      const own = await w.account(bob, OWN, { name: "Bob's own" });
      const harbor = await w.account(ann, { kind: "project", project }, { name: "The harbor's" });
      const team = await w.account(w.fay, TEAM, { name: "The team's" });
      for (const [who, { account }] of [
        [bob, own],
        [ann, harbor],
        [w.fay, team],
      ] as const)
        await setting(w, who, account, "ask_every_day");
      refusedWith(await explore(w, own.account, { asker: actor("bob") }), "not_answered");
      refusedWith(await explore(w, harbor.account, { project }), "not_answered");
      refusedWith(await explore(w, team.account), "not_answered");
      const day = from<never>("2026-12-22");
      const told = async (who: string) =>
        (await w.queued(who)).map((one) => [one.summary.values.account, one.addressed, one.subject.title]);
      const words = "Who paid for the harbor?";
      assert.deepEqual(await told(w.fay), [["The team's", [{ to: "administrators" }], words]]);
      assert.deepEqual(await told(ann), [["The harbor's", [{ to: "owners", project }], words]]);
      assert.deepEqual(await told(bob), [["Bob's own", [{ to: "member", member: "bob" }], words]]);
      // Switched off it can pay for nothing, so nothing is asked.
      await w.done(w.fay, switchAccount, { account: team.account, on: false });
      assert.deepEqual(await told(w.fay), []);
      await w.done(w.fay, switchAccount, { account: team.account, on: true });
      const [item] = await w.queued(ann);
      assert.deepEqual(
        [item?.case, item?.deadline, item?.detail.code, item?.raised, item?.door],
        [
          { kind: "question", id: QUESTION },
          { day },
          "estimate_none",
          { at: at(w.now()) },
          [{ op: describeOp(answerExploring), on: { kind: "ai_account", id: harbor.account } }],
        ],
      );
      w.questions.set(QUESTION, { words, to: ["ann"] });
      assert.deepEqual([await told(w.fay), await told(bob)], [[], []]);
      await w.done(ann, answerExploring, { account: harbor.account, question: QUESTION, day, explore: false });
      assert.deepEqual(await told(ann), []);
    },

  // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a stopped account is in administrators' queue alone, another owner's with nothing of which or whose, until it is cleared":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const project = await w.project(ann, "The Harbor", "hidden");
      const { account } = await w.account(ann, { kind: "project", project }, { name: "The harbor's" });
      const stop = async () => w.used(ann, "ann", { charged: "gateway_credits" }, { project });
      await stop();
      assert.deepEqual(await w.queued(ann), []);
      const [item, ...others] = await w.queued(w.fay);
      assert.deepEqual([others, item?.summary.code, item?.case], [[], "another_owners_stopped", "installation"]);
      const said = JSON.stringify(item);
      assert.ok(!said.includes(project) && !said.includes("arbor") && !said.includes("ann"));
      await w.done(w.fay, clearStop, { account });
      assert.deepEqual(await w.queued(w.fay), []);
      // Stopped again it is another thing to settle.
      w.pass(MINUTE);
      await stop();
      assert.notEqual((await w.queued(w.fay))[0]?.id, item?.id);
    },

  // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
  "an account to connect again and a warning to accept each leave the queue by their act, and what nobody can settle is never in it":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const kinds = async () => (await w.queued(w.fay)).map((one) => String(one.kind.name));
      const limit: AccountLimit = {
        covers: "all",
        counts: "everyone",
        per: "month",
        amount: { in: "calls", most: 1 },
        does: "stop",
      };
      await w.done(w.fay, setLimits, { account, limits: [limit] });
      await w.done(w.fay, switchRetests, { on: false });
      const { hold } = value(await w.choose(w.fay, w.asked("fay")));
      value(w.seam.count(w.made(hold)));
      assert.deepEqual(
        (await seen(w, w.fay)).map((one) => one.about),
        ["limit", "retests_off"],
      );
      assert.deepEqual(await kinds(), []);
      value(w.trouble(hold, { what: "credential_refused" }));
      const warned = withPlan(KEYS, { trainsOnContent: { version: "warning-1", warning: { en: "It may train." } } });
      w.published.list = await w.key.sign({ ...warned, number: 2 });
      await w.later(DAY);
      await w.fire();
      assert.deepEqual(await kinds(), ["ai_account_to_reconnect", "ai_warning_to_accept"]);
      await w.done(w.fay, acceptWarning, { account, version: "warning-1" });
      const again = { account, given: { way: "key" }, limitsTold: LIMITS } as const;
      const { account: due } = await w.done(w.fay, reconnectAccount, again);
      assert.deepEqual(await kinds(), ["ai_account_to_reconnect"]);
      w.keys.set(due.keyDue as string, "new");
      await w.done(w.fay, confirmKeyEntered, { account });
      assert.deepEqual(await kinds(), []);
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
  // canon:n9zdvd — Each provider's binding terms are shown at connection as optional reading, and restrict only what they unambiguously rule out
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

  "a project purged is named nowhere, and each member's own use of its accounts stays, with what an act took": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const { account } = await w.account(ann, { kind: "project", project });
    await setting(w, ann, account, "ask_every_day");
    await w.used(ann, "ann", {}, { project, act: "one act" });
    refusedWith(await explore(w, account, { project }), "not_answered");
    await w.purge(project);
    await w.fire(DAY);
    assert.ok(!w.everything().includes(project));
    const back = await w.signedIn("ann");
    const day = from<never>("2026-12-22");
    const mine = await w.look(back, aiUse, { of: { kind: "mine" }, from: day, to: day });
    assert.equal(mine[0]?.totals.calls, 1);
    assert.deepEqual(
      w.seam.costOf("one act").map(({ payer, totals }) => [payer, totals.calls]),
      [[null, 1]],
    );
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

  // canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
  "administrators are told that the list is old, or that there is none, by which no account is connected": async (
    state,
  ) => {
    const about = async (w: World, what: string) => (await seen(w, w.fay)).filter((one) => one.about === what);
    const w = await world(state, { signedBy: await listKey() });
    assert.deepEqual(await about(w, "no_list"), [{ about: "no_list" }]);
    const connect = { owner: TEAM, plan: KEYS, name: "n", given: { way: "key" } } as const;
    refusedWith(await w.act(w.fay, connectAccount, { ...connect, told: [], limitsTold: LIMITS }), "plan_unknown");
    w.published.list = await w.key.sign(listOf());
    await w.later(DAY);
    await w.fire();
    assert.deepEqual(await about(w, "no_list"), []);
    const fetched = at(w.now());
    w.published.list = null;
    await w.later(13 * DAY);
    assert.deepEqual(await about(w, "list_old"), []);
    await w.later(DAY);
    assert.deepEqual(await about(w, "list_old"), [{ about: "list_old", fetched }]);
  },
});
