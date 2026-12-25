// One AI asked in more than one form: which adapter, settings and tests go with an account as it is connected, what a
// step may present once that changes, how often the AI raised a false alarm, and the runs a reply starts.
import assert from "node:assert/strict";
import type { KeyDoorId } from "@civicsmith/fleet-keyholder";
import { aiCatalog, type Day, type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccount,
  agreeToRecipient,
  aiUse,
  beginSignIn,
  type ChooseDetail,
  confirmKeyEntered,
  finishSignIn,
  orderAccounts,
  reconnectAccount,
  setAccountAis,
  setAccountUses,
  switchAccount,
} from "../../contract.ts";
import { result, UNTESTED } from "./gate.ts";
import {
  adapter,
  ai,
  allowedBy,
  byProgram,
  each,
  from,
  KEYS,
  LARGE,
  listOf,
  NORTH,
  PARTS,
  PRICES,
  plan,
  reached,
  SEAT,
  SMALL,
  stated,
  withAi,
  withPlan,
} from "./lists.ts";
import { DAY, LIMITS, PASSWORD, refusedWith, value, type World, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };
const TEAM: OwnerGiven = { kind: "team" };
const DOOR = "openrouter" as KeyDoorId;
const CHAT = adapter("openai-chat", 1, { effort: "low", search: stated("results_given") });
const PROGRAM = adapter("south", 1, { search: stated("results_not_given") });
const passes = each(PARTS, result("passes"));
const none = each(PARTS, null);

/** A seat that takes a key at a door and is signed in to in a program, one AI on it asked by each in its own form; in
 *  the program's it was not tested at drafting. */
const twoForms = () => {
  const ways = ["key", "reference", "program"] as const;
  const seat = {
    ...({ kind: "subscription", money: "none", keyDoor: DOOR } as const),
    ways,
    signIn: byProgram("code-pasted"),
  };
  const seated = reached(SEAT);
  return listOf({
    plans: [plan({ plan: KEYS }), plan({ plan: SEAT, ...seat })],
    ais: [
      ai({
        ai: LARGE,
        plans: [
          {
            ...seated,
            asked: [
              { ways: ["key", "reference"], adapter: CHAT },
              { ways: ["program"], adapter: PROGRAM },
            ],
          },
        ],
        forms: [
          { adapter: CHAT.name, parts: passes, typical: none },
          { adapter: PROGRAM.name, parts: { ...passes, draft: UNTESTED }, typical: none },
        ],
      }),
    ],
  });
};

/** Signs an account, or a new one, in to the seat's program. */
async function signedIn(w: World, session: string, account?: AiAccount) {
  const which = account === undefined ? { owner: OWN, plan: SEAT, name: "By program" } : { account: account.account };
  const asked = { for: which, way: "program", password: PASSWORD, told: [NORTH], limitsTold: LIMITS } as const;
  const { signIn } = await w.done(session, beginSignIn, asked);
  w.programs.gave();
  const { account: made } = await w.done(session, finishSignIn, { signIn });
  return w.done(session, switchAccount, { account: made.account, on: true });
}

const NO_CHANGE = {
  ...{ ask: null, draft: null, transcribe: null, check: null, interview: null, case_account: null },
  ...{ explain_rule: null, investigate: null, extract: null, standing: null, suggestion: null, reply: null },
};

export const Cases = casesObject({
  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
  "an AI is asked as its account is connected, and serves the parts it passed asked so": async (state) => {
    const w = await world(state, { list: twoForms() });
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    await w.account(ann, OWN, { plan: SEAT });
    await signedIn(w, bob);
    const [byKey, byProgramAsked] = [
      value(await w.choose(ann, w.asked("ann"))),
      value(await w.choose(bob, w.asked("bob"))),
    ];
    assert.deepEqual([byKey.adapter, byKey.door], [{ name: CHAT.name, settings: CHAT.settings }, DOOR]);
    assert.deepEqual(
      [byProgramAsked.adapter, byProgramAsked.door],
      [{ name: PROGRAM.name, settings: PROGRAM.settings }, null],
    );
    value(await w.choose(ann, w.asked("ann", { part: "draft" })));
    const { notOffered } = refusedWith(await w.choose(bob, w.asked("bob", { part: "draft" })), "no_ai_offered");
    assert.deepEqual(notOffered, [{ ai: LARGE, why: [{ why: "part_not_tested", part: "draft" }] }]);
    // It is offered to whoever connects by the way that has it.
    const { entries } = await w.look(bob, aiCatalog, { project: null });
    assert.deepEqual(entries.find((entry) => entry.ai.ai === LARGE)?.notOffered.draft, []);
  },

  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  "a step presents nothing once its account asks the AI in another form or at another door, and goes on where neither changed":
    async (state) => {
      const w = await world(state, { list: twoForms() });
      const ann = await w.member("ann");
      const made = await w.account(ann, OWN, { plan: SEAT });
      const present = async (hold: Parameters<World["seam"]["credential"]>[1]) =>
        w.seam.credential(await w.admit(ann), hold, true);
      const step = async () => value(await w.choose(ann, w.asked("ann"))).hold;
      const again = (given: { way: "key" } | { way: "reference"; reference: { store: string; name: string } }) =>
        w.done(ann, reconnectAccount, { account: made.account, password: PASSWORD, given, limitsTold: LIMITS });

      const first = await step();
      const { account: due } = await again({ way: "key" });
      w.keys.set(due.keyDue as string, "new");
      await w.done(ann, confirmKeyEntered, { account: made.account });
      assert.equal(value(await present(first)).presents.by, "gateway");

      await again({ way: "reference", reference: { store: "vault", name: "the seat" } });
      refusedWith(await present(first), "no_ai_offered");
      const second = await step();
      assert.equal(value(await present(second)).presents.by, "reference");

      await signedIn(w, ann, made);
      refusedWith(await present(second), "no_ai_offered");
      assert.equal(value(await present(await step())).presents.by, "program");

      // So it is where a newer list has the same way ask through another adapter.
      const third = await step();
      const list = twoForms();
      const other = { ...PROGRAM, name: "north" };
      const [held] = list.ais as [(typeof list.ais)[number]];
      const plans = held.plans.map((one) => ({
        ...one,
        asked: one.asked.map((asked) => (asked.adapter === PROGRAM ? { ...asked, adapter: other } : asked)),
      }));
      const forms = [...held.forms, { adapter: other.name, parts: passes, typical: none }];
      w.published.list = await w.key.sign({ ...list, number: 2, ais: [{ ...held, plans, forms }] });
      await w.fire();
      refusedWith(await present(third), "no_ai_offered");
      assert.equal(value(await w.choose(ann, w.asked("ann"))).adapter.name, other.name);
    },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "an estimate from this copy's own steps is of those asked in the same form": async (state) => {
    const list = twoForms();
    const [held] = list.ais as [(typeof list.ais)[number]];
    const taken = { calls: { low: 50, high: 50 }, tokens: { low: 5000, high: 5000 }, money: null, over: 9 };
    const forms = held.forms.map((one) =>
      one.adapter === PROGRAM.name ? { ...one, typical: { ...none, ask: taken } } : one,
    );
    const w = await world(state, { list: { ...list, ais: [{ ...held, forms }] } });
    const ann = await w.member("ann");
    const made = await w.account(ann, OWN, { plan: SEAT });
    const estimated = async () => {
      const told = await w.seam.estimate(await w.admit(ann), [{ asked: w.asked("ann"), times: 1 }]);
      return told.estimate.known ? [told.estimate.from, told.estimate.calls.high] : null;
    };
    for (let step = 0; step < 5; step += 1) await w.used(ann, "ann");
    assert.deepEqual(await estimated(), ["own_acts", 1]);
    await signedIn(w, ann, made);
    assert.deepEqual(await estimated(), ["list", 50]);
    for (let step = 0; step < 5; step += 1) await w.used(ann, "ann");
    assert.deepEqual(await estimated(), ["own_acts", 1]);
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a step presents nothing once a newer list needs a later version of its adapter than this release has": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.account(ann, OWN);
    const { hold } = value(await w.choose(ann, w.asked("ann")));
    const present = async () => w.seam.credential(await w.admit(ann), hold, true);
    value(await present());
    const list = listOf();
    const later = adapter("north", 99, { effort: "low" });
    const ais = [LARGE, SMALL].reduce((held, id) => withAi(id, { adapter: later }, held), list);
    w.published.list = await w.key.sign({ ...ais, number: 2 });
    await w.fire();
    refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered");
    refusedWith(await present(), "no_ai_offered");
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a step presents nothing once a newer list says of its plan or its AI what this release cannot read": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const keyed = await w.account(ann, OWN);
    const seat = await w.account(ann, OWN, { plan: SEAT });
    await w.done(ann, setAccountAis, { account: seat.account, ais: [SMALL] });
    const byPlan = value(await w.choose(ann, w.asked("ann")));
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [seat.account, keyed.account] });
    const byAi = value(await w.choose(ann, w.asked("ann")));
    assert.deepEqual([byPlan.account, byAi.account, byAi.ai], [keyed.account, seat.account, SMALL]);
    const unknown = "a_later_word" as never;
    const standing = { standing: unknown, from: from<never>("2026-11-01T00:00:00Z"), because: null };
    const list = withAi(SMALL, { standing }, withPlan(KEYS, { kind: unknown }));
    w.published.list = await w.key.sign({ ...list, number: 2 });
    await w.fire();
    for (const { hold } of [byPlan, byAi])
      refusedWith(await w.seam.credential(await w.admit(ann), hold, true), "no_ai_offered");
  },

  "an account connected by a way its plan has no more serves nothing until it is connected by another": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const made = await w.account(ann, OWN, {
      given: { way: "reference", reference: { store: "vault", name: "the key" } },
    });
    value(await w.choose(ann, w.asked("ann")));
    const ways = ["key"] as const;
    w.published.list = await w.key.sign({
      ...withPlan(
        KEYS,
        { ways, unattended: allowedBy(ways) },
        withAi(LARGE, { plans: [reached(KEYS, stated(PRICES))] }),
      ),
      number: 2,
    });
    await w.fire();
    const { notOffered } = refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered");
    assert.deepEqual(
      (notOffered as ChooseDetail["notOffered"])?.map(({ why }) => why),
      [[{ why: "way_ended" }], [{ why: "way_ended" }]],
    );
    const { account: due } = await w.done(ann, reconnectAccount, {
      ...{ account: made.account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS },
    });
    w.keys.set(due.keyDue as string, "new");
    await w.done(ann, confirmKeyEntered, { account: made.account });
    value(await w.choose(ann, w.asked("ann")));
  },

  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  "a step is told how often its AI raised a false alarm at the part, on invented and on real matters apart": async (
    state,
  ) => {
    const tested = { version: "gate-1", marks: "marks-1", day: "2026-11-15" };
    const alarms = (met: number, of: number, low: number, high: number) => ({ true_alarms: { met, of, low, high } });
    const list = withAi(LARGE, {
      parts: {
        ...passes,
        investigate: result("passes", { figures: alarms(9, 10, 0.5, 1), matters: alarms(3, 4, 0.25, 0.75) }),
        check: result("passes", { figures: alarms(8, 8, 0.75, 1), matters: alarms(0, 0, 0, 1) }),
        extract: result("passes", { figures: alarms(0, 0, 0, 1) }),
      },
    });
    const w = await world(state, { list });
    await w.account(w.fay, OWN);
    const told = async (part: "investigate" | "check" | "extract" | "ask") =>
      value(await w.choose(w.fay, w.asked("fay", { part }))).falseAlarms;
    assert.deepEqual(await told("investigate"), {
      invented: { met: 1, of: 10, low: 0, high: 0.5 },
      matters: { met: 1, of: 4, low: 0.25, high: 0.75 },
      tested,
    });
    assert.deepEqual(await told("check"), { invented: { met: 0, of: 8, low: 0, high: 0.25 }, matters: null, tested });
    // Nothing raised is no figure of zero.
    assert.deepEqual([await told("extract"), await told("ask")], [null, null]);
  },

  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "no account pays for a run a reply starts until its owner switches that on, and it is counted as its own type of use":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const team = await w.account(w.fay, TEAM);
      await w.done(ann, agreeToRecipient, NORTH);
      const asked = () => w.asked("ann", { part: "check", use: "reply" });
      const refusal = refusedWith(await w.choose(ann, asked()), "use_switched_off");
      assert.deepEqual([refusal.account, refusal.payer], [team.account, { kind: "team" }]);
      const estimated = async () =>
        (await w.seam.estimate(await w.admit(ann), [{ asked: asked(), times: 1 }])).notServed.map(({ code }) => code);
      assert.deepEqual(await estimated(), ["use_switched_off"]);
      // A standing question's switch is another.
      await w.done(w.fay, setAccountUses, { account: team.account, uses: { ...NO_CHANGE, standing: true } });
      refusedWith(await w.choose(ann, asked()), "use_switched_off");
      const { uses } = await w.done(w.fay, setAccountUses, {
        ...{ account: team.account, uses: { ...NO_CHANGE, reply: true } },
      });
      assert.deepEqual([uses.reply, uses.standing], [true, true]);
      assert.deepEqual(await estimated(), []);
      await w.used(ann, "ann", {}, { part: "check", use: "reply" });
      const [from_, to] = [w.now() - DAY, w.now() + DAY].map((ms) =>
        from<Day>(new Date(ms).toISOString().slice(0, 10)),
      );
      const lines = await w.look(ann, aiUse, { of: { kind: "mine" }, from: from_ as Day, to: to as Day });
      assert.deepEqual(
        lines.map(({ use, totals }) => [use, totals.calls]),
        [["reply", 1]],
      );
      await w.done(w.fay, setAccountUses, { account: team.account, uses: { ...NO_CHANGE, check: false } });
      refusedWith(await w.choose(ann, asked()), "use_switched_off");
    },
});
