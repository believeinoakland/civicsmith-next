// Milestones and the reminders of them: the three acts, the list, and what a reader is shown of one. How each stands is
// worked out as it is read (`milestone-table.ts`), from where the project stands on a question and where a step is.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  type StanceNow,
  type StanceState,
  stancesNow,
  TEXT_MAX,
  type Wording,
} from "@civicsmith/slice-project-stances";
import { stepOf } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import type { ActBody, StepKept, Waited } from "./acts.ts";
import { actsOf, bundleOf, writeAct } from "./documents.ts";
import { actingIn, type Eyes, eyesOf, Left, type Stands, takingPart } from "./eyes.ts";
import { type MilestoneKept, milestonesFrom, waitedKey } from "./folds.ts";
import { dayLooks, itemStands, milestoneStands } from "./milestone-table.ts";
import { type Entry, pageOf } from "./pages.ts";
import { type Reminder, remindersOf, setReminder } from "./reminders.ts";
import type { State } from "./state.ts";
import { accept, refuse, textOf } from "./values.ts";

export const MILESTONES_MAX: typeof C.MILESTONES_MAX = Object.freeze({ standing: 100, items: 100 });
export const MILESTONE_NEARS_DAYS: typeof C.MILESTONE_NEARS_DAYS = 7;

// ---- how one stands to a reader ----

/** The milestones of a project as one call reads them, everything they name asked for once. */
export class Milestones {
  readonly eyes: Eyes;
  readonly all: ReadonlyMap<C.MilestoneKey, MilestoneKept>;
  readonly #stances: ReadonlyMap<Id<string>, StanceNow>;
  readonly #reminders: ReadonlyMap<C.MilestoneKey, Reminder>;
  readonly #today: string;
  constructor(eyes: Eyes) {
    const { state, project } = eyes;
    this.eyes = eyes;
    this.all = milestonesFrom(actsOf(state, project, "project_milestones"));
    const items = [...this.all.values()].flatMap((one) => [...one.waitsFor, ...one.takenOff.map(({ item }) => item)]);
    const questions = [...new Set(items.flatMap((one) => ("question" in one ? [one.question] : [])))];
    eyes.look(items.map(waitedKey));
    const stances = questions.length === 0 ? [] : stancesNow(state.given.stances, project, questions);
    this.#stances = new Map(stances.map((one) => [one.question, one]));
    this.#today = state.today();
    this.#reminders = remindersOf(eyes);
  }

  /** How one thing waited for that is shown stands. */
  #waited(item: Waited, stands: Stands): C.WaitsForShown {
    if ("question" in item) {
      const drawn: StanceState = this.#stances.get(item.question)?.state ?? "left";
      const known = stands === "gone" && drawn !== "concluded" ? "gone" : drawn;
      return { question: item.question, stands: itemStands({ question: known }) };
    }
    const step = stands === "gone" ? null : stepOf(this.eyes.state.given.steps, this.eyes.ctx, item.step);
    return { step: item.step, stands: itemStands({ step: step?.ok === true ? step.value.state : "deleted" }) };
  }

  /** A milestone as the call reads it, and what is left out of it. */
  shown(one: MilestoneKept): { readonly milestone: C.Milestone; readonly left: Left } {
    const { eyes } = this;
    const left = new Left();
    const waitsFor = one.waitsFor.flatMap((item) => {
      const stands = eyes.waited(item);
      return left.shows(stands) ? [this.#waited(item, stands)] : [];
    });
    const takenOff = one.takenOff.flatMap(({ item, act, by, at, why }) =>
      left.shows(eyes.waited(item)) ? [{ item: bare(item), by, at, why: eyes.written({ act }, why) }] : [],
    );
    const standing = { off: one.off, shown: waitsFor.map(({ stands }) => stands), withheld: left.any };
    const milestone: C.Milestone = {
      milestone: one.milestone,
      act: one.act,
      name: eyes.written(one.set, one.name),
      day: one.day,
      waitsFor,
      stands: milestoneStands(standing),
      looks: dayLooks(standing, one.day, this.#today, MILESTONE_NEARS_DAYS),
      by: one.set.by,
      at: one.set.at,
      takenOff,
      remindMe: this.#reminders.get(one.milestone)?.on ?? null,
      withheld: left.any,
    };
    return { milestone, left };
  }

  /** The caller's own reminder of one, which stands. */
  reminder(milestone: C.MilestoneKey): Reminder | null {
    return this.#reminders.get(milestone) ?? null;
  }

  /** Those that stand first and by their day, then those taken off, each likewise. */
  inOrder(): readonly MilestoneKept[] {
    return [...this.all.values()].sort((a, b) => orderOf(a) - orderOf(b));
  }
}
const bare = (item: Waited): C.WaitsFor => ("question" in item ? { question: item.question } : { step: item.step });
/** Those taken off after any day, and of one day by which was set first. */
const orderOf = ({ off, day, begun }: MilestoneKept): number =>
  (off ? 1e15 : 0) + Number(day.replaceAll("-", "")) * 1e6 + (begun % 1e6);

/** One milestone read anew, for the answer of the act that changed it. */
const answered = (eyes: Eyes, milestone: C.MilestoneKey) => {
  const read = new Milestones(eyes);
  const one = read.all.get(milestone);
  if (one === undefined) throw new TypeError("project-journal: a milestone isn't there once it was written");
  return read.shown(one).milestone;
};

// ---- the acts ----

/** What a milestone is to wait for, as it is kept, of what the member gave; or why it can't. What it waited for already
 *  and the member sees there stays as it was, though the project has left the question or the step is gone since. */
function waitedFor(eyes: Eyes, asked: readonly C.WaitsForAsked[], before: readonly Waited[]) {
  const { state, project } = eyes;
  const there = new Map(before.filter((one) => isShown(eyes, one)).map((one) => [waitedKey(one) as string, one]));
  const fresh = asked.filter((one) => !there.has("question" in one ? one.question : one.step));
  const questions = fresh.flatMap((one) => ("question" in one ? [one.question as Id<"INQ">] : []));
  const unknown = questions.filter((one) => eyes.of(one) !== "seen");
  if (unknown.length > 0) return refuse("question_unknown", { items: unknown });
  const drawn = new Map(stancesNow(state.given.stances, project, questions).map((one) => [one.question, one.state]));
  const undrawn = questions.filter((one) => (drawn.get(one) ?? "left") === "left");
  if (undrawn.length > 0) return refuse("not_drawn_on", { items: undrawn });
  const steps = new Map<string, StepKept>();
  const absent: Id<string>[] = [];
  for (const one of fresh) {
    if ("question" in one) continue;
    const kept = stepKept(eyes, one.step);
    if (kept === null) absent.push(one.step as Id<string>);
    else steps.set(one.step, kept);
  }
  if (absent.length > 0) return refuse("step_unknown", { items: absent });
  return accept(
    asked.map((one): Waited => {
      const key = "question" in one ? one.question : one.step;
      return there.get(key) ?? steps.get(key) ?? { question: key as Id<"INQ"> };
    }),
  );
}
/** A step the call sees, with where it was taken: all of its questions, which the caller may not see every one of. */
export function stepKept(eyes: Eyes, asked: string): StepKept | null {
  const { steps, whole } = eyes.state.given;
  const seen = stepOf(steps, eyes.ctx, asked);
  if (!seen.ok || eyes.of(seen.value.step) !== "seen") return null;
  const all = stepOf(steps, whole(), asked);
  return all.ok ? { step: seen.value.step, place: all.value.place } : null;
}
const isShown = (eyes: Eyes, item: Waited): boolean => {
  const stands = eyes.waited(item);
  return stands === "seen" || stands === "gone";
};
const askedTwice = (asked: readonly C.WaitsForAsked[]) => {
  const keys = asked.map((one) => ("question" in one ? one.question : one.step) as Id<string>);
  return [...new Set(keys.filter((key, i) => keys.indexOf(key) !== i))];
};
const tooMany = (bound: number) => refuse("too_many", { facts: [{ name: "bound", value: bound }] });
/** Refuses an act on a milestone that isn't there, was taken off, or was changed since the member read it. */
function onMilestone(all: ReadonlyMap<string, MilestoneKept>, milestone: string, was: string | null) {
  const facts = [{ name: "milestone", value: milestone }];
  const one = all.get(milestone);
  if (one === undefined) return refuse("milestone_unknown", { facts });
  if (one.act !== was) return refuse("moved", { facts: [...facts, { name: "act", value: one.act }] });
  return one.off ? refuse("milestone_unknown", { facts }) : accept(one);
}

/** Writes an act on the milestones of a project, in the caller's transaction. */
export const writeMilestone = (state: State, tx: Transaction, eyes: Eyes, body: ActBody) =>
  writeAct(state, tx, eyes.ctx, eyes.project, {
    holds: "project_milestones",
    bundle: bundleOf(state, eyes.project, "project_milestones"),
    body,
  });
export const newMilestone = (state: State): C.MilestoneKey => state.drawn("M-", 8) as C.MilestoneKey;

export async function setMilestoneRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly milestone: string | null;
    readonly name: Wording;
    readonly day: string;
    readonly waitsFor: readonly C.WaitsForAsked[];
    readonly reason: string | null;
    readonly was: string | null;
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const name = textOf("name", args.name, TEXT_MAX.name);
  if (!name.ok) return name;
  const reason = args.reason === null ? accept(null) : textOf("reason", args.reason, TEXT_MAX.reason);
  if (!reason.ok) return reason;
  if (!isCalendarDate(args.day)) return refuse("day_malformed", { facts: [{ name: "field", code: "day" }] });
  if (args.waitsFor.length === 0) return refuse("waits_for_nothing");
  if (args.waitsFor.length > MILESTONES_MAX.items) return tooMany(MILESTONES_MAX.items);
  const twice = askedTwice(args.waitsFor);
  if (twice.length > 0) return refuse("too_many", { items: twice });
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const all = milestonesFrom(actsOf(state, eyes.project, "project_milestones"));
    let one: MilestoneKept | null = null;
    if (args.milestone === null) {
      if (args.was !== null) return refuse("moved", { facts: [{ name: "act", value: null }] });
      if ([...all.values()].filter(({ off }) => !off).length >= MILESTONES_MAX.standing)
        return tooMany(MILESTONES_MAX.standing);
    } else {
      const found = onMilestone(all, args.milestone, args.was);
      if (!found.ok) return found;
      if (reason.value === null) return refuse("reason_missing");
      one = found.value;
    }
    const waitsFor = waitedFor(eyes, args.waitsFor, one?.waitsFor ?? []);
    if (!waitsFor.ok) return waitsFor;
    const kept = new Set(waitsFor.value.map(waitedKey));
    const dropped = (one?.waitsFor ?? []).filter((item) => !kept.has(waitedKey(item)));
    // What is withheld from the member stays: the answer says that something is, and the bound is of what they gave.
    const withheld = dropped.filter((item) => !isShown(eyes, item));
    const milestone = one?.milestone ?? newMilestone(state);
    const written = writeMilestone(state, tx, eyes, {
      did: "milestone_set",
      milestone,
      name: name.value,
      day: args.day,
      waitsFor: [...waitsFor.value, ...withheld],
      takenOff: dropped.filter((item) => !withheld.includes(item)),
      reason: reason.value,
    });
    if (written.ok) return accept({ milestone: answered(eyes, milestone) });
    if (written.code === "too_many") return written;
    // A question somebody dismissed for the team, who may not know that this project draws on it. A step is a row, which
    // the record always resolves.
    return refuse("question_unknown", { items: written.items });
  });
}

// canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
export async function takeOffMilestoneRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly milestone: string;
    readonly item: C.WaitsForAsked | null;
    readonly reason: string;
    readonly was: string;
  },
) {
  const before = actingIn(state, ctx, args.project);
  if (!before.ok) return before;
  const reason = textOf("reason", args.reason, TEXT_MAX.reason);
  if (!reason.ok) return reason;
  return state.transact(before.value.project, ctx, (tx) => {
    const again = actingIn(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const all = milestonesFrom(actsOf(state, eyes.project, "project_milestones"));
    const found = onMilestone(all, args.milestone, args.was);
    if (!found.ok) return found;
    const one = found.value;
    const shown = one.waitsFor.filter((item) => isShown(eyes, item));
    let item: Waited | null = null;
    if (args.item !== null) {
      const asked = "question" in args.item ? args.item.question : args.item.step;
      item = shown.find((each) => waitedKey(each) === asked) ?? null;
      if (item === null) return refuse("thing_unknown", { items: [asked as Id<string>] });
      // Judged by what the member sees, so that no refusal says whether what is withheld is still waited for.
      if (shown.length === 1) return refuse("waits_for_nothing");
    }
    const { milestone } = one;
    const written = writeMilestone(state, tx, eyes, {
      did: "taken_off",
      milestone,
      item,
      reason: reason.value,
    });
    if (!written.ok) throw new TypeError("project-journal: taking off made the milestones' document longer");
    return accept({ milestone: item === null ? null : answered(eyes, milestone) });
  });
}

// ---- a reminder ----

export async function remindMeOfMilestoneRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly milestone: string; readonly on: string | null },
) {
  const { on } = args;
  const before = takingPart(state, ctx, args.project);
  if (!before.ok) return before;
  if (on !== null && !isCalendarDate(on)) return refuse("day_malformed", { facts: [{ name: "field", code: "on" }] });
  return state.transact(before.value.project, ctx, (tx) => {
    const again = takingPart(state, ctx, args.project);
    if (!again.ok) return again;
    const eyes = again.value;
    const { project } = eyes;
    const one = milestonesFrom(actsOf(state, project, "project_milestones")).get(args.milestone as C.MilestoneKey);
    // Of one taken off no reminder is set; one set before stands until it is let go of.
    if (one === undefined || (one.off && on !== null))
      return refuse("milestone_unknown", { facts: [{ name: "milestone", value: args.milestone }] });
    const { milestone } = one;
    setReminder(state, tx, eyes, { milestone, on, bundle: bundleOf(state, project, "project_milestones") });
    return accept({ milestone: answered(eyes, milestone) });
  });
}

// ---- the list ----

export async function milestonesRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly after: string | null; readonly limit: number },
) {
  const opened = eyesOf(state, ctx, args.project);
  if (!opened.ok) return opened;
  const read = new Milestones(opened.value);
  const left = new Left();
  const entries: readonly Entry<C.Milestone>[] = read.inOrder().map((one) => {
    const shown = read.shown(one);
    left.add(shown.left);
    return { order: orderOf(one), make: () => shown.milestone };
  });
  const page = pageOf(state, opened.value.project, "rising", entries, args);
  return page.ok ? accept({ ...page.value, ...left.said() }) : page;
}
