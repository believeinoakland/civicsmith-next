// Work nobody is there for: what each plan's provider says of it, where it is refused for that provider's words, and
// where the work goes instead.
import assert from "node:assert/strict";
import {
  type AccountOwner,
  type AiAccount,
  type AiAccountId,
  orderAccounts,
  setAccountUses,
  setExploring,
  setLimits,
} from "@civicsmith/slice-ai-accounts";
import {
  type AiPlanId,
  type ConnectWay,
  type ListedPlan,
  type OwnerGiven,
  type Unattended,
} from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { myAi, type UseAsked } from "../../contract.ts";
import { ai, allowedBy, BARS, barredBy, from, KEYS, LARGE, listOf, plan, reached, withPlan } from "./lists.ts";
import { actor, DAY, QUESTION, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
/** A second plan of the same AI's, which nothing keeps from unattended work. */
const OPEN = from<AiPlanId>("north-open");
const members = (who: string): AccountOwner => ({ kind: "member", member: actor(who) });

const ONE_AI = { ais: [ai({ ai: LARGE, plans: [reached(KEYS), reached(OPEN)] })] };
/** A list whose plan of keys says so of unattended work, beside one that allows it. */
const saying = (unattended: ListedPlan["unattended"], number = 1) =>
  listOf({ ...ONE_AI, number, plans: [plan({ plan: KEYS, unattended }), plan({ plan: OPEN })] });
const WAYS = plan({ plan: KEYS }).ways;
const BARRED = saying(barredBy(WAYS));

const NO_CHANGE = {
  ...{ ask: null, draft: null, transcribe: null, check: null, interview: null, case_account: null },
  ...{ explain_rule: null, investigate: null, extract: null, standing: null, suggestion: null, reply: null },
  limited_look: null,
};
const switchOn = (w: World, session: string, { account }: AiAccount) =>
  w.done(session, setAccountUses, { account, uses: { ...NO_CHANGE, standing: true } });

const said = (account: AiAccountId) => [{ account, words: BARS }];
const AWAY: Partial<UseAsked> = { present: false };
const STANDING: Partial<UseAsked> = { use: "standing" };

/** Takes a newer list. */
async function takes(w: World, list: object) {
  w.published.list = await w.key.sign(list);
  await w.fire(DAY);
}

export const Cases = casesObject({
  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "a plan whose provider rules unattended work out serves its member while they are there, and refuses the rest in its words":
    async (state) => {
      const w = await world(state, { list: BARRED });
      const account = await w.account(w.fay, OWN);
      const own = account.account;
      assert.deepEqual(account.unattended, { answer: "ruled_out", words: BARS });
      value(await w.choose(w.fay, w.asked("fay")));
      const { uses: held } = await switchOn(w, w.fay, account);
      assert.equal(held.standing, true);
      for (const [by, change] of [
        [w.fay, AWAY],
        [w.fay, STANDING],
        // The scheduler's call has nobody behind it, whatever it says.
        [w.scheduler, { present: true }],
      ] as const) {
        const refusal = refusedWith(await w.choose(by, w.asked("fay", change)), "unattended_ruled_out");
        assert.deepEqual([refusal.account, refusal.ruledOut], [own, said(own)]);
      }
      await w.done(w.fay, setExploring, { account: own, exploring: "yes" });
      const explored = await w.seam.chooseToExplore(await w.admit(w.scheduler), {
        ...{ account: own, act: "explore", question: QUESTION, asker: actor("fay"), project: null },
        room: { tokens: 100, calls: 1 },
        reads: 0,
      });
      assert.deepEqual(refusedWith(explored, "unattended_ruled_out").ruledOut, said(own));
      const steps = [w.asked("fay"), w.asked("fay", AWAY)].map((asked) => ({ asked, times: 1 }));
      assert.deepEqual((await w.seam.estimate(await w.admit(w.fay), steps)).notServed, [
        { step: 1, code: "unattended_ruled_out", ruledOut: said(own) },
      ]);
    },

  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "terms that are not clear, or allow it on a condition, refuse nothing, and are told by the way an account is connected":
    async (state) => {
      const condition = { en: "Within the plan's limits." };
      const by = (ways: readonly ConnectWay[], unattended: Unattended) => ({ ...unattended, ways });
      const allowed: Unattended = { answer: "allowed", condition, words: BARS };
      const silent: Unattended = {
        answer: "not_clear",
        because: "silent",
        words: [{ text: null, page: "https://north.example.com/terms", read: from("2026-12-01") }],
      };
      const list = saying([by(["key", "key_at_gateway"], allowed), by(["federated", "reference"], silent)]);
      const w = await world(state, { list });
      const reference = { way: "reference", reference: { store: "vault", name: "the key" } } as const;
      for (const [who, session, given, unattended] of [
        ["fay", w.fay, { way: "key" }, allowed],
        ["ann", await w.member("ann"), reference, silent],
      ] as const) {
        const account = await w.account(session, OWN, { given });
        assert.deepEqual(account.unattended, unattended);
        // Nobody switched standing questions on, which is what refuses it.
        refusedWith(await w.choose(session, w.asked(who, STANDING)), "use_switched_off");
        await switchOn(w, session, account);
        assert.equal(value(await w.choose(session, w.asked(who, { ...STANDING, ...AWAY }))).account, account.account);
      }
    },

  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  "of a way or a plan that no list names any more nothing is known": async (state) => {
    const w = await world(state, { list: BARRED });
    await w.account(w.fay, OWN);
    const unattended = async () =>
      (await w.look(await w.signedIn("fay"), myAi, { project: null })).accounts[0]?.unattended;
    const unknown = { answer: "not_clear", because: "not_read", words: [] };
    const ways = ["reference"] as const;
    await takes(w, withPlan(KEYS, { ways, unattended: barredBy(ways) }, { ...BARRED, number: 2 }));
    assert.deepEqual(await unattended(), unknown);
    await takes(w, withPlan(KEYS, { kind: "a_later_kind" as never }, { ...BARRED, number: 3 }));
    assert.deepEqual(await unattended(), unknown);
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "it goes on with the next account, says why, and past one that has the use switched off to none": async (state) => {
    const w = await world(state, { list: BARRED });
    const barred = await w.account(w.fay, OWN);
    const next = await w.account(w.fay, OWN, { plan: OPEN });
    const last = await w.account(w.fay, OWN, { plan: OPEN });
    const accounts = [barred, next, last].map(({ account }) => account);
    await w.done(w.fay, orderAccounts, { owner: OWN, accounts });
    const away = value(await w.choose(w.fay, w.asked("fay", AWAY)));
    assert.deepEqual(
      [away.account, away.movedFrom],
      [next.account, { account: barred.account, why: "unattended_ruled_out" }],
    );
    for (const one of [barred, last]) await switchOn(w, w.fay, one);
    const refusal = refusedWith(await w.choose(w.fay, w.asked("fay", STANDING)), "use_switched_off");
    assert.deepEqual([refusal.account, refusal.ruledOut], [next.account, said(barred.account)]);
    await switchOn(w, w.fay, next);
    assert.equal(value(await w.choose(w.fay, w.asked("fay", STANDING))).account, next.account);
  },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "another payer serves it only once the member agreed, who is told what ruled the first out": async (state) => {
    const w = await world(state, { list: BARRED });
    const ann = await w.member("ann");
    const own = await w.account(ann, OWN);
    const team = await w.account(w.fay, TEAM, { plan: OPEN });
    const ask = (change: Partial<UseAsked> = {}) => w.choose(ann, w.asked("ann", { ...AWAY, ...change }));
    const refusal = refusedWith(await ask(), "payer_not_agreed");
    assert.deepEqual(
      [refusal.payer, (refusal.next as { readonly account: string }).account, refusal.ruledOut],
      [members("ann"), team.account, said(own.account)],
    );
    assert.equal(value(await ask({ agreed: [{ kind: "team" }] })).account, team.account);
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  "an account ruled out is not among those offered while the first is down, and is refused where it is picked": async (
    state,
  ) => {
    const w = await world(state, { list: BARRED });
    const first = await w.account(w.fay, OWN, { plan: OPEN });
    const barred = await w.account(w.fay, OWN);
    const other = await w.account(w.fay, OWN, { plan: OPEN });
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    value(w.trouble(hold, { what: "down" }));
    const others = await w.seam.others(await w.admit(w.fay), w.asked("fay", AWAY));
    assert.deepEqual(
      others.map(({ account }) => account.account),
      [other.account],
    );
    const picked = refusedWith(
      await w.choose(w.fay, w.asked("fay", { ...AWAY, instead: barred.account })),
      "unattended_ruled_out",
    );
    assert.deepEqual([picked.account, picked.ruledOut], [barred.account, said(barred.account)]);
    assert.equal(first.unattended.answer, "allowed");
  },

  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  "a step chosen while its member was there presents nothing once they have gone, a connection's test among them":
    async (state) => {
      const w = await world(state, { list: BARRED });
      const { account } = await w.account(w.fay, OWN);
      const { hold } = value(await w.choose(w.fay, w.asked("fay")));
      const test = value(await w.seam.chooseToTest(await w.admit(w.fay), account)).hold;
      for (const one of [hold, test]) {
        value(await w.seam.credential(await w.admit(w.fay), one, true));
        for (const [by, present] of [
          [w.fay, false],
          [w.scheduler, true],
        ] as const) {
          const refusal = refusedWith(await w.seam.credential(await w.admit(by), one, present), "unattended_ruled_out");
          assert.deepEqual(refusal.ruledOut, said(account));
        }
      }
    },

  // canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
  "a step held with nobody there stays so, and presents nothing once a newer list rules it out": async (state) => {
    const w = await world(state, { list: saying(allowedBy(WAYS)) });
    const { account } = await w.account(w.fay, OWN);
    const { hold } = value(await w.choose(w.fay, w.asked("fay", AWAY)));
    const present = async () => w.seam.credential(await w.admit(w.fay), hold, true);
    value(await present());
    w.published.list = await w.key.sign(saying(barredBy(WAYS), 2));
    await w.fire();
    assert.deepEqual(refusedWith(await present(), "unattended_ruled_out").ruledOut, said(account));
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "a limit reached on the way names it, and the account ruled out beside it": async (state) => {
    const w = await world(state, { list: BARRED });
    const limited = await w.account(w.fay, OWN, { plan: OPEN });
    const barred = await w.account(w.fay, OWN);
    const amount = { in: "calls", most: 1 } as const;
    await w.done(w.fay, setLimits, {
      account: limited.account,
      limits: [{ covers: "all", counts: "everyone", per: "day", amount, does: "stop" }],
    });
    await w.used(w.fay, "fay", {}, AWAY);
    const refusal = refusedWith(await w.choose(w.fay, w.asked("fay", AWAY)), "limit_reached");
    assert.deepEqual([refusal.account, refusal.ruledOut], [limited.account, said(barred.account)]);
  },
});
