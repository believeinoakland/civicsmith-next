// A member's own API account lent to a project: whose work it pays for, by what limit, and how it ends.
import assert from "node:assert/strict";
import { reactivateMember, removeParticipant } from "@civicsmith/kernel-authority";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccountId,
  aiChanges,
  beginSignIn,
  confirmKeyEntered,
  endLoan,
  finishSignIn,
  type LoanLimit,
  lendAccount,
  type OpeningFor,
  openingStatement,
  orderAccounts,
  rankAccounts,
  reconnectAccount,
  removeAccount,
  type SignInShown,
  setLimits,
  switchAccount,
} from "../../contract.ts";
import { calls, lent } from "./lent.ts";
import {
  BUILT_IN,
  byProgram,
  CLOUD,
  KEYED,
  KEYS,
  LARGE,
  listOf,
  NORTH,
  reached,
  SEAT,
  SMALL,
  withAi,
  withPlan,
} from "./lists.ts";
import { actor, at, DAY, LIMITS, refusedWith, value, type World, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };
/** The plan of keys, whose provider's own program takes one too. */
const KEY_IN_PROGRAM = withPlan(KEYS, { ways: ["key", "program_key"], signIn: { by: "program", program: KEYED } });
/** Gives an account's key to its provider's program, in place of what it presented. */
async function keyInProgram(w: World, session: string, account: AiAccountId) {
  const which = {
    for: { account },
    way: "program_key",
    told: [NORTH],
    limitsTold: LIMITS,
  } as const;
  const { signIn } = await w.done(session, beginSignIn, which);
  w.programs.gave();
  return (await w.done(session, finishSignIn, { signIn })).account;
}

let callsMade = 0;
/** Writes that a call carried a statement, what the AI said to it and whether that was an objection. */
function sent(w: World, account: AiAccountId, whom: OpeningFor, reply: string | null, objected: boolean): void {
  callsMade += 1;
  const connecting = w.held.latestConnecting(account) ?? 0;
  const call = { hold: "hold-1", call: `call-${callsMade}`, at: at(w.now()) };
  w.note((tx) =>
    w.held.noteOpening(tx, { account, connecting, toldOfLooks: true, for: whom, reply, objected, ...call }),
  );
}

export const Cases = casesObject({
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  "only an API account of one's own is lent, to a project one has joined, once told who pays, and with a limit": async (
    state,
  ) => {
    const { w, ann, bob, cyd, account, project, lend, ask, listed } = await lent(state);
    refusedWith(await ask("cyd"), "no_account");
    refusedWith(await lend({ toldTheyPay: false }), "payment_not_told");
    refusedWith(await lend({ limit: calls(0) }), "limit_malformed");
    refusedWith(await lend({ limit: calls(1.5) }), "limit_malformed");
    const euros = { per: "day", amount: { in: "money", most: { amount: "1", currency: "EUR" } } };
    refusedWith(await lend({ limit: euros }), "money_not_measurable");
    refusedWith(await lend({}, cyd), "account_absent");
    const elsewhere = await w.project(ann, "The Yard");
    refusedWith(await lend({ project: elsewhere }), "not_a_participant");
    const seat = { plan: SEAT, on: false } as const;
    const built = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
    for (const given of [seat, built]) {
      const own = await w.account(bob, OWN, given);
      refusedWith(await lend({ account: own.account }), "not_lendable");
    }
    const team = await w.account(w.fay, { kind: "team" });
    refusedWith(
      await w.act(w.fay, lendAccount, { account: team.account, project, limit: calls(1), toldTheyPay: true }),
      "not_a_participant",
    );
    assert.deepEqual(await listed(), []);
    value(await lend());
    assert.deepEqual(await listed(), [account]);
    const { line, loan } = value(await ask("cyd"));
    assert.deepEqual([line.account, line.owner], [account, { kind: "member", member: "bob" }]);
    assert.deepEqual(loan, { limit: calls(2), measurable: true, lender: "bob" });
    // It serves that project's work and no other of a teammate's.
    assert.equal(value(await w.pays("cyd")).line.owner.kind, "team");
  },

  // canon:mpg6yx — A member can rank the AI accounts available to them
  "it stands last on the project's list, and keeps its place in each member's order": async (state) => {
    const { w, ann, bob, cyd, owner, project, account, lend, ask, listed } = await lent(state);
    const projects = await w.account(ann, owner, { name: "Harbor's" });
    value(await lend());
    assert.deepEqual(await listed(), [projects.account, account]);
    assert.equal(value(await ask("cyd")).line.account, projects.account);
    const own = await w.account(cyd, OWN, { name: "Cyd's" });
    await w.done(cyd, rankAccounts, { accounts: [own.account, account] });
    assert.equal(w.paying("cyd", project), "Cyd's Harbor's Bob's key");
    // For the lender it is their own, wherever the project's own stands, and held to no loan's limit.
    assert.equal(w.paying("bob", project), "Harbor's Bob's key");
    const work = { project, part: "ask", use: "ask", unattended: false } as const;
    assert.equal(w.held.forWork(account, { ...work, member: actor("bob") })?.loan, null);
    assert.ok(w.held.forWork(account, { ...work, member: actor("cyd") })?.loan);
    // Any owner of the project may take it off; lent again it is last again.
    await w.done(ann, orderAccounts, { owner, accounts: [projects.account] });
    // With no account of the project's among those they ranked, the usual order holds.
    assert.equal(w.paying("cyd", project), "Harbor's Cyd's");
    value(await lend());
    assert.deepEqual(await listed(), [projects.account, account]);
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "closed, it presents nothing more for a teammate's work, and the project's owners are told it left": async (
    state,
  ) => {
    const { w, ann, bob, cyd, project, account, lend, ask, listed } = await lent(state);
    refusedWith(await w.act(bob, endLoan, { account, project }), "not_lent");
    value(await lend());
    const presents = (session: string, who: string) => w.presents(session, account, who, project);
    value(await presents(cyd, "cyd"));
    refusedWith(await w.act(cyd, endLoan, { account, project }), "account_absent");
    assert.deepEqual((await w.done(bob, endLoan, { account, project })).lentTo, []);
    refusedWith(await presents(cyd, "cyd"), "account_absent");
    value(await presents(bob, "bob"));
    refusedWith(await ask("cyd"), "no_account");
    assert.deepEqual(await listed(), []);
    assert.ok((await w.waits(ann)).some((one) => one.about === "left_list"));
    const { changes } = await w.look(bob, aiChanges, { of: OWN, after: null, limit: 9 });
    assert.deepEqual(
      changes.map(({ what }) => what).filter((what) => what === "lent" || what === "loan_ended"),
      ["loan_ended", "lent"],
    );
    assert.ok(!JSON.stringify(changes).includes(project));
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a loan ends with the lender's leaving the project or the team, and with the account": async (state) => {
    const made = await lent(state);
    const { w, project, account, lend, ask, listed } = made;
    value(await lend());
    value(await w.presents(made.cyd, account, "cyd", project));
    await w.done(made.ann, removeParticipant, { project, member: actor("bob"), comment: null });
    refusedWith(await w.presents(made.cyd, account, "cyd", project), "account_absent");
    refusedWith(await ask("cyd"), "no_account");
    await w.later(DAY);
    await w.fire();
    // Back in the project, they lend anew.
    const [ann, bob, cyd] = [await w.signedIn("ann"), await w.signedIn("bob"), await w.signedIn("cyd")];
    await w.join(project, ann, "bob", bob);
    assert.deepEqual(await listed(ann), []);
    value(await lend({}, bob));
    assert.deepEqual(await listed(ann), [account]);
    await w.done(bob, switchAccount, { account, on: false });
    refusedWith(await ask("cyd"), "no_account");
    await w.done(bob, switchAccount, { account, on: true });
    value(await ask("cyd"));
    await w.leave("bob");
    refusedWith(await ask("ann"), "no_account");
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a lender back in the project, or in the team, before the upkeep looked lends anew": async (state) => {
    const { w, ann, bob, cyd, project, account, lend, ask, listed } = await lent(state, calls(9));
    value(await lend());
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    refusedWith(await ask("cyd"), "no_account");
    await w.join(project, ann, "bob", bob);
    refusedWith(await ask("cyd"), "no_account");
    assert.deepEqual(await listed(), []);
    value(await lend());
    value(await ask("cyd"));

    // Out and back with no step judged between.
    w.pass(1);
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    await w.join(project, ann, "bob", bob);
    assert.deepEqual(await listed(), []);
    refusedWith(await ask("cyd"), "no_account");
    value(await lend());
    value(await ask("cyd"));

    w.pass(1);
    await w.leave("bob");
    await w.done(w.fay, reactivateMember, { member: actor("bob") });
    w.pass(1);
    const back = await w.signedIn("bob");
    const given = { way: "key" } as const;
    const { account: due } = await w.done(back, reconnectAccount, { account, given, limitsTold: LIMITS });
    w.keys.set(due.keyDue as string, "new");
    assert.deepEqual((await w.done(back, confirmKeyEntered, { account })).lentTo, []);
    refusedWith(await ask("cyd"), "no_account");
    value(await lend({}, back));
    value(await ask("cyd"));
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  "a loan ends once the account is signed in to in its provider's program, and by a list that makes its plan a subscription":
    async (state) => {
      const ways = ["key", "program"] as const;
      const list = withPlan(KEYS, { ways, signIn: byProgram("code-pasted") });
      const { w, bob, cyd, project, account, lend, ask, listed } = await lent(state, calls(5), list);
      value(await lend());
      value(await w.presents(cyd, account, "cyd", project));
      const which = { for: { account }, way: "program", told: [NORTH], limitsTold: LIMITS };
      const { signIn } = (await w.done(bob, beginSignIn, which as never)) as SignInShown;
      w.programs.gave();
      const { account: signed } = await w.done(bob, finishSignIn, { signIn });
      assert.deepEqual([signed.way, signed.lentTo], ["program", []]);
      refusedWith(await lend(), "not_lendable");
      refusedWith(await ask("cyd"), "no_account");
      for (const by of [cyd, w.scheduler]) refusedWith(await w.presents(by, account, "cyd", project), "account_absent");
      assert.equal(value(await ask("bob")).line.account, account);
      const ended = async () =>
        (await w.look(bob, aiChanges, { of: OWN, after: null, limit: 20 })).changes.filter(
          ({ what }) => what === "loan_ended",
        ).length;
      assert.equal(await ended(), 1);

      const second = await w.account(bob, OWN, { name: "Another key" });
      value(await lend({ account: second.account }));
      assert.deepEqual(await listed(), [second.account]);
      const next = withPlan(KEYS, { kind: "subscription" }, { ...list, number: list.number + 1 });
      w.published.list = await w.key.sign(next);
      await w.later(DAY);
      await w.fire();
      const { accounts } = await w.mine(await w.signedIn("bob"));
      assert.deepEqual(
        accounts.map((one) => one.lentTo),
        [[], []],
      );
      refusedWith(await ask("cyd"), "no_account");
    },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  "a key in its provider's program is opened to those it is lent to by a second seal, made anew with a new key and gone with the last loan":
    async (state) => {
      const { w, ann, bob, cyd, project, account, lend, ask } = await lent(state, calls(9), KEY_IN_PROGRAM);
      const yard = await w.project(ann, "The Yard");
      await w.join(yard, ann, "bob", bob);
      const sealedFor = () =>
        w
          .sealed()
          .map(({ purpose, member }) => [purpose, member])
          .sort();
      const own = ["ai_program_sign_in", "bob"];
      const theirs = ["ai_program_loan", null];
      const opens = async (session: unknown, who = "cyd") => {
        const { presents } = value(await w.presents(session, account, who, project));
        assert.ok(presents.by === "program");
        return presents.signIn.reveal().signIn;
      };
      const [enter, only] = [() => keyInProgram(w, bob, account), () => [...w.programs.signIns.keys()].at(-1)];

      // Lent while its key was the gateway's, it goes on being lent with one in the program.
      value(await lend());
      assert.deepEqual((await enter()).lentTo.length, 1);
      assert.deepEqual(sealedFor(), [theirs, own]);
      value(await ask("cyd"));
      for (const by of [cyd, await w.assistant(cyd, project), w.scheduler]) assert.equal(await opens(by), only());
      assert.equal(await opens(bob, "bob"), only());
      value(await lend({ project: yard }));
      assert.deepEqual(sealedFor(), [theirs, own]);

      const before = only();
      await enter();
      assert.notEqual(only(), before);
      assert.deepEqual([await opens(cyd), w.programs.signIns.size], [only(), 1]);
      assert.deepEqual(sealedFor(), [theirs, own]);

      await w.done(bob, endLoan, { account, project });
      refusedWith(await w.presents(cyd, account, "cyd", project), "account_absent");
      assert.deepEqual(sealedFor(), [theirs, own]);
      await w.done(bob, endLoan, { account, project: yard });
      assert.deepEqual(sealedFor(), [own]);
      assert.equal(await opens(bob, "bob"), only());
      value(await lend());
      assert.equal(await opens(cyd), only());

      // A key at the gateway again needs no seal, and the loan goes on.
      const { account: due } = await w.done(bob, reconnectAccount, {
        ...{ account, given: { way: "key" }, limitsTold: LIMITS },
      });
      assert.equal(await opens(cyd), only());
      w.keys.set(due.keyDue as string, "new");
      const back = await w.done(bob, confirmKeyEntered, { account });
      assert.deepEqual([back.lentTo.length, sealedFor()], [1, []]);
    },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "what is sealed for loans is destroyed however the last of them ended": async (state) => {
    const { w, ann, bob, project, account, lend } = await lent(state, calls(9), KEY_IN_PROGRAM);
    await keyInProgram(w, bob, account);
    value(await lend());
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    await w.later(DAY);
    await w.fire();
    assert.deepEqual(
      w.sealed().map(({ purpose }) => purpose),
      ["ai_program_sign_in"],
    );
    const again = await w.signedIn("bob");
    await w.join(project, await w.signedIn("ann"), "bob", again);
    value(await lend({}, again));
    assert.equal(w.sealed().length, 2);
    await w.leave("bob");
    await w.fire(DAY);
    assert.deepEqual([w.sealed(), w.programs.signIns.size], [[], 0]);
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "an account lent again while the upkeep clears up after its last loan keeps what is sealed for the new one": async (
    state,
  ) => {
    const { w, ann, bob, project, account, lend } = await lent(state, calls(9), KEY_IN_PROGRAM);
    // A sign-in never finished, which the upkeep ends first.
    const seat = { owner: OWN, plan: SEAT, name: "A seat" };
    const begun = { for: seat, way: "program", told: [NORTH], limitsTold: LIMITS } as const;
    await w.done(w.fay, beginSignIn, begun);
    await keyInProgram(w, bob, account);
    value(await lend());
    const yard = await w.project(ann, "The Yard");
    await w.join(yard, ann, "bob", bob);
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    await w.later(DAY);
    const [anns, bobs] = [await w.signedIn("ann"), await w.signedIn("bob")];
    let again = 0;
    w.programs.does.meanwhile = async () => {
      again += 1;
      value(await lend({ project: yard }, bobs));
    };
    await w.fire();
    assert.equal(again, 1);
    value(await w.presents(anns, account, "ann", yard));
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a new key leaves the loans standing while the list held cannot be read of the account's plan": async (state) => {
    const { w, bob, account, lend, ask } = await lent(state);
    value(await lend());
    const { account: waiting } = await w.done(bob, reconnectAccount, {
      ...{ account, given: { way: "key_at_gateway" }, limitsTold: [] },
    });
    w.keys.set(waiting.keyDue as string, "new");
    const takes = async (list: object) => {
      w.published.list = await w.key.sign(list);
      await w.later(DAY);
      await w.fire();
    };
    await takes({ ...withPlan(KEYS, { kind: "barter" as never }), number: 2 });
    await w.done(await w.signedIn("bob"), confirmKeyEntered, { account });
    await takes({ ...listOf(), number: 3 });
    assert.equal(value(await ask("cyd")).line.account, account);
  },

  "a key in a program is lent only where it can be sealed for others and what opens it still does": async (state) => {
    const { w, bob, account, project } = await lent(state, calls(9), KEY_IN_PROGRAM);
    await keyInProgram(w, bob, account);
    const asked = { account, project, limit: calls(1), toldTheyPay: true };
    const again = await world(state, { sealKey: undefined, session: w.fay, list: KEY_IN_PROGRAM });
    refusedWith(await again.act(bob, lendAccount, asked), "seal_key_missing");
    w.spoilSealed();
    refusedWith(await w.act(bob, lendAccount, asked), "secret_unreadable");
    assert.deepEqual((await w.mine(bob)).accounts[0]?.lentTo, []);
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a loan's limit is in one currency with the account's own limits, whichever is set first": async (state) => {
    const unpriced = { plans: [reached(KEYS)] };
    const list = withAi(LARGE, unpriced, withAi(SMALL, unpriced, withPlan(KEYS, { money: "reported" })));
    const { w, ann, bob, account, lend } = await lent(state, calls(5), list);
    const money = (amount: string, currency: string) =>
      ({ per: "day", amount: { in: "money", most: { amount, currency } } }) as const;
    const set = (...limits: readonly LoanLimit[]) => {
      const whole = { covers: "all", counts: "everyone", does: "stop" } as const;
      return w.act(bob, setLimits, { account, limits: limits.map((one) => ({ ...whole, ...one })) });
    };
    value(await set(money("3", "USD")));
    refusedWith(await lend({ limit: money("5", "EUR") }), "money_not_measurable");
    value(await lend({ limit: money("5", "USD") }));
    refusedWith(await set(money("3", "EUR")), "money_not_measurable");
    // The loan's own limit is replaced by the one given, and another project's is not.
    value(await set());
    value(await lend({ limit: money("5", "EUR") }));
    const yard = await w.project(ann, "The Yard");
    await w.join(yard, ann, "bob", bob);
    refusedWith(await lend({ project: yard, limit: money("5", "USD") }), "money_not_measurable");
    value(await lend({ project: yard, limit: calls(1) }));
    value(await set(money("3", "EUR"), calls(9)));
  },

  "an account removed is lent to nobody": async (state) => {
    const { w, bob, cyd, account, lend, ask } = await lent(state);
    value(await lend());
    await w.done(bob, removeAccount, { account });
    refusedWith(await ask("cyd"), "no_account");
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an account's AI that was told it serves one member is told again once it is lent, and once only": async (state) => {
    const { w, bob, cyd, project, account, lend } = await lent(state);
    const opening = async (session = bob, who = "bob") =>
      value(await w.presents(session, account, who, project)).opening;
    const told = (whom: OpeningFor) => sent(w, account, whom, null, false);
    assert.equal((await opening())?.for, "one_member");
    const first = at(w.now());
    told("one_member");
    assert.equal(await opening(), null);
    value(await lend());
    const statement = openingStatement("group_of_members");
    assert.deepEqual(await opening(), { for: "group_of_members", statement });
    assert.equal((await opening(cyd, "cyd"))?.for, "group_of_members");
    told("group_of_members");
    assert.equal(await opening(), null);
    const [held] = (await w.mine(bob)).accounts;
    assert.deepEqual([held?.opening?.for, held?.opening?.sent], ["group_of_members", first]);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an objection to either statement is told, each by its own connecting and words, and neither hides the other": async (
    state,
  ) => {
    const { w, bob, project, account, lend } = await lent(state);
    const say = (whom: OpeningFor, reply: string, objected: boolean) => sent(w, account, whom, reply, objected);
    const told = async () =>
      (await w.waits(bob)).flatMap((one) =>
        one.about === "objection" ? [[one.connecting, one.opening.for, one.opening.reply]] : [],
      );
    const shown = async () => (await w.mine(bob)).accounts[0]?.opening;
    say("one_member", "Not for one.", true);
    w.pass(1);
    value(await lend());
    say("group_of_members", "Fine", false);
    assert.deepEqual(await told(), [[1, "one_member", "Not for one."]]);
    assert.deepEqual([(await shown())?.for, (await shown())?.objected], ["one_member", true]);
    assert.equal(value(await w.presents(bob, account, "bob", project)).opening, null);
    say("group_of_members", "Not for a group.", true);
    assert.deepEqual(await told(), [
      [1, "one_member", "Not for one."],
      [1, "group_of_members", "Not for a group."],
    ]);
    assert.equal((await shown())?.reply, "Not for a group.");
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "the statement for a group is so of an account one person connected and lends, and of one made a second time": () => {
    const statement = openingStatement("group_of_members");
    assert.match(statement, /connected for their use, or one of them connected it/);
    assert.match(statement, /and again if the account later comes to serve more people/);
    assert.doesNotMatch(statement, /made once/);
  },
});
