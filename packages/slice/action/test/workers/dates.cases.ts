// The dates an action runs under: worked out at each read, noted once as they pass, and the reminders a member asks for.
import assert from "node:assert/strict";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { declareProgression } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, DAY, dated, day, MINE, PAGE, received, said, sending, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  // canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
  // canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
  // canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
  "a date is stated on its basis, only a rule's is the law's, and one a rule proposes waits for a member": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office);
    const laws = [{ level: "state", citation: said("Test Stat. § 1.100"), norm: null }] as const;
    const made = await w.done("ann", C.changeWithReason, {
      action,
      seen,
      change: { set: "laws", laws },
      reason: said("It governs."),
    });
    const law = made.action.laws[0]?.law ?? null;
    await w.send(action, { receipt: received("2026-12-21T15:00:00Z") });
    const { dates } = await w.done("ann", C.clocksProposed, { action });
    const [rule] = dates.filter(({ proposed }) => proposed.startsWith("rule:records_answer"));
    assert.ok(rule !== undefined && "due" in rule.due);
    assert.deepEqual((await w.done("ann", C.clocks, { ...CLOCKS, action })).items, []);
    const { basis, owedBy, says } = rule.states;
    const adopted = await w.date(action, { basis, owedBy, says: said(says), law, proposed: rule.proposed });
    assert.deepEqual(
      [adopted.lawSets, adopted.proposed, adopted.stands, adopted.law?.law],
      [true, "rule", "pending", law],
    );
    const after = await w.done("ann", C.clocksProposed, { action });
    assert.ok(!after.dates.some(({ proposed }) => proposed === rule.proposed));
    const own = await w.date(action);
    assert.deepEqual([own.lawSets, own.proposed], [false, null]);
    const reply = await w.reply(action);
    const theirs = await w.date(action, { basis: { basis: "other_side", date: day("2026-12-31"), said: reply.entry } });
    assert.equal(theirs.lawSets, false);
    const refused = (given: unknown) =>
      w.refused("ann", C.stateClock, { action, entry: null, states: { ...dated("2026-12-30"), basis: given } });
    assert.equal(await refused({ basis: "window", date: day("2026-02-30") }), "basis_malformed");
    assert.equal(await refused({ basis: "hope" }), "basis_malformed");
    assert.equal(
      await refused({ basis: "other_side", date: day("2026-12-31"), said: "CORR-2026-none" }),
      "basis_malformed",
    );
    const dangling = { basis: "rule", rule: "no_such_rule", anchor: { at: "2026-12-21T15:00:00Z" }, office } as const;
    assert.equal(await refused(dangling), "rule_unknown");
    assert.equal(
      await w.refused("ann", C.stateClock, {
        action,
        entry: null,
        states: { ...dated("2026-12-30"), proposed: "rule:x:" },
      }),
      "proposal_unknown",
    );
  },

  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
  // canon:fjz8my — A date that was met is shown with the same care as one that was missed
  "a date that passes with nothing recorded is told once, on the local day, and leaves once it is settled": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    await w.send(action);
    const { clock } = await w.date(action, dated("2026-12-23"));
    const stands = async () => (await w.done("ann", C.clocks, { ...CLOCKS, action })).items[0]?.stands;
    // Midnight of the 24th in universal time is still the 23rd there.
    await w.pass(DAY + 15 * 3_600_000);
    assert.equal(await stands(), "pending");
    assert.deepEqual(await w.told(), []);
    await w.pass(6 * 3_600_000);
    assert.equal(await stands(), "overdue");
    assert.deepEqual(await w.told(), ["no_reply_by"]);
    assert.deepEqual(await w.told("bo"), []);
    const passed = async () => (await w.history(action)).filter(({ did }) => did === "date_passed");
    assert.deepEqual(
      (await passed()).map(({ by, on }) => [by, on]),
      [[null, clock]],
    );
    const settle = (as: ArgsAs, why: C.Wording | null) => w.ask("ann", C.settleClock, { clock, as, why });
    const late = await settle({ met: "2026-12-24" }, null);
    assert.equal(late.ok && late.value.clock.stands, "met_late");
    assert.deepEqual(await w.told(), []);
    const again = await settle({ waived: true }, said("No longer due."));
    assert.equal(again.ok ? null : again.code, "clock_settled");
    const bare = await settle({ open: true }, null);
    assert.equal(bare.ok ? null : bare.code, "text_malformed");
    const open = await settle({ open: true }, said("It was another letter."));
    assert.equal(open.ok && open.value.clock.stands, "overdue");
    await w.pass(3 * DAY);
    assert.equal((await passed()).length, 1);
  },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
  "a date passed goes to the contact, and once they left, their dates are told to the project's owners": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action, seen } = await w.begin(office, { project: TIPS });
    await w.done("ann", C.changeAction, { action, seen, change: { set: "contact", contact: "bo" } });
    w.here.owners.set(TIPS, ["ann"]);
    await w.date(action, dated("2026-12-23"));
    await w.pass(3 * DAY);
    assert.deepEqual([await w.told("bo"), await w.told("ann")], [["no_reply_by"], []]);
    w.here.parted.add(`${TIPS} bo`);
    assert.deepEqual(
      [await w.told("bo"), [...(await w.told("ann"))].sort()],
      [[], ["dates_of_one_who_left", "no_reply_by"]],
    );
  },

  // canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  // canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
  // canon:xenz0n — One date gives one reminder
  "a reminder is its member's alone, comes though the action ended, and one brought from a plan does not displace it":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action } = await w.begin(office);
      const { clock } = await w.date(action, dated("2026-12-30"));
      assert.equal(await w.refused("bo", C.remindMe, { clock, on: "2026-12-01" }), "day_malformed");
      w.here.idle.add("bo");
      await w.done("bo", C.remindMe, { clock, on: "2026-12-24" });
      const one = async (who: "ann" | "bo") => (await w.done(who, C.clocks, { ...CLOCKS, action })).items[0]?.reminder;
      assert.deepEqual([await one("ann"), await one("bo")], [null, "2026-12-24"]);
      assert.deepEqual(
        (await w.history(action)).map(({ did }) => did),
        ["started", "date_stated"],
      );
      const { seen } = await w.shown(action);
      await w.done("ann", C.moveAction, {
        action,
        seen,
        move: { to: "abandoned" },
        reason: said("It came by itself."),
      });
      await w.pass(3 * DAY);
      assert.deepEqual([await w.told("bo"), await w.told("ann")], [["reminder"], []]);
      await w.done("bo", C.remindMe, { clock, on: null });
      assert.deepEqual(await w.told("bo"), []);

      const other = await w.begin(office);
      const held = await w.date(other.action, dated("2026-12-30"));
      const take = async (member: "ann" | "bo", due: string) => {
        const ctx = await w.as("ann");
        return w.within((tx) =>
          C.takeReminder(w.actions, tx, ctx, { action: other.action, due, member: actor(member), on: "2026-12-28" }),
        );
      };
      assert.equal(await take("bo", "2026-12-30"), held.clock);
      assert.equal(await take("ann", "2026-12-29"), null);
      await w.done("bo", C.remindMe, { clock: held.clock, on: null });
      assert.equal(await take("bo", "2026-12-30"), held.clock);
      const read = (await w.done("bo", C.clocks, { ...CLOCKS, action: other.action })).items[0];
      assert.equal(read?.reminder, null);
    },

  // canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "the calendar file holds the member's own pending dates, each with what it is due by, and says when it was made":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action, seen } = await w.begin(office);
      const laws = [{ level: "state", citation: said("Test Stat. § 1.100"), norm: null }] as const;
      const made = await w.done("ann", C.changeWithReason, {
        action,
        seen,
        change: { set: "laws", laws },
        reason: said("It governs."),
      });
      const rule = { basis: "rule", rule: "records_answer", anchor: { at: "2026-12-21T15:00:00Z" }, office } as const;
      await w.date(action, {
        says: said("Their answer; all of it"),
        basis: rule,
        law: made.action.laws[0]?.law ?? null,
      });
      await w.date(action, { says: said("Call the clerk") });
      const other = await w.begin(office, {}, "bo");
      await w.date(other.action, { says: said("Nothing of ann's") }, null, "bo");
      const { file, asOf, undated } = await w.done("ann", C.deadlinesFile, { actions: null });
      const lines = file.replaceAll("\r\n ", "").split("\r\n");
      const of = (field: string) =>
        lines.filter((line) => line.startsWith(`${field}:`)).map((line) => line.slice(field.length + 1));
      assert.deepEqual(of("SUMMARY"), ["Their answer\\; all of it", "Call the clerk"]);
      assert.match(
        of("DESCRIPTION")[0] ?? "",
        /^Set by law: Test Stat\. § 1\.100\. Counted in business days\. No member/,
      );
      assert.match(of("DESCRIPTION")[1] ?? "", /not one the law sets/);
      assert.ok(of("X-WR-CALDESC")[0]?.includes(asOf));
      assert.ok(file.split("\r\n").every((line) => new TextEncoder().encode(line).length <= 75));
      assert.equal(undated, 0);
      const hidden = await w.begin(office, { project: MINE });
      assert.equal(await w.refused("bo", C.deadlinesFile, { actions: [hidden.action] }), "action_unknown");
    },

  // canon:xenz0n — One date gives one reminder
  "a step's own day is held by the action's clock for the same day, and the step's is then not told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const step = await w.step("Ask for the lease.", true, "2026-12-30");
    const { action } = await w.begin(office, { forStep: step });
    const made = await w.date(action, dated("2026-12-30"));
    assert.equal(made.step, step);
    const reader = C.actionReader(w.actions);
    const ctx = await w.as("ann");
    assert.deepEqual(
      [reader.holdsDay(ctx, step, "2026-12-30"), reader.holdsDay(ctx, step, "2026-12-29")],
      [true, false],
    );
    assert.deepEqual([reader.answered(action as never), reader.seen(ctx, action as never)], [false, true]);
  },
  // canon:xenz0n — One date gives one reminder
  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  "an adopted duty that the same request set running tells its date in the clock's place, to who may see the request":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action, seen } = await w.begin(office, { project: TIPS });
      const laws = [{ level: "state", citation: said("Test Stat. § 1.100"), norm: null }] as const;
      const made = await w.done("ann", C.changeWithReason, {
        action,
        seen,
        change: { set: "laws", laws },
        reason: said("It governs."),
      });
      const { entry } = await w.send(action, { at: "2026-12-11T15:00:00Z", receipt: received("2026-12-11T15:00:00Z") });
      const { obligation } = await w.done("ann", declareObligation, {
        fields: duty(office),
        clause: "§ 1.140: answered within five days",
      });
      const occurrences = async (who: "ann" | "dee") => {
        const window = { obligation, asOf: "2026-12-22T10:00:00Z", from: "2026-12-01", to: "2026-12-31" };
        return (await w.done(who, occurrencesOf, window)).occurrences.map(({ trigger, state: stands }) => [
          trigger.ref,
          stands,
        ]);
      };
      assert.deepEqual([await occurrences("ann"), await occurrences("dee")], [[[entry, "overdue"]], []]);
      const rule = { basis: "rule", rule: "records_answer", anchor: { at: "2026-12-11T15:00:00Z" }, office } as const;
      const { clock } = await w.date(action, { basis: rule, law: made.action.laws[0]?.law ?? null }, entry);
      const own = await w.date(action, { ...dated("2026-12-18"), says: said("Call them") }, entry);
      await w.settle();
      const listed = (await w.done("ann", C.clocks, { ...CLOCKS, action })).items;
      const by = new Map(listed.map((one) => [one.clock, one.toldBy?.obligation ?? null]));
      assert.deepEqual([by.get(clock), by.get(own.clock)], [obligation, null]);
      assert.deepEqual(
        (await w.items()).map(({ basis }) => basis.rests[0]?.id),
        [own.clock],
      );
    },

  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  "an answer that no such record exists meets the stage the request sought, in the office's own words alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const stages = [
      {
        key: "signed",
        name: "Signed",
        after: [],
        holds: "one",
        timing: null,
        required: "always",
        obligation: null,
        relation: null,
        nature: "temporal",
      },
    ];
    const flow = { key: "lease", name: "A lease", follows: ["contract"], stages, basis: null, revises: null };
    await w.done("ann", declareProgression, flow);
    const { action, seen } = await w.begin(office, { project: MINE });
    const seek = (stage: string) =>
      ({ action, seen, change: { set: "seeks", seeks: [{ progression: "lease", of: office, stage }] } }) as const;
    assert.equal(await w.refused("ann", C.changeAction, seek("sealed")), "stage_unknown");
    await w.done("ann", C.changeAction, seek("signed"));
    const decided = { outcome: "denied", officeSays: null, status: null, exemptions: null, noneExists: true } as const;
    await w.reply(action, { decided, saidBy: { undetermined: said("Nobody signed it.") } });
    const asked = { progression: "lease" as never, of: office, stage: "signed" };
    const read = async (who: "ann" | "bo") =>
      C.noneExistsReader(w.actions)(await w.as(who), asked)?.map(({ request }) => request);
    assert.deepEqual(await read("ann"), []);
    await w.reply(action, { decided });
    assert.deepEqual([await read("ann"), await read("bo")], [[action], []]);
  },

  // canon:1j8n2m — A records request and its reply are one round trip
  "a sending refused for the date it carries is not recorded": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const next = { ...dated("2026-12-30"), basis: { basis: "hope" } };
    assert.equal(await w.refused("ann", C.recordSent, { ...sending(action), next }), "basis_malformed");
    assert.deepEqual([(await w.entries(action)).length, (await w.shown(action)).state], [0, "planned"]);
  },
});
type ArgsAs = { readonly met: string } | { readonly waived: true } | { readonly open: true };
const CLOCKS = { project: null, action: null, owedBy: null, stands: null, ...PAGE } as const;

/** A duty of an office to answer what the team sent it. */
const duty = (office: string) => ({
  modality: "duty",
  obligor: office,
  obligee: null,
  actingFor: null,
  performance: { act: "answer the request", moneyFacts: [], reaches: [] },
  source: { kind: "dependency", why: "The request asks for it." },
  commitsTo: null,
  trigger: { kind: "source", source: "requests_sent" },
  due: { basis: "rule", rule: "records_answer", office },
  exceptions: [],
  enforcer: null,
  observers: [],
  matter: null,
  reported: [],
  delegation: null,
  reviews: null,
  focus: null,
});
