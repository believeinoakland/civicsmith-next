// A member's own API account lent to a project: whose work it pays for, by what limit, and how it ends.
import assert from "node:assert/strict";
import { reactivateMember, removeParticipant } from "@civicsmith/kernel-authority";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccountId,
  agreeToRecipient,
  aiAttention,
  aiChanges,
  aiUse,
  beginSignIn,
  confirmKeyEntered,
  endLoan,
  finishSignIn,
  type LoanLimit,
  lendAccount,
  markAttentionSeen,
  myAi,
  openingStatement,
  orderAccounts,
  ownersAi,
  rankAccounts,
  reconnectAccount,
  removeAccount,
  type SignInShown,
  setLimits,
  switchAccount,
  type UseAsked,
} from "../../contract.ts";
import {
  BUILT_IN,
  byProgram,
  CLOUD,
  dollars,
  from,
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
const calls = (most: number, per: LoanLimit["per"] = "day"): LoanLimit => ({ per, amount: { in: "calls", most } });

/** The harbor project, which ann owns and bob and cyd joined, with bob's account lent to it. */
async function lent(state: DurableObjectState, limit: LoanLimit = calls(2), list: object = listOf()) {
  const w = await world(state, { list });
  const [ann, bob, cyd] = [await w.member("ann"), await w.member("bob"), await w.member("cyd")];
  const project = await w.project(ann, "The Harbor");
  await w.join(project, ann, "bob", bob);
  await w.join(project, ann, "cyd", cyd);
  for (const session of [ann, cyd]) await w.done(session, agreeToRecipient, NORTH);
  const { account } = await w.account(bob, OWN, { name: "Bob's key" });
  const lend = (change: object = {}, session = bob) =>
    w.act(session, lendAccount, { account, project, limit, toldTheyPay: true, ...change });
  const ask = (session: string, who: string, change: Partial<UseAsked> = {}) =>
    w.choose(session, w.asked(who, { project, ...change }));
  const owner = { kind: "project", project } as const;
  const listed = async (session = ann) => (await w.look(session, ownersAi, { of: owner })).order.accounts;
  return { w, ann, bob, cyd, project, owner, account, lend, ask, listed };
}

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

export const Cases = casesObject({
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  "only an API account of one's own is lent, to a project one has joined, once told who pays, and with a limit": async (
    state,
  ) => {
    const { w, ann, bob, cyd, account, project, lend, ask, listed } = await lent(state);
    refusedWith(await ask(cyd, "cyd"), "no_account");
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
    const chosen = value(await ask(cyd, "cyd"));
    assert.deepEqual([chosen.account, chosen.payer], [account, { kind: "member", member: "bob" }]);
    // It serves that project's work and no other of a teammate's.
    assert.equal(value(await w.choose(cyd, w.asked("cyd"))).payer.kind, "team");
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "the lender's limit holds teammates together, two at once as well, and never the lender": async (state) => {
    const { w, ann, bob, cyd, project, account, lend, ask } = await lent(state);
    value(await lend());
    const [one, two] = [
      value(await ask(ann, "ann", { room: { tokens: 100, calls: 1 } })),
      value(await ask(cyd, "cyd")),
    ];
    // Of two calls the first step holds one, so the second has room for one.
    assert.deepEqual([one.room.calls, two.room.calls], [1, 1]);
    refusedWith(await ask(cyd, "cyd"), "room_taken");
    const mine = value(await ask(bob, "bob"));
    assert.deepEqual([mine.account, mine.room.calls], [account, 2]);
    value(w.seam.count(w.made(mine.hold)));
    for (const { hold } of [one, two]) {
      value(w.seam.count(w.made(hold)));
      w.seam.end(hold);
    }
    const refusal = refusedWith(await ask(cyd, "cyd"), "limit_reached");
    assert.deepEqual([refusal.account, refusal.limit], [account, { covers: "all", counts: "everyone", per: "day" }]);
    value(await ask(bob, "bob"));

    const [held] = (await w.look(bob, myAi, { project })).accounts;
    const loan = held?.lentTo[0];
    assert.deepEqual([loan?.project, loan?.used, loan?.limit], [project, { in: "calls", most: 2 }, calls(2)]);
    const told = (await w.look(bob, aiAttention, {})).filter((note) => note.about === "loan_limit");
    assert.deepEqual(told, [{ about: "loan_limit", account, loan }]);
    // The lender sees what they paid for, by member and by name; a teammate sees neither that nor the limit.
    const today = { from: from<never>("2026-12-22"), to: from<never>("2026-12-22") };
    const lines = await w.look(bob, aiUse, { of: { kind: "account", account }, ...today });
    assert.deepEqual(new Set(lines.map((line) => line.member)), new Set(["ann", "bob", "cyd"]));
    refusedWith(await w.act(cyd, aiUse, { of: { kind: "account", account }, ...today }), "account_absent");
    const [seen] = (await w.look(cyd, ownersAi, { of: { kind: "project", project } })).accounts;
    assert.ok(seen !== undefined && !("lentTo" in seen) && "limits" in seen && seen.limits === null);

    // Lent again with more, it goes on where it stood.
    value(await lend({ limit: calls(3) }));
    assert.equal(value(await ask(cyd, "cyd")).room.calls, 1);
    await w.later(DAY);
    const again = await w.signedIn("cyd");
    assert.equal(value(await ask(again, "cyd")).room.calls, 2);
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a limit in money counts what teammates' calls cost": async (state) => {
    const { w, bob, cyd, project, lend, ask } = await lent(state, {
      per: "month",
      amount: { in: "money", most: dollars("0.01") },
    });
    value(await lend());
    await w.used(cyd, "cyd", { cost: dollars("0.004") }, { project });
    await w.used(bob, "bob", { cost: dollars("5") }, { project });
    assert.deepEqual(value(await ask(cyd, "cyd")).room.money, dollars("0.006"));
    const [held] = (await w.look(bob, myAi, { project: null })).accounts;
    assert.deepEqual(held?.lentTo[0]?.used, { in: "money", most: dollars("0.004") });
  },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:mpg6yx — A member can rank the AI accounts available to them
  "it stands last on the project's list, a change of payer to it is asked, and it keeps its place in each member's order":
    async (state) => {
      const { w, ann, bob, cyd, owner, project, account, lend, ask, listed } = await lent(state);
      const projects = await w.account(ann, owner, { name: "Harbor's" });
      value(await lend());
      assert.deepEqual(await listed(), [projects.account, account]);
      const { hold } = value(await ask(cyd, "cyd"));
      value(w.trouble(hold, { what: "no_credit" }));
      const asks = refusedWith(await ask(cyd, "cyd"), "payer_not_agreed");
      assert.deepEqual((asks.next as { readonly payer: object }).payer, { kind: "member", member: "bob" });
      const agreed = [{ kind: "member", member: actor("bob") }] as const;
      assert.equal(value(await ask(cyd, "cyd", { agreed })).account, account);
      const own = await w.account(cyd, OWN, { name: "Cyd's" });
      await w.done(cyd, rankAccounts, { accounts: [own.account, account] });
      const { paying } = await w.look(cyd, myAi, { project });
      assert.deepEqual(
        paying.map((line) => line.account),
        [own.account, projects.account, account],
      );
      // For the lender it is their own, wherever the project's own stands.
      const theirs = await w.look(bob, myAi, { project });
      assert.deepEqual(
        theirs.paying.map((line) => line.account),
        [projects.account, account],
      );
      // Any owner of the project may take it off; lent again it is last again.
      await w.done(ann, orderAccounts, { owner, accounts: [projects.account] });
      assert.equal((await w.look(cyd, myAi, { project })).paying.length, 2);
      value(await lend());
      assert.deepEqual(await listed(), [projects.account, account]);
    },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "closed while a teammate's call runs, the step presents nothing more, and the project's owners are told it left":
    async (state) => {
      const { w, ann, bob, cyd, project, account, lend, ask, listed } = await lent(state);
      refusedWith(await w.act(bob, endLoan, { account, project }), "not_lent");
      value(await lend());
      const { hold } = value(await ask(cyd, "cyd"));
      const mine = value(await ask(bob, "bob")).hold;
      const presents = async (session: string, which: typeof hold) =>
        w.seam.credential(await w.admit(session), which, true);
      value(await presents(cyd, hold));
      refusedWith(await w.act(cyd, endLoan, { account, project }), "account_absent");
      assert.deepEqual((await w.done(bob, endLoan, { account, project })).lentTo, []);
      refusedWith(await presents(cyd, hold), "account_absent");
      value(await presents(bob, mine));
      // The call that was out still counts to whoever paid for it.
      value(w.seam.count(w.made(hold)));
      refusedWith(await ask(cyd, "cyd"), "no_account");
      assert.deepEqual(await listed(), []);
      assert.ok((await w.look(ann, aiAttention, {})).some((one) => one.about === "left_list"));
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
    const { hold } = value(await ask(made.cyd, "cyd"));
    await w.done(made.ann, removeParticipant, { project, member: actor("bob"), comment: null });
    refusedWith(await w.seam.credential(await w.admit(made.cyd), hold, true), "account_absent");
    refusedWith(await ask(made.cyd, "cyd"), "no_account");
    await w.later(DAY);
    await w.fire();
    // Back in the project, they lend anew.
    const [ann, bob, cyd] = [await w.signedIn("ann"), await w.signedIn("bob"), await w.signedIn("cyd")];
    await w.join(project, ann, "bob", bob);
    assert.deepEqual(await listed(ann), []);
    value(await lend({}, bob));
    assert.deepEqual(await listed(ann), [account]);
    await w.done(bob, switchAccount, { account, on: false });
    refusedWith(await ask(cyd, "cyd"), "no_account");
    await w.done(bob, switchAccount, { account, on: true });
    value(await ask(cyd, "cyd"));
    await w.leave("bob");
    refusedWith(await ask(ann, "ann"), "no_account");
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a lender back in the project, or in the team, before the upkeep looked lends anew": async (state) => {
    const { w, ann, bob, cyd, project, account, lend, ask, listed } = await lent(state, calls(9));
    value(await lend());
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    refusedWith(await ask(cyd, "cyd"), "no_account");
    await w.join(project, ann, "bob", bob);
    refusedWith(await ask(cyd, "cyd"), "no_account");
    assert.deepEqual(await listed(), []);
    value(await lend());
    value(await ask(cyd, "cyd"));

    // Out and back with no step judged between.
    w.pass(1);
    await w.done(ann, removeParticipant, { project, member: actor("bob"), comment: null });
    await w.join(project, ann, "bob", bob);
    assert.deepEqual(await listed(), []);
    refusedWith(await ask(cyd, "cyd"), "no_account");
    value(await lend());
    value(await ask(cyd, "cyd"));

    w.pass(1);
    await w.leave("bob");
    await w.done(w.fay, reactivateMember, { member: actor("bob") });
    w.pass(1);
    const back = await w.signedIn("bob");
    const given = { way: "key" } as const;
    const { account: due } = await w.done(back, reconnectAccount, { account, given, limitsTold: LIMITS });
    w.keys.set(due.keyDue as string, "new");
    assert.deepEqual((await w.done(back, confirmKeyEntered, { account })).lentTo, []);
    refusedWith(await ask(cyd, "cyd"), "no_account");
    value(await lend({}, back));
    value(await ask(cyd, "cyd"));
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  "a loan ends once the account is signed in to in its provider's program, and by a list that makes its plan a subscription":
    async (state) => {
      const ways = ["key", "program"] as const;
      const list = withPlan(KEYS, { ways, signIn: byProgram("code-pasted") });
      const { w, bob, cyd, project, account, lend, ask, listed } = await lent(state, calls(5), list);
      value(await lend());
      const { hold } = value(await ask(cyd, "cyd"));
      const which = { for: { account }, way: "program", told: [NORTH], limitsTold: LIMITS };
      const { signIn } = (await w.done(bob, beginSignIn, which as never)) as SignInShown;
      w.programs.gave();
      const { account: signed } = await w.done(bob, finishSignIn, { signIn });
      assert.deepEqual([signed.way, signed.lentTo], ["program", []]);
      refusedWith(await lend(), "not_lendable");
      refusedWith(await ask(cyd, "cyd"), "no_account");
      for (const by of [cyd, w.scheduler])
        refusedWith(await w.seam.credential(await w.admit(by), hold, true), "account_absent");
      assert.equal(value(await ask(bob, "bob")).account, account);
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
      const [again, cyds] = [await w.signedIn("bob"), await w.signedIn("cyd")];
      const { accounts } = await w.look(again, myAi, { project });
      assert.deepEqual(
        accounts.map((one) => one.lentTo),
        [[], []],
      );
      refusedWith(await ask(cyds, "cyd"), "no_account");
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
      const opens = async (session: unknown, hold: Parameters<typeof w.seam.credential>[1]) => {
        const { presents } = value(await w.seam.credential(await w.admit(session), hold, true));
        assert.ok(presents.by === "program");
        return presents.signIn.reveal().signIn;
      };
      const [enter, only] = [() => keyInProgram(w, bob, account), () => [...w.programs.signIns.keys()].at(-1)];

      // Lent while its key was the gateway's, it goes on being lent with one in the program.
      value(await lend());
      assert.deepEqual((await enter()).lentTo.length, 1);
      assert.deepEqual(sealedFor(), [theirs, own]);
      const { hold } = value(await ask(cyd, "cyd"));
      const mine = value(await ask(bob, "bob")).hold;
      for (const by of [cyd, await w.assistant(cyd, project), w.scheduler]) assert.equal(await opens(by, hold), only());
      assert.equal(await opens(bob, mine), only());
      value(await lend({ project: yard }));
      assert.deepEqual(sealedFor(), [theirs, own]);

      const before = only();
      await enter();
      assert.notEqual(only(), before);
      assert.deepEqual([await opens(cyd, hold), w.programs.signIns.size], [only(), 1]);
      assert.deepEqual(sealedFor(), [theirs, own]);

      await w.done(bob, endLoan, { account, project });
      refusedWith(await w.seam.credential(await w.admit(cyd), hold, true), "account_absent");
      assert.deepEqual(sealedFor(), [theirs, own]);
      await w.done(bob, endLoan, { account, project: yard });
      assert.deepEqual(sealedFor(), [own]);
      assert.equal(await opens(bob, mine), only());
      value(await lend());
      assert.equal(await opens(cyd, value(await ask(cyd, "cyd")).hold), only());

      // A key at the gateway again needs no seal, and the loan goes on.
      const { account: due } = await w.done(bob, reconnectAccount, {
        ...{ account, given: { way: "key" }, limitsTold: LIMITS },
      });
      assert.equal(await opens(cyd, hold), only());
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
    const { hold } = value(await w.choose(anns, w.asked("ann", { project: yard })));
    value(await w.seam.credential(await w.admit(anns), hold, true));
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
    assert.equal(value(await ask(await w.signedIn("cyd"), "cyd")).account, account);
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:g9d4dd — A member's own subscription serves only that member
  "a teammate's step presents nothing more once the project it was lent to is purged, its name gone from the step too":
    async (state) => {
      const { w, project, lend, ask } = await lent(state);
      value(await lend());
      await w.later(DAY);
      const cyd = await w.signedIn("cyd");
      const { hold } = value(await ask(cyd, "cyd"));
      value(await w.seam.credential(await w.admit(cyd), hold, true));
      await w.purge(project);
      await w.fire();
      assert.ok(!w.everything().includes(project));
      for (const by of [cyd, w.scheduler])
        refusedWith(await w.seam.credential(await w.admit(by), hold, true), "account_absent");
    },

  "a key in a program is lent only where it can be sealed for others and what opens it still does": async (state) => {
    const { w, bob, account, project } = await lent(state, calls(9), KEY_IN_PROGRAM);
    await keyInProgram(w, bob, account);
    const asked = { account, project, limit: calls(1), toldTheyPay: true };
    const again = await world(state, { sealKey: undefined, session: w.fay, list: KEY_IN_PROGRAM });
    refusedWith(await again.act(bob, lendAccount, asked), "seal_key_missing");
    w.spoil("sealed");
    refusedWith(await w.act(bob, lendAccount, asked), "secret_unreadable");
    assert.deepEqual((await w.look(bob, myAi, { project: null })).accounts[0]?.lentTo, []);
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
    refusedWith(await ask(cyd, "cyd"), "no_account");
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an account's AI that was told it serves one member is told again once it is lent, and once only": async (state) => {
    const { w, bob, cyd, project, lend, ask } = await lent(state);
    const { hold } = value(await ask(bob, "bob"));
    const opening = async () => value(await w.seam.credential(await w.admit(bob), hold, true)).opening;
    const told = (whom: "one_member" | "group_of_members") =>
      value(w.seam.count(w.made(hold, { opening: { for: whom, reply: null, objected: false } })));
    assert.equal((await opening())?.for, "one_member");
    const sent = at(w.now());
    told("one_member");
    assert.equal(await opening(), null);
    value(await lend());
    const statement = openingStatement("group_of_members");
    assert.deepEqual(await opening(), { for: "group_of_members", statement });
    const theirs = value(await ask(cyd, "cyd")).hold;
    assert.equal(value(await w.seam.credential(await w.admit(cyd), theirs, true)).opening?.for, "group_of_members");
    told("group_of_members");
    assert.equal(await opening(), null);
    const [held] = (await w.look(bob, myAi, { project })).accounts;
    assert.deepEqual([held?.opening?.for, held?.opening?.sent], ["group_of_members", sent]);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "an objection to either statement is told, each once, and neither hides the other": async (state) => {
    const { w, bob, project, lend, ask } = await lent(state);
    const { hold } = value(await ask(bob, "bob"));
    const say = (whom: "one_member" | "group_of_members", reply: string, objected: boolean) =>
      value(w.seam.count(w.made(hold, { opening: { for: whom, reply, objected } })));
    const told = async () =>
      (await w.look(bob, aiAttention, {})).flatMap((one) => (one.about === "objection" ? [one] : []));
    const shown = async () => (await w.look(bob, myAi, { project })).accounts[0]?.opening;
    say("one_member", "Not for one.", true);
    value(await lend());
    say("group_of_members", "Fine", false);
    const first = await told();
    assert.deepEqual(
      first.map(({ opening }) => [opening.for, opening.objected, opening.reply]),
      [["one_member", true, "Not for one."]],
    );
    assert.deepEqual([(await shown())?.for, (await shown())?.objected], ["one_member", true]);
    assert.equal(value(await w.seam.credential(await w.admit(bob), hold, true)).opening, null);
    await w.done(bob, markAttentionSeen, { items: first.map(({ item }) => item) });
    assert.deepEqual(await told(), []);
    say("group_of_members", "Not for a group.", true);
    assert.deepEqual(
      (await told()).map(({ opening }) => [opening.for, opening.reply]),
      [["group_of_members", "Not for a group."]],
    );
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
