// Keeping a plan going and reading it: its notes and its history, the lists, where it stands and the copy kept as it
// closes, each as a member who sees less of it reads it too; and the walk of every table of states.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { stateClock } from "@civicsmith/slice-action-dates";
import { endCure } from "@civicsmith/slice-breach-effects";
import { placeHold, releaseLitigationHold } from "@civicsmith/slice-litigation-holds";
import { linkWatch, unlinkWatch } from "@civicsmith/slice-watches";
import { declareObligation, occurrencesOf } from "@civicsmith/substrate-obligations";
import { recordLine } from "@civicsmith/substrate-organisations";
import { askForDate, attest, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DAY, DUES, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import {
  changePlan,
  closePlan,
  commentOnPlan,
  decideOptions,
  expungeFromPlan,
  judgeCheckpoint,
  type PlanChange,
  type PlanShown,
  planHistory,
  planNotes,
  plans,
  planWhole,
  prepareOption,
  readActionPlan,
  saveReport,
  setScenarioAside,
  startOption,
  type WhereItStands,
  whereItStands,
} from "../../contract.ts";
import { MATTER_MOVES, OPTION_MOVES, PLAN_MOVES, PREPARATION_STANDS, SCENARIO_MOVES } from "../../src/state.ts";
import * as deeds from "./deeds.ts";
import {
  checkpoint,
  decides,
  judging,
  lays,
  opens,
  option,
  phase,
  plansOf,
  reads,
  reviews,
  started,
  starting,
  words,
  world,
  writes,
} from "./world.ts";

const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });
const suspecting = (question: string) => ({ question, infraction: false });
const WHY = words("So we decided.");
const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
const window_ = (day: string) => ({ basis: "window", date: on(day) }) as const;
const firstMatter = ({ about }: PlanShown): string => about[0]?.matter ?? assert.fail("a plan with no matter");
const secondMatter = ({ about }: PlanShown): string => about[1]?.matter ?? assert.fail("a plan with one matter");

async function changes(w: World, plan: string, change: PlanChange, who: Who = "ann") {
  await deeds.breathe();
  const { seen } = await reads(w, plan, who);
  return w.ask(who, changePlan, { plan, seen, change, reason: WHY });
}
const closing = async (w: World, plan: string, who: Who = "ann") => ({
  ...{ plan, seen: (await reads(w, plan, who)).seen, reason: words("The office answered.") },
  differently: words("Ask sooner."),
});
async function closes(w: World, plan: string, who: Who = "ann"): Promise<PlanShown> {
  await deeds.breathe();
  return (await w.done(who, closePlan, await closing(w, plan, who))).plan;
}
const stands = async (w: World, plan: string, who: Who = "ann") => w.done(who, whereItStands, { plan });
const copy = async (w: World, plan: string, who: Who = "ann"): Promise<WhereItStands> =>
  (await reads(w, plan, who)).closing ?? assert.fail("no copy is kept");
const wordsOf = ({ matters }: WhereItStands) => matters.map((one) => one.stands);
/** A walk by which each of some states is come to from each, itself too. */
const everyMove = <T>(all: readonly T[]): readonly T[] =>
  all.flatMap((from, n) => [from, from, ...all.slice(n + 1).flatMap((to) => [to, from])]);
/** What was done to a plan, as a member is told it. */
const history = async (w: World, plan: string, who: Who = "ann", decisions = false, after: string | null = null) =>
  w.done(who, planHistory, { plan, decisions, after, limit: 200 });

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "what went with a letter of an option's date, of who holds an office and of a duty waited on is told once to who sees the letter":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { about: [suspecting(question)] });
      const [office, clerk] = [await entity(w, "office", "Harbour Master"), await entity(w, "person", "Sam Roe")];
      const read = async (says: string, day: string | null = null) => {
        const passage = { document: (await bring(w, says, { limitedTo: [TIPS] })).document, extent: paragraph(0) };
        if (day === null) return { passage, by: null };
        const fact = { passage, kind: "meeting", value: on(day), method: "typed" };
        const { id: datedFact } = await w.done("ann", askForDate, fact as never);
        return { passage, by: { datedFact, passage } };
      };
      const held = async (kind: string, attestation: unknown, concerns: readonly string[] = []) =>
        w.done("ann", holdEvent, {
          kind,
          status: "scheduled",
          where: null,
          concerns,
          within: null,
          attestation,
        } as never);
      // The day of the board's meeting, which a member said first; the office's holder; and what set the duty running.
      const [dated, line, came] = [
        await read("The board meets on the 29th.", "2026-12-29"),
        await read("Sam Roe took the office over."),
        await read("They wrote to the office on the 21st.", "2026-12-21"),
      ];
      const { id: meeting } = await held("meeting", {
        testimony: { basis: "The clerk said so.", date: on("2026-12-26") },
      });
      await w.done("ann", attest, { event: meeting, attestation: dated.by } as never);
      await w.done("ann", recordLine, {
        ...{ kind: "holds", from: clerk, to: office, role: null, capacity: "appointed", title: null },
        valid: { valid: { from: "2026-03-01", to: "2030-01-01", precision: "day", zone: "America/Los_Angeles" } },
        basis: { passage: line.passage },
      } as never);
      await held("communication", came.by, [office]);
      const trigger = { kind: "event", eventKind: "communication", entity: office };
      const obligation = await deeds.duty(w, office, "2026-12-21", "2027-01-10", trigger);
      const window = { obligation, asOf: "2026-12-22T20:00:00Z", from: null, to: null };
      const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key ?? assert.fail("none came");
      const precedes = { basis: "dependency", precedes: meeting, lead: 1, why: "We write before it." } as const;
      const dates = [{ date: null, says: words("We write"), basis: precedes }];
      await writes(w, plan.plan, option([firstMatter(plan)], { dates, to: { is: "office", office } }));
      const waits = (named: string | null) => [
        phase("late", { starts: { on: "occurrence", obligation, occurrence: named, state: "overdue" } }),
      ];
      const { scenario } = await lays(w, plan.plan, waits(occurrence));
      const { opened, tells } = aboveOf(w);
      opened.set(TIPS, "team");
      const removed = async (who: Who = "ann") => (await reads(w, plan.plan, who)).removed;
      const sorted = (...notes: readonly PlanShown["removed"][number][]) =>
        notes.toSorted((one, other) => (one.document < other.document ? -1 : 1));
      assert.deepEqual(await removed(), []);
      const first = await passageGone(w, dated.passage.document);
      assert.deepEqual(await removed(), [first]);
      const second = await passageGone(w, line.passage.document);
      assert.deepEqual(await removed(), sorted(first, second));
      const third = await passageGone(w, came.passage.document);
      const all = sorted(first, second, third);
      assert.deepEqual(await removed(), all);
      await lays(w, plan.plan, waits(null), scenario);
      assert.deepEqual(await removed(), all);

      assert.deepEqual(await removed("cy"), []);
      await w.done("ann", openToTeam, { documents: [first.document], reason: "It may be seen." });
      assert.deepEqual(await removed("cy"), [first]);
      tells.add(first.document);
      assert.deepEqual(await removed("cy"), []);
    },

  // canon:06k47v — A closed plan keeps its reason, a frozen closing summary and an optional note
  // canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
  // canon:q97db6 — Endings: harm addressed part by part, an outcome on the docket, and what the team would do differently
  "a plan closes with a copy of where it stood, which nothing moves later and each member reads as they may": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [breachOf(one), suspecting(question)] });
    const [broken, suspected] = [firstMatter(plan), secondMatter(plan)];
    const action = await started(w, plan.plan, [broken], one);
    const stated = async (day: string) => {
      await deeds.breathe();
      const answer = { says: words("An answer"), owedBy: "them", law: null, proposed: null } as const;
      const states = { ...answer, basis: window_(day) };
      return (await w.done("ann", stateClock, { action, entry: null, states })).clock.clock;
    };
    const [late, early] = [await stated("2027-02-01"), await stated("2027-01-10")];
    const letter = await deeds.recorded(w, action, "sent", "2026-12-01");
    const { option: no } = await writes(w, plan.plan, option([suspected]));
    await decides(w, plan.plan, [no], "declined");
    const { scenario } = await lays(w, plan.plan, [
      phase("ask", { checkpoint: checkpoint(3) }),
      phase("sent", { starts: { on: "matter", matter: broken, reaches: "acting" }, checkpoint: checkpoint(5) }),
      phase("then", { starts: { on: "judged", phase: "ask", met: true }, checkpoint: checkpoint(1) }),
    ]);
    const { scenario: other } = await lays(w, plan.plan, [phase("ask")]);
    await deeds.breathe();
    const asideArgs = { plan: plan.plan, scenario: other, aside: true, reason: WHY };
    await w.done("ann", setScenarioAside, asideArgs);
    const pressing = await deeds.open(w, one.determination);
    await deeds.breathe();
    const { hold } = await w.done("ann", placeHold, {
      ...{ on: { action }, why: WHY, from: null },
      ...{ dispute: WHY, tell: [] },
    });
    const none = { obligee: null, actingFor: null, commitsTo: null, enforcer: null, matter: null, delegation: null };
    const { obligation } = await w.done("ann", declareObligation, {
      clause: "By the tenth.",
      fields: {
        ...{ ...none, reviews: null, focus: null, exceptions: [], observers: [], reported: [], modality: "duty" },
        obligor: one.office,
        performance: { act: "answer us", moneyFacts: [], reaches: [] },
        source: { kind: "dependency", why: "They said so." },
        ...{ trigger: { kind: "date", date: on("2026-12-20") }, due: window_("2027-01-10") },
      },
    } as never);
    const watch = { of: "duty", id: obligation } as const;
    const { link } = await w.done("ann", linkWatch, { plan: plan.plan, matters: null, watch });

    const now = await stands(w, plan.plan);
    const day = (key: string, at: string | null) => ({ scenario, phase: key, day: at });
    assert.deepEqual(
      {
        ...now,
        asOf: null,
        waits: now.waits.map(({ clock, basis, due }) => [clock, basis?.basis, due !== null && "due" in due]),
      },
      {
        asOf: null,
        matters: [
          { matter: broken, stands: "acting" },
          { matter: suspected, stands: "nothing_yet" },
        ],
        waits: [
          [early, "window", true],
          [late, "window", true],
        ],
        checkpoints: [day("ask", "2026-12-25"), day("sent", "2026-12-27"), day("then", null)],
        holds: [hold.hold],
        declined: [no],
        aside: [other],
        escalations: [{ escalation: pressing.escalation, stage: "documentation", state: "open", ended: null }],
        watches: [{ link: link.link, until: null }],
        withheld: false,
      },
    );
    // Cy sees neither the determination nor what came of it.
    const less = {
      matters: [{ matter: suspected, stands: "nothing_yet" }],
      ...{ holds: [hold.hold], declined: [no], aside: [other], escalations: [], withheld: true },
    };
    const kept = ({ matters, holds, declined, aside, escalations, withheld }: WhereItStands) => ({
      ...{ matters, holds, declined, aside, escalations, withheld },
    });
    assert.deepEqual(kept(await stands(w, plan.plan, "cy")), less);

    const stale = await closing(w, plan.plan);
    await decides(w, plan.plan, [no], "declined");
    assert.equal(await w.refused("ann", closePlan, stale), "plan_moved");
    const closed = await closes(w, plan.plan);
    assert.deepEqual(
      [closed.state, closed.closed?.why.words, closed.closed?.differently?.words, closed.checks],
      ["closed", "The office answered.", "Ask sooner.", []],
    );
    assert.deepEqual({ ...closed.closing, asOf: null }, { ...now, asOf: null });

    // Everything goes on, and the copy stays.
    await deeds.takenBack(w, action, letter);
    await deeds.changed(w, pressing, "stop");
    await w.done("ann", releaseLitigationHold, { hold: hold.hold, why: WHY });
    await w.done("ann", unlinkWatch, { link: link.link });
    await deeds.breathe();
    assert.deepEqual({ ...(await copy(w, plan.plan)), asOf: null }, { ...now, asOf: null });
    assert.deepEqual(wordsOf(await stands(w, plan.plan)), ["stopped", "nothing_yet"]);
    assert.deepEqual(kept(await copy(w, plan.plan, "cy")), less);
    assert.deepEqual((await copy(w, plan.plan, "cy")).checkpoints, [
      day("ask", "2026-12-25"),
      day("sent", null),
      day("then", null),
    ]);

    // Nothing more is done to it, and another plan may have its matter.
    const comment = { plan: plan.plan, on: null, says: words("Too late.") };
    const refused = await w.ask("ann", commentOnPlan, comment);
    assert.deepEqual(refused.ok || [refused.code, refused.items, refused.facts?.map(({ code }) => code)], [
      ...["plan_closed", [plan.plan], ["closed"]],
    ]);
    assert.equal(await w.refused("ann", closePlan, { ...stale, seen: closed.seen }), "plan_closed");
    assert.equal((await opens(w, { project: null, about: [breachOf(one)] })).plan.state, "open");
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "a closed plan keeps a date whose law had ended for who may not see that end, and for nobody else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [suspecting(question)] });
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { event, norm } = await deeds.lawUntold(w, office);
    const to = { is: "office", office } as const;
    const { option: id } = await writes(w, plan.plan, option([firstMatter(plan)], { to }));
    await decides(w, plan.plan, [id], "chosen");
    const { action } = await w.done("ann", startOption, await starting(w, plan.plan, id, to));
    const law = await deeds.under(w, action, norm);
    const states = { says: words("An answer"), owedBy: "them", law, proposed: null, basis: window_("2027-01-10") };
    const { clock } = (await w.done("ann", stateClock, { action, entry: null, states } as never)).clock;
    await deeds.endsBy(w, event, "2026-12-15", [TIPS]);
    const waits = async (who: Who) => (await stands(w, plan.plan, who)).waits.map((one) => one.clock);
    assert.deepEqual([await waits("ann"), await waits("cy")], [[], [clock]]);
    await closes(w, plan.plan);
    const kept = async (who: Who) => (await copy(w, plan.plan, who)).waits.map((one) => one.clock);
    assert.deepEqual([await kept("ann"), await kept("cy")], [[], [clock]]);
    // Its end turning out to be none, the date reads as corrected, and goes from the copy of nobody who read it there.
    await deeds.endsBy(w, event, "2030-12-31", null);
    assert.deepEqual([await kept("ann"), await kept("cy")], [[clock], [clock]]);
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a closed plan keeps the checkpoints of phases that waited on a law's end as each who may not see that end read them":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [suspecting(question)] });
      const office = await entity(w, "office", "Harbour Master", "ann");
      const { event, norm } = await deeds.lawUntold(w, office);
      const law = { kind: "norm", norm, path: null };
      const obligation = await deeds.duty(w, office, "2026-12-01", "2026-12-23", undefined, law);
      const window = { obligation, asOf: "2026-12-22T20:00:00Z", from: null, to: null };
      const occurrence = String((await w.done("ann", occurrencesOf, window)).occurrences[0]?.key);
      const starts = { on: "occurrence", obligation, occurrence, state: "overdue" } as const;
      const { scenario } = await lays(w, plan.plan, [
        phase("late", { starts, checkpoint: checkpoint(0) }),
        phase("next", { starts: { on: "after", phase: "late" }, checkpoint: checkpoint(3) }),
        phase("also", { starts, checkpoint: checkpoint(1) }),
      ]);
      await deeds.endsBy(w, event, "2026-12-15", [TIPS]);
      await deeds.breathe();
      w.clock.advance(3 * DAY);
      await w.settle();
      await w.done("cy", judgeCheckpoint, await judging(w, plan.plan, scenario, "late", true, null, "cy"));
      const days = ({ checkpoints, withheld }: WhereItStands) => [
        ...checkpoints.map(({ phase: key, day }) => [key, day]),
        withheld,
      ];
      const stood = async (who: Who) => days(await stands(w, plan.plan, who));
      const before = { ann: await stood("ann"), cy: await stood("cy") };
      const sees = [["late", null], ["next", null], ["also", null], false];
      const less = [["next", "2026-12-28"], ["also", "2026-12-26"], false];
      assert.deepEqual(before, { ann: sees, cy: less });
      await closes(w, plan.plan);
      const kept = async (who: Who) => days(await copy(w, plan.plan, who));
      assert.deepEqual({ ann: await kept("ann"), cy: await kept("cy") }, before);
    },

  // canon:m3nb22 — A count is a disclosure
  "a cure that a member may not see is told by nothing of a closed plan, and by all of it to who sees it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w, DUES);
    const { plan } = await opens(w, { project: DUES, about: [breachOf(one)] });
    const matter = firstMatter(plan);
    const { scenario } = await lays(w, plan.plan, [
      phase("fixed", { starts: { on: "matter", matter, reaches: "fixed" }, checkpoint: checkpoint(0) }),
    ]);
    const cure = await deeds.cured(w, one.determination, one.norm, await deeds.laterAct(w, one, TIPS));
    await w.done("ann", judgeCheckpoint, await judging(w, plan.plan, scenario, "fixed", true));
    // The judgment is told of by what it turned on, however the phase is laid out since.
    const laid = (starts: Parameters<typeof phase>[1]) => phase("fixed", { ...starts, checkpoint: checkpoint(0) });
    const waits = { on: "matter", matter, reaches: "fixed" } as const;
    await lays(w, plan.plan, [laid({ starts: { on: "start" } })], scenario);
    const judged = async (who: Who) =>
      (await reads(w, plan.plan, who)).scenarios[0]?.phases[0]?.checkpoint?.judged?.met ?? null;
    assert.deepEqual([await judged("ann"), await judged("cy")], [true, null]);
    await lays(w, plan.plan, [laid({ starts: waits })], scenario);
    await closes(w, plan.plan);
    const readsAs = async (of: string) => {
      const [all, less] = [await copy(w, of), await copy(w, of, "cy")];
      const told = await history(w, of, "cy");
      return {
        all: [wordsOf(all), all.checkpoints, all.withheld],
        less: [wordsOf(less), less.checkpoints, less.withheld],
        told: [told.items.map(({ did }) => did), told.withheld],
      };
    };
    const kept = {
      all: [["fixed"], [], false],
      less: [["nothing_yet"], [{ scenario, phase: "fixed", day: null }], false],
      told: [["opened", "scenario_laid_out", "scenario_laid_out", "scenario_laid_out", "closed"], false],
    };
    assert.deepEqual(await readsAs(plan.plan), kept);

    // Of a later cure that they found themselves, the phase starts by that one, and was judged by nobody.
    await deeds.cured(w, one.determination, one.norm, await deeds.laterAct(w, one, DUES), "cy");
    const { plan: other } = await opens(w, { project: DUES, about: [breachOf(one)] });
    const again = { on: "matter", matter: firstMatter(other), reaches: "fixed" } as const;
    const { scenario: its } = await lays(w, other.plan, [laid({ starts: again })]);
    await w.done("ann", judgeCheckpoint, await judging(w, other.plan, its, "fixed", true));
    await closes(w, other.plan);
    const second = {
      all: [["fixed"], [], false],
      less: [["fixed"], [{ scenario: its, phase: "fixed", day: "2026-12-22" }], false],
      told: [["opened", "scenario_laid_out", "closed"], false],
    };
    assert.deepEqual(await readsAs(other.plan), second);

    // Neither copy moves as the first cure is undone.
    await deeds.breathe();
    await w.done("ann", endCure, { cure, why: WHY });
    assert.deepEqual([await readsAs(plan.plan), await readsAs(other.plan)], [kept, second]);
  },

  // canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:vgdj5n — Notes and comments inside a plan are never published
  "a plan's history and its notes are told in order, page by page, as far as each member sees what they are on": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [breachOf(one), suspecting(question)] });
    const id = plan.plan;
    const [broken, suspected] = [firstMatter(plan), secondMatter(plan)];
    const wants = { set: "wants", matter: broken, wants: words("The leases, published.") } as const;
    assert.ok((await changes(w, id, wants)).ok);
    const { option: made } = await writes(w, id, option([suspected]));
    await decides(w, id, [made], "blocked");
    const early = (await reads(w, id)).seen;
    const comment = async (at: Parameters<typeof commented>[0], says: string) =>
      (await w.done("ann", commentOnPlan, commented(at, says))).comment;
    const commented = (at: { readonly matter: string } | { readonly option: string } | null, says: string) => ({
      ...{ plan: id, on: at, says: words(says) },
    });
    const secret = await comment({ matter: broken }, "Their clerk told us.");
    await comment({ option: made }, "Ask counsel first.");
    const review = await reviews(w, id, early);
    assert.deepEqual([review.is, review.says.words, review.on], ["review", "We go on.", null]);
    const report = words("We wait for the office.");
    await w.done("bo", saveReport, { plan: id, says: report });
    await deeds.breathe();
    assert.ok((await changes(w, id, { set: "paused", lookAgain: null })).ok);

    const { items, next, withheld } = await history(w, id);
    assert.deepEqual(
      [items.map(({ did, on: of, decision, wrote }) => [did, of, decision, wrote?.words ?? null]), next, withheld],
      [
        [
          ["opened", null, false, null],
          ["wants", broken, false, "So we decided."],
          ["option_written", made, false, "Write to the office"],
          ["option_decided", made, true, "So we decided."],
          ["reviewed", null, false, "We go on."],
          ["paused", null, true, "So we decided."],
        ],
        null,
        false,
      ],
    );
    const log = await history(w, id, "ann", true);
    assert.deepEqual(
      log.items.map(({ did }) => did),
      ["option_decided", "paused"],
    );
    // A review opens with what changed since the last.
    const since = await history(w, id, "ann", false, review.historyAt);
    assert.deepEqual(
      since.items.map(({ did }) => did),
      ["paused"],
    );
    const less = await history(w, id, "cy");
    assert.deepEqual(
      [less.items.map(({ did }) => did), less.withheld],
      [["opened", "option_written", "option_decided", "reviewed", "paused"], true],
    );

    const notes = async (who: Who, after: string | null, limit: number, is: "comment" | null = null) =>
      w.done(who, planNotes, { plan: id, is, after, limit });
    const page = await notes("ann", null, 2);
    const rest = await notes("ann", page.next, 2);
    assert.deepEqual(
      [...page.items, ...rest.items].map((note) => [note.is, note.on, note.says.words, note.by]),
      [
        ["report", null, "We wait for the office.", "bo"],
        ["review", null, "We go on.", "ann"],
        ["comment", made, "Ask counsel first.", "ann"],
        ["comment", broken, "Their clerk told us.", "ann"],
      ],
    );
    assert.equal(rest.next, null);
    assert.equal((await notes("cy", null, 3)).next, null);
    assert.deepEqual(
      (await notes("cy", null, 9, "comment")).items.map(({ on: of }) => of),
      [made],
    );
    assert.equal(
      await w.refused("ann", planNotes, { plan: id, is: null, after: "no", limit: 1 }),
      "position_malformed",
    );
    const theirs = commented({ matter: broken }, "What is this?");
    assert.equal(await w.refused("cy", commentOnPlan, theirs), "matter_unknown");

    await w.done("ann", expungeFromPlan, {
      ...{ what: [{ act: secret.says.act }], ground: { ground: "unlawful_to_hold" }, reason: "It names the clerk." },
    });
    const gone = (await notes("ann", null, 9)).items.at(-1);
    assert.deepEqual([gone?.says.words, gone?.says.gone], [null, "expunged"]);

    // What stood before is read at the act that put it there.
    await writes(w, id, option([broken, suspected], { summary: words("Ask the clerk") }), made);
    await writes(w, id, option([broken, suspected]), made);
    await lays(w, id, [phase("ask", { starts: { on: "matter", matter: broken, reaches: "acting" } })]);
    assert.ok((await changes(w, id, { set: "title", title: words("Leases, again") })).ok);
    const puts = async (who: Who) =>
      (await history(w, id, who)).items.flatMap(({ put }): readonly unknown[] => {
        if (put === null) return [];
        if ("title" in put) return [put.title.words];
        if ("option" in put) return [[put.option.summary.words, put.option.serves]];
        if ("phases" in put) return [put.phases.map(({ starts }) => starts)];
        return "wants" in put ? [put.wants?.words] : "as" in put ? [put.as] : [];
      });
    const both = [broken, suspected];
    assert.deepEqual(await puts("ann"), [
      ...["Leases in public", "The leases, published.", ["Write to the office", [suspected]], "blocked"],
      ...[
        ["Ask the clerk", both],
        ["Write to the office", both],
      ],
      ...[[{ on: "matter", matter: broken, reaches: "acting" }], "Leases, again"],
    ]);
    assert.deepEqual(await puts("cy"), [
      ...["Leases in public", ["Write to the office", [suspected]], "blocked"],
      ...[["Ask the clerk", [suspected]], ["Write to the office", [suspected]], [null], "Leases, again"],
    ]);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "plans are listed to who may see them, by what they may see, and one read whole is read alike by every way": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const [question, hidden] = [
      await asked(w, "Was the pier leased twice?"),
      await asked(w, "Who signed?", { project: MINE }),
    ];
    const about = [suspecting(question)];
    const mine = (await opens(w, { project: MINE, title: "Mine", about: [suspecting(hidden)] })).plan.plan;
    const team = (await opens(w, { project: null, title: "Ours", about })).plan.plan;
    const tips = (await opens(w, { project: TIPS, title: "Tips", about: [breachOf(one)] })).plan.plan;
    const mixed = (await opens(w, { project: DUES, title: "Dues", about: [...about, breachOf(one)] })).plan.plan;
    const any = { project: null, about: null, state: null, after: null, limit: 50 } as const;
    const listed = async (who: Who, by: object = {}) =>
      (await w.done(who, plans, { ...any, ...by })).items.map((its) => [its.plan, its.matters, its.suspectedAlone]);
    const all = [
      [mixed, 2, false],
      [tips, 1, false],
      [team, 1, true],
      [mine, 1, true],
    ];
    assert.deepEqual(await listed("ann"), all);
    assert.deepEqual(await listed("bo"), all.slice(1, 3));
    // To cy the plan rests on what is suspected alone, as far as can be told.
    assert.deepEqual(await listed("cy"), [
      [mixed, 1, "undetermined"],
      [team, 1, true],
    ]);
    const pages = [];
    for (let after: string | null = null, n = 0; n === 0 || after !== null; n += 1) {
      const page: { readonly items: readonly { readonly plan: string }[]; readonly next: string | null } = await w.done(
        "ann",
        plans,
        { ...any, after, limit: 3 },
      );
      pages.push(page.items.map((its) => its.plan));
      after = page.next;
    }
    assert.deepEqual(pages, [[mixed, tips, team], [mine]]);
    const ids = async (who: Who, by: object) => (await listed(who, by)).map(([plan]) => plan);
    assert.deepEqual(await ids("ann", { about: question }), [mixed, team]);
    assert.deepEqual(await ids("ann", { about: one.determination }), [mixed, tips]);
    assert.deepEqual(await ids("cy", { about: one.determination }), []);
    assert.deepEqual(await ids("bo", { project: MINE }), []);
    // Of one that they see no matter of, no more is told.
    const none = (await opens(w, { project: null, title: "Unseen", about: [breachOf(one)] })).plan.plan;
    assert.deepEqual((await listed("cy"))[0], [none, 0, "undetermined"]);
    await closes(w, none);
    await closes(w, team);
    assert.deepEqual(
      [await ids("bo", { state: "closed" }), await ids("bo", { state: "open" })],
      [[none, team], [tips]],
    );

    for (const who of ["bo", "dee"] as const)
      assert.equal(await w.refused(who, readActionPlan, { plan: mine }), "plan_unknown");
    const read = await planWhole(plansOf(w), await w.as("ann"), tips as never);
    assert.ok(read.ok);
    assert.deepEqual(read.value, await reads(w, tips));
    assert.equal((await reads(w, tips, aiIn(TIPS))).plan, tips);
  },

  // canon:wv4anf — An action plan's states
  // canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
  // canon:c9dcdt — State and its transitions are legal for the type
  "every table of states is walked: what each allows from where goes, and nothing else does": async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const suspected = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { about: [breachOf(one), suspecting(suspected)] });
    const id = plan.plan;
    const matter = secondMatter(plan);

    // A matter, by the two that lead between its states and the one that leads out.
    const outcome = { determination: one.determination, norm: one.vote, portion: null };
    const matters = {
      matter_determined: { set: "matter_determined", matter, ...outcome },
      matter_suspected: { set: "matter_suspected", matter },
      matter_removed: { set: "matter_removed", matter },
    } as const;
    const isNow = async () => {
      const held = (await reads(w, id)).about.find((its) => its.matter === matter);
      return held === undefined ? "taken_off" : "question" in held.about ? "suspected" : "determined";
    };
    const goes = async (did: keyof typeof matters, answers = "accepted") => {
      const from = await isNow();
      const answer = await changes(w, id, matters[did]);
      assert.equal(answer.ok ? "accepted" : answer.code, answers, `${did} from ${from}`);
      const { from: allowed, to } = MATTER_MOVES[did];
      if (answer.ok) assert.ok((allowed as readonly string[]).includes(from));
      assert.equal(await isNow(), answer.ok ? to[0] : from);
    };
    await goes("matter_suspected", "not_its_determination");
    await goes("matter_determined");
    // Determined, it moves on only as its determination is superseded.
    await goes("matter_determined", "not_its_determination");
    await goes("matter_suspected");
    await goes("matter_removed");
    for (const did of ["matter_determined", "matter_suspected", "matter_removed"] as const)
      await goes(did, "matter_unknown");

    // An option, from each disposition to each.
    const { option: made } = await writes(w, id, option([firstMatter(plan)]));
    const all = Object.keys(OPTION_MOVES) as (keyof typeof OPTION_MOVES)[];
    const decide = async (as: (typeof all)[number], why: typeof WHY | null) => {
      const { seen } = await reads(w, id);
      return w.ask("ann", decideOptions, { plan: id, seen, options: [made], as, why, remind: [] });
    };
    for (const to of all) {
      const answer = await decide(to, null);
      assert.equal(answer.ok ? "accepted" : answer.code, OPTION_MOVES[to].needsReason ? "reason_missing" : "accepted");
    }
    for (const to of everyMove(all)) {
      assert.ok((await decide(to, WHY)).ok);
      assert.equal((await reads(w, id)).options[0]?.disposition, to);
      await deeds.breathe();
    }

    // An item of preparation, likewise.
    const { preparation } = await w.done("ann", prepareOption, { plan: id, option: made, says: words("A lawyer.") });
    assert.equal(preparation.stands, "wanted");
    for (const is of everyMove(PREPARATION_STANDS)) {
      const answer = await w.done("ann", prepareOption, { plan: id, item: preparation.item, stands: is });
      assert.equal(answer.preparation.stands, is);
    }

    // A scenario.
    const { scenario } = await lays(w, id, [phase("ask")]);
    for (const from of ["in_use", "aside"] as const)
      for (const did of ["scenario_aside", "scenario_restored"] as const) {
        const aside = (is: boolean) => ({ plan: id, scenario, aside: is, reason: WHY });
        const { scenarios } = await reads(w, id);
        if ((scenarios[0]?.aside === null) !== (from === "in_use"))
          await w.done("ann", setScenarioAside, aside(from === "aside"));
        const answer = await w.refused("ann", setScenarioAside, aside(did === "scenario_aside"));
        assert.equal(answer, SCENARIO_MOVES[did].from === from ? "accepted" : "aside_not_so");
      }

    // The plan itself, last, since nothing leads back out of closed.
    const { plan: first } = await opens(w, { project: null, about: [breachOf(one)] });
    const tries = async (at: string, did: "paused" | "resumed" | "closed") => {
      const from = (await reads(w, at)).state;
      const tried =
        did === "closed"
          ? await w.ask("ann", closePlan, await closing(w, at))
          : await changes(w, at, did === "paused" ? { set: did, lookAgain: null } : { set: did });
      const isAllowed = (PLAN_MOVES[did].from as readonly string[]).includes(from);
      const refusal = from === "closed" ? "plan_closed" : "pause_not_so";
      assert.equal(tried.ok ? "accepted" : tried.code, isAllowed ? "accepted" : refusal, `${did} from ${from}`);
      assert.equal((await reads(w, at)).state, isAllowed ? PLAN_MOVES[did].to : from);
    };
    for (const did of ["resumed", "paused", "paused", "resumed", "closed", "paused", "resumed", "closed"] as const)
      await tries(first.plan, did);
    const { plan: second } = await opens(w, { project: null, about: [breachOf(one)] });
    for (const did of ["paused", "closed"] as const) await tries(second.plan, did);
  },
});
