// Teammates' work on an account a member lends: its limit, what counts against it, and a purge of the project.
import assert from "node:assert/strict";
import { endLoan, ownersAi } from "@civicsmith/slice-ai-accounts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, aiUse, myAi } from "../../contract.ts";
import { calls, lent } from "./lent.ts";
import { dollars, from } from "./lists.ts";
import { actor, DAY, refusedWith, value } from "./support.ts";

export const Cases = casesObject({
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

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "work that moves from the project's account to one lent to it asks the member first": async (state) => {
    const { w, ann, cyd, owner, account, lend, ask } = await lent(state);
    await w.account(ann, owner, { name: "Harbor's" });
    value(await lend());
    value(w.trouble(value(await ask(cyd, "cyd")).hold, { what: "no_credit" }));
    const asks = refusedWith(await ask(cyd, "cyd"), "payer_not_agreed");
    assert.deepEqual((asks.next as { readonly payer: object }).payer, { kind: "member", member: "bob" });
    const agreed = [{ kind: "member", member: actor("bob") }] as const;
    assert.equal(value(await ask(cyd, "cyd", { agreed })).account, account);
  },

  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "a loan ended while a teammate's call runs leaves the step nothing to present, and the call still counts": async (
    state,
  ) => {
    const { w, ann, bob, cyd, project, account, lend, ask } = await lent(state);
    value(await lend());
    const { hold } = value(await ask(cyd, "cyd"));
    const mine = value(await ask(bob, "bob")).hold;
    const presents = async (session: string, which: typeof hold) =>
      w.seam.credential(await w.admit(session), which, true);
    value(await presents(cyd, hold));
    await w.done(bob, endLoan, { account, project });
    refusedWith(await presents(cyd, hold), "account_absent");
    value(await presents(bob, mine));
    value(w.seam.count(w.made(hold)));
    refusedWith(await ask(cyd, "cyd"), "no_account");
    assert.ok((await w.look(ann, aiAttention, {})).some((one) => one.about === "left_list"));
  },
});
