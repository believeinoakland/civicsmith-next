// Starting an action, changing it and moving it, by what it states and who asks.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asking, DUES, MINE, PAGE, said, TIPS, world } from "./support.ts";

const LAW = { level: "state", citation: said("Test Stat. § 1.100"), norm: null } as const;

export const Cases = casesObject({
  // canon:01a54q — An action is addressed to a role, never to a private individual
  // canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
  // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
  "one that seeks evidence starts with nothing behind it, to an office of the record and never to a person": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const person = await w.entity("person", "Pat Doe");
    const made = await w.begin(office);
    assert.equal(made.state, "planned");
    assert.equal(made.move, "ours");
    assert.deepEqual(made.tier, { ofKind: "file_with_caution", stated: "undetermined", governs: "undetermined" });
    assert.equal(made.name.words, "The harbour lease");
    const to = (given: C.AddresseeAsked) => w.refused("ann", C.createAction, { ...asking(office), to: given });
    assert.equal(await to({ is: "office", office: person }), "addressee_refused");
    assert.equal(await to({ is: "office", office: "ENT-2026-9999" }), "entity_unknown");
    assert.equal(await to({ is: "organization", role: "director", of: person }), "addressee_refused");
    assert.equal(await to({ is: "press", role: "editor, 555-123-4567", outlet: office, name: null }), "text_malformed");
  },

  // canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
  // canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
  // canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
  // canon:c1m51v — Where the law's window is short, the refusal shows the window and a quick route to a determination
  "a claim of a breach needs a ground with a reason, goes to an office, and is told of whole before anything is written":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Selectboard");
      const claim = { ...asking(office), kind: "bylaw_complaint", claimsBreach: true };
      const bare = await w.ask("ann", C.createAction, claim);
      assert.deepEqual(bare.ok ? null : [bare.code, bare.items], [
        "breach_ungrounded",
        ["legal_deadline", "irreversible_act"],
      ]);
      const everyone = { is: "audience", described: said("The town") } as const;
      const before = await w.done("ann", C.beforeStarting, {
        states: {
          ...claim,
          to: everyone,
          kind: "no_such_kind",
          rests: [{ on: { question: "INQ-2026-0001" }, as: "rests_on" }],
        },
        countedFrom: null,
      });
      assert.deepEqual([...before.refusedFor].sort(), ["breach_needs_office", "kind_unknown", "question_unknown"]);
      const override = {
        ground: { ground: "legal_deadline", cites: said("P.E.B.L. § 9"), day: "2026-12-29" },
        reason: said("The time to complain ends first."),
      } as const;
      const shown = await w.done("ann", C.beforeStarting, {
        states: { ...claim, override },
        countedFrom: { at: "2026-12-22T09:00:00Z" },
      });
      assert.deepEqual(shown.refusedFor, []);
      assert.deepEqual(
        shown.discloses.map((one) => one.discloses),
        ["override"],
      );
      const rules = shown.dates.map(({ states }) => (states.basis as { readonly rule: string }).rule);
      assert.ok(rules.includes("notice_of_sitting"), rules.join(" "));
      const made = await w.begin(office, { ...claim, override });
      assert.equal(made.override?.reason.words, "The time to complain ends first.");
      assert.deepEqual(
        made.discloses.map((one) => one.discloses),
        ["override"],
      );
      // Whom it speaks to can't be changed under the claim to anyone but an office.
      const { seen } = made;
      const change = { action: made.action, seen, change: { set: "to", to: everyone } } as const;
      assert.equal(await w.refused("ann", C.changeAction, change), "breach_needs_office");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  // canon:m3nb22 — A count is a disclosure
  "one made in a project answers everybody else as one that does not exist, and is in no list or count": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const hidden = await w.begin(office, { project: MINE });
    const tips = await w.begin(office, { project: TIPS });
    const team = await w.begin(office);
    const ids = async (who: "ann" | "bo" | "dee" | "helper") =>
      (await w.done(who, C.actions, { ...ALL, to: office })).items.map(({ action }) => action);
    assert.deepEqual(await ids("ann"), [team.action, tips.action, hidden.action]);
    assert.deepEqual(await ids("bo"), [team.action, tips.action]);
    assert.deepEqual(await ids("helper"), [team.action, tips.action]);
    assert.deepEqual(await ids("dee"), [team.action]);
    assert.equal(await w.refused("bo", C.readAction, { action: hidden.action }), "action_unknown");
    const glance = await w.done("dee", C.actionsAtAGlance, { project: null });
    assert.equal(glance.ours, 1);
    assert.equal(await w.refused("bo", C.actionsAtAGlance, { project: MINE }), "project_absent");
    // Something it follows, or that follows it, is told only to who may see that.
    const next = await w.begin(office, { follows: { action: hidden.action, entry: null } });
    assert.equal((await w.shown(next.action)).follows?.action, hidden.action);
    const read = await w.shown(next.action, "bo");
    assert.deepEqual([read.follows, read.withheld], [null, true]);
    const onTeam = await w.begin(office, { project: TIPS, follows: { action: team.action, entry: null } }, "bo");
    assert.deepEqual((await w.shown(team.action, "bo")).followedBy, [onTeam.action]);
    assert.deepEqual((await w.shown(team.action, "cy")).followedBy, []);
    // Only who joined a project acts in it.
    assert.equal(await w.refused("cy", C.createAction, { ...asking(office), project: TIPS }), "not_joined");
    assert.equal(await w.refused("cy", C.createAction, { ...asking(office), project: MINE }), "project_absent");
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a change is made over what the member read, keeps what stood, and asks a reason where one is owed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const renamed = await w.done("bo", C.changeAction, {
      action,
      seen,
      change: { set: "name", name: said("The lease") },
    });
    const tier = { set: "tier", tier: "file_freely" } as const;
    const reason = said("Nothing rides on it.");
    assert.equal(await w.refused("ann", C.changeWithReason, { action, seen, change: tier, reason }), "action_moved");
    const now = renamed.action.seen;
    assert.equal(
      await w.refused("ann", C.changeWithReason, { action, seen: now, change: tier, reason: said(" ") }),
      "text_malformed",
    );
    const made = await w.done("ann", C.changeWithReason, { action, seen: now, change: tier, reason });
    assert.deepEqual(made.action.tier, {
      ofKind: "file_with_caution",
      stated: "file_freely",
      governs: "file_with_caution",
    });
    const seeks = {
      action,
      seen: made.action.seen,
      change: { set: "press", terms: { record: "on_record", embargoUntil: null, releaseAt: null } },
    } as const;
    assert.equal(await w.refused("ann", C.changeAction, seeks), "not_for_this_kind");
    const acts = await w.history(action);
    assert.deepEqual(
      acts.map(({ did, what, wrote }) => [did, what, wrote?.words]),
      [
        ["started", null, "The harbour lease"],
        ["changed", "name", "The lease"],
        ["changed", "tier", "Nothing rides on it."],
      ],
    );
  },

  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  "a law a date cites stays on the list, and one that stays keeps its key": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const reason = said("It is what they answer under.");
    const laws = (list: readonly C.LawAsked[], read: string) =>
      w.ask("ann", C.changeWithReason, { action, seen: read, change: { set: "laws", laws: list }, reason });
    const first = await laws([LAW], seen);
    assert.ok(first.ok);
    const [law] = first.value.action.laws;
    const basis = { basis: "rule", rule: "records_answer", anchor: { at: "2026-12-21T15:00:00Z" }, office };
    const clock = { says: said("Their answer"), basis, owedBy: "them", proposed: null } as const;
    const state1 = (given: string | null) =>
      w.ask("ann", C.stateClock, { action, entry: null, states: { ...clock, law: given } });
    assert.equal(((await state1(null)) as { code: string }).code, "law_missing");
    assert.equal(((await state1("law-none")) as { code: string }).code, "law_missing");
    assert.ok((await state1(law?.law ?? null)).ok);
    const city = { ...LAW, level: "city", citation: said("P.E.B.L. § 4") } as const;
    const now = (await w.shown(action)).seen;
    const gone = await laws([city], now);
    assert.deepEqual(gone.ok ? null : gone.code, "law_cited");
    const both = await laws([LAW, city], now);
    assert.equal(both.ok && both.value.action.laws[0]?.law, law?.law);
  },

  // canon:59z3wa — An action's states
  // canon:23vax9 — Three vocabularies kept distinct: an action's resolution, a correspondence outcome, an escalation's evaluation
  "an end is a member's own, with a reason, and one that did not hold is reopened": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const reason = said("They sent it all.");
    const resolved = { to: "resolved", as: "complied", outcome: said("The lease came on 22 December.") } as const;
    const ended = await w.done("ann", C.moveAction, { action, seen, move: resolved, reason });
    assert.deepEqual(
      [ended.action.state, ended.action.resolution, ended.action.move],
      ["resolved", "complied", "nobody"],
    );
    assert.equal(ended.action.outcome?.words, "The lease came on 22 December.");
    const again = { action, seen: ended.action.seen, reason };
    assert.equal(await w.refused("ann", C.moveAction, { ...again, move: { to: "abandoned" } }), "move_illegal");
    const open = await w.done("ann", C.moveAction, { ...again, move: { to: "active" } });
    assert.deepEqual([open.action.state, open.action.resolution, open.action.outcome], ["active", null, null]);
  },

  // canon:gp7765 — Partners on a joint action are organizations by role
  // canon:63yjks — No member is named spokesperson
  // canon:d730yd — One action is made per office addressed, and a venue's delivery point is held on the venue
  "offices copied, partners by role and a contact are held to who may stand there": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const other = await w.entity("office", "Town Counsel");
    const person = await w.entity("person", "Pat Doe");
    const body = await w.entity("body", "Neighbors of the Harbour");
    const { action, seen } = await w.begin(office, { project: DUES });
    const change = (given: C.ActionChange, read = seen) =>
      w.ask("ann", C.changeAction, { action, seen: read, change: given });
    const code = async (given: C.ActionChange) => {
      const answer = await change(given);
      return answer.ok ? "accepted" : answer.code;
    };
    assert.equal(await code({ set: "copied", copied: [office] }), "addressee_refused");
    assert.equal(await code({ set: "copied", copied: [other, other] }), "too_many");
    assert.equal(await code({ set: "partners", partners: [{ role: "Chair", of: person }] }), "addressee_refused");
    assert.equal(await code({ set: "contact", contact: "nobody" }), "contact_unknown");
    assert.equal(await code({ set: "contact", contact: "dee" }), "contact_unknown");
    const made = await change({ set: "partners", partners: [{ role: "Chair", of: body }] });
    assert.ok(made.ok);
    assert.deepEqual(
      made.value.action.partners.map(({ role, of }) => [role.words, of]),
      [["Chair", body]],
    );
  },

  // canon:9k444v — Skeleton
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
  "an invited member sees what a project sent, with no word a member wrote and nothing confidential": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const sent = await w.begin(office, { project: TIPS });
    await w.send(sent.action);
    await w.begin(office, { project: TIPS });
    const kept = await w.begin(office, { project: TIPS });
    await w.send(kept.action);
    const { seen } = await w.shown(kept.action);
    const change = { set: "confidential", confidential: true } as const;
    await w.done("ann", C.changeWithReason, { action: kept.action, seen, change, reason: said("It would warn them.") });
    const { items } = await w.done("cy", C.projectActions, { project: TIPS, ...PAGE });
    assert.deepEqual(items, [
      { action: sent.action, kind: "records_request", to: { is: "office", office, heldBy: null }, state: "awaiting" },
    ]);
    assert.equal(await w.refused("cy", C.readAction, { action: sent.action }), "action_unknown");
    w.here.counsel.add(TIPS);
    assert.deepEqual((await w.done("cy", C.projectActions, { project: TIPS, ...PAGE })).items, []);
    assert.equal(await w.refused("cy", C.projectActions, { project: MINE, ...PAGE }), "project_absent");
  },
});
const ALL = {
  project: null,
  kind: null,
  state: null,
  move: null,
  to: null,
  restsOn: null,
  basisMoved: false,
  ...PAGE,
} as const;
