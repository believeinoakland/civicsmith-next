// What a reply changes: the marks put after it, whom they are given to and what settles them; a reminder that moves to
// the action's clock; the promises kept; and a copy put back.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { ActionId } from "@civicsmith/slice-action";
import { courseOf, stateClock } from "@civicsmith/slice-action-dates";
import { declareObligation, matchOccurrence, occurrencesOf } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import {
  judgeCheckpoint,
  openPlan,
  type PlanMark,
  planReader,
  plansReached,
  plansRebuild,
  remindMeOfOption,
  repliesThatMarked,
  setScenarioAside,
  startOption,
} from "../../contract.ts";
import { keep, runIn, State } from "../../src/state.ts";
import { BASELINE, KEPT, MATTER_KEY, REMINDER } from "../../src/tables.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import {
  checkpoint,
  decides,
  judging,
  lays,
  opening,
  opens,
  option,
  phase,
  plansOf,
  read,
  reads,
  reviews,
  started,
  starting,
  words,
  world,
  writes,
} from "./world.ts";

const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });
const DENIED = { outcome: "denied", officeSays: null, status: null, exemptions: null, noneExists: false } as const;
const NEXT = "Ask the Examiner of Accounts to review the Selectboard's answer";
/** Every mark a member is given of a plan: what is marked, of what, after which reply. */
async function marks(w: World, plan: string, who: Who = "ann") {
  const { marks: own, options } = await reads(w, plan, who);
  const of = (mark: PlanMark) =>
    "option" in mark ? mark.option : "phase" in mark ? mark.phase : mark.routes.join("; ");
  return [...options.flatMap((one) => one.marks), ...own].map((mark) => [mark.marks, of(mark), mark.because]);
}
/** A reply recorded, once the consumer has read it. */
async function replied(w: World, action: ActionId, given: Parameters<typeof deeds.recorded>[4] = {}) {
  await deeds.breathe();
  const reply = await deeds.recorded(w, action, "received", "2026-12-01", given);
  await deeds.breathe();
  await w.settle();
  return reply;
}
/** An event of an office, of which a member says when it is. */
const meeting = async (w: World, office: string, day: string): Promise<string> =>
  (
    await w.done("ann", holdEvent, {
      ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
      attestation: { testimony: { basis: "I was told.", date: on(day) } },
    } as never)
  ).id;
/** The day an event gives is found to be another. */
async function moved(w: World, event: string, day: string) {
  await deeds.breathe();
  const attestation = { testimony: { basis: "I read the minutes.", date: on(day) } };
  const held = await w.done("ann", attest, { event, attestation });
  const newest = held.attestations.at(-1)?.id ?? assert.fail("it isn't attested");
  await w.done("ann", chooseGoverning, { event, attestation: newest, reason: "The minutes say so." });
}
const before = (event: string) => ({ basis: "dependency", precedes: event, lead: 7, why: "It votes there." }) as const;
/** Has the consumer read every reply again, as where it was stopped before it kept its place. */
const readAgain = async (w: World) => {
  const state = State.of(plansOf(w));
  state.transact(null, (tx) => ({
    ok: true as const,
    value: runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = 'replies read'`),
  }));
  await w.settle();
};

export const Cases = casesObject({
  // canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  // canon:rmtktn — The consequences of a change are written before the record of the change
  "a reply marks once what changed since each option and phase was last compared, and the routes that come next":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const [first, second] = [await asked(w, "Was the pier leased twice?"), await asked(w, "Who signed the lease?")];
      const { plan } = await opens(w, { about: [breachOf(one), { question: first, infraction: false }] });
      const other = await opens(w, { project: DUES, about: [{ question: first, infraction: false }] });
      const [broken = "", suspected = ""] = plan.about.map(({ matter }) => matter);
      const dates = [{ date: null, says: words("The council meets"), basis: before(one.event) }];
      const { option: about } = await writes(w, plan.plan, option([broken], { dates }));
      await writes(w, plan.plan, option([suspected]));
      const { scenario } = await lays(w, plan.plan, [
        phase("ask", { checkpoint: checkpoint(0) }),
        phase("answered", { starts: { on: "judged", phase: "ask", met: true } }),
      ]);
      const action = await deeds.started(w, one, { kind: "bylaw_complaint" });
      const denied = await replied(w, action, { decided: DENIED });
      assert.deepEqual(await marks(w, plan.plan), [["next_routes", NEXT, denied]]);

      await deeds.judgedAnew(w, one, { publish: "compliant", vote: "noncompliant" });
      await moved(w, one.event, "2026-05-02");
      await w.done("ann", judgeCheckpoint, await judging(w, plan.plan, scenario, "ask", true));
      await w.settle();
      assert.equal((await marks(w, plan.plan)).length, 1);
      const reply = await replied(w, action);
      const all = [
        ["date_changed", about, reply],
        ["premise_changed", about, reply],
        ["next_routes", NEXT, denied],
        ["phase_opened", "answered", reply],
      ];
      assert.deepEqual(await marks(w, plan.plan), all);
      await deeds.breathe();
      w.clock.advance(1);
      const later = await opens(w, { title: "Who signed", about: [{ question: second, infraction: false }] });
      await replied(w, action);
      await readAgain(w);
      assert.deepEqual([await marks(w, plan.plan), await marks(w, later.plan.plan)], [all, []]);
      assert.deepEqual(await marks(w, other.plan.plan), []);

      const told = async (after: string | null, limit: number) =>
        repliesThatMarked(plansOf(w), await w.as("ann"), after, limit);
      const page = await told(null, 1);
      assert.deepEqual(
        page.items.map((its) => [its.plan, its.reply]),
        [[plan.plan, reply]],
      );
      const rest = await told(page.next, 5);
      assert.deepEqual([rest.items.map((its) => its.reply), rest.next], [[denied], null]);
      await deeds.takenBack(w, action, reply);
      assert.deepEqual(await marks(w, plan.plan), [["next_routes", NEXT, denied]]);
      assert.deepEqual((await told(null, 5)).items.length, 1);
      // A later reply's routes end those of the one before, which marked the plan all the same.
      const again = await replied(w, action, { decided: DENIED });
      assert.deepEqual(await marks(w, plan.plan), [["next_routes", NEXT, again]]);
      assert.deepEqual(
        (await told(null, 5)).items.flatMap((its) => (its.plan === plan.plan ? [its.reply] : [])),
        [again, denied],
      );
    },

  // canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
  "a reply reaches the plan its action came from first, then the others of its project and of those linked, or that share its matter":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const [first, second] = [await asked(w, "Was the pier leased twice?"), await asked(w, "Who signed the lease?")];
      const about = (question: string) => [{ question, infraction: false }];
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const mine = await opens(w, { about: about(first) });
      const theirs = await opens(w, { project: DUES, about: about(first) });
      const shares = await opens(w, { project: null, about: [breachOf(one)] });
      await opens(w, { project: null, about: about(second) });
      const [{ matter } = { matter: "" }] = plan.about;
      const to = { is: "office", office: one.office } as const;
      const { option: id } = await writes(w, plan.plan, option([matter], { to }));
      await decides(w, plan.plan, [id], "chosen");
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, id, to));
      const reached = (of: ActionId, project: Id<string> | null, linked: readonly Id<string>[] = []) =>
        plansReached(plansOf(w), { action: of, project, linked });
      assert.deepEqual(reached(action, TIPS), [plan.plan, mine.plan.plan]);
      assert.deepEqual(reached(action, TIPS, [DUES]), [plan.plan, theirs.plan.plan, mine.plan.plan]);
      // The determination it rests on has another in its place by now.
      const alone = await deeds.started(w, one, { project: null });
      await deeds.judgedAnew(w, one, { publish: "noncompliant" });
      assert.deepEqual(reached(alone, null), [shares.plan.plan]);
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:mqv3vn — What the team chose changes only by a member's act
  "a mark is given to who sees what it turned on, and settled by an act of who was shown it, a review or a new layout":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [breachOf(one), { question, infraction: false }] });
      const [hidden = "", open = ""] = plan.about.map(({ matter }) => matter);
      const event = await meeting(w, one.office, "2027-02-01");
      const dates = [{ date: null, says: words("The council meets"), basis: before(event) }];
      const { option: id } = await writes(w, plan.plan, option([hidden, open], { dates }));
      const layout = [
        phase("ask", { checkpoint: checkpoint(0) }),
        phase("then", { starts: { on: "judged", phase: "ask", met: true } }),
      ];
      const { scenario } = await lays(w, plan.plan, layout);
      const action = await deeds.started(w, one, { project: null });
      await deeds.judgedAnew(w, one, { vote: "noncompliant" });
      await moved(w, event, "2027-02-02");
      await w.done("ann", judgeCheckpoint, await judging(w, plan.plan, scenario, "ask", true));
      const reply = await replied(w, action);
      const [date, premise, opened] = [
        ["date_changed", id, reply],
        ["premise_changed", id, reply],
        ["phase_opened", "then", reply],
      ];
      assert.deepEqual(await marks(w, plan.plan), [date, premise, opened]);
      assert.deepEqual(
        [await marks(w, plan.plan, "cy"), (await read(w, plan.plan, id, "cy")).withheld],
        [[date, opened], true],
      );
      await decides(w, plan.plan, [id], "chosen", [], "cy");
      assert.deepEqual(await marks(w, plan.plan), [premise, opened]);
      const early = (await reads(w, plan.plan)).seen;
      await decides(w, plan.plan, [id], "chosen");
      await reviews(w, plan.plan, early);
      assert.deepEqual(await marks(w, plan.plan), [opened]);
      await reviews(w, plan.plan);
      assert.deepEqual(await marks(w, plan.plan), []);
      // Settled, it is still told which reply marked the plan.
      const told = async (who: Who) =>
        repliesThatMarked(plansOf(w), await w.as(who), null, 5).items.map((its) => its.reply);
      assert.deepEqual([await told("ann"), await told("cy")], [[reply], [reply]]);

      const judge = async (note: string, met: boolean) =>
        w.done("ann", judgeCheckpoint, await judging(w, plan.plan, scenario, "ask", met, note));
      const anew = async () => {
        await judge("Not after all.", false);
        await replied(w, action);
        await judge("They did.", true);
        const again = await replied(w, action);
        assert.deepEqual(await marks(w, plan.plan), [["phase_opened", "then", again]]);
      };
      await anew();
      await lays(w, plan.plan, layout, scenario);
      assert.deepEqual(await marks(w, plan.plan), []);
      await anew();
      const aside = { plan: plan.plan, scenario, aside: true, reason: words("Another way is open.") };
      await w.done("ann", setScenarioAside, aside);
      assert.deepEqual(await marks(w, plan.plan), []);

      // One that a member wasn't given stands, though they lay the scenario out again or set it aside.
      const waits = { on: "matter", matter: hidden, reaches: "acting" } as const;
      const { scenario: kept } = await lays(w, plan.plan, [phase("acted", { starts: waits })]);
      const to = { is: "office", office: one.office } as const;
      const { option: asks } = await writes(w, plan.plan, option([hidden], { to }));
      await decides(w, plan.plan, [asks], "chosen");
      await deeds.breathe();
      const { action: theirs } = await w.done("ann", startOption, await starting(w, plan.plan, asks, to));
      await deeds.recorded(w, theirs, "sent", "2026-12-01");
      const last = await replied(w, action);
      const acted = async (who: Who = "ann") => (await marks(w, plan.plan, who)).filter(([, of]) => of === "acted");
      const stands = [["phase_opened", "acted", last]];
      assert.deepEqual([await acted(), await acted("cy")], [stands, []]);
      await lays(w, plan.plan, [phase("acted", { starts: null })], kept, "cy");
      await w.done("cy", setScenarioAside, { ...aside, scenario: kept });
      assert.deepEqual(await acted(), stands);
      await lays(w, plan.plan, [phase("acted", { starts: waits })], kept);
      assert.deepEqual(await acted(), []);
    },

  // canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
  "a reply marks as opened a phase that waited on a stage of an escalation, and one that waited on a duty's first occurrence":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10");
      await lays(w, plan.plan, [
        phase("pressed", { starts: { on: "matter", matter, reaches: "documentation" } }),
        phase("no_answer", { starts: { on: "occurrence", obligation, occurrence: null, state: "overdue" } }),
      ]);
      const action = await deeds.started(w, one);
      await deeds.open(w, one.determination);
      const first = await replied(w, action);
      const pressed = ["phase_opened", "pressed", first];
      assert.deepEqual(await marks(w, plan.plan), [pressed]);
      w.clock.advance(25 * DAY);
      await w.settle();
      const second = await replied(w, action);
      assert.deepEqual(await marks(w, plan.plan), [pressed, ["phase_opened", "no_answer", second]]);
    },

  // canon:m3nb22 — A count is a disclosure
  "a phase that a duty opened is told as opened to nobody who may not see the request that set the duty running":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [breachOf(one), { question, infraction: false }] });
      const requests = { kind: "source", source: "requests_sent" };
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10", requests);
      await lays(w, plan.plan, [
        phase("no_answer", { starts: { on: "occurrence", obligation, occurrence: null, state: "overdue" } }),
      ]);
      const hidden = await deeds.started(w, one, { kind: "records_request" });
      const receipt = { at: on("2027-01-02"), how: "received", means: null, on: null, held: null } as never;
      await deeds.recorded(w, hidden, "sent", "2027-01-02", { receipt });
      const action = await deeds.started(w, one, { project: null });
      w.clock.advance(25 * DAY);
      await w.settle();
      const reply = await replied(w, action);
      assert.deepEqual(await marks(w, plan.plan), [["phase_opened", "no_answer", reply]]);
      assert.deepEqual(await marks(w, plan.plan, "cy"), []);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a phase that a duty opened is told as opened to who sees that change, though another of the same day is kept from them":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [breachOf(one), { question, infraction: false }] });
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10");
      const owed = (of: "overdue" | "met_late") =>
        ({ starts: { on: "occurrence", obligation, occurrence: null, state: of } }) as const;
      await lays(w, plan.plan, [phase("no_answer", owed("overdue")), phase("late", owed("met_late"))]);
      const action = await deeds.started(w, one, { project: null });
      w.clock.advance(25 * DAY);
      await w.settle();
      const window = { obligation, asOf: "2027-01-02T20:00:00Z", from: null, to: null };
      const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key ?? assert.fail("none");
      const { document } = await bring(w, "They answered on 11 January.", { limitedTo: [TIPS] });
      const passage = { document, extent: paragraph(0) };
      const read = { passage, kind: "received", value: on("2027-01-11"), method: "as printed" };
      const fact = await w.done("ann", askForDate, read);
      const event = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [one.office], within: null },
        attestation: { datedFact: fact.id, passage: null },
      } as never);
      await w.done("ann", matchOccurrence, {
        ...{ obligation, occurrence, reason: "They answered.", event: event.id, exception: null, payment: null },
      } as never);
      await w.settle();
      const reply = await replied(w, action);
      const [overdue, late] = ["no_answer", "late"].map((key) => ["phase_opened", key, reply]);
      assert.deepEqual(await marks(w, plan.plan), [overdue, late]);
      assert.deepEqual(await marks(w, plan.plan, "cy"), [overdue]);
    },

  // canon:xenz0n — One date gives one reminder
  "a reminder moves to the action's clock once its date stands there, by a date stated or as one that moved comes to be the same":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const event = await meeting(w, one.office, "2027-03-20");
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const to = { is: "office", office: one.office } as const;
      const window = (day: string) => ({ basis: "window", date: on(day) }) as const;
      const dates = [
        { date: null, says: words("We end it"), basis: window("2027-03-01") },
        { date: null, says: words("The council meets"), basis: before(event) },
      ];
      const made = await writes(w, plan.plan, option([matter], { dates, to }));
      const [end = "", meets = ""] = made.dates.map((its) => its.date);
      await decides(w, plan.plan, [made.option], "chosen");
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
      for (const [date, day] of [
        [end, "2027-02-20"],
        [meets, "2027-02-21"],
      ] as const)
        await w.done("bo", remindMeOfOption, { plan: plan.plan, option: made.option, date, on: day });
      const here = () =>
        State.of(plansOf(w))
          .rows(sql`SELECT date FROM ${REMINDER}`)
          .map(({ date }) => date);
      const there = async () => {
        const course = courseOf(datesOf(w), await w.as("bo"), action);
        return course.ok && course.value.dates.map(({ reminder }) => reminder);
      };
      for (const day of ["2027-03-01", "2027-03-12"]) {
        const answer = { says: words("It is over"), owedBy: "us", law: null, proposed: null } as const;
        const states = { ...answer, basis: window(day) };
        await w.done("ann", stateClock, { action, entry: null, states });
      }
      await deeds.breathe();
      await w.settle();
      assert.deepEqual([here(), await there()], [[meets], ["2027-02-20", null]]);
      await moved(w, event, "2027-03-19");
      await w.settle();
      assert.deepEqual(here(), [meets]);
      await deeds.breathe();
      await w.pass(DAY);
      assert.deepEqual([here(), await there()], [[], ["2027-02-20", "2027-02-21"]]);
      const read_ = await read(w, plan.plan, made.option, "bo");
      assert.deepEqual(
        read_.dates.map(({ reminder }) => reminder),
        ["2027-02-20", "2027-02-21"],
      );
    },

  // canon:j806g1 — A body's promise in a response, or a report's required responses, may be adopted by a member as duties
  "what was promised in replies is noted once a day, and told of the matters whose promises are all kept": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { about: [breachOf(one), { question, infraction: false }] });
    const [broken = "", suspected = ""] = plan.about.map(({ matter }) => matter);
    const none = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, delegation: null };
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "By the tenth.",
      fields: {
        ...{ ...none, reviews: null, focus: null, exceptions: [], observers: [], reported: [], modality: "duty" },
        ...{ obligor: one.office, matter: { document: one.document } },
        performance: { act: "answer us", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "They said so." },
        ...{ trigger: { kind: "date", date: on("2026-12-20") } },
        due: { basis: "window", date: on("2027-01-10") },
      },
    });
    const met = (matters: readonly string[] | null) =>
      planReader(plansOf(w)).met(plan.plan, matters as readonly Id<string>[] | null);
    const action = await started(w, plan.plan, [broken], one);
    const held = { document: one.document } as never;
    await replied(w, action, { held });
    assert.deepEqual([met(null), met([broken])], [null, null]);
    await deeds.breathe();
    await w.pass(DAY);
    assert.equal(met([broken]), null);

    const window = { obligation, asOf: "2026-12-23T20:00:00Z", from: null, to: null };
    const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key ?? assert.fail("none");
    const event = await meeting(w, one.office, "2026-12-22");
    await w.done("ann", matchOccurrence, {
      ...{ obligation, occurrence, reason: "They answered.", event: event, exception: null, payment: null },
    } as never);
    await deeds.breathe();
    await w.pass(DAY);
    const since = met([broken]);
    assert.ok(since !== null);
    // The other matter rests on no promise, and says nothing of either.
    assert.deepEqual([met(null), met([suspected])], [since, null]);
    await deeds.breathe();
    await w.pass(DAY);
    assert.equal(met(null), since);
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back marks nothing for a reply recorded before, and again what changes after": async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const event = await meeting(w, one.office, "2027-02-01");
    const { plan } = await opens(w, { about: [breachOf(one)] });
    const [{ matter } = { matter: "" }] = plan.about;
    const dates = [{ date: null, says: words("The council meets"), basis: before(event) }];
    const { option: id } = await writes(w, plan.plan, option([matter], { dates }));
    await lays(w, plan.plan, [phase("ask")]);
    const action = await deeds.started(w, one);
    await deeds.recorded(w, action, "received", "2026-12-01");
    await moved(w, event, "2027-02-02");
    // What never leaves with a copy, and what is made again.
    const held = State.of(plansOf(w));
    held.transact(null, (tx) => {
      for (const table of [KEPT, BASELINE, MATTER_KEY]) runIn(tx, sql`DELETE FROM ${table}`);
      return { ok: true as const, value: keep(tx, "secret", "another") };
    });
    const { rebuild } = plansRebuild(plansOf(w));
    for (let at = rebuild(null); at !== null; ) at = rebuild(at);
    await w.settle();
    assert.deepEqual(await marks(w, plan.plan), []);
    assert.equal(await w.refused("ann", openPlan, opening({ about: [breachOf(one)] })), "matter_planned");
    await moved(w, event, "2027-02-03");
    const reply = await replied(w, action);
    assert.deepEqual(await marks(w, plan.plan), [["date_changed", id, reply]]);
  },
});
