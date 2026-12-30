// The dates an action runs under: what is judged of one, how each stands, whose eyes see what, and a member's reminder.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { type ActionPage, actionOf, changeWithReason } from "@civicsmith/slice-action";
import { declareNorm, holdPortion, normOf, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { declareObligation, withdrawObligation } from "@civicsmith/substrate-obligations";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, id, MINE, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  acceptForAction,
  beforeStarting,
  type ClockShown,
  type ClockStands,
  clocks,
  clocksProposed,
  deadlinesFile,
  remindMe,
  settleClock,
  stateClock,
} from "../../contract.ts";
import {
  actionsOf,
  clock,
  day,
  ended,
  eventOn,
  lawUntil,
  officesMade,
  opened,
  receivedOn,
  sent,
  shown,
  stated,
  states,
  takenBack,
  words,
  world,
  ZONE,
} from "./world.ts";

const localDate = (at: number, timeZone: string) => ({
  value: new Intl.DateTimeFormat("en-CA", { timeZone, dateStyle: "short" }).format(at),
});
const ALL = { project: null, action: null, owedBy: null, stands: null, after: null, limit: 50 };

/** A duty of an office to answer each request in time, under a law or one provision of it. */
async function owedUnder(w: ReturnType<typeof world>, office: string, norm: string, path: string | null) {
  const fields = {
    ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null },
    source: { kind: "norm", norm, path },
    performance: { act: "answer a request", moneyFacts: [], reaches: [] },
    due: { basis: "rule", rule: "records_answer", office: null },
    trigger: { kind: "source", source: "requests_sent" },
    ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
    ...{ reviews: null, focus: null },
  };
  return (await w.done("ann", declareObligation, { fields, clause: "in time" })).obligation;
}

export const Cases = casesObject({
  // canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
  // canon:7m3k4f — Dates are computed in the office's local day
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:fjz8my — A date that was met is shown with the same care as one that was missed
  "a date reads as the first of the table that fits": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office);
    const reads = async (which: string, who = "ann") =>
      (await w.done(who, clocks, { ...ALL, action })).items.find((one) => one.clock === which)?.stands;
    const window = (value: string, precision = "day") => ({
      basis: { basis: "window", date: { value, precision, zone: ZONE } },
    });

    const plain = (await stated(w, action, window("2026-12-24"))).clock;
    const wide = (await stated(w, action, window("2026-12-22/2026-12-26", "edtf"))).clock;
    const event = await w.done("ann", holdEvent, {
      ...{ kind: "meeting", status: "canceled", where: null, concerns: [office], within: null },
      attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-30") } },
    });
    const before = { basis: "dependency", precedes: event.id, lead: 3, why: "The papers are read before it." };
    const off = (await stated(w, action, { basis: before })).clock;
    const entry = (await sent(w, action, "2026-12-21")).entry;
    const { clock: carried } = (await w.done("ann", stateClock, { action, entry, states: clock() })).clock;

    const seen: Record<string, ClockStands | undefined> = {};
    seen.pending = await reads(plain);
    await takenBack(w, entry);
    seen.taken_back = await reads(carried);
    seen.nothing_owed = await reads(off);
    await w.pass(2 * DAY);
    // The 24th is its own last day still.
    assert.equal(await reads(plain), "pending");
    await w.pass(1 * DAY);
    seen.overdue = await reads(plain);
    seen.possibly_overdue = await reads(wide);
    const settle = (as: Parameters<typeof JSON.stringify>[0], why: string | null) =>
      w.done("ann", settleClock, { clock: plain, as: as as never, why: why === null ? null : words(why) });
    seen.met = (await settle({ met: "2026-12-24" }, null)).clock.stands;
    assert.equal((await settle({ open: true }, "The wrong letter.")).clock.stands, "overdue");
    const late = await settle({ met: "2026-12-25" }, "It came on Friday.");
    seen.met_late = late.clock.stands;
    assert.deepEqual([late.clock.metOn, late.clock.why?.words], ["2026-12-25", "It came on Friday."]);
    await settle({ open: true }, "Again.");
    seen.waived = (await settle({ waived: true }, "Stated twice.")).clock.stands;
    for (const [reading, stands] of Object.entries(seen)) assert.equal(stands, reading);

    // What can't be settled so is refused, and nothing is written.
    const met = { clock: plain, as: { met: "2026-12-24" }, why: null };
    assert.equal(await w.refused("ann", settleClock, met), "clock_settled");
    assert.equal(await w.refused("ann", settleClock, { ...met, clock: carried }), "clock_settled");
    assert.equal(await w.refused("ann", settleClock, { ...met, clock: off, as: { open: true } }), "clock_settled");
    assert.equal(await w.refused("ann", settleClock, { ...met, clock: wide, as: { waived: true } }), "text_malformed");
    assert.equal(
      await w.refused("ann", settleClock, { ...met, clock: wide, as: { met: "2026-12-26" } }),
      "day_malformed",
    );
    assert.equal(await w.refused("cy", settleClock, { ...met, clock: wide }), "clock_unknown");
    // It is met on a day of the place it is due in, where the next one may have begun.
    await w.pass(DAY / 4);
    const zone = "Pacific/Kiritimati";
    const { value } = localDate(w.clock.now(), zone);
    assert.notEqual(value, localDate(w.clock.now(), ZONE).value);
    const east = await stated(w, action, { basis: { basis: "window", date: { value, precision: "day", zone } } });
    const there = await w.done("ann", settleClock, { clock: east.clock, as: { met: value }, why: null });
    assert.equal(there.clock.stands, "met");
  },

  // canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
  // canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  // canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
  // canon:ppmm1n — A profile's deadline is counted in calendar or business days, saying whether a member confirmed the holiday calendar
  "a rule's date is proposed from the letters, and is stated by a member under a law": async (state, env) => {
    const w = world(state, env);
    const { office } = await oneOfEach(w);
    // Only a law can set a day itself, and the rule that `oneOfEach` has is a policy.
    const enacted = await bring(w, "Harbour Ordinance 4: every request is answered in time.");
    const cites = { document: enacted.document, extent: paragraph(0) };
    const { id: norm } = await w.done("ann", declareNorm, {
      ...{ citation: "Harbour Ordinance 4", kind: "ordinance", issuer: { entity: office } },
      held: { state: "text", text: [cites] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
      period: { start: { stated: true, date: day("2020-01-01"), cites }, end: { stated: false } },
      ...{ basis: { enactment: cites }, supersedes: null, reason: "It binds the office.", inquiry: null },
      ...{ restrictedTo: null, detail: null },
    } as never);
    const law = (citation: string, of: string | null) => ({
      ...{ level: "city" as never, citation: words(citation), norm: of as never },
    });
    const action = await opened(w, office, {
      laws: [law("Harbour Ordinance 4", norm), law("A charter nobody holds", null)],
    });
    const whole = actionOf(actionsOf(w), await w.as("ann"), action);
    const [held, unheld] = whole.ok ? whole.value.laws.map((each) => each.law) : [];
    assert.ok(held !== undefined && unheld !== undefined);
    const proposed = async () => (await w.done("ann", clocksProposed, { action })).dates;

    const unsent = await sent(w, action, "2026-12-14");
    const [wanting] = await proposed();
    assert.deepEqual(
      [wanting?.states.says, (wanting?.due as never as { why: object }).why],
      ["answer to a records application", { code: "event_unresolved", fills: { event: "received" } }],
    );
    await takenBack(w, unsent.entry);
    const { entry } = await sent(w, action, "2026-12-14", { receipt: receivedOn("2026-12-15") });
    const [rule] = await proposed();
    assert.ok(rule !== undefined && rule.proposed !== wanting?.proposed && "due" in rule.due);

    const { basis } = rule.states;
    const states = clock({ basis, proposed: rule.proposed });
    assert.equal(await w.refused("ann", stateClock, { action, entry, states }), "law_missing");
    const another = { ...states, law: "no such law" };
    assert.equal(await w.refused("ann", stateClock, { action, entry, states: another }), "law_missing");
    const gone = { ...states, law: held, proposed: "rule.never" };
    assert.equal(await w.refused("ann", stateClock, { action, entry, states: gone }), "proposal_unknown");
    const { clock: made } = await w.done("ann", stateClock, { action, entry, states: { ...states, law: held } });
    assert.deepEqual([made.lawSets, made.proposed, made.law?.law, made.entry], [true, "rule", held, entry]);
    assert.deepEqual(made.due, rule.due);
    assert.deepEqual(await proposed(), []);
    // A law that a date cites stays on the list; another goes.
    const keeps = async (laws: readonly ReturnType<typeof law>[]) => {
      const { seen } = await shown(w, action);
      return w.ask("ann", changeWithReason, { action, seen, change: { set: "laws", laws }, reason: words("So.") });
    };
    const without = await keeps([law("A charter nobody holds", null)]);
    assert.ok(!without.ok && without.code === "law_cited");

    // canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
    const { document } = await bring(w, "The answer is due on 4 January 2027.");
    const itself = {
      ...{ basis: "rule", statedBy: "law", anchor: { at: day("2027-01-04") } },
      cites: { document, extent: paragraph(0) },
    };
    const state_ = (law: string | null) => ({ action, entry: null, states: clock({ basis: itself, law }) });
    assert.equal(await w.refused("ann", stateClock, state_(null)), "law_missing");
    assert.equal(await w.refused("ann", stateClock, state_(unheld)), "day_not_of_law");
    assert.equal((await w.done("ann", stateClock, state_(held))).clock.lawSets, true);
  },

  // canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
  // canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
  "a rule counts from the letter it is about, and from no other": async (state, env) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const office = await entity(w, "office", "Harbour Master", "ann");
    const counted = async (action: string) =>
      (await w.done("ann", clocksProposed, { action })).dates.flatMap(({ states, due }) => {
        const { rule, anchor } = states.basis as { rule: string; anchor: { at: unknown } | null };
        return "due" in due ? [[rule, anchor?.at]] : [];
      });
    // The federal law alone has an appeal with a time of its own.
    const action = await opened(w, office, { kind: "federal_records_request" });
    const [first, second] = [day("2026-11-02"), day("2026-12-01")];
    await sent(w, action, first.value, { stage: "request", receipt: receivedOn(first.value) });
    assert.deepEqual(await counted(action), [["foia_response", first]]);
    const asksAgain = { stage: "reconsideration", receipt: receivedOn(second.value) } as const;
    await sent(w, action, second.value, asksAgain);
    assert.deepEqual(await counted(action), [
      ["foia_response", first],
      ["foia_appeal_response", second],
    ]);
    // What counts from an act of the body's is on no letter, whenever that was received.
    const demand = await opened(w, (await officesMade(w))("City Council/Oakland City Council"), {
      kind: "brown_act_demand",
    });
    await sent(w, demand, second.value, { receipt: receivedOn(second.value) });
    assert.deepEqual(await counted(demand), [["brown_act_cure", second]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
  "a date taken up for one letter leaves the other's proposed, and the file says why its day is uncertain": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const office = await entity(w, "office", "Harbour Master", "ann");
    const laws = [{ level: "federal", citation: words("5 U.S.C. § 552"), norm: null }] as const;
    const action = await opened(w, office, { kind: "federal_records_request", laws });
    const law = String((await shown(w, action)).laws[0]?.law);
    // Neither says when it was received.
    for (const on of ["2026-11-02", "2026-12-01"]) await sent(w, action, on, { stage: "request" });
    const wanting = async () =>
      (await w.done("ann", clocksProposed, { action })).dates.filter(
        ({ states: { basis } }) => "rule" in basis && basis.rule === "foia_response",
      );
    const taken = async (at: ReturnType<typeof day>) => {
      const [one] = await wanting();
      const { basis, owedBy } = one?.states ?? assert.fail();
      const names = { ...basis, anchor: { at } };
      await stated(w, action, { basis: names, owedBy, law, proposed: one?.proposed ?? null });
      return (await wanting()).length;
    };
    const [first, second] = await wanting();
    assert.ok(first?.entry && second?.entry && first.entry !== second.entry);
    assert.deepEqual([await taken(day("2026-12-07")), await taken(day("2026-12-08"))], [1, 0]);
    const { file } = await w.done("ann", deadlinesFile, { actions: [action] });
    assert.match(
      file.replaceAll("\r\n ", ""),
      /because its time may start up to 10 calendar days after the receipt\\, where/,
    );
  },

  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a rule's date is proposed for the bodies it is for, and none is told where the office's level isn't known": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const at = day("2026-11-02");
    const made = await officesMade(w);
    const proposed = async (office: string) => {
      const asked = states(office);
      const { dates } = await w.done("ann", beforeStarting, { states: asked, countedFrom: { starts: "received", at } });
      return dates.map(({ due, states: { basis } }) => [
        (basis as { rule: string }).rule,
        "ifTheirs" in due ? [due.code, "due" in due.ifTheirs] : "due" in due,
      ]);
    };
    const [state_, city] = ["records_response", "immediate_disclosure"];
    assert.deepEqual(await proposed(made("State Controller/California State Controller's Office")), [[state_, true]]);
    assert.deepEqual(await proposed(await entity(w, "office", "Harbour Master", "ann")), [
      [state_, true],
      [city, ["office_level_unknown", true]],
    ]);
  },

  // canon:xenz0n — One date gives one reminder
  // canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
  "an adopted duty tells of its date to whoever may see the duty": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const own = { limitedTo: [TIPS] } as never;
    const { document } = await bring(w, "The office answers each request in five days.", own);
    const fields = {
      ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null },
      source: { kind: "recommendation", cites: { document, extent: paragraph(0) }, by: null },
      performance: { act: "answer a request", moneyFacts: [], reaches: [] },
      due: { basis: "rule", rule: "records_answer", office: null },
      trigger: { kind: "source", source: "requests_sent" },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
      ...{ reviews: null, focus: null },
    };
    const duty = await w.done("ann", declareObligation, { fields, clause: "five days" });
    const law = { level: "city" as never, citation: words("Test Stat. § 1.140"), norm: null };
    const action = await opened(w, office, { project: null, laws: [law] });
    const { entry } = await sent(w, action, "2026-12-21", { receipt: receivedOn("2026-12-21") });
    const [rule] = (await w.done("ann", clocksProposed, { action })).dates;
    const whole = actionOf(actionsOf(w), await w.as("ann"), action);
    assert.ok(rule !== undefined && whole.ok);
    const under = { law: String(whole.value.laws[0]?.law) };
    await w.done("ann", stateClock, { action, entry, states: clock({ basis: rule.states.basis, ...under }) });
    // Another day of the same letter's is told here.
    const later = { ...rule.states.basis, anchor: { at: day("2027-01-11") } };
    await stated(w, action, { basis: later, ...under });
    const told = async (who: string) =>
      (await w.done(who, clocks, { ...ALL, action })).items.map((one) => one.toldBy?.obligation ?? null);
    assert.deepEqual(await told("ann"), [duty.obligation, null]);
    assert.deepEqual(await told("dee"), [null, null]);
    // One withdrawn tells nobody, so the date is told here again.
    await w.done("ann", withdrawObligation, { obligation: duty.obligation, reason: "It was adopted by mistake." });
    assert.deepEqual(await told("ann"), [null, null]);
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  "a rule's date goes with the source of the duty it is, where the action's list holds no norm": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const repeal = await eventOn(w, "vote", "2030-12-31", []);
    const norm = await lawUntil(w, office, "Harbour Ordinance 4", repeal.event);
    const obligation = await owedUnder(w, office, norm, null);
    const stays = await lawUntil(w, office, "Harbour Ordinance 5", null);
    const requested = async (...norms: readonly (string | null)[]) => {
      const laws = norms.map((of, at) => ({ level: "city", citation: words(`Test Stat. § 1.14${at}`), norm: of }));
      const action = await opened(w, office, { laws: laws as never });
      const { entry } = await sent(w, action, "2026-12-21", { receipt: receivedOn("2026-12-21") });
      const dates = async () => (await w.done("ann", clocksProposed, { action })).dates;
      return { action, entry, dates, law: String((await shown(w, action)).laws[0]?.law) };
    };
    const [one, held, both] = [await requested(null), await requested(norm), await requested(norm, stays)];
    const basis = (await one.dates())[0]?.states.basis;
    await w.done("ann", stateClock, { action: one.action, entry: one.entry, states: clock({ basis, law: one.law }) });
    const reads = async () => {
      const [date] = (await w.done("ann", clocks, { ...ALL, action: one.action })).items;
      return [date?.stands, date?.toldBy?.obligation ?? null, date?.ended?.norm ?? null];
    };
    assert.deepEqual(await reads(), ["pending", obligation, null]);
    assert.equal((await held.dates()).length, 1);
    await repeal.isOn("2026-12-22");
    await w.pass(2 * DAY);
    assert.deepEqual(await reads(), ["source_ended", null, norm]);
    assert.deepEqual(await held.dates(), [], "none is proposed that nobody owes");
    assert.equal((await both.dates()).length, 1, "a law of the list still stands");
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "of a date that is a duty under one provision, that provision alone is told to have ended, until the whole law has":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master", "ann");
      const end = await eventOn(w, "vote", "2030-12-31", []);
      const norm = await lawUntil(w, office, "Harbour Ordinance 4", end.event);
      const by = await lawUntil(w, office, "Harbour Ordinance 5", null);
      const textOf = async (of: string) => {
        const { held } = value(normOf(normsOf(w), await w.as("ann"), of as never));
        return held.state === "text" ? held.text[0] : undefined;
      };
      await w.done("ann", holdPortion, { norm, path: "3", passage: await textOf(norm), requires: [] } as never);
      await owedUnder(w, office, norm, "3");
      const action = await opened(w, office, {
        laws: [{ level: "city", citation: words("Test Stat. § 1.140"), norm: null }] as never,
      });
      const { entry } = await sent(w, action, "2026-12-21", { receipt: receivedOn("2026-12-21") });
      const basis = (await w.done("ann", clocksProposed, { action })).dates[0]?.states.basis;
      const law = String((await shown(w, action)).laws[0]?.law);
      await w.done("ann", stateClock, { action, entry, states: clock({ basis, law }) });
      value(
        await writeRelation(lawsOf(w), await w.as("ann"), {
          ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by, path: null }, to: { norm, path: "3" } },
          ...{ cites: await textOf(by), effective: { date: "2026-12-22" }, detail: null },
          ...{ reason: "As it says.", proposal: null },
        } as never),
      );
      await w.pass(2 * DAY);
      const reads = async () => {
        const [date] = (await w.done("ann", clocks, { ...ALL, action })).items;
        const items = await w.items("ann", ACTION_DATES_PACKAGE);
        return [date?.stands, date?.ended, items.map(({ summary }) => summary)];
      };
      const source = "Harbour Ordinance 4";
      const told = { source, portion: "3", day: "2026-12-21", dates: 1 };
      assert.deepEqual(await reads(), [
        "source_ended",
        { norm, portion: "3", lastDay: "2026-12-21", exact: true },
        [{ code: "portion_ended", values: told }],
      ]);
      await end.isOn("2026-12-21");
      const [stands, whole, items] = await reads();
      const lastDay = String((whole as { readonly lastDay?: string } | null)?.lastDay);
      assert.deepEqual(
        [stands, whole, items],
        [
          "source_ended",
          { norm, lastDay, exact: true },
          [{ code: "source_ended", values: { source, day: lastDay, dates: 1 } }],
        ],
      );
    },

  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a date is judged by its basis, and shows each reader what they may see": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { project: null, kind: "other" });
    const { document } = await bring(w, "The office will answer by 4 January 2027.", { limitedTo: [TIPS] } as never);
    const cites = { document, extent: paragraph(0) };
    const refused = async (basis: unknown, who = "ann") =>
      w.refused(who, stateClock, { action, entry: null, states: clock({ basis }) });
    const date = day("2027-01-04");
    assert.equal(await refused({ basis: "commitment", date }), "basis_malformed");
    assert.equal(await refused({ basis: "window", date: day("the fourth") }), "basis_malformed");
    assert.equal(await refused({ basis: "window", date, statedBy: "law" }), "basis_malformed");
    assert.equal(await refused({ basis: "other_side", date, said: action }), "entry_unknown");
    const rule = { basis: "rule", rule: "no_such_rule", anchor: { at: date }, office: null };
    assert.equal(await refused(rule), "rule_unknown");
    assert.equal(
      await refused({ ...rule, rule: "records_answer", anchor: { event: "EVT-2026-none" } }),
      "event_unknown",
    );
    assert.equal(await refused({ basis: "commitment", date, cites }, "dee"), "basis_malformed");

    const { clock: which } = await stated(w, action, { basis: { basis: "commitment", date, cites } });
    const as = async (who: string) => (await w.done(who, clocks, { ...ALL, action })).items[0];
    const [ann, dee] = [await as("ann"), await as("dee")];
    assert.deepEqual([ann?.basis, ann?.withheld], [{ basis: "commitment", date, cites }, false]);
    assert.deepEqual([dee?.clock, dee?.basis, dee?.withheld], [which, null, true]);
    assert.ok(dee?.due !== null && dee !== undefined && !JSON.stringify(dee).includes(document));
    assert.deepEqual([dee.stands, dee.says.words], ["pending", "Their answer"]);

    // A hidden project's date changes nothing that somebody outside it is answered.
    const mine = await opened(w, office, { project: MINE });
    const before = await w.done("dee", clocks, ALL);
    const hidden = await stated(w, mine);
    assert.deepEqual(await w.done("dee", clocks, ALL), before);
    assert.equal(await w.refused("dee", clocks, { ...ALL, action: mine }), "action_unknown");
    assert.equal(await w.refused("dee", remindMe, { clock: hidden.clock, on: null }), "clock_unknown");
    assert.equal(await w.refused("dee", clocks, { ...ALL, project: MINE }), "project_absent");
  },

  // canon:9egx2d — The Action dashboard
  "dates are listed by the day they fall due": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const [one, two] = [await opened(w, office), await opened(w, office, { project: null, kind: "other" })];
    const window = (on: string) => ({ basis: { basis: "window", date: day(on) } });
    const third = await stated(w, one, { ...window("2027-02-01"), owedBy: "us" });
    const first = await stated(w, two, window("2026-12-30"));
    const second = await stated(w, one, window("2027-01-10"));
    const read: string[] = [];
    let after: string | null = null;
    do {
      const page: ActionPage<ClockShown> = await w.done("ann", clocks, { ...ALL, after, limit: 1 });
      read.push(...page.items.map((each) => each.clock));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(read, [first.clock, second.clock, third.clock]);
    const ours = await w.done("ann", clocks, { ...ALL, owedBy: "us" });
    assert.deepEqual(
      ours.items.map((each) => each.clock),
      [third.clock],
    );
    assert.equal(await w.refused("ann", clocks, { ...ALL, after: "none" }), "position_malformed");
    await ended(w, one);
    assert.equal((await w.done("ann", clocks, ALL)).items.length, 1);
    assert.equal((await w.done("ann", clocks, { ...ALL, action: one })).items.length, 2);
  },

  // canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
  // canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
  "a reminder is its member's alone, and can always be answered": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { clock: which } = await stated(w, await opened(w, office));
    const asks = async (on: string | null, who = "ann") =>
      (await w.done(who, remindMe, { clock: which, on })).clock.reminder;
    assert.equal(await asks("2026-12-24"), "2026-12-24");
    assert.equal(await asks(null, "bo"), null);
    for (const on of ["2026-12-22", "2026-12-32", "tomorrow"])
      assert.equal(await w.refused("ann", remindMe, { clock: which, on }), "day_malformed");
    await w.pass(3 * DAY);
    assert.equal(await asks("2026-12-28"), "2026-12-28");
    const settle = (as: object) =>
      w.done("bo", settleClock, { clock: which, as: as as never, why: words("So it is.") });
    // Whoever settles it sees nothing of another's reminder, which ends with it.
    assert.equal((await settle({ waived: true })).clock.reminder, null);
    assert.equal(await asks(null), null);
    assert.equal(await w.refused("ann", remindMe, { clock: which, on: "2027-01-02" }), "clock_settled");
    await settle({ open: true });
    const { items } = await w.done("ann", clocks, { ...ALL, project: id(TIPS) });
    assert.equal(items[0]?.reminder, null);
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "why a date is settled or a proposal taken up takes no mark of a machine's draft": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { clock: which } = await stated(w, await opened(w, office));
    const marked = { words: "So it is.", drafted: { draft: newDraftId(w.randomness), edited: true } } as never;
    const waived = { clock: which, as: { waived: true }, why: marked } as const;
    const taking = { proposal: "none" as never, taken: { uptake: "as_proposed" }, seen: "x", reason: marked } as const;
    assert.deepEqual(
      [await w.refused("ann", settleClock, waived), await w.refused("ann", acceptForAction, taking)],
      ["arguments_malformed", "arguments_malformed"],
    );
  },
});
