// A project's own dates: what each waits for, how it stands, what was taken off it, and each member's own reminder.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Book, keepAct } from "./books.ts";
import { dayNow, daysBetween, isDayAhead } from "./days.ts";
import { MILESTONE_NEARS_DAYS, MILESTONES_MAX, TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import { asItems, pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { actsAs, isSession, isStillIn, joinedAs, type Reading, readAs, whoAndWhen } from "./sight.ts";
import { runIn, type Shelf } from "./state.ts";
import { REMINDER } from "./tables.ts";
import { lineOf, textOrNull } from "./values.ts";
import type { Said } from "./words.ts";
import { isSame, type MilestoneHeld } from "./work.ts";
import { reasonOf, stirred, writing } from "./write.ts";

/** How one thing waited for stands: a question by this project's own conclusion, a step by whether it has ended. */
// canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
// canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
function standsNow(reading: Reading, item: C.WaitsFor): C.WaitsForShown["stands"] {
  if ("question" in item) {
    const state = reading.stance(item.question)?.stance.state;
    return state === "concluded" ? "done" : state === "open" ? "not_yet" : "stuck";
  }
  const step = reading.eyes.step(item.step);
  return step?.state === "ended" ? "done" : step === null || step.state === "set_aside" ? "stuck" : "not_yet";
}
/** Whether a thing waited for is told to the call: one it may see, or a step that is there no more. */
const isTold = (reading: Reading, whole: Reading, item: C.WaitsFor): boolean =>
  reading.eyes.waited(item) || ("step" in item && whole.eyes.step(item.step) === null);

// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export function milestoneShown(reading: Reading, whole: Reading, said: Said, held: MilestoneHeld): C.Milestone {
  const { state, ctx, shelf } = reading;
  const told = held.waitsFor.filter((item) => isTold(reading, whole, item));
  const waitsFor = told.map((item): C.WaitsForShown => ({ ...item, stands: standsNow(reading, item) }));
  const took = held.took.filter(({ item }) => isTold(reading, whole, item));
  const isLess = told.length < held.waitsFor.length;
  const isLeft = waitsFor.some(({ stands }) => stands !== "done");
  const stands = waitsFor.some((one) => one.stands === "stuck")
    ? "stuck"
    : isLess
      ? "undetermined"
      : isLeft
        ? "open"
        : "met";
  const { day } = held.set;
  const left = daysBetween(dayNow(state), day);
  const looks = left < 0 ? (isLeft ? "overdue" : null) : left <= MILESTONE_NEARS_DAYS ? "nearing" : "ahead";
  return {
    milestone: held.key,
    act: held.act,
    name: said.must(held.set, "text"),
    day,
    waitsFor,
    stands,
    looks: stands === "met" ? null : looks,
    ...whoAndWhen(held.set),
    takenOff: took.map(({ item, by }) => ({ item, ...whoAndWhen(by), why: said.must(by, "why") })),
    remindMe: isSession(ctx) ? reminderOf(shelf, held.key, ctx.caller) : null,
    withheld: isLess || took.length < held.took.length,
  };
}
const reminderOf = (shelf: Shelf, milestone: string, member: Actor): string | null =>
  textOrNull(
    shelf.row(
      sql`SELECT on_day FROM ${REMINDER} WHERE project = ${shelf.project} AND milestone = ${milestone} AND member = ${member} AND ended = 0`,
    )?.on_day,
  );

/** The project's milestones that stand, by their day, and then those taken off, for the call. */
export function milestonesIn(
  reading: Reading,
): readonly { readonly held: MilestoneHeld; readonly shown: C.Milestone }[] {
  const { book, work } = reading.work();
  const said = reading.said(book?.id ?? "");
  const whole = reading.asWhole();
  return [...work.milestones.values()]
    .sort(
      (a, b) =>
        Number(a.off !== null) - Number(b.off !== null) || (a.set.day < b.set.day ? -1 : a.set.day > b.set.day ? 1 : 0),
    )
    .map((held) => ({ held, shown: milestoneShown(reading, whole, said, held) }));
}

const shownOf = (reading: Reading, key: string): C.Milestone => {
  const found = milestonesIn(reading).find(({ held }) => held.key === key);
  if (found === undefined) throw new TypeError("projects: a milestone just written is not in its bundle");
  return found.shown;
};

/** The things a milestone is to wait for, each one the member may see: a question the project draws on, or a step. */
function waitsJudged(
  reading: Reading,
  asked: readonly C.WaitsForAsked[],
): Judged<readonly C.WaitsFor[], "question_unknown" | C.NotDrawnOn | "step_unknown" | C.WaitsForNothing | C.TooMany> {
  if (asked.length > MILESTONES_MAX.items) return refuse("too_many");
  const found: C.WaitsFor[] = [];
  for (const one of asked) {
    if ("question" in one) {
      const question = reading.eyes.question(one.question);
      if (question === null) return refuse("question_unknown", { items: asItems([one.question]) });
      const held = reading.stance(question.id);
      if (held === null || held.stance.state === "left") return refuse("not_drawn_on", { items: [question.id] });
      found.push({ question: question.id });
    } else {
      const step = reading.eyes.step(one.step);
      if (step === null) return refuse("step_unknown", { items: asItems([one.step]) });
      found.push({ step: step.step });
    }
  }
  return found.some((one, at) => found.findIndex((other) => isSame(one, other)) !== at)
    ? refuse("too_many")
    : accept(found);
}

// canon:twv1mv — Milestone
export const setRun: RunOf<typeof C.setMilestone> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const { book, work } = reading.work();
  const had = args.milestone === null ? null : (work.milestones.get(args.milestone) ?? null);
  if (args.milestone !== null && (had === null || had.off !== null)) return refuse("milestone_unknown");
  if ((had?.act ?? null) !== args.was) return refuse("moved");
  const name = lineOf(args.name.words, TEXT_MAX.name);
  const why = args.reason === null ? null : reasonOf(args.reason, TEXT_MAX.reason);
  if (name === null || (args.reason !== null && why === null)) return refuse("text_malformed");
  if (had !== null && why === null) return refuse("reason_missing");
  if (!isCalendarDate(args.day)) return refuse("day_malformed");
  const judged = waitsJudged(reading, args.waitsFor);
  if (!judged.ok) return judged;
  const whole = reading.asWhole();
  const kept = (had?.waitsFor ?? []).filter((item) => !isTold(reading, whole, item));
  if (judged.value.length + kept.length === 0) return refuse("waits_for_nothing");
  const standing = [...work.milestones.values()].filter(({ off }) => off === null).length;
  if (had === null && standing >= MILESTONES_MAX.standing) return refuse("too_many");
  const key = had?.key ?? (`milestone-${state.draw(8)}` as C.MilestoneKey);
  const done = writing(reading, (tx) =>
    accept(
      keepAct(
        reading.shelf,
        tx,
        ctx,
        book ?? { kind: "work" },
        { did: "milestone", key, day: args.day, waitsFor: [...judged.value, ...kept] },
        { text: { words: name, drafted: args.name.drafted }, why },
        { did: "milestone_changed" },
      ),
    ),
  );
  return done.ok ? accept({ milestone: await stirred(reading, shownOf(reading.again(), key)) }) : done;
};

export const takeOffRun: RunOf<typeof C.takeOffMilestone> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const { book, work } = reading.work();
  const had = work.milestones.get(args.milestone);
  if (had === undefined || had.off !== null) return refuse("milestone_unknown");
  if (had.act !== args.was) return refuse("moved");
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  let item: C.WaitsFor | null = null;
  if (args.item !== null) {
    const whole = reading.asWhole();
    item =
      had.waitsFor.find((one) => isSame(one, args.item as unknown as C.WaitsFor) && isTold(reading, whole, one)) ??
      null;
    if (item === null) return refuse("thing_unknown", { items: asItems(Object.values(args.item)) });
    if (had.waitsFor.length === 1) return refuse("waits_for_nothing");
  }
  const done = writing(reading, (tx) => {
    const doing = { did: "took_off", key: had.key, item } as const;
    const kept = keepAct(reading.shelf, tx, ctx, book as Book, doing, { why }, { did: "milestone_changed" });
    if (item === null)
      runIn(tx, sql`DELETE FROM ${REMINDER} WHERE project = ${reading.project} AND milestone = ${had.key}`);
    return accept(kept);
  });
  if (!done.ok) return done;
  return accept({ milestone: await stirred(reading, item === null ? null : shownOf(reading.again(), had.key)) });
};

// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
export const remindRun: RunOf<typeof C.remindMeOfMilestone> = async (state, ctx, args) => {
  const joined = joinedAs(state, ctx, args.project);
  if (!joined.ok) return joined;
  const { shelf } = joined.value;
  const had = joined.value.work().work.milestones.get(args.milestone);
  if (had === undefined || had.off !== null) return refuse("milestone_unknown");
  const { on } = args;
  if (on !== null && !isDayAhead(state, on)) return refuse("day_malformed");
  shelf.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`DELETE FROM ${REMINDER} WHERE project = ${shelf.project} AND milestone = ${had.key} AND member = ${ctx.caller}`,
    );
    if (on !== null)
      runIn(
        tx,
        sql`INSERT INTO ${REMINDER} (project, milestone, member, on_day, ended) VALUES (${shelf.project}, ${had.key}, ${ctx.caller}, ${on}, 0)`,
      );
  });
  return accept({ milestone: shownOf(joined.value.again(), had.key) });
};

export const milestonesRun: RunOf<typeof C.milestones> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const all = milestonesIn(read.value).map(({ shown }) => shown);
  const page = pageOf(["milestones", args.project], all, ({ milestone }) => milestone, args.after, args.limit);
  if (!page.ok) return page;
  return accept({ ...page.value, withheld: all.some(({ withheld }) => withheld), sourceWithheld: false });
};

/** The milestones a member had asked to be reminded of and is no longer there for; none for one who is still in. */
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
export function remindersLeft(shelf: Shelf, member: Actor): readonly C.MilestoneKey[] {
  if (isStillIn(shelf, member)) return [];
  return shelf
    .rows(
      sql`SELECT milestone FROM ${REMINDER} WHERE project = ${shelf.project} AND member = ${member} ORDER BY on_day, milestone`,
    )
    .map(({ milestone }) => String(milestone) as C.MilestoneKey);
}

/** Ends the reminders of whoever is in the project no more. */
export function endReminders(shelf: Shelf, tx: Transaction): void {
  const rows = runIn(tx, sql`SELECT DISTINCT member FROM ${REMINDER} WHERE project = ${shelf.project} AND ended = 0`);
  for (const { member } of rows)
    if (!isStillIn(shelf, String(member) as Actor))
      runIn(tx, sql`UPDATE ${REMINDER} SET ended = 1 WHERE project = ${shelf.project} AND member = ${String(member)}`);
}
