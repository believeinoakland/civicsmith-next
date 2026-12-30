// Scenarios: when a phase starts by each kind of start and how it goes back; checkpoints judged; a scenario laid out
// again, set aside and restored; what a member who sees less is told and keeps; and what the plan points out of itself.
import assert from "node:assert/strict";
import { recordFact } from "@civicsmith/substrate-money";
import { matchOccurrence, occurrencesOf, reviseObligation } from "@civicsmith/substrate-obligations";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import {
  judgeCheckpoint,
  layOutScenario,
  type OptionAsked,
  type PhaseAsked,
  type PhaseStart,
  PLANS_PACKAGE,
  type PlanCheck,
  type ScenarioShown,
  setScenarioAside,
  startOption,
} from "../../contract.ts";
import * as deeds from "./deeds.ts";
import {
  checkpoint,
  decides,
  judging,
  laying,
  lays,
  opens,
  option,
  phase,
  reads,
  scenarioRead,
  starting,
  words,
  world,
  writes,
} from "./world.ts";

const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });
/** Of each phase: whether it has started, and its day. */
const starts = ({ phases }: ScenarioShown) =>
  Object.fromEntries(phases.map(({ key, started, on: day }) => [key, started === true ? day : started]));
/** Of each phase that has one: its checkpoint's day, and how it was judged. */
const judged = ({ phases }: ScenarioShown) =>
  Object.fromEntries(
    phases.flatMap(({ key, checkpoint: of }) => (of === null ? [] : [[key, [of.day, of.judged?.met ?? null]]])),
  );
async function pass(w: World, days: number) {
  await deeds.breathe();
  w.clock.advance(days * DAY);
  await w.settle();
}
const aside = (plan: string, scenario: string, is: boolean) => ({
  ...{ plan, scenario, aside: is },
  reason: words("Another way is open."),
});
/** An option of a plan that the team has chosen. */
async function chosen(w: World, plan: string, serves: readonly string[], states: Partial<OptionAsked> = {}) {
  const made = await writes(w, plan, option(serves, states));
  await decides(w, plan, [made.option], "chosen");
  return made.option;
}
/** The plan's own action, started from an option already chosen. */
async function startedBy(w: World, plan: string, id: string, { office, determination }: deeds.Breach) {
  const says = { rests: [{ on: { determination }, as: "rests_on" }], replyOwed: true } as const;
  await deeds.breathe();
  return (await w.done("ann", startOption, await starting(w, plan, id, { is: "office", office }, says))).action;
}

export const Cases = casesObject({
  // canon:ztvdcy — Scenario
  // canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
  // canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
  "a phase starts with its scenario, by a judgment or after another is over, and a judgment counts while its phase asks the same":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { about: [{ question, infraction: false }] });
      const [{ matter } = { matter: "" }] = plan.about;
      const [write, press] = [await chosen(w, plan.plan, [matter]), await chosen(w, plan.plan, [matter])];
      const layout = (condition = "The office answered us.", holds = [press]): readonly PhaseAsked[] => [
        phase("last", { starts: { on: "after", phase: "still" } }),
        phase("ask", { options: [write], checkpoint: checkpoint(10, condition) }),
        phase("answered", { options: holds, starts: { on: "judged", phase: "ask", met: true } }),
        phase("silent", { starts: { on: "judged", phase: "ask", met: false } }),
        phase("still", { starts: { on: "after", phase: "answered" } }),
        phase("either", { starts: { on: "after", phase: "ask" } }),
      ];
      const { scenario } = await lays(w, plan.plan, layout());
      const read = () => scenarioRead(w, plan.plan, scenario);
      const none = { last: false, answered: false, silent: false, still: false, either: false };
      assert.deepEqual(starts(await read()), { ...none, ask: "2026-12-22" });
      assert.deepEqual(judged(await read()), { ask: ["2027-01-01", null] });
      const judge = async (key: string, met: boolean, note: string | null = null) =>
        w.done("bo", judgeCheckpoint, await judging(w, plan.plan, scenario, key, met, note, "bo"));
      const refusal = async (key: string, note: string | null = null) =>
        w.refused("bo", judgeCheckpoint, await judging(w, plan.plan, scenario, key, true, note, "bo"));
      await pass(w, 9);
      assert.equal(await refusal("ask"), "checkpoint_not_due");
      assert.equal(await refusal("answered"), "checkpoint_unknown");
      await pass(w, 1);
      const early = await judging(w, plan.plan, scenario, "ask", true);
      await judge("ask", false);
      assert.deepEqual(starts(await read()), {
        ...none,
        ask: "2026-12-22",
        silent: "2027-01-01",
        either: "2027-01-01",
      });
      assert.equal(await w.refused("ann", judgeCheckpoint, early), "plan_moved");
      await pass(w, 1);
      assert.equal(await refusal("ask"), "reason_missing");
      const drafted = { words: "They answered.", drafted: { is: "assistant" } } as never;
      const byMachine = { ...(await judging(w, plan.plan, scenario, "ask", true)), note: drafted };
      assert.equal(await w.refused("ann", judgeCheckpoint, byMachine), "arguments_malformed");
      await judge("ask", true, "Their letter was at the gate.");
      const [, { checkpoint: ask } = { checkpoint: null }] = (await read()).phases;
      assert.deepEqual([ask?.judged?.by, ask?.judged?.note?.words], ["bo", "Their letter was at the gate."]);
      const answered = { ...none, ask: "2026-12-22", answered: "2027-01-02", either: "2027-01-02" };
      assert.deepEqual(starts(await read()), answered);

      // One with no checkpoint is over with the last of its options; one that holds nothing, as it starts.
      await pass(w, 1);
      await decides(w, plan.plan, [press], "declined");
      const over = { ...answered, still: "2027-01-03", last: "2027-01-03" };
      assert.deepEqual(starts(await read()), over);
      await pass(w, 1);
      await decides(w, plan.plan, [press], "chosen");
      assert.deepEqual(starts(await read()), over);

      // In the same words, though spaced otherwise, a judgment goes on, and what has started stays so.
      const spaced = await lays(w, plan.plan, layout("The office  answered us.", [press, write]), scenario);
      assert.deepEqual([starts(spaced), judged(spaced)], [over, { ask: ["2027-01-01", true] }]);
      const other = await lays(w, plan.plan, layout("The office answered us in full."), scenario);
      assert.deepEqual(starts(other), { ...none, ask: "2026-12-22" });
      assert.deepEqual(judged(other), { ask: ["2027-01-01", null] });
      await judge("ask", true);
      assert.deepEqual((await read()).phases[2]?.on, "2027-01-04");

      const set = await w.done("bo", setScenarioAside, aside(plan.plan, scenario, true));
      assert.deepEqual([set.scenario.aside?.by, judged(set.scenario)], ["bo", { ask: [null, null] }]);
      assert.equal(set.scenario.phases.find(({ key }) => key === "ask")?.checkpoint?.afterDays, 10);
      assert.equal(await refusal("ask", "Again."), "checkpoint_not_due");
      assert.equal(await w.refused("bo", setScenarioAside, aside(plan.plan, scenario, true)), "aside_not_so");
      const back = await w.done("ann", setScenarioAside, aside(plan.plan, scenario, false));
      assert.deepEqual([back.scenario.aside, judged(back.scenario)], [null, { ask: ["2027-01-01", true] }]);
    },

  // canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
  // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
  // canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
  "a phase that waits on a matter or a duty stays started though either moves on, and goes back where the entry is taken back":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10");
      const window = { obligation, asOf: "2027-01-02T20:00:00Z", from: null, to: null };
      const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key ?? assert.fail("none");
      const to = { is: "office", office: one.office } as const;
      const cites = { document: one.document, extent: paragraph(0) };
      const promised = { basis: "commitment", date: on("2027-01-08"), cites };
      const id = await chosen(w, plan.plan, [matter], {
        to,
        dates: [{ date: null, says: words("They promised it"), basis: promised }],
      });
      const reaches = (stage: Extract<PhaseStart, { on: "matter" }>["reaches"]) =>
        ({ on: "matter", matter, reaches: stage }) as const;
      const owed = (of: "overdue" | "met_late", which: string | null = null) =>
        ({ on: "occurrence", obligation, occurrence: which, state: of }) as const;
      const { scenario } = await lays(w, plan.plan, [
        phase("begun", { starts: reaches("documentation") }),
        phase("stopped", { starts: reaches("stopped") }),
        phase("acting", { starts: reaches("acting") }),
        phase("no_answer", { options: [id], starts: owed("overdue") }),
        phase("late", { starts: owed("met_late", occurrence) }),
        phase("next", { starts: { on: "after", phase: "acting" } }),
      ]);
      const now = async () => starts(await scenarioRead(w, plan.plan, scenario));
      const none = { begun: false, stopped: false, acting: false, no_answer: false, late: false, next: false };
      assert.deepEqual(await now(), none);
      const checks = async () => (await reads(w, plan.plan)).checks.map(({ check, stands }) => [check, stands]);
      // The day they promised falls before their silence could be told.
      const unanswered = ["no_answer_to_hostility", "holds"];
      assert.deepEqual(await checks(), [["date_before_phase", "holds"], unanswered]);

      await pass(w, 1);
      let pressing = await deeds.open(w, one.determination);
      await pass(w, 1);
      pressing = await deeds.changed(w, pressing, "stop");
      const action = await deeds.started(w, one);
      await deeds.recorded(w, action, "sent", "2026-12-24");
      await pass(w, 1);
      await deeds.changed(w, pressing, "reopen");
      const pressed = { ...none, begun: "2026-12-23", stopped: "2026-12-24" };
      assert.deepEqual(await now(), pressed);

      // Under the plan's own action, though what was sent is taken back.
      const own = await startedBy(w, plan.plan, id, one);
      const letter = await deeds.recorded(w, own, "sent", "2026-12-25");
      assert.deepEqual(await now(), { ...pressed, acting: "2026-12-25", next: "2026-12-25" });
      await deeds.takenBack(w, own, letter);
      assert.deepEqual(await now(), pressed);

      await pass(w, 17);
      const overdue = { ...pressed, no_answer: "2027-01-11" };
      assert.deepEqual(await now(), overdue);
      assert.deepEqual(await checks(), [["date_passed", "holds"], unanswered]);
      await pass(w, 1);
      const event = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [one.office], within: null },
        attestation: { testimony: { basis: "I had their letter.", date: on("2027-01-11") } },
      } as never);
      await w.done("ann", matchOccurrence, {
        ...{ obligation, occurrence, reason: "They answered.", event: event.id, exception: null, payment: null },
      } as never);
      await pass(w, 0);
      assert.deepEqual(await now(), { ...overdue, late: "2027-01-12" });

      // The duty written again gives that occurrence no more, and what was recorded of it stands, for the consumer too.
      const trigger = { kind: "date", date: on("2027-01-03") };
      await w.done("ann", reviseObligation, { obligation, changes: { trigger }, reason: "It ran from the third." });
      await deeds.recorded(w, action, "received", "2027-01-12");
      await pass(w, 0);
      assert.equal((await now()).late, "2027-01-12");
      const opened = (await reads(w, plan.plan)).marks.flatMap((one) => ("phase" in one ? [String(one.phase)] : []));
      assert.ok(opened.includes("late"));
    },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "a phase that waits for what its duty owes no more starts by nothing, and says that the source ended, and on what day":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const phases = async (until: string) => {
        const waits = await deeds.underRule(w, one.office, until, "2026-05-20", "2026-07-01");
        const starts = { on: "occurrence", ...waits, state: "undetermined" } as const;
        // No first one is set running from now on.
        const first = phase("first", { starts: { ...starts, occurrence: null } });
        const { scenario } = await lays(w, plan.plan, [phase("wait", { starts }), first]);
        const read = (await scenarioRead(w, plan.plan, scenario)).phases;
        return read.flatMap(({ started, sourceEnded }) => [started, sourceEnded]);
      };
      const ends = (lastDay: string) => ({ lastDay, exact: true });
      assert.deepEqual(await phases("2026-06-30"), [false, ends("2026-06-30"), false, ends("2026-06-30")]);
      assert.deepEqual(await phases("2026-07-01"), [false, null, false, ends("2026-07-01")]);
      assert.deepEqual(await phases("2027-06-30"), [false, null, false, null]);

      // Of a duty that rests on a provision, that provision alone is told to have ended, on the page and to whoever answers.
      const { norm, obligation } = await deeds.underPortion(w, one.office, "3", "2026-10-01", "2026-11-01");
      const starts = { on: "occurrence", obligation, occurrence: null, state: "undetermined" } as const;
      const { scenario } = await lays(w, plan.plan, [phase("first", { starts })]);
      const [read] = (await scenarioRead(w, plan.plan, scenario)).phases;
      assert.deepEqual([read?.started, read?.sourceEnded], [false, ends("2026-09-30")]);
      const items = await w.items("ann", PLANS_PACKAGE);
      const its = items.flatMap(({ summary, basis }) => (basis.rests.some(({ id }) => id === norm) ? [summary] : []));
      const values = { source: "Harbour Ordinance 9", portion: "3", day: "2026-09-30", phases: 1 };
      assert.deepEqual(its, [{ code: "portion_ended", values }]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "a member who sees less of what phases wait on is told it is undetermined, and lays them out again without loss":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [breachOf(one), { question, infraction: false }] });
      const [hidden = "", open = ""] = plan.about.map(({ matter }) => matter);
      const waits = { on: "matter", matter: hidden, reaches: "acting" } as const;
      const shown = { on: "matter", matter: open, reaches: "acting" } as const;
      const later = phase("later", { starts: { on: "after", phase: "hidden" } });
      const layout = [phase("hidden", { starts: waits }), later, phase("open", { starts: shown })];
      const { scenario } = await lays(w, plan.plan, layout);
      const less = await scenarioRead(w, plan.plan, scenario, "cy");
      assert.deepEqual(
        [less.phases.map((its) => its.starts), starts(less), less.withheld],
        [
          [null, { on: "after", phase: "hidden" }, shown],
          { hidden: "undetermined", later: "undetermined", open: false },
          true,
        ],
      );
      const again = [phase("hidden", { starts: null, name: words("Ask") }), later, phase("open", { starts: shown })];
      const after = await lays(w, plan.plan, again, scenario, "cy");
      assert.deepEqual([after.by, after.phases[0]?.starts], ["cy", null]);
      const whole = await scenarioRead(w, plan.plan, scenario);
      assert.deepEqual(
        [whole.phases[0]?.starts, whole.phases[0]?.name.words, starts(whole).hidden, whole.withheld],
        [waits, "Ask", false, false],
      );
      const refusal = async (phases: readonly PhaseAsked[], who: Who = "cy") => {
        const answer = await w.ask(who, layOutScenario, await laying(w, plan.plan, phases, scenario, who));
        return answer.ok
          ? "laid out"
          : [answer.code, answer.items ?? [], answer.facts?.map(({ code, value }) => code ?? value)];
      };
      const named = [phase("open", { starts: waits })];
      assert.deepEqual(await refusal(named), ["matter_unknown", [hidden], ["open"]]);
      // What they were shown isn't left out.
      assert.deepEqual(await refusal([phase("open", { starts: null })]), ["phase_malformed", [], ["open", "starts"]]);
      assert.deepEqual(await refusal([phase("hidden", { starts: null })], "ann"), [
        ...["phase_malformed", [], ["hidden", "starts"]],
      ]);
    },

  // canon:m3nb22 — A count is a disclosure
  "a phase started by a cure that a member may not see is one that hasn't started to them, and nothing tells of its judgment":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w, DUES);
      const { plan } = await opens(w, { project: DUES, about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const { scenario } = await lays(w, plan.plan, [
        phase("fixed", { starts: { on: "matter", matter, reaches: "fixed" }, checkpoint: checkpoint(0) }),
        phase("thank", { starts: { on: "judged", phase: "fixed", met: true } }),
      ]);
      const { seen } = await reads(w, plan.plan, "cy");
      await deeds.cured(w, one.determination, one.norm, await deeds.laterAct(w, one, TIPS));
      await w.done("ann", judgeCheckpoint, await judging(w, plan.plan, scenario, "fixed", true));
      assert.deepEqual(starts(await scenarioRead(w, plan.plan, scenario)), {
        fixed: "2026-12-22",
        thank: "2026-12-22",
      });
      const less = await reads(w, plan.plan, "cy");
      const [its] = less.scenarios;
      assert.ok(its);
      assert.deepEqual(
        [starts(its), judged(its), its.withheld, less.seen === seen],
        [{ fixed: false, thank: false }, { fixed: [null, null] }, false, true],
      );
      const early = await judging(w, plan.plan, scenario, "fixed", true, null, "cy");
      assert.equal(await w.refused("cy", judgeCheckpoint, early), "checkpoint_not_due");
    },

  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a phase that waits for a duty's first occurrence isn't started by one of which it isn't known whether its amount sets it running":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const { document } = await bring(w, "Awards over $50,000 are read by the board.");
      const unnamed = { stated: false } as const;
      const { fact: limit } = await w.done("ann", recordFact, {
        ...{ figure: "$50,000", kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
        ...{ basis: "budgetary", period: { period: on("2026-12-01"), fiscal: null }, debtPart: null },
        ...{ payer: unnamed, payee: unnamed, balanceClass: null, buys: null, concerns: [] },
        ...{ source: { passage: { document, extent: paragraph(0) } }, method: "typed", inquiry: null },
      } as never);
      const of = { kind: null, phase: null, stage: null };
      const onlyWhere = { from: { limit, including: false }, upTo: null, of };
      const trigger = { kind: "event", eventKind: "award", entity: one.office, onlyWhere };
      const obligation = await deeds.duty(w, one.office, "2026-12-21", "2027-01-10", trigger);
      const starts = { on: "occurrence", obligation, occurrence: null, state: "undetermined" } as const;
      const { scenario } = await lays(w, plan.plan, [phase("first", { starts })]);
      await w.done("ann", holdEvent, {
        ...{ kind: "award", status: "scheduled", where: null, concerns: [one.office], within: null },
        attestation: { testimony: { basis: "I was there.", date: on("2026-12-22") } },
      } as never);
      await pass(w, 2);
      const [read] = (await scenarioRead(w, plan.plan, scenario)).phases;
      assert.equal(read?.started, "undetermined");
    },

  // canon:h850gk — A plan holds any number of scenarios, and one set aside is kept and may be restored
  "a scenario that can't be laid out is refused with the phase and what is wrong of it, and an option may stay where it stands":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const [stays, open] = [await chosen(w, plan.plan, [matter]), await writes(w, plan.plan, option([matter]))];
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10");
      const refusal = async (phases: readonly unknown[], again: string | null = null) => {
        const args = await laying(w, plan.plan, phases as readonly PhaseAsked[], again);
        const answer = await w.ask("ann", layOutScenario, args);
        return answer.ok ? "laid out" : [answer.code, ...(answer.facts ?? []).map(({ code, value }) => code ?? value)];
      };
      const after = (key: string): PhaseStart => ({ on: "after", phase: key });
      const owed = (of: string, which: string | null = null) =>
        ({ on: "occurrence", obligation: of, occurrence: which, state: "met" }) as const;
      const ask = phase("ask");
      assert.deepEqual(await refusal([{ ...ask, starts: { on: "whenever" } }]), ["phase_malformed", "ask", "starts"]);
      assert.deepEqual(await refusal([{ ...ask, costs: 5 }]), ["phase_malformed", "ask", "costs"]);
      assert.deepEqual(await refusal([ask, ask]), ["phase_malformed", "ask", "key"]);
      assert.deepEqual(await refusal([{ ...ask, starts: after("none") }]), ["phase_malformed", "ask", "starts"]);
      const unjudged = phase("then", { starts: { on: "judged", phase: "ask", met: true } });
      assert.deepEqual(await refusal([ask, unjudged]), ["phase_malformed", "then", "starts"]);
      const round = [phase("a", { starts: after("b") }), phase("b", { starts: after("a") })];
      assert.deepEqual(await refusal(round), ["phase_malformed", "a", "starts"]);
      assert.deepEqual(await refusal([{ ...ask, checkpoint: checkpoint(3651) }]), [
        ...["too_many", "after_days", 3651, 3650, "ask"],
      ]);
      const many = Array.from({ length: 51 }, (_, n) => phase(String(n)));
      assert.deepEqual(await refusal(many), ["too_many", "phases", 51, 50]);
      assert.deepEqual(await refusal([{ ...ask, starts: owed("DUT-2026-zzzzzzzzzzzzzzzz") }]), [
        ...["obligation_unknown", "ask"],
      ]);
      const key = `OCC-${"0".repeat(32)}`;
      assert.deepEqual(await refusal([{ ...ask, starts: owed(obligation, key) }]), ["occurrence_unknown", "ask", key]);
      // Of a duty whose source can't be read it can't be said that it is none of its own.
      const unread = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10", {
        kind: "source",
        source: "never_filled",
      });
      assert.deepEqual(await refusal([{ ...ask, starts: owed(unread, key) }]), ["occurrence_unread", "ask", key]);
      assert.deepEqual(await refusal([{ ...ask, options: [open.option] }]), ["phase_option_not_chosen", "ask"]);
      assert.deepEqual(await refusal([ask], "SCEN-2026-zzzzzzzzzzzzzzzz"), ["scenario_unknown"]);

      const { scenario } = await lays(w, plan.plan, [{ ...ask, options: [stays] }, phase("other")]);
      await decides(w, plan.plan, [stays], "done");
      const laid = await lays(w, plan.plan, [{ ...ask, options: [stays] }, phase("other")], scenario);
      assert.deepEqual(laid.phases[0]?.options, [stays]);
      const moved = [ask, phase("other", { options: [stays] })];
      assert.deepEqual(await refusal(moved, scenario), ["phase_option_not_chosen", "other"]);
    },

  // canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
  // canon:dj0mga — Every plan is checked for a branch that answers a hostile response
  // canon:ewyefm — The gate is at the outward act, and a plan's premises not yet established are shown as hunch debt
  "a plan points out what of its options and scenarios can't go as laid out, and says what can't be told": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [breachOf(one), { question, infraction: false }] });
    const [broken = "", suspected = ""] = plan.about.map(({ matter }) => matter);
    const to = { is: "office", office: one.office } as const;
    const checks = async (who: Who = "ann") => {
      const { checks: all } = await reads(w, plan.plan, who);
      const of = (check: PlanCheck) =>
        "option" in check ? check.option : "phase" in check ? check.phase : check.scenario;
      return new Set(all.map((check) => `${check.check} ${of(check)} ${check.stands}`));
    };
    const outward = await chosen(w, plan.plan, [suspected], { to });
    const both = await chosen(w, plan.plan, [broken, suspected], { to });
    const required = await deeds.ruled(w, one.office, {});
    const lobbies = { restores: required };
    const window = { basis: "window", date: on("2026-01-01") };
    const team = [{ date: null, says: words("We look at it"), basis: window }];
    const lobbying = await chosen(w, plan.plan, [broken], { lobbies, dates: team });
    const { scenario } = await lays(w, plan.plan, [
      phase("ask", { options: [outward], checkpoint: checkpoint(1) }),
      phase("yes", { starts: { on: "judged", phase: "ask", met: true } }),
    ]);
    const nowhere = "judgment_leads_nowhere ask holds";
    const unready = `no_answer_to_hostility ${scenario} holds`;
    assert.deepEqual(await checks(), new Set([`outward_on_suspected ${outward} holds`, nowhere, unready]));
    // To who sees less, another of its matters might be more than suspected.
    assert.deepEqual(
      await checks("cy"),
      new Set([
        ...[`outward_on_suspected ${outward} undetermined`, `outward_on_suspected ${both} undetermined`],
        ...[`matters_not_live ${lobbying} undetermined`, nowhere, unready],
      ]),
    );

    await deeds.judgedAnew(w, one, { vote: "noncompliant" });
    await deeds.ruled(w, one.office, { from: "2026-06-01", supersedes: required });
    await lays(
      w,
      plan.plan,
      [
        phase("ask", { options: [outward], checkpoint: checkpoint(1) }),
        phase("next", { starts: { on: "after", phase: "ask" }, answersHostile: true }),
      ],
      scenario,
    );
    assert.deepEqual(
      await checks(),
      new Set([
        ...[`outward_on_suspected ${outward} holds`, `matters_not_live ${lobbying} holds`],
        `restores_superseded ${lobbying} holds`,
      ]),
    );
    await decides(w, plan.plan, [outward, lobbying], "declined");
    assert.deepEqual(await checks(), new Set());

    // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
    // It is 22 December, and that hour was the evening of the 21st here.
    const cites = { document: one.document, extent: paragraph(0) };
    const date = { value: "2026-12-22T03:00:00", precision: "second", zone: "UTC" };
    const promised = { basis: "commitment", date, cites };
    const dates = [{ date: null, says: words("They answer"), basis: promised }];
    const { option: late } = await writes(w, plan.plan, option([broken], { dates }));
    assert.ok((await checks()).has(`date_passed ${late} holds`));
  },
});
