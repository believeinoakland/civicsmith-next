// Whose account pays for a step, by which AI, and what refuses it.
import assert from "node:assert/strict";
import { inviteToProject, setProjectSight } from "@civicsmith/kernel-authority";
import {
  type AccountOwner,
  type AiAccountId,
  acceptWarning,
  addTeamAccount,
  agreeToRecipient,
  openAccount,
  orderAccounts,
  preferAi,
  removeAccount,
  setAccountAis,
  setAccountUses,
  setLimits,
  switchAccount,
  switchSuggestions,
} from "@civicsmith/slice-ai-accounts";
import { aiCatalog, allowAis, keepFromAi, type OwnerGiven, requireCheck } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, type UseAsked } from "../../contract.ts";
import { result, UNTESTED } from "./gate.ts";
import {
  each,
  FREE,
  from,
  KEYS,
  LARGE,
  listOf,
  NORTH,
  PARTS,
  PRICES,
  reached,
  SEAT,
  SMALL,
  SOUTH,
  SOUTHERN,
  stated,
  UNMET,
  withAi,
  withPlan,
} from "./lists.ts";
import { actor, at, DAY, HOUR, MINUTE, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const members = (who: string): AccountOwner => ({ kind: "member", member: actor(who) });

const USES = {
  ask: null,
  draft: null,
  transcribe: null,
  check: null,
  interview: null,
  case_account: null,
  explain_rule: null,
  investigate: null,
  extract: null,
  standing: null,
  suggestion: null,
  reply: null,
  limited_look: null,
};

/** The founder and ann, who joined the project ann owns, with an account of each level. */
async function levels(state: DurableObjectState) {
  const w = await world(state);
  const ann = await w.member("ann");
  const project = await w.project(ann, "The Harbor");
  const team = await w.account(w.fay, TEAM, { name: "Team" });
  const own = await w.account(ann, OWN, { name: "Ann's" });
  const projects = await w.account(ann, { kind: "project", project }, { name: "Harbor's" });
  return { w, ann, project, team, own, projects };
}

/** An owner's two accounts, in that order. */
async function two(w: World, session: string, owner: OwnerGiven) {
  const first = await w.account(session, owner, { name: "First" });
  const second = await w.account(session, owner, { name: "Second" });
  await w.done(session, orderAccounts, { owner, accounts: [first.account, second.account] });
  return { first, second };
}

/** Uses up an account's limit of one call a day. */
async function atLimit(w: World, session: string, account: AiAccountId, who: string, ask: Partial<UseAsked> = {}) {
  await w.done(session, setLimits, {
    account,
    limits: [{ covers: "all", counts: "everyone", per: "day", amount: { in: "calls", most: 1 }, does: "stop" }],
  });
  await w.used(session, who, {}, ask);
}

export const Cases = casesObject({
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  "the project's account pays, else the member's own, else the team's, and with none the work is told so": async (
    state,
  ) => {
    const { w, ann, project, team, own, projects } = await levels(state);
    const payer = async (change: Partial<UseAsked>) => {
      const chosen = await w.choose(ann, w.asked("ann", change));
      return chosen.ok ? [chosen.value.account, chosen.value.payer.kind] : chosen.code;
    };
    assert.deepEqual(await payer({ project }), [projects.account, "project"]);
    assert.deepEqual(await payer({}), [own.account, "member"]);
    await w.done(ann, removeAccount, { account: projects.account });
    assert.deepEqual(await payer({ project }), [own.account, "member"]);
    await w.done(ann, removeAccount, { account: own.account });
    assert.deepEqual(await payer({ project }), [team.account, "team"]);
    await w.done(w.fay, removeAccount, { account: team.account });
    assert.equal(await payer({ project }), "no_account");
  },

  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  "an account switched off has its owner pay still, so it refuses; one never turned on counts as none": async (
    state,
  ) => {
    const { w, ann, project, projects, own } = await levels(state);
    await w.done(ann, switchAccount, { account: projects.account, on: false });
    refusedWith(await w.choose(ann, w.asked("ann", { project })), "account_off");
    assert.equal(value(await w.choose(ann, w.asked("ann"))).account, own.account);
    const other = await w.project(ann, "The Yard");
    await w.account(ann, { kind: "project", project: other }, { on: false });
    assert.equal(value(await w.choose(ann, w.asked("ann", { project: other }))).account, own.account);
  },

  // canon:g9d4dd — A member's own subscription serves only that member
  "a member's own account serves nobody else, and the team's own runs are the team's alone to pay": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    await w.account(ann, OWN);
    refusedWith(await w.choose(bob, w.asked("bob")), "no_account");
    refusedWith(await w.choose(ann, w.asked("bob")), "member_not_served");
    refusedWith(await w.choose(ann, w.asked("ann", { for: "team" })), "member_not_served");
    refusedWith(await w.choose(w.scheduler, w.asked("ann", { for: "team" })), "no_account");
    const team = await w.account(w.fay, TEAM);
    const chosen = value(await w.choose(w.scheduler, w.asked("ann", { for: "team" })));
    assert.equal(chosen.account, team.account);
  },

  "work with no session of the member's is judged by their place in the project and whether they are active": async (
    state,
  ) => {
    const { w, ann, project, projects } = await levels(state);
    const bob = await w.member("bob");
    const standing = (who: string, where: typeof project | null) =>
      w.choose(w.scheduler, w.asked(who, { use: "standing", project: where }));
    refusedWith(await standing("ann", project), "use_switched_off");
    await w.done(ann, setAccountUses, { account: projects.account, uses: { ...USES, standing: true } });
    assert.equal(value(await standing("ann", project)).account, projects.account);
    refusedWith(await standing("bob", project), "not_a_participant");
    await w.done(ann, setProjectSight, { project, sight: "hidden", reason: null } as never);
    refusedWith(await standing("bob", project), "project_absent");
    refusedWith(await w.choose(bob, w.asked("bob", { project })), "project_absent");
    await w.leave("bob");
    refusedWith(await standing("bob", null), "member_not_served");
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "work goes on past an account at its limit to the owner's next, is shown, and with none left the first says why":
    async (state) => {
      const w = await world(state);
      const { first, second } = await two(w, w.fay, OWN);
      await atLimit(w, w.fay, first.account, "fay");
      const chosen = value(await w.choose(w.fay, w.asked("fay")));
      assert.equal(chosen.account, second.account);
      assert.deepEqual(chosen.movedFrom, { account: first.account, why: "limit" });
      w.seam.end(chosen.hold);
      await atLimit(w, w.fay, second.account, "fay");
      const refusal = refusedWith(await w.choose(w.fay, w.asked("fay")), "limit_reached");
      assert.deepEqual(
        [refusal.account, refusal.limit],
        [first.account, { covers: "all", counts: "everyone", per: "day" }],
      );
    },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "a use switched off on the account that would pay is refused, whosever turn it is, and moves on to no other": async (
    state,
  ) => {
    const { w, ann, project, own, projects } = await levels(state);
    await w.done(ann, setAccountUses, { account: projects.account, uses: { ...USES, ask: false } });
    const agreed = [{ kind: "member", member: actor("ann") }] as const;
    const refusal = refusedWith(await w.choose(ann, w.asked("ann", { project, agreed })), "use_switched_off");
    assert.deepEqual([refusal.account, refusal.payer], [projects.account, { kind: "project", project }]);
    await w.done(ann, setAccountUses, { account: projects.account, uses: { ...USES, ask: true } });
    await atLimit(w, ann, projects.account, "ann", { project });
    await w.done(ann, setAccountUses, { account: own.account, uses: { ...USES, ask: false } });
    const next = refusedWith(await w.choose(ann, w.asked("ann", { project, agreed })), "use_switched_off");
    assert.deepEqual([next.account, next.payer], [own.account, { kind: "member", member: "ann" }]);
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "past the first, an account that is off is not available, and is passed; the first refuses": async (state) => {
    const w = await world(state);
    const { first, second } = await two(w, w.fay, OWN);
    const third = await w.account(w.fay, OWN, { name: "Third" });
    await atLimit(w, w.fay, first.account, "fay");
    await w.done(w.fay, switchAccount, { account: second.account, on: false });
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).account, third.account);
    await w.done(w.fay, switchAccount, { account: first.account, on: false });
    refusedWith(await w.choose(w.fay, w.asked("fay")), "account_off");
  },

  // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
  "an account none of whose AIs is offered is passed, and with none left says why": async (state) => {
    const w = await world(state);
    const { first, second } = await two(w, w.fay, OWN);
    await w.done(w.fay, setAccountAis, { account: first.account, ais: [LARGE] });
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [SMALL] });
    const chosen = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(
      [chosen.account, chosen.ai, chosen.movedFrom],
      [second.account, SMALL, { account: first.account, why: "no_ai_offered" }],
    );
    await w.done(w.fay, removeAccount, { account: second.account });
    const refusal = refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered");
    assert.deepEqual(refusal.notOffered, [{ ai: LARGE, why: [{ why: "not_allowed", by: "team" }] }]);
  },

  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "room that steps under way hold on the next account is waited for, and not passed": async (state) => {
    const w = await world(state);
    const { first, second } = await two(w, w.fay, OWN);
    await w.account(w.fay, OWN, { name: "Third" });
    await atLimit(w, w.fay, first.account, "fay");
    await w.done(w.fay, setLimits, {
      account: second.account,
      limits: [{ covers: "all", counts: "everyone", per: "day", amount: { in: "calls", most: 1 }, does: "stop" }],
    });
    value(await w.choose(w.fay, w.asked("fay")));
    assert.equal(refusedWith(await w.choose(w.fay, w.asked("fay")), "room_taken").account, second.account);
  },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "another owner's account pays next only once the member agreed, told what the move adds": async (state) => {
    const w = await world(state, {
      list: withAi(LARGE, {
        typical: {
          ...listOf().ais[0]?.forms[0]?.typical,
          ask: {
            calls: { low: 1, high: 3 },
            tokens: { low: 100, high: 900 },
            money: { low: { amount: "0.01", currency: "USD" }, high: { amount: "0.05", currency: "USD" } },
            over: 40,
          },
        } as never,
      }),
    });
    const ann = await w.member("ann");
    const team = await w.account(w.fay, TEAM);
    const own = await w.account(ann, OWN);
    const act = "one act";
    const step = value(await w.choose(ann, w.asked("ann", { act })));
    assert.equal(step.account, own.account);
    w.seam.end(step.hold);
    await atLimit(w, ann, own.account, "ann");
    const refusal = refusedWith(await w.choose(ann, w.asked("ann", { act })), "payer_not_agreed");
    assert.deepEqual(refusal, {
      ok: false,
      code: "payer_not_agreed",
      account: own.account,
      payer: members("ann"),
      next: {
        account: team.account,
        payer: { kind: "team" },
        adds: {
          known: true,
          from: "list",
          calls: { low: 1, high: 3 },
          tokens: { low: 100, high: 900 },
          money: [{ low: { amount: "0.01", currency: "USD" }, high: { amount: "0.05", currency: "USD" } }],
          callsWithoutMoney: { low: 0, high: 0 },
        },
      },
    });
    const agreed = [{ kind: "team" } as const];
    const chosen = value(await w.choose(ann, w.asked("ann", { act, agreed })));
    assert.deepEqual([chosen.account, chosen.movedFrom], [team.account, { account: own.account, why: "limit" }]);
    // The act's payer is the team now, so its next step asks nothing more.
    const next = value(await w.choose(ann, w.asked("ann", { act })));
    assert.deepEqual([next.account, next.movedFrom], [team.account, null]);
  },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "a payer that changes in the middle of an act, whatever the cause, waits for the member to agree": async (state) => {
    const { w, ann, project, own, projects } = await levels(state);
    const act = "one act";
    value(await w.choose(ann, w.asked("ann", { act, project })));
    await w.done(ann, removeAccount, { account: projects.account });
    const asks = refusedWith(await w.choose(ann, w.asked("ann", { act, project })), "payer_not_agreed");
    assert.deepEqual([asks.account, asks.payer], [projects.account, { kind: "project", project }]);
    const chosen = value(await w.choose(ann, w.asked("ann", { act, project, agreed: [members("ann")] })));
    assert.deepEqual([chosen.account, chosen.movedFrom], [own.account, { account: projects.account, why: "changed" }]);
    value(await w.choose(ann, w.asked("ann", { project })));
  },

  // canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
  "while the first account's provider is down the member may pick another, and it is tried again after a minute":
    async (state) => {
      const { w, ann, project, team, own, projects } = await levels(state);
      const ask = () => w.asked("ann", { project, act: "one act" });
      const { hold } = value(await w.choose(ann, ask()));
      refusedWith(await w.choose(ann, { ...ask(), instead: own.account }), "pick_not_open");
      assert.deepEqual(await w.seam.others(await w.admit(ann), ask()), []);
      value(w.trouble(hold, { what: "down" }));
      assert.equal(refusedWith(await w.choose(ann, ask()), "provider_down").account, projects.account);
      const others = await w.seam.others(await w.admit(ann), ask());
      assert.deepEqual(
        others.map((one) => [one.account.account, one.payerAgreed, one.recipientToTell, one.adds.known]),
        [
          [own.account, false, null, false],
          [team.account, false, null, false],
        ],
      );
      const agreed = await w.seam.others(await w.admit(ann), { ...ask(), agreed: [members("ann")] });
      assert.deepEqual(
        agreed.map(({ payerAgreed }) => payerAgreed),
        [true, false],
      );
      refusedWith(await w.choose(ann, { ...ask(), instead: own.account }), "payer_not_agreed");
      refusedWith(await w.choose(ann, { ...ask(), instead: projects.account }), "pick_not_open");
      const picked = value(await w.choose(ann, { ...ask(), instead: own.account, agreed: [members("ann")] }));
      assert.deepEqual([picked.account, picked.movedFrom?.why], [own.account, "down"]);
      w.pass(MINUTE);
      // The member paid for the step before, so the project paying again is the change they are asked of.
      const asks = refusedWith(await w.choose(ann, ask()), "payer_not_agreed");
      assert.deepEqual([asks.account, asks.payer], [own.account, members("ann")]);
      assert.deepEqual((asks.next as { readonly payer: AccountOwner }).payer, { kind: "project", project });
      const back = value(await w.choose(ann, { ...ask(), agreed: [{ kind: "project", project }] }));
      assert.equal(back.account, projects.account);
    },

  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  "a step the member moves past an account at its limit and one that is down says why it left the first": async (
    state,
  ) => {
    const w = await world(state);
    const { first, second } = await two(w, w.fay, OWN);
    const third = await w.account(w.fay, OWN, { name: "Third" });
    await atLimit(w, w.fay, first.account, "fay");
    const { hold, account } = value(await w.choose(w.fay, w.asked("fay")));
    assert.equal(account, second.account);
    value(w.trouble(hold, { what: "down" }));
    const chosen = value(await w.choose(w.fay, w.asked("fay", { instead: third.account })));
    assert.deepEqual([chosen.account, chosen.movedFrom], [third.account, { account: first.account, why: "limit" }]);
  },

  // canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
  "work in an assistant's own call is served as in its member's session": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(ann, OWN);
    const bearer = await w.assistant(ann);
    const chosen = value(await w.choose(bearer, w.asked("ann")));
    assert.deepEqual([chosen.account, chosen.payer], [account, members("ann")]);
  },

  "a provider's own limit refuses until its end, an hour where none is stated, and an answer since clears it": async (
    state,
  ) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    const choose = () => w.choose(w.fay, w.asked("fay"));
    const { hold } = value(await choose());
    value(w.trouble(hold, { what: "limit", until: null }));
    assert.equal(refusedWith(await choose(), "limit_reached").until, null);
    w.pass(HOUR);
    const later = value(await choose()).hold;
    const until = from<never>("2026-12-22T19:10:00.000Z");
    value(w.trouble(later, { what: "limit", until }));
    assert.equal(refusedWith(await choose(), "limit_reached").until, until);
    value(w.seam.count(w.made(later)));
    value(await choose());
    refusedWith(w.trouble(from("hold-none"), { what: "down" }), "hold_absent");
  },

  // canon:50n2r8 — Keep-away binds every account
  // canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
  "what the team or the project keeps from AI refuses every account, a step under way included": async (state) => {
    const { w, ann, project } = await levels(state);
    const { hold } = value(await w.choose(ann, w.asked("ann", { project })));
    const elsewhere = value(await w.choose(ann, w.asked("ann"))).hold;
    const keep = (session: string, what: object, on: boolean) =>
      w.done(session, keepFromAi, { what, on, reason: "Sources asked" } as never);
    const presents = async (which: typeof hold) => w.seam.credential(await w.admit(ann), which, true);
    await keep(ann, { kind: "project", project }, true);
    refusedWith(await w.choose(ann, w.asked("ann", { project })), "project_kept_away");
    refusedWith(await presents(hold), "project_kept_away");
    value(await presents(elsewhere));
    value(await w.choose(ann, w.asked("ann")));
    assert.deepEqual(w.kept(), { team: false, projects: [project] });
    // One who may not see the project is told nothing of it.
    const bob = await w.member("bob");
    refusedWith(await w.choose(bob, w.asked("bob", { project })), "not_a_participant");
    await keep(w.fay, { kind: "team" }, true);
    for (const change of [{ project }, {}]) refusedWith(await w.choose(ann, w.asked("ann", change)), "team_kept_away");
    refusedWith(await presents(elsewhere), "team_kept_away");
    assert.equal(w.kept()?.team, true);
    await keep(w.fay, { kind: "team" }, false);
    value(await presents(elsewhere));
  },

  // canon:hjk254 — The assistant never reads material under a keep-away limit
  "where what is kept away cannot be read, nothing is chosen, no step goes on and every assistant is refused": async (
    state,
  ) => {
    const { w, ann } = await levels(state);
    const { hold } = value(await w.choose(ann, w.asked("ann")));
    await w.done(w.fay, keepFromAi, { what: { kind: "team" }, on: false, reason: null });
    w.spoil();
    refusedWith(await w.choose(ann, w.asked("ann")), "keep_away_unreadable");
    refusedWith(await w.seam.credential(await w.admit(ann), hold, true), "keep_away_unreadable");
    assert.equal(w.kept(), null);
  },

  "one only invited to a project is told to join it first": async (state) => {
    const { w, ann, project } = await levels(state);
    const bob = await w.member("bob");
    await w.done(ann, inviteToProject, { project, member: actor("bob") });
    refusedWith(await w.choose(bob, w.asked("bob", { project })), "not_joined");
  },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "work waits until the member was told who receives it, once for each recipient": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.account(w.fay, TEAM);
    assert.deepEqual(refusedWith(await w.choose(ann, w.asked("ann")), "recipient_not_told").recipient, NORTH);
    await w.done(ann, agreeToRecipient, NORTH);
    value(await w.choose(ann, w.asked("ann")));
    refusedWith(await w.act(ann, agreeToRecipient, { ...NORTH, host: from("nowhere") }), "arguments_malformed");
    // For the team's own runs it is one of the administrators who must have been told.
    value(await w.choose(w.scheduler, w.asked("ann", { for: "team" })));
  },

  // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
  "the team's own runs wait too, until one of the administrators was told": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await w.account(w.fay, TEAM, { told: [] });
    await w.done(ann, agreeToRecipient, NORTH);
    refusedWith(await w.choose(w.scheduler, w.asked("ann", { for: "team" })), "recipient_not_told");
    await w.done(w.fay, agreeToRecipient, NORTH);
    value(await w.choose(w.scheduler, w.asked("ann", { for: "team" })));
  },

  // canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
  "suggestions wait for the member's own switch, and then for an account that pays for them": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const suggestion = () => w.choose(w.fay, w.asked("fay", { use: "suggestion" }));
    assert.equal(w.suggests(actor("fay")), false);
    refusedWith(await suggestion(), "suggestions_off");
    await w.done(w.fay, switchSuggestions, { on: true });
    assert.equal(w.suggests(actor("fay")), true);
    value(await suggestion());
    await w.done(w.fay, setAccountUses, { account, uses: { ...USES, ask: false } });
    refusedWith(await suggestion(), "use_switched_off");
    await w.done(w.fay, setAccountUses, { account, uses: { ...USES, ask: true, suggestion: false } });
    refusedWith(await suggestion(), "use_switched_off");
    value(await w.choose(w.fay, w.asked("fay")));
  },

  // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
  "a plan that trains on what it is sent serves only once its warning, as it now stands, is accepted": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN, { plan: FREE, on: false, told: [SOUTHERN] });
    refusedWith(await w.act(w.fay, switchAccount, { account, on: true }), "warning_unaccepted");
    refusedWith(await w.act(w.fay, acceptWarning, { account, version: "warning-0" }), "warning_changed");
    await w.done(w.fay, acceptWarning, { account, version: "warning-1" });
    await w.done(w.fay, switchAccount, { account, on: true });
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, SOUTH);
    const changed = { trainsOnContent: { version: "warning-2", warning: { en: "More." } } };
    w.published.list = await w.key.sign({ ...withPlan(FREE, changed), number: 2 });
    await w.fire();
    refusedWith(await w.choose(w.fay, w.asked("fay")), "warning_unaccepted");
  },

  // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
  "a plan that gains a warning stops the accounts on it and tells their owners, since the list that first said so":
    async (state) => {
      const w = await world(state);
      const { account } = await w.account(w.fay, OWN);
      const waiting = await w.account(w.fay, OWN, { name: "Never on", on: false });
      const told = async () => (await w.look(w.fay, aiAttention, {})).filter((one) => one.about === "warning_changed");
      const gained = withPlan(KEYS, { trainsOnContent: { version: "warning-1", warning: { en: "It may train." } } });
      w.published.list = await w.key.sign({ ...gained, number: 2 });
      await w.later(DAY);
      await w.fire();
      const since = at(w.now());
      refusedWith(await w.choose(w.fay, w.asked("fay")), "warning_unaccepted");
      // One never turned on is told when it is turned on.
      refusedWith(await w.act(w.fay, switchAccount, { account: waiting.account, on: true }), "warning_unaccepted");
      assert.deepEqual(await told(), [{ about: "warning_changed", account, since }]);
      w.published.list = await w.key.sign({ ...gained, number: 3 });
      await w.later(DAY);
      await w.fire();
      assert.deepEqual(await told(), [{ about: "warning_changed", account, since }]);
      await w.done(w.fay, acceptWarning, { account, version: "warning-1" });
      assert.deepEqual(await told(), []);
      value(await w.choose(w.fay, w.asked("fay")));
    },

  // canon:62q7rj — Your AI
  "the AI a member prefers serves wherever the paying account serves it, and never changes who pays": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, LARGE);
    refusedWith(await w.act(w.fay, preferAi, { ai: from<typeof LARGE>("nobody's") }), "ai_unknown");
    await w.done(w.fay, preferAi, { ai: SMALL });
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, SMALL);
    await w.done(w.fay, setAccountAis, { account, ais: [LARGE] });
    assert.equal(value(await w.choose(w.fay, w.asked("fay"))).ai, LARGE);
    for (const ais of [[], [LARGE, LARGE], [SOUTH]])
      refusedWith(await w.act(w.fay, setAccountAis, { account, ais }), "ais_mismatched");
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [LARGE] });
    refusedWith(await w.act(w.fay, preferAi, { ai: SMALL }), "not_allowed_above");
    await w.done(w.fay, preferAi, { ai: null });
  },

  // canon:zt33tv — A model is offered for a piece of work only where it meets every privacy check in force there and passes Civicsmith's tests
  "an AI serves a part only with every required check met and its test passed, and the limits it passed with are told":
    async (state) => {
      const list = withAi(LARGE, {
        parts: {
          ...each(PARTS, result("passes")),
          draft: result("not_suitable", { below: ["grounding"] }),
          check: UNTESTED,
          interview: result("not_rated", { because: "unfinished" }),
          ask: result("passes_with_limits", { limits: ["long_text"] }),
        },
        plans: [reached(KEYS, stated(PRICES), { developer_origin: { known: false } })],
      });
      const w = await world(state, { list });
      const { account } = await w.account(w.fay, OWN);
      await w.done(w.fay, setAccountAis, { account, ais: [LARGE] });
      const requires = (whose: OwnerGiven, required: boolean) =>
        w.done(w.fay, requireCheck, { for: whose, check: "developer_origin", required, acceptsExceptions: false });
      await requires(TEAM, true);
      const why = async (part: "ask" | "draft" | "check" | "interview") =>
        refusedWith(await w.choose(w.fay, w.asked("fay", { part })), "no_ai_offered").notOffered;
      const origin = { why: "check_unanswered", check: "developer_origin" };
      assert.deepEqual(await why("ask"), [{ ai: LARGE, why: [origin] }]);
      assert.deepEqual(await why("draft"), [{ ai: LARGE, why: [origin, { why: "part_not_passed", part: "draft" }] }]);
      assert.deepEqual(await why("check"), [{ ai: LARGE, why: [origin, { why: "part_not_tested", part: "check" }] }]);
      assert.deepEqual(await why("interview"), [
        { ai: LARGE, why: [origin, { why: "part_not_rated", part: "interview", because: "unfinished" }] },
      ]);
      await requires(TEAM, false);
      assert.deepEqual(value(await w.choose(w.fay, w.asked("fay"))).partLimits, ["long_text"]);
      // A member's own stricter check binds their work, and no other's.
      await requires(OWN, true);
      assert.deepEqual(await why("ask"), [{ ai: LARGE, why: [origin] }]);
    },

  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  // canon:sg0ytt — A personal subscription is used for the team's work only if its AI is on the team's allowed list
  "a project's narrower AIs and stricter checks bind the work done in it, a member's own account included": async (
    state,
  ) => {
    const w = await world(state, {
      list: withAi(LARGE, {
        plans: [reached(KEYS, stated(PRICES), { no_training: stated(UNMET) })],
      }),
    });
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    const owner = { kind: "project", project } as const;
    await w.account(ann, OWN);
    const ai = async (where: typeof project | null) => {
      const chosen = await w.choose(ann, w.asked("ann", { project: where }));
      return chosen.ok ? chosen.value.ai : chosen.code;
    };
    assert.deepEqual([await ai(project), await ai(null)], [LARGE, LARGE]);
    await w.done(ann, requireCheck, {
      for: owner,
      check: "no_training",
      required: true,
      acceptsExceptions: true,
    });
    assert.deepEqual([await ai(project), await ai(null)], [SMALL, LARGE]);
    await w.done(ann, allowAis, { for: owner, ais: [LARGE] });
    assert.equal(await ai(project), "no_ai_offered");
    await w.done(w.fay, allowAis, { for: { kind: "team" }, ais: [SMALL] });
    assert.deepEqual([await ai(project), await ai(null)], ["no_ai_offered", SMALL]);
  },

  // canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
  "one AI is judged by what its provider answers for the plan that reaches it, so one account may serve it and another not":
    async (state) => {
      const unread = { no_human_reading: { known: false } } as const;
      const list = withAi(LARGE, {
        plans: [reached(KEYS, stated(PRICES), unread), reached(SEAT)],
      });
      const w = await world(state, { list });
      const { account } = await w.account(w.fay, OWN);
      await w.done(w.fay, setAccountAis, { account, ais: [LARGE] });
      const check = "no_human_reading";
      await w.done(w.fay, requireCheck, { for: TEAM, check, required: true, acceptsExceptions: true });
      const why = { why: "check_unanswered", check };
      assert.deepEqual(refusedWith(await w.choose(w.fay, w.asked("fay")), "no_ai_offered").notOffered, [
        { ai: LARGE, why: [why] },
      ]);
      const large = async () => {
        const { entries } = await w.look(w.fay, aiCatalog, { project: null });
        return entries.find((entry) => entry.ai.ai === LARGE)?.notOffered.ask;
      };
      // The other plan answers it, so the AI is offered to whoever has an account there.
      assert.deepEqual(await large(), []);
      w.published.list = await w.key.sign({
        ...withAi(LARGE, { plans: [reached(KEYS, stated(PRICES), unread)] }, list),
        number: 2,
      });
      await w.fire();
      assert.deepEqual(await large(), [why]);
    },

  // canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
  "a joined member adds the team's opened account to a project, and it pays there before their own": async (state) => {
    const w = await world(state);
    const [ann, bob] = [await w.member("ann"), await w.member("bob")];
    const project = await w.project(ann, "The Harbor");
    const team = await w.account(w.fay, TEAM);
    await w.account(bob, OWN);
    const add = (session: string, account = team.account) => w.act(session, addTeamAccount, { project, account });
    refusedWith(await add(bob), "not_a_participant");
    await w.join(project, ann, "bob", bob);
    refusedWith(await add(bob), "list_mismatched");
    await w.done(w.fay, openAccount, { account: team.account, to: { projects: true, members: false } });
    value(await add(bob));
    refusedWith(await add(ann), "list_mismatched");
    const chosen = value(await w.choose(bob, w.asked("bob", { project })));
    assert.deepEqual([chosen.account, chosen.payer], [team.account, { kind: "team" }]);
    await w.done(w.fay, openAccount, { account: team.account, to: { projects: false, members: false } });
    assert.equal(value(await w.choose(bob, w.asked("bob", { project }))).payer.kind, "member");
    // Opened anew, it is on no list until it is added again.
    w.pass(MINUTE);
    await w.done(w.fay, openAccount, { account: team.account, to: { projects: true, members: false } });
    assert.equal(value(await w.choose(bob, w.asked("bob", { project }))).payer.kind, "member");
    value(await add(bob));
  },

  "what the seam asks is refused where it is malformed": async (state) => {
    const w = await world(state);
    await w.account(w.fay, OWN);
    const room = { tokens: 10, calls: 1 };
    for (const change of [
      { part: "sing" },
      { part: "explore", use: "explore" },
      { part: "ask", use: "draft" },
      { act: " " },
      { room: { ...room, calls: 0 } },
      { room: { ...room, tokens: 1.5 } },
    ])
      refusedWith(
        await w.choose(w.fay, w.asked("fay", change as never)),
        "arguments_malformed",
        JSON.stringify(change),
      );
  },
});
