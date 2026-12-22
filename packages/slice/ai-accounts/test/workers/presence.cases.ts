// A plan whose provider lets it be used only while the person is there: what it serves, what it refuses and with whose
// words, and where the work goes on.
import assert from "node:assert/strict";
import { type KeyDoorId, keyDoors } from "@civicsmith/fleet-keyholder";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccount,
  type AiList,
  aiCatalog,
  beginSignIn,
  finishSignIn,
  type ListedPlan,
  type OwnerGiven,
  orderAccounts,
  setAccountUses,
  setExploring,
  switchAccount,
  type UseAsked,
} from "../../contract.ts";
import { ai, from, KEYS, LARGE, listOf, NORTH, PRICES, plan, reached, SEAT, SMALL, stated, withPlan } from "./lists.ts";
import { Away, actor, LIMITS, PASSWORD, QUESTION, refusedWith, value, type World, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };
const TEAM: OwnerGiven = { kind: "team" };
const SEATS = from<ListedPlan["plan"]>("teams-seats");

/** What OpenCode's pages said of its Go Teams plan's keys on 22 December 2026. */
const WORDS = [
  {
    text: "any processes that run or are activated while you are not logged into the Services",
    page: "https://opencode.ai/legal/terms-of-service",
    read: from<never>("2026-12-22"),
  },
  {
    text: "Service accounts are not covered by Go Teams.",
    page: "https://opencode.ai/docs/console/go/",
    read: from<never>("2026-12-22"),
  },
];
/** What Tabnine's page on service accounts said that day of the account a person signs in to. */
const IN_PROGRAM = {
  text: "For automated workflows, use a Service Account rather than a regular user account.",
  page: "https://docs.tabnine.com/main/administering-tabnine/managing-your-team/user-management/service-accounts-and-token-limits",
  read: from<never>("2026-12-22"),
};
const DOOR = "opencode-go" as KeyDoorId;

/** A form that door takes, in which the AI is asked. */
const CHAT = { name: "openai-chat", atLeast: 1, settings: null };
const kept = (account: AiAccount) => ({ account: account.account, words: WORDS });

/** A list with that plan beside one of keys, both of which reach one AI. */
const list = (given: Partial<AiList> = {}) =>
  listOf({
    plans: [
      plan({ plan: KEYS }),
      plan({
        plan: SEATS,
        kind: "subscription",
        ways: ["key", "reference"],
        money: "none",
        keyDoor: DOOR,
        whilePresent: WORDS.map((words) => ({ ways: ["key"], ...words })),
      }),
    ],
    ais: [ai({ ai: LARGE, adapter: CHAT, plans: [reached(KEYS, stated(PRICES)), reached(SEATS)] })],
    ...given,
  });
/** The same list, before its provider said so. */
const unsaid = () => {
  const { plans } = list();
  return list({ plans: plans.map(({ whilePresent: _, ...one }) => one) });
};

const NO_CHANGE = {
  ...{ ask: null, draft: null, transcribe: null, check: null, interview: null, case_account: null },
  ...{ explain_rule: null, investigate: null, extract: null, standing: null, suggestion: null },
};

/** A member with an account on that plan that pays for standing questions too. */
async function seated(state: DurableObjectState, given = list()) {
  const w = await world(state, { list: given });
  const ann = await w.member("ann");
  const seat = await w.account(ann, OWN, { plan: SEATS, name: "My seat" });
  await w.done(ann, setAccountUses, { account: seat.account, uses: { ...NO_CHANGE, standing: true } });
  const standing = (change: Partial<UseAsked> = {}) =>
    w.choose(w.scheduler, w.asked("ann", { use: "standing", ...change }));
  return { w, ann, seat, standing };
}
/** Another account of an owner's, by a key paid by use, that pays for standing questions. */
async function another(w: World, session: string, owner: OwnerGiven) {
  const made = await w.account(session, owner, { name: "By use" });
  await w.done(session, setAccountUses, { account: made.account, uses: { ...NO_CHANGE, standing: true } });
  return made;
}

export const Cases = casesObject({
  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "it serves whatever its member asks, and refuses what runs without them, in the provider's own words": async (
    state,
  ) => {
    const { w, ann, seat, standing } = await seated(state);
    const chosen = value(await w.choose(ann, w.asked("ann")));
    assert.deepEqual([chosen.account, chosen.door], [seat.account, DOOR]);
    assert.ok(keyDoors.some(({ id }) => id === chosen.door));
    const refusal = refusedWith(await standing(), "while_present_only");
    assert.deepEqual([refusal.account, refusal.payer], [seat.account, { kind: "member", member: "ann" }]);
    assert.deepEqual(refusal.whilePresent, [kept(seat)]);
    // The scheduler's calls have nobody behind them, whatever they are for.
    refusedWith(await w.choose(w.scheduler, w.asked("ann")), "while_present_only");
    // So has a run's own call once its member has gone, and nobody but the run can say so.
    const run = await w.assistant(ann);
    assert.equal(value(await w.choose(run, w.asked("ann"))).account, seat.account);
    refusedWith(await w.choose(run, w.asked("ann", { present: false })), "while_present_only");
    refusedWith(await w.choose(run, w.asked("ann", { present: undefined as never })), "arguments_malformed");
    // The context of a member who is away chooses nothing at all.
    await assert.rejects(w.choose(new Away("ann"), w.asked("ann")), TypeError);
    // The same is said of a standing question before it is set to run.
    const steps = [{ asked: w.asked("ann", { use: "standing" }), times: 1 }];
    const { notServed } = await w.seam.estimate(await w.admit(ann), steps);
    assert.deepEqual(notServed, [{ step: 0, code: "while_present_only", whilePresent: [kept(seat)] }]);
    // Whoever chooses a plan may read them first.
    const { plans } = await w.look(ann, aiCatalog, { project: null });
    assert.deepEqual(
      plans.find((one) => one.plan === SEATS)?.whilePresent?.map(({ text }) => text),
      WORDS.map(({ text }) => text),
    );
  },

  "its test is its owner's own asking, and it explores nothing": async (state) => {
    const { w, ann, seat } = await seated(state);
    value(await w.seam.chooseToTest(await w.admit(ann), seat.account));
    // Whoever switches on what can't run on it is told so, and in whose words.
    const set = await w.done(ann, setExploring, { account: seat.account, exploring: "yes" });
    assert.deepEqual([set.exploring, set.uses.standing, set.whilePresent], ["yes", true, WORDS]);
    const explored = await w.seam.chooseToExplore(await w.admit(w.scheduler), {
      account: seat.account,
      act: "explore-1",
      question: QUESTION,
      asker: actor("ann"),
      project: null,
      room: { tokens: 100, calls: 1 },
    });
    assert.deepEqual(refusedWith(explored, "while_present_only").whilePresent, [kept(seat)]);
  },

  "a step chosen while its member was there presents nothing once they have gone": async (state) => {
    const { w, ann, seat } = await seated(state);
    const { hold } = value(await w.choose(ann, w.asked("ann")));
    const presented = async (by: unknown, present: boolean) => w.seam.credential(await w.admit(by), hold, present);
    const run = await w.assistant(ann);
    assert.equal(value(await presented(run, true)).presents.by, "gateway");
    for (const gone of [await presented(run, false), await presented(w.scheduler, true)])
      assert.deepEqual(refusedWith(gone, "while_present_only").whilePresent, [kept(seat)]);
    assert.equal(value(await presented(ann, true)).presents.by, "gateway");
  },

  "words a newer list brings stop the next call of a step under way with nobody there, and of no other": async (
    state,
  ) => {
    const { w, ann, standing } = await seated(state, unsaid());
    const unattended = value(await standing());
    const attended = value(await w.choose(ann, w.asked("ann")));
    const present = async ({ hold }: typeof attended) => w.seam.credential(await w.admit(ann), hold, true);
    value(await present(unattended));
    w.published.list = await w.key.sign(list({ number: 2 }));
    await w.fire();
    refusedWith(await present(unattended), "while_present_only");
    value(await present(attended));
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "unattended work goes on with the member's next account, and past a use switched off to none": async (state) => {
    const { w, ann, seat, standing } = await seated(state);
    const next = await another(w, ann, OWN);
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [seat.account, next.account] });
    const chosen = value(await standing());
    assert.deepEqual(chosen.account, next.account);
    assert.deepEqual(chosen.movedFrom, { account: seat.account, why: "while_present_only" });
    assert.equal(chosen.door, null);
    assert.equal(value(await w.choose(ann, w.asked("ann"))).account, seat.account);
    await w.done(ann, setAccountUses, { account: seat.account, uses: { ...NO_CHANGE, standing: false } });
    refusedWith(await standing(), "use_switched_off");
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "a refusal that is another account's still says which the work passed and why": async (state) => {
    const { w, ann, seat, standing } = await seated(state);
    // As every new account is, it is set to pay for no standing question.
    const team = await w.account(w.fay, TEAM, { name: "The team's" });
    const off = refusedWith(await standing(), "use_switched_off");
    assert.deepEqual([off.account, off.whilePresent], [team.account, [kept(seat)]]);
    await w.done(w.fay, setAccountUses, { account: team.account, uses: { ...NO_CHANGE, standing: true } });
    const { hold } = value(await standing({ agreed: [{ kind: "team" }] }));
    value(w.trouble(hold, { what: "down" }));
    const down = refusedWith(await standing(), "provider_down");
    assert.deepEqual([down.account, down.whilePresent], [team.account, [kept(seat)]]);
    // It is not offered in place of the one that is down, and a pick of it is refused in the same words.
    const ask = w.asked("ann", { use: "standing" });
    assert.deepEqual(await w.seam.others(await w.admit(ann), ask), []);
    const picked = refusedWith(await w.choose(ann, { ...ask, instead: seat.account }), "while_present_only");
    assert.deepEqual([picked.account, picked.whilePresent], [seat.account, [kept(seat)]]);
  },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "it goes to another payer only once the member agreed, and says why it would": async (state) => {
    const { w, seat, standing } = await seated(state);
    const team = await another(w, w.fay, TEAM);
    const waits = refusedWith(await standing(), "payer_not_agreed");
    assert.equal(waits.account, seat.account);
    assert.deepEqual(waits.whilePresent, [kept(seat)]);
    assert.equal((waits.next as { readonly account: string }).account, team.account);
    assert.equal(value(await standing({ agreed: [{ kind: "team" }] })).account, team.account);
    // With the team's off, nothing else serves, and the first says why.
    await w.done(w.fay, switchAccount, { account: team.account, on: false });
    refusedWith(await standing(), "while_present_only");
  },

  "the words bind the ways they are stated for, and no other of the same plan": async (state) => {
    const { w, ann, seat, standing } = await seated(state);
    const elsewhere = await w.account(ann, OWN, {
      plan: SEATS,
      name: "Kept elsewhere",
      given: { way: "reference", reference: { store: "vault", name: "the seat" } },
    });
    assert.deepEqual(elsewhere.whilePresent, []);
    await w.done(ann, setAccountUses, { account: elsewhere.account, uses: { ...NO_CHANGE, standing: true } });
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [seat.account, elsewhere.account] });
    // Its key is not the gateway's to add, so its calls pass no door.
    const { account, door } = value(await standing());
    assert.deepEqual([account, door], [elsewhere.account, null]);
  },

  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "a sign-in in its provider's own program is kept to the time its member is there by the words stated for that way":
    async (state) => {
      const w = await world(state, { list: withPlan(SEAT, { whilePresent: [{ ways: ["program"], ...IN_PROGRAM }] }) });
      const ann = await w.member("ann");
      const which = { owner: OWN, plan: SEAT, name: "My seat" };
      const asked = { for: which, way: "program", password: PASSWORD, told: [NORTH], limitsTold: LIMITS };
      const { signIn } = await w.done(ann, beginSignIn, asked as never);
      w.programs.gave();
      const { account: seat } = await w.done(ann, finishSignIn, { signIn });
      assert.deepEqual([seat.way, seat.whilePresent], ["program", [IN_PROGRAM]]);
      await w.done(ann, switchAccount, { account: seat.account, on: true });
      await w.done(ann, setAccountUses, { account: seat.account, uses: { ...NO_CHANGE, standing: true } });
      const { hold, account } = value(await w.choose(ann, w.asked("ann")));
      assert.equal(account, seat.account);
      assert.equal(value(await w.seam.credential(await w.admit(ann), hold, true)).presents.by, "program");
      const gone = refusedWith(await w.seam.credential(await w.admit(ann), hold, false), "while_present_only");
      const standing = refusedWith(
        await w.choose(w.scheduler, w.asked("ann", { use: "standing" })),
        "while_present_only",
      );
      for (const { whilePresent } of [gone, standing])
        assert.deepEqual(whilePresent, [{ account: seat.account, words: [IN_PROGRAM] }]);
    },

  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  "a plan serves by its door no AI whose adapter writes none of the door's forms, and by another way it does": async (
    state,
  ) => {
    const other = ai({ ai: SMALL, plans: [reached(SEATS)] });
    const w = await world(state, { list: list({ ais: [other] }) });
    const ann = await w.member("ann");
    const seat = await w.account(ann, OWN, { plan: SEATS });
    const refusal = refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered");
    assert.deepEqual(refusal.notOffered, [{ ai: SMALL, why: [{ why: "needs_newer_release" }] }]);
    refusedWith(await w.seam.chooseToTest(await w.admit(ann), seat.account), "no_ai_offered");
    const elsewhere = await w.account(ann, OWN, {
      plan: SEATS,
      given: { way: "reference", reference: { store: "vault", name: "the seat" } },
    });
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [elsewhere.account, seat.account] });
    assert.equal(value(await w.choose(ann, w.asked("ann"))).ai, SMALL);
  },
});
