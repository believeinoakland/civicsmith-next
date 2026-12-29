// What members are told: the plan's own days as they come, to whom each goes and by what it ends; the reminders one asked
// for; what was somebody's who left; and that a source which phases wait on has ended.
import assert from "node:assert/strict";
import type { ReadItem } from "@civicsmith/kernel-notice";
import { stateClock } from "@civicsmith/slice-action-dates";
import { remindMeOfMilestone, setMilestone } from "@civicsmith/slice-project-journal";
import { drawOn } from "@civicsmith/slice-project-stances";
import { occurrencesOf, reviseObligation } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, DAY, DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import {
  changePlan,
  closePlan,
  judgeCheckpoint,
  PLANS_PACKAGE,
  type PlanChange,
  prepareOption,
  remindMeOfOption,
  startOption,
  takeUpItem,
} from "../../contract.ts";
import * as deeds from "./deeds.ts";
import {
  authorityOf,
  checkpoint,
  decides,
  judging,
  lays,
  opens,
  option,
  phase,
  read,
  reads,
  reviews,
  scenarioRead,
  starting,
  words,
  world,
  writes,
} from "./world.ts";

const suspecting = (question: string) => ({ question, infraction: false });
const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });
const window_ = (value: string) =>
  ({ basis: "window", date: { value, precision: "day", zone: "America/Los_Angeles" } }) as const;
const inTown = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
/** Days pass, one by one as the world runs, and none of the plan's own needs anything to run. */
const pass = async (w: World, days: number) => {
  await deeds.breathe();
  w.clock.advance(days * DAY);
};
async function change(w: World, plan: string, asks: PlanChange, who: Who = "ann") {
  await deeds.breathe();
  const { seen } = await reads(w, plan, who);
  return (await w.done(who, changePlan, { plan, seen, change: asks, reason: words("So we decided.") })).plan;
}
const takes = (w: World, plan: string, item: Parameters<typeof taking>[1], who: Who, by: string | null = null) =>
  w.done(who, takeUpItem, taking(plan, item, by));
const taking = (
  plan: string,
  item: { readonly preparation: string } | { readonly scenario: string; readonly phase: string } | Whole,
  by: string | null = null,
) => ({ plan, item, by });
type Whole = { readonly reviews: true } | { readonly lookAgain: true };
/** To whom an item goes, in a word. */
const whose = ({ addressed }: ReadItem) =>
  typeof addressed === "string"
    ? addressed
    : addressed.map((to) => (to.to === "member" ? String(to.member) : to.to)).join(" ");
/** The days a member is told of: what each says, its day, and to whom it goes. */
const told = async (w: World, who: Who = "ann") =>
  (await w.items(who, PLANS_PACKAGE))
    .filter(({ kind }) => String(kind.name) === "plan_day_due")
    .map((item) => [item.summary.code, item.summary.values.day, whose(item)]);
const only = async (w: World, kind: string, who: Who) =>
  (await w.items(who, PLANS_PACKAGE)).filter((item) => String(item.kind.name) === kind);

export const Cases = casesObject({
  // canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
  // canon:2r91pg — A paused plan carries a reason and an optional date to look again, and what it set running continues
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  "each of a plan's own days is told as it comes, once for the thing and the day, and ends by the act that ends it":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { about: [suspecting(question)] });
      const id = plan.plan;
      const { option: made } = await writes(w, id, option([plan.about[0]?.matter ?? ""]));
      const layout = (condition: string) => [phase("ask", { checkpoint: checkpoint(1, condition) })];
      const { scenario } = await lays(w, id, layout("They answered us."));
      await change(w, id, { set: "rhythm", rhythm: { rule: "FREQ=WEEKLY", from: "2026-12-22" } });
      const says = words("A lawyer.");
      const { preparation } = await w.done("ann", prepareOption, { plan: id, option: made, says });
      await takes(w, id, { preparation: preparation.item }, "bo", "2026-12-24");
      assert.deepEqual(await told(w), []);
      const { rhythm } = await reads(w, id);
      assert.deepEqual([rhythm?.next, rhythm?.with], ["2026-12-29", "ann"]);

      await pass(w, 1);
      const due = await told(w);
      assert.deepEqual(due, [["checkpoint_due", "2026-12-23", "ann"]]);
      assert.deepEqual([await told(w, "bo"), await told(w, "cy")], [due, []]);
      const key = async () => (await only(w, "plan_day_due", "ann")).map((item) => item.id);
      const first = await key();
      // The same words keep the day; others ask anew by it.
      await lays(w, id, layout("They  answered us."), scenario);
      assert.deepEqual(await key(), first);
      await lays(w, id, layout("They published it."), scenario);
      assert.deepEqual(await told(w), due);
      assert.notDeepEqual(await key(), first);

      await pass(w, 1);
      const both = [...due, ["preparation_due", "2026-12-24", "bo"]];
      assert.deepEqual(await told(w), both);
      await w.done("ann", judgeCheckpoint, await judging(w, id, scenario, "ask", true));
      await w.done("bo", prepareOption, { plan: id, item: preparation.item, stands: "done" });
      assert.deepEqual(await told(w), []);
      await w.done("bo", prepareOption, { plan: id, item: preparation.item, stands: "wanted" });
      await takes(w, id, { preparation: preparation.item }, "ann", "2026-12-26");
      assert.deepEqual(await told(w), []);

      // Two weeks come and are one review, of the first of them.
      await pass(w, 12);
      const late = [
        ["review_due", "2026-12-29", "ann"],
        ["preparation_due", "2026-12-26", "ann"],
      ];
      assert.deepEqual(await told(w), late);
      await reviews(w, id);
      assert.deepEqual(await told(w), late.slice(1));
      assert.equal((await reads(w, id)).rhythm?.next, "2027-01-12");

      // While it is paused only the day to look again comes; going on, no review that passed meanwhile is asked.
      assert.equal(await w.refused("ann", takeUpItem, taking(id, { lookAgain: true })), "pause_not_so");
      const paused = await change(w, id, { set: "paused", lookAgain: "2027-01-13" });
      assert.deepEqual([paused.paused?.with, paused.rhythm?.next], ["ann", null]);
      await takes(w, id, { lookAgain: true }, "bo");
      await pass(w, 8);
      assert.deepEqual(await told(w), [["look_again", "2027-01-13", "bo"]]);
      await change(w, id, { set: "resumed" });
      assert.deepEqual(await told(w), late.slice(1));
      assert.equal((await reads(w, id)).rhythm?.next, "2027-01-19");
      // Whoever took up the day of one pause didn't take up the next one's.
      await change(w, id, { set: "paused", lookAgain: "2027-02-01" });
      assert.equal((await reads(w, id)).paused?.with, "ann");
      await deeds.breathe();
      const { seen } = await reads(w, id);
      await w.done("ann", closePlan, { plan: id, seen, reason: words("It is over."), differently: null });
      await pass(w, 40);
      assert.deepEqual(await told(w), []);
    },

  // canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a day goes to who took it up last, else who set it, while they take part and see what it hangs on; else to owners, or nobody":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const { scenario } = await lays(w, plan.plan, [phase("ask", { checkpoint: checkpoint(0) })], null, "bo");
      const item = { scenario, phase: "ask" };
      const now = async () => [
        (await told(w)).map(([, , to]) => to),
        (await scenarioRead(w, plan.plan, scenario)).phases[0]?.checkpoint?.with,
      ];
      assert.deepEqual(await now(), [["bo"], "bo"]);
      await takes(w, plan.plan, item, "ann");
      assert.deepEqual(await now(), [["ann"], "ann"]);
      const team = w.here.projects.get(TIPS) ?? assert.fail("no project");
      team.owners.add("dee").delete("ann");
      assert.deepEqual(
        (await told(w, "dee")).map(([, , to]) => to),
        ["bo"],
      );
      team.joined.delete("bo");
      assert.deepEqual(
        (await told(w, "dee")).map(([, , to]) => to),
        ["owners"],
      );
      assert.equal(await w.refused("dee", takeUpItem, taking(plan.plan, item, "2027-01-01")), "day_malformed");
      const nothing = taking(plan.plan, { scenario, phase: "later" });
      assert.equal(await w.refused("dee", takeUpItem, nothing), "checkpoint_unknown");

      // A plan of no project hangs a phase on what only the members of one see.
      const second = await deeds.breach(w, DUES);
      const { plan: free } = await opens(w, { project: null, about: [breachOf(second)] });
      const matter = free.about[0]?.matter ?? "";
      const starts = { on: "matter", matter, reaches: "acting" } as const;
      const { scenario: other } = await lays(w, free.plan, [
        phase("sent", { starts, checkpoint: checkpoint(0) }),
        phase("ask", { checkpoint: checkpoint(0) }),
      ]);
      const { option: made } = await writes(
        w,
        free.plan,
        option([matter], { to: { is: "office", office: second.office } }),
      );
      await decides(w, free.plan, [made], "chosen");
      const begin = await starting(w, free.plan, made, { is: "office", office: second.office });
      const { action } = await w.done("ann", startOption, begin);
      await deeds.recorded(w, action, "sent", "2026-12-01");
      await takes(w, free.plan, { scenario: other, phase: "ask" }, "bo");
      await takes(w, free.plan, { scenario: other, phase: "sent" }, "bo");
      const each = async (who: Who) =>
        (await only(w, "plan_day_due", who))
          .filter(({ subject }) => subject.id === free.plan)
          .map((its) => [its.summary.values.phase, whose(its)]);
      // Bo can't see what the first hangs on, so it stays with who laid it out.
      assert.deepEqual(await each("ann"), [
        ["sent", "ann"],
        ["ask", "bo"],
      ]);
      assert.deepEqual(await each("bo"), [["ask", "bo"]]);
      w.here.members.set("ann", { ...(w.here.members.get("ann") ?? assert.fail("no member")), active: false });
      w.here.members.set("bo", { ...(w.here.members.get("bo") ?? assert.fail("no member")), active: false });
      assert.deepEqual(await each("cy"), [
        ["sent", "nobody_yet"],
        ["ask", "nobody_yet"],
      ]);
    },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a day that hangs on a duty's change goes to no member who may not see what that rests on": async (state, env) => {
    const w = world(state, env);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [suspecting(question)] });
    const { office } = await deeds.breach(w);
    const obligation = await deeds.duty(w, office, "2027-01-02", "2027-01-10");
    const owed = (of: "overdue" | "met_late") =>
      ({
        starts: { on: "occurrence", obligation, occurrence: null, state: of },
        checkpoint: checkpoint(0),
      }) as const;
    await lays(w, plan.plan, [phase("no_answer", owed("overdue")), phase("late", owed("met_late"))], null, "cy");
    await pass(w, 25);
    await w.settle();
    await deeds.metLate(w, obligation, office);
    await w.settle();
    const to = async (who: Who) =>
      (await only(w, "plan_day_due", who)).map((its) => [its.summary.values.phase, whose(its)]);
    assert.deepEqual(await to("ann"), [
      ["no_answer", "cy"],
      ["late", "nobody_yet"],
    ]);
    assert.deepEqual(await to("cy"), [["no_answer", "cy"]]);
  },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a day that hangs on what a duty, written again since, no longer gives goes to no member who may not see the request that set it running":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { project: null, about: [suspecting(question)] });
      const one = await deeds.breach(w);
      const requests = { kind: "source", source: "requests_sent" };
      const obligation = await deeds.duty(w, one.office, "2027-01-02", "2027-01-10", requests);
      const hidden = await deeds.started(w, one, { kind: "records_request" });
      const receipt = { at: inTown("2027-01-02"), how: "received", means: null, on: null, held: null } as never;
      await deeds.recorded(w, hidden, "sent", "2027-01-02", { receipt });
      await pass(w, 25);
      await w.settle();
      const window = { obligation, asOf: "2027-01-16T20:00:00Z", from: null, to: null };
      const occurrence = (await w.done("ann", occurrencesOf, window)).occurrences[0]?.key ?? assert.fail("none came");
      const starts = { on: "occurrence", obligation, occurrence, state: "overdue" } as const;
      const { scenario } = await lays(w, plan.plan, [phase("no_answer", { starts, checkpoint: checkpoint(0) })]);
      await takes(w, plan.plan, { scenario, phase: "no_answer" }, "cy");
      const trigger = { kind: "date", date: inTown("2027-01-03") };
      await w.done("ann", reviseObligation, {
        obligation,
        changes: { trigger },
        reason: "It runs from a day.",
      } as never);
      const to = async (who: Who) => (await only(w, "plan_day_due", who)).map(whose);
      assert.deepEqual([await to("ann"), await to("cy")], [["ann"], []]);
    },

  // canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  // canon:xenz0n — One date gives one reminder
  "a reminder comes on its day to who asked for it alone, and stays until they answer it or see the plan no longer":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const to = { is: "office", office: one.office } as const;
      const dates = [{ date: null, says: words("We end it"), basis: window_("2027-03-01") }];
      const made = await writes(w, plan.plan, option([plan.about[0]?.matter ?? ""], { dates, to }));
      const date = made.dates[0]?.date ?? "";
      const asks = (on: string | null) => ({ plan: plan.plan, option: made.option, date, on });
      await decides(w, plan.plan, [made.option], "chosen", [{ option: made.option, date, on: "2026-12-24" }]);
      await w.done("bo", remindMeOfOption, asks("2026-12-23"));
      const come = async (who: Who) =>
        (await only(w, "option_reminder", who)).map((item) => [item.summary.values.day, item.deadline, whose(item)]);
      assert.deepEqual([await come("ann"), await come("bo")], [[], []]);
      await pass(w, 2);
      const day = { day: "2027-03-01" };
      assert.deepEqual(
        [await come("ann"), await come("bo")],
        [[["2026-12-24", day, "ann"]], [["2026-12-23", day, "bo"]]],
      );
      await w.done("ann", remindMeOfOption, asks("2026-12-26"));
      await decides(w, plan.plan, [made.option], "declined");
      assert.deepEqual(await come("ann"), []);
      await pass(w, 2);
      assert.equal((await come("ann")).length, 1);
      await w.done("ann", remindMeOfOption, asks(null));
      assert.deepEqual(await come("ann"), []);

      // It outlives the plan, and is told there alone where they have one on the action's clock.
      await decides(w, plan.plan, [made.option], "chosen");
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
      const { seen } = await reads(w, plan.plan);
      await w.done("ann", closePlan, { plan: plan.plan, seen, reason: words("It is over."), differently: null });
      assert.equal((await come("bo")).length, 1);
      const answer = { says: words("It is over"), owedBy: "us", law: null, proposed: null } as const;
      const states = { ...answer, basis: window_("2027-03-01") };
      await deeds.breathe();
      await w.done("ann", stateClock, { action, entry: null, states });
      assert.equal((await come("bo")).length, 1);
      w.here.projects.get(TIPS)?.joined.delete("bo");
      assert.deepEqual(await come("bo"), []);
      // Back in the project, they are reminded of nothing that ended as they left it.
      w.here.projects.get(TIPS)?.joined.add("bo");
      assert.equal((await come("bo")).length, 1);
      authorityOf(w).back.set("bo", at(w.clock.now()));
      assert.deepEqual(await come("bo"), []);
      assert.equal((await read(w, plan.plan, made.option, "bo")).dates[0]?.reminder, null);
    },

  // canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
  "who left is told to the owners with the days and the milestones that were theirs, until others take those up":
    async (state, env) => {
      const w = world(state, env);
      const question = await asked(w, "Was the pier leased twice?");
      const { plan } = await opens(w, { about: [suspecting(question)] });
      const { scenario } = await lays(w, plan.plan, [phase("ask", { checkpoint: checkpoint(30) })]);
      await takes(w, plan.plan, { scenario, phase: "ask" }, "bo");
      const theirs = await asked(w, "Who signed the lease?", { project: DUES });
      await w.done("ann", drawOn, { project: DUES, question: theirs });
      const milestone = {
        milestone: null,
        name: words("The report"),
        day: "2027-06-01",
        waitsFor: [{ question: theirs }],
        reason: null,
      };
      await w
        .done("ann", setMilestone, { project: DUES, ...milestone, was: null } as never)
        .then(({ milestone: its }) =>
          w.done("cy", remindMeOfMilestone, { project: DUES, milestone: its.milestone, on: "2027-05-01" } as never),
        );
      const { plan: free } = await opens(w, { project: null, about: [suspecting(question)] });
      await change(w, free.plan, { set: "rhythm", rhythm: { rule: "FREQ=WEEKLY", from: "2026-12-22" } }, "dee");
      const left = async (who: Who = "ann") =>
        (await only(w, "plan_member_left", who)).map((item) => [
          ...[item.summary.code, item.summary.values.member, whose(item)],
          item.instances.map(({ kind }) => kind).join(" "),
        ]);
      assert.deepEqual(await left(), []);

      w.here.projects.get(TIPS)?.joined.delete("bo");
      w.here.projects.get(DUES)?.joined.delete("cy");
      const removed = (member: string) =>
        ({ kind: "participant_removed", member: actor(member), by: actor("ann") }) as const;
      const entry = { at: at(w.clock.now()), comment: null, words: null };
      authorityOf(w).left.set(TIPS, [{ ...removed("bo"), ...entry }]);
      authorityOf(w).left.set(DUES, [{ ...removed("cy"), ...entry }]);
      w.here.members.set("dee", { ...(w.here.members.get("dee") ?? assert.fail("no member")), active: false });
      const [days, milestones] = [
        ["plan_days_of_one_who_left", "bo", "owners", "scenario"],
        ["milestones_of_one_who_left", "cy", "owners", "milestone"],
      ];
      assert.deepEqual(await left(), [
        days,
        milestones,
        ["plan_days_of_one_who_left", "dee", "administrators", "plan"],
      ]);
      // One who came back and left the team again is told of anew.
      const key = async () => (await only(w, "plan_member_left", "ann")).at(-1)?.id;
      authorityOf(w).departed.set("dee", at(w.clock.now()));
      const before = await key();
      authorityOf(w).departed.set("dee", at(w.clock.now() + DAY));
      assert.notEqual(await key(), before);
      assert.deepEqual([await left("bo"), await left("cy")], [[], []]);
      await takes(w, plan.plan, { scenario, phase: "ask" }, "ann");
      await takes(w, free.plan, { reviews: true }, "ann");
      assert.deepEqual(await left(), [milestones]);
    },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a source ended which phases wait on is told once to whoever answers for them, and to nobody who can't see that it did":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const question = await asked(w, "Was the pier leased twice?");
      const said = { testimony: { basis: "The clerk said so.", date: inTown("2030-12-31") } };
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null, attestation: said },
      } as never);
      const waits = await deeds.underRule(w, one.office, { event }, "2026-05-20", "2026-07-01");
      const { plan } = await opens(w, { project: null, about: [suspecting(question)] });
      const starts = { on: "occurrence", ...waits, state: "undetermined" } as const;
      const its = [phase("wait", { starts }), phase("next", { starts })];
      const { scenario } = await lays(w, plan.plan, its);
      const over = (who: Who = "ann") => only(w, "plan_source_ended", who);
      assert.deepEqual(await over(), []);

      const ends = async (day: string) => {
        const { document } = await bring(w, `The rule ended on ${day}.`, { limitedTo: [TIPS] });
        const passage = { document, extent: paragraph(0) };
        const fact = { passage, kind: "meeting", value: inTown(day), method: "typed" };
        const { id: datedFact } = await w.done("ann", askForDate, fact as never);
        const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
        const attestation = String(attestations.at(-1)?.id);
        await w.done("ann", chooseGoverning, { event, attestation, reason: "The board wrote it later." });
        await deeds.breathe();
        // The day's pass records that the duty is owed no more, by which it is known who sees that.
        w.clock.advance(DAY);
        await w.settle();
      };
      await ends("2026-06-30");
      const [first, ...more] = await over();
      const { day } = first?.summary.values ?? {};
      const values = { source: "Harbour Ordinance 9", day, phases: 2 };
      assert.deepEqual(
        [first?.summary, first?.instances.map(({ id }) => id), first && whose(first), more],
        [{ code: "source_ended", values }, [scenario], "ann", []],
      );
      const [read] = (await scenarioRead(w, plan.plan, scenario)).phases;
      assert.deepEqual(read?.sourceEnded, { lastDay: day, exact: true });
      assert.deepEqual([(await over("bo")).map(({ id }) => id), await over("cy")], [[first?.id], []]);

      // Another scenario that waits on it is told of in the same item; an end on another day in one of its own.
      await lays(w, plan.plan, its, null, "bo");
      const both = await over();
      assert.deepEqual(
        both.map((item) => [item.id, item.summary.values.phases, whose(item)]),
        [[first?.id, 4, "ann bo"]],
      );
      // Who can't see that it ended isn't named as told.
      await lays(w, plan.plan, its, null, "cy");
      assert.deepEqual((await over()).map(whose), ["ann bo"]);
      assert.deepEqual(await over("cy"), []);
      await ends("2026-06-29");
      const again = await over();
      assert.deepEqual([again.length, again[0]?.id === first?.id, again.map(whose)], [1, false, ["all_who_see"]]);
      const { seen } = await reads(w, plan.plan);
      await w.done("ann", closePlan, { plan: plan.plan, seen, reason: words("It is over."), differently: null });
      assert.deepEqual(await over(), []);
    },
});
