// A plan whose provider lets it be used only while the person is there: what it serves, what it refuses and with whose
// words, and where the work goes on.
import assert from "node:assert/strict";
import { type KeyDoorId, keyDoors } from "@civicsmith/fleet-keyholder";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiCatalog,
  type ListedPlan,
  type OwnerGiven,
  orderAccounts,
  setAccountUses,
  setExploring,
  switchAccount,
  type UseAsked,
} from "../../contract.ts";
import { ai, from, KEYS, LARGE, listOf, PRICES, plan, reached, stated } from "./lists.ts";
import { actor, QUESTION, refusedWith, value, type World, world } from "./support.ts";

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
const DOOR = "opencode-go" as KeyDoorId;

/** A list with that plan beside one of keys, both of which reach one AI. */
const list = () =>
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
    ais: [ai({ ai: LARGE, plans: [reached(KEYS, stated(PRICES)), reached(SEATS)] })],
  });

const NO_CHANGE = {
  ...{ ask: null, draft: null, transcribe: null, check: null, interview: null, case_account: null },
  ...{ explain_rule: null, investigate: null, extract: null, standing: null, suggestion: null },
};

/** A member with an account on that plan that pays for standing questions too. */
async function seated(state: DurableObjectState) {
  const w = await world(state, { list: list() });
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
    assert.deepEqual(refusal.whilePresent, WORDS);
    // The scheduler's calls have nobody behind them, whatever they are for.
    refusedWith(await w.choose(w.scheduler, w.asked("ann")), "while_present_only");
    // The same is said of a standing question before it is set to run.
    const steps = [{ asked: w.asked("ann", { use: "standing" }), times: 1 }];
    const { notServed } = await w.seam.estimate(await w.admit(ann), steps);
    assert.deepEqual(notServed, [{ step: 0, code: "while_present_only" }]);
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
    await w.done(ann, setExploring, { account: seat.account, exploring: "yes" });
    const explored = await w.seam.chooseToExplore(await w.admit(w.scheduler), {
      account: seat.account,
      act: "explore-1",
      question: QUESTION,
      asker: actor("ann"),
      project: null,
      room: { tokens: 100, calls: 1 },
    });
    assert.deepEqual(refusedWith(explored, "while_present_only").whilePresent, WORDS);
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

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "it goes to another payer only once the member agreed, and says why it would": async (state) => {
    const { w, seat, standing } = await seated(state);
    const team = await another(w, w.fay, TEAM);
    const waits = refusedWith(await standing(), "payer_not_agreed");
    assert.equal(waits.account, seat.account);
    assert.deepEqual(waits.whilePresent, WORDS);
    assert.equal((waits.next as { readonly account: string }).account, team.account);
    assert.equal(value(await standing({ agreed: [{ kind: "team" }] })).account, team.account);
    // With the team's off, nothing else serves, and the first says why.
    await w.done(w.fay, switchAccount, { account: team.account, on: false });
    refusedWith(await standing(), "while_present_only");
  },

  "the words bind the ways they are stated for, and no other of the same plan": async (state) => {
    const { w, ann, seat, standing } = await seated(state);
    const kept = await w.account(ann, OWN, {
      plan: SEATS,
      name: "Kept elsewhere",
      given: { way: "reference", reference: { store: "vault", name: "the seat" } },
    });
    await w.done(ann, setAccountUses, { account: kept.account, uses: { ...NO_CHANGE, standing: true } });
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [seat.account, kept.account] });
    assert.equal(value(await standing()).account, kept.account);
  },
});
