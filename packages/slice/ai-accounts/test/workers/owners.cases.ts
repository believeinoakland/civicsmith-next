// What owners set and members read: the lists, accounts opened to others, what is allowed and required, what is kept
// away and why, and each one's own page.
import assert from "node:assert/strict";
import { setProjectSight } from "@civicsmith/kernel-authority";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccountId,
  addTeamAccount,
  agreeToRecipient,
  aiAttention,
  aiCatalog,
  aiChanges,
  allowAis,
  keepFromAi,
  keptFromAi,
  markAttentionSeen,
  myAi,
  type OwnerGiven,
  openAccount,
  orderAccounts,
  ownersAi,
  preferAi,
  requireCheck,
  switchRetests,
  switchSuggestions,
} from "../../contract.ts";
import { from, LARGE, NORTH, SMALL } from "./lists.ts";
import { at, MINUTE, refusedWith, value, world } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN: OwnerGiven = { kind: "own" };

export const Cases = casesObject({
  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "an owner's list holds every account of theirs once, and others' only while their owners open them": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const mine = await w.account(ann, OWN);
    const team = await w.account(w.fay, TEAM);
    const order = (accounts: AiAccountId[]) => w.act(ann, orderAccounts, { owner: OWN, accounts });
    for (const accounts of [[], [mine.account, mine.account], [mine.account, team.account], [mine.account, from("x")]])
      refusedWith(await order(accounts as AiAccountId[]), "list_mismatched");
    refusedWith(await w.act(ann, orderAccounts, { owner: TEAM, accounts: [team.account] }), "not_an_administrator");
    await w.done(w.fay, openAccount, { account: team.account, to: { projects: false, members: true } });
    const page = await w.look(ann, myAi, { project: null });
    assert.deepEqual(
      page.canAdd.map((line) => line.account),
      [team.account],
    );
    value(await order([team.account, mine.account]));
    const after = await w.look(ann, myAi, { project: null });
    assert.deepEqual([after.order.accounts, after.canAdd], [[team.account, mine.account], []]);
    // Taken off by its own list's owner, it is not told as one that left.
    value(await order([mine.account]));
    assert.deepEqual(await w.look(ann, aiAttention, {}), []);
  },

  // canon:g9d4dd — A member's own subscription serves only that member
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a member's own account, and a hidden project's, cannot be opened; one hidden later leaves every list, with nothing of it told":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const own = await w.account(ann, OWN);
      const everyone = { projects: true, members: true };
      refusedWith(await w.act(ann, openAccount, { account: own.account, to: everyone }), "not_openable");
      const project = await w.project(ann, "The Harbor", "hidden");
      const harbor = await w.account(ann, { kind: "project", project }, { name: "The Harbor's money" });
      const open = () => w.act(ann, openAccount, { account: harbor.account, to: everyone });
      const sight = (to: "hidden" | "discoverable") =>
        w.done(ann, setProjectSight, { project, sight: to, reason: null });
      refusedWith(await open(), "not_openable");
      w.pass(MINUTE);
      await sight("discoverable");
      value(await open());
      const add = () => w.act(bob, orderAccounts, { owner: OWN, accounts: [harbor.account] });
      value(await add());
      await w.done(bob, agreeToRecipient, NORTH);
      value(await w.choose(bob, w.asked("bob")));
      w.pass(MINUTE);
      await sight("hidden");
      refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
      const [left] = await w.look(bob, aiAttention, {});
      assert.ok(left?.about === "left_list");
      assert.deepEqual(left, { about: "left_list", item: left.item, list: { kind: "member", member: "bob" } });
      assert.ok(!JSON.stringify(await w.look(bob, myAi, { project: null })).includes(harbor.account));
      await w.done(bob, markAttentionSeen, { items: [left.item, from<typeof left.item>("nothing of theirs")] });
      assert.deepEqual(await w.look(bob, aiAttention, {}), []);

      // Made discoverable again, it is opened and added anew.
      w.pass(MINUTE);
      await sight("discoverable");
      refusedWith(await add(), "list_mismatched");
      refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
      w.pass(MINUTE);
      const opened = value(await open()).written as { readonly openedTo: object };
      assert.deepEqual(opened.openedTo, everyone);
      value(await add());
      w.pass(MINUTE);
      await sight("hidden");
      await sight("discoverable");
      refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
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

  // canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
  "a project allows only what the team does, and what the team takes away is gone from it": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const it = { kind: "project", project } as const;
    refusedWith(await w.act(ann, allowAis, { for: TEAM, ais: [LARGE] }), "not_an_administrator");
    refusedWith(await w.act(w.fay, allowAis, { for: it, ais: null }), "not_a_participant");
    refusedWith(await w.act(w.fay, allowAis, { for: TEAM, ais: [from<typeof LARGE>("nobody's")] }), "ai_unknown");
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE] });
    refusedWith(await w.act(ann, allowAis, { for: it, ais: [SMALL] }), "not_allowed_above");
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE, SMALL] });
    assert.deepEqual(await w.done(ann, allowAis, { for: it, ais: [SMALL, SMALL] }), { ais: [SMALL] });
    await w.done(w.fay, allowAis, { for: TEAM, ais: [LARGE] });
    assert.deepEqual((await w.look(ann, ownersAi, { of: it })).allowed, []);
    assert.deepEqual((await w.look(ann, ownersAi, { of: TEAM })).allowed, [LARGE]);
    const { entries } = await w.look(ann, aiCatalog, { project });
    assert.deepEqual(entries.find((entry) => entry.ai.ai === LARGE)?.notOffered.ask, [
      { why: "not_allowed", by: "project" },
    ]);
  },

  // canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
  "keeping away needs a reason, and every member sees who did it, when and why": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const keep = (session: string, change: object = {}) =>
      w.act(session, keepFromAi, { what: TEAM, on: true, reason: "Sources asked", ...change } as never);
    assert.deepEqual(w.kept(), { team: false, projects: [] });
    refusedWith(await keep(ann), "not_an_administrator");
    for (const reason of [null, " ", "r".repeat(2001)]) refusedWith(await keep(w.fay, { reason }), "reason_missing");
    value(await keep(w.fay));
    const kept = { on: true, by: "fay", at: at(w.now()), reason: "Sources asked" };
    assert.deepEqual(await w.look(bob, keptFromAi, { project: null }), kept);
    assert.deepEqual((await w.look(bob, myAi, { project: null })).keptAway, kept);
    value(await keep(w.fay, { on: false, reason: null }));
    assert.equal((await w.look(bob, keptFromAi, { project: null })).on, false);

    const project = await w.project(ann, "The Harbor");
    value(await keep(ann, { what: { kind: "project", project } }));
    assert.equal((await w.look(ann, keptFromAi, { project })).by, "ann");
    refusedWith(await w.act(bob, keptFromAi, { project }), "not_a_participant");
    refusedWith(await w.act(bob, keptFromAi, { project: from<typeof project>("PROJ-2026-none") }), "project_absent");
    await w.join(project, ann, "bob", bob);
    refusedWith(await keep(bob, { what: { kind: "project", project } }), "not_an_owner");
    // Every assistant's call is refused by what is registered with authority.
    const bearer = await w.assistant(ann);
    value(await keep(w.fay));
    await assert.rejects(w.admit(bearer), /team_kept_away/);
  },

  // canon:62q7rj — Your AI
  "a member's page says what serves them for each part, or the code of why nothing does": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const none = await w.look(ann, myAi, { project: null });
    assert.deepEqual(none.serving.ask, { served: false, code: "no_account" });
    assert.ok(!("explore" in none.serving));
    const team = await w.account(w.fay, TEAM, { name: "Team" });
    assert.deepEqual((await w.look(ann, myAi, { project: null })).serving.ask, {
      served: false,
      code: "recipient_not_told",
    });
    const own = await w.account(ann, OWN);
    await w.done(ann, preferAi, { ai: SMALL });
    await w.done(ann, switchSuggestions, { on: true });
    const page = await w.look(ann, myAi, { project: null });
    const line = { account: own.account, owner: own.owner, name: own.name, plan: own.plan, ais: own.ais, on: true };
    assert.deepEqual(page.serving.draft, { served: true, account: line, ai: SMALL });
    assert.deepEqual([page.prefers, page.suggestions, page.told], [SMALL, true, [NORTH]]);
    assert.deepEqual(page.accounts, [own]);
    // The team's accounts are lines to a member, and whole to an administrator.
    const seen = await w.look(ann, ownersAi, { of: TEAM });
    assert.deepEqual([seen.decide, seen.removed, seen.sharesCounts, seen.retests], [["fay"], null, false, true]);
    assert.deepEqual(seen.accounts, [{ ...line, account: team.account, owner: team.owner, name: "Team" }]);
    const project = await w.project(w.fay, "The Harbor");
    refusedWith(await w.act(ann, myAi, { project }), "not_a_participant");
    refusedWith(await w.act(ann, ownersAi, { of: { kind: "project", project } }), "not_a_participant");
  },

  "another owner's account on a project's list is shown there without its limits, to the project's owners too": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const team = await w.account(w.fay, TEAM);
    await w.done(w.fay, openAccount, { account: team.account, to: { projects: true, members: false } });
    await w.done(ann, addTeamAccount, { project, account: team.account });
    const [seen] = (await w.look(ann, ownersAi, { of: { kind: "project", project } })).accounts;
    assert.ok(seen !== undefined && "limits" in seen && !("place" in seen));
    assert.equal(seen.limits, null);
  },

  // canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
  "each change to an owner's AI is kept with who made it, and none holds a secret": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.account(w.fay, TEAM);
    await w.done(w.fay, switchRetests, { on: false });
    await w.done(w.fay, requireCheck, {
      for: TEAM,
      check: "no_training",
      required: true,
      acceptsExceptions: true,
    });
    await w.account(ann, OWN);
    const { changes } = await w.look(w.fay, aiChanges, { of: TEAM, after: null, limit: 50 });
    assert.deepEqual(changes.map(({ by, what, set }) => [by, what, set]).slice(0, 3), [
      ["fay", "check_required", { check: "no_training", required: true, acceptsExceptions: true }],
      ["fay", "retests_switched", { on: false }],
      ["fay", "switched", { on: true }],
    ]);
    // Connected, then its key entered, then switched on.
    assert.equal(changes.length, 5);
    refusedWith(await w.act(ann, aiChanges, { of: TEAM, after: null, limit: 5 }), "not_an_administrator");
    refusedWith(await w.act(ann, aiChanges, { of: OWN, after: null, limit: 0 }), "arguments_malformed");
  },
});
