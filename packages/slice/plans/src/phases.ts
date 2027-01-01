// How a phase of a scenario stands (the contract's rule "how a phase starts"): the one place that says whether it has
// started, since when, whether its checkpoint's day has come and which judgment counts. No start is kept: each is worked
// out from the layouts, the judgments and the decisions held and from what matters and duties read, by the door's sight.
// What has to be waited for is asked first (`waitFor`), so that an act judges a phase again inside its transaction.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import {
  CONDITION_UNDETERMINED,
  dutyEnded,
  type ObligationFields,
  type Occurrence,
  obligationOf,
  occurrenceAt,
  occurrencesFor,
  type SourceEnded,
  type Transition,
  transitionsFor,
} from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import type { PhaseStood, PhasesOf } from "./answers.ts";
import { doneFor, firstReached, isUntold } from "./done.ts";
import { daysOfDue } from "./option-dates.ts";
import type { ActHeld, JudgmentHeld, LayoutHeld, Named, PhaseHeld, PlanRows, ScenarioHeld, WordsAt } from "./rows.ts";
import type { Door, Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import { conditionSpelled, daysAfter, everyItem, laterDay, PLANS_PAGE_MAX } from "./values.ts";
import { heldAt } from "./words.ts";

type Start<K extends C.PhaseStart["on"] = C.PhaseStart["on"]> = Extract<C.PhaseStart, { readonly on: K }>;

// ---- since when it is laid out so ----

/** Whether two starts are one. Each is held with its parts in one order. */
export const sameStart = (one: C.PhaseStart, other: C.PhaseStart): boolean =>
  JSON.stringify(one) === JSON.stringify(other);
export const phaseOf = ({ phases }: Pick<LayoutHeld, "phases">, key: string): PhaseHeld | null =>
  phases.find((phase) => phase.key === key) ?? null;

type Laid = {
  /** The act of the layout since which the phase is there, without a break. */
  readonly there: ActHeld;
  /** The one since which it has the start it has, and every layout from that one on. */
  readonly so: ActHeld;
  readonly layouts: readonly LayoutHeld[];
};
/** Since which layouts a phase of the latest one is there, and starts as it does. */
export function laidOf(rows: PlanRows, scenario: string, { key, starts }: PhaseHeld): Laid {
  const layouts = rows.layoutsOf(scenario);
  const from = (fits: (phase: PhaseHeld) => boolean): number =>
    layouts.findLastIndex((layout) => {
      const phase = phaseOf(layout, key);
      return phase === null || !fits(phase);
    }) + 1;
  const there = layouts[from(() => true)];
  const n = from((phase) => sameStart(phase.starts, starts));
  const so = layouts[n];
  if (there === undefined || so === undefined) throw new TypeError("plans: a phase that no layout holds");
  return { there: rows.act(there.act), so: rows.act(so.act), layouts: layouts.slice(n) };
}

// ---- what has to be waited for ----

/** An occurrence of a duty as its changes of state are read: the day of what set it running and of the first day it may
 *  be due, each `null` where none is known, and the second where nothing is owed, or its cited passage was found not to
 *  give the day (`isDueUnfound`); when it was first recorded; how it
 *  stands now; that its source ended before it was due, else `null`; what set it running, as
 *  things a call must see to be told of it; and which it is, by its duty and its key. */
type OccurrenceKnown = {
  readonly triggered: string | null;
  readonly due: string | null;
  readonly known: Instant | null;
  readonly changes: readonly Pick<Transition, "state" | "at" | "asOf" | "derivation">[];
  readonly state: string | null;
  readonly ended: SourceEnded | null;
  readonly setBy: readonly Named[];
  readonly which: readonly [obligation: string, occurrence: string];
};
/** The occurrences that a start may go by, the first set running first; whether another may be missing; whether the
 *  one named is held and the call may not see it; what the call is told went of what these were read by; and the duty of
 *  one named, of which that read doesn't tell all of it. */
type DutyRead = {
  readonly occurrences: readonly OccurrenceKnown[];
  readonly whole: boolean;
  readonly unseen: boolean;
  readonly removed: readonly RemovedNote[];
  readonly named: string | null;
};
export type Waited = {
  readonly duties: ReadonlyMap<string, DutyRead>;
};
/** A start to be told, with the day since which it is laid out so. */
export type Wanted = { readonly starts: C.PhaseStart; readonly from: string | null };

/** A duty of which nothing could be read. */
const UNREAD: DutyRead = { occurrences: [], whole: false, unseen: false, removed: [], named: null };
/** What set an occurrence running: an event, or a request sent, as the one source that sets duties running gives them. */
function setBy({ kind, ref }: Occurrence["trigger"]): readonly Named[] {
  if (kind === "event") return [{ kind, id: ref }];
  return kind === "source" ? [{ kind: "reply", id: ref }] : [];
}
const known = (state: State, obligation: string, occurrence: Occurrence): OccurrenceKnown => ({
  triggered: occurrence.trigger.when?.value ?? null,
  due:
    occurrence.state === "discharged" || occurrence.isDueUnfound === true
      ? null
      : (daysOfDue((at) => state.today(at), occurrence.due)?.first ?? null),
  known: occurrence.transitions[0]?.at ?? null,
  changes: occurrence.transitions,
  state: occurrence.state,
  ended: occurrence.derivation.sourceEnded ?? null,
  setBy: setBy(occurrence.trigger),
  which: [obligation, occurrence.key],
});
/** What the call is told went of what set an occurrence running, and of what met it. */
const goneOf = ({ triggerRemoved, matchRemoved }: Occurrence): readonly RemovedNote[] => [
  ...triggerRemoved,
  ...matchRemoved,
];
/** One occurrence, named. Where the duty's present terms give it no more, what was recorded of it stands. */
async function readNamed(
  { state, ctx }: Eyes,
  obligation: string,
  occurrence: string,
  asOf: string,
): Promise<DutyRead> {
  const { obligations } = state.given;
  const ask = { obligation, occurrence, asOf };
  const read = await occurrenceAt(obligations, ctx, ask);
  const its = { removed: read.ok ? goneOf(read.value.occurrence) : [], named: obligation };
  if (read.ok)
    return { occurrences: [known(state, obligation, read.value.occurrence)], whole: true, unseen: false, ...its };
  const recorded = (by: typeof ctx) =>
    everyItem((after) =>
      transitionsFor(obligations, by, { obligation, occurrence, knownOn: null, after, limit: PLANS_PAGE_MAX }),
    );
  const kept = await recorded(ctx);
  if (kept !== null && kept.length > 0) {
    const which = [obligation, occurrence] as const;
    const one = { triggered: null, due: null, known: null, changes: kept, state: null, ended: null, setBy: [], which };
    return { occurrences: [one], whole: true, unseen: false, ...its };
  }
  const whole = state.given.whole();
  // One told why its event sets nothing running sees it, however others read its amount.
  const isTold = "outside" in read && read.outside !== undefined;
  const unseen =
    !isTold && ((await occurrenceAt(obligations, whole, ask)).ok || ((await recorded(whole)) ?? []).length > 0);
  return { occurrences: [], whole: false, unseen, ...its };
}
/** Every occurrence set running from a day on, and those of a year ahead, by which it is told how early one may fall due.
 *  One set running by what gives no day may be the first of them, unless nothing is owed for it. */
async function readFrom({ state, ctx }: Eyes, obligation: string, from: string, asOf: string): Promise<DutyRead> {
  const untilYearAfter = (day: string) =>
    occurrencesFor(state.given.obligations, ctx, { obligation, asOf, from, to: daysAfter(day, 366) });
  const ahead = await untilYearAfter(state.today() ?? from);
  // What recurs is read for some years back from the last day alone, so a day long past is asked for by itself.
  const near = ahead.ok && ahead.value.from <= from ? ahead : await untilYearAfter(from);
  if (!near.ok || near.value.from > from) return { ...UNREAD, removed: near.ok ? near.value.removed : [] };
  const { occurrences, undated, unread, removed } = near.value;
  // One of which it isn't known whether its event lies within the duty's limits may be none, so it is no first one.
  const isTold = ({ reason }: (typeof occurrences)[number]): boolean =>
    !(CONDITION_UNDETERMINED as readonly (string | null)[]).includes(reason);
  return {
    occurrences: occurrences
      .filter(isTold)
      .map((one) => known(state, obligation, one))
      .toSorted((one, other) => (one.triggered ?? "").localeCompare(other.triggered ?? "")),
    whole: unread.length === 0 && undated.every(({ state: is }) => is === "discharged") && occurrences.every(isTold),
    unseen: false,
    removed: [...removed, ...[...occurrences, ...undated].flatMap(goneOf)],
    named: null,
  };
}
const dutyKey = ({ obligation, occurrence }: Start<"occurrence">, from: string | null): string =>
  JSON.stringify([obligation, occurrence, occurrence === null ? from : null]);

/** Asks what has to be waited for to tell some starts: what is recorded of a duty. One that a door may not see at all
 *  isn't asked for. */
export async function waitFor({ rows, eyes }: Door, wanted: readonly Wanted[]): Promise<Waited> {
  const duties = new Map<string, DutyRead>();
  const asOf = eyes.state.asOf();
  const each = wanted.map(async ({ starts, from }) => {
    if (starts.on !== "occurrence") return;
    const { obligation, occurrence } = starts;
    const key = dutyKey(starts, from);
    if (duties.has(key) || !seesDuty(rows, eyes, obligation)) return;
    duties.set(key, UNREAD);
    if (occurrence !== null) duties.set(key, await readNamed(eyes, obligation, occurrence, asOf));
    else if (from !== null) duties.set(key, await readFrom(eyes, obligation, from, asOf));
  });
  await Promise.all(each);
  return { duties };
}
/** Whether a start waits on a duty, or an occurrence of one, or a matter, that the door may not see: of starts laid out
 *  at any time, each asked once. */
export async function hiddenStarts(
  door: Door,
  starts: readonly C.PhaseStart[],
): Promise<(one: C.PhaseStart) => boolean> {
  const { rows, eyes } = door;
  // The first occurrence is nobody's to hide, so nothing is read of a duty by which one waits for it.
  const { duties } = await waitFor(
    door,
    starts.flatMap((one) => (one.on === "occurrence" ? [{ starts: one, from: null }] : [])),
  );
  return (one) => {
    if (one.on === "matter") {
      const matter = rows.matter(one.matter);
      return matter === null || !eyes.seesMatter(matter);
    }
    if (one.on !== "occurrence") return false;
    return !seesDuty(rows, eyes, one.obligation) || duties.get(dutyKey(one, null))?.unseen === true;
  };
}
export const seesDuty = (rows: PlanRows, eyes: Eyes, id: string): boolean => eyes.sees({ kind: "duty", id }, rows);
/** What there is to wait for of a scenario as it is laid out. */
export const wantedOf = (rows: PlanRows, { scenario, phases }: ScenarioHeld): readonly Wanted[] =>
  phases.map((phase) => ({
    starts: phase.starts,
    from: rows.state.today(laidOf(rows, scenario, phase).so.at),
  }));

/** All that was waited for of a scenario as it is laid out, asked once in a call. */
export const waitedOf = (door: Door, scenario: ScenarioHeld): Promise<Waited> =>
  door.eyes.once(`waited ${scenario.scenario}`, () => waitFor(door, wantedOf(door.rows, scenario)));

// ---- when it starts ----

/** What a start comes to: when what it waits for came, `null` where it hasn't, and `undetermined`; with what that turned
 *  on. */
type Came = {
  readonly at: Instant | "undetermined" | null;
  readonly by: readonly Named[];
  readonly opens?: string | null;
  readonly unseen?: boolean;
  readonly untold?: boolean;
  readonly ended?: SourceEnded | null;
  readonly endedBy?: Named | null;
};
type Asking = {
  readonly door: Door;
  readonly waited: Waited;
  readonly laid: Laid;
  readonly today: string | null;
  readonly other: (key: string) => PhaseStood;
};
const UNSEEN: Came = { at: "undetermined", by: [], unseen: true, untold: true };
const laterInstant = (one: Instant, other: Instant): Instant => (compareInstants(one, other) > 0 ? one : other);

/** What the team does with an option once it holds a phase back no more. */
const OVER: ReadonlySet<C.Disposition> = new Set<C.Disposition>(["done", "declined"]);
/** When a phase was first over without a checkpoint, since another was laid out to follow it: all its options read done
 *  or declined, as it was laid out then. One that holds none is over as it starts. `null` where it never was. */
function overBy({ door: { rows }, laid }: Asking, key: string): Instant | null {
  type Moment = { readonly n: number; readonly at: Instant; readonly phase?: PhaseHeld | null; readonly act?: ActHeld };
  const moments: readonly Moment[] = [
    ...laid.layouts.map((layout) => {
      const { n, at } = rows.act(layout.act);
      return { n, at, phase: phaseOf(layout, key) };
    }),
    ...rows.decisions.map((act) => ({ n: act.n, at: act.at, act })),
  ].toSorted((one, other) => one.n - other.n);
  const reads = new Map<string, C.Disposition>();
  let phase: PhaseHeld | null = null;
  for (const moment of moments) {
    if (moment.phase !== undefined) phase = moment.phase;
    if (moment.act?.did === "option_decided") reads.set(String(moment.act.on), moment.act.said.as);
    const over = phase !== null && phase.checkpoint === null;
    if (over && phase?.options.every((option) => OVER.has(reads.get(option) ?? "open"))) return moment.at;
  }
  return null;
}
/** What a phase that follows another starts by, that other having started: `when` answers of it. */
function following(asking: Asking, key: string, when: (other: PhaseStood) => Instant | null): Came {
  const other = asking.other(key);
  const { started, turnedOn: by, untold } = other;
  if (started === "undetermined") return { at: "undetermined", by, untold };
  if (started === false || other.at === null)
    return { at: null, by, opens: other.opens && daysAfter(other.opens, other.phase.checkpoint?.afterDays ?? 0) };
  const at = when(other);
  // A phase never starts before the one it follows, which may have started anew since it was judged.
  return at === null
    ? { at, by, ...(other.judged === null && other.due !== null ? { opens: other.due } : {}) }
    : { at: laterInstant(at, other.at), by };
}
const judgedAt = ({ rows }: Door, { judged }: PhaseStood): Instant | null =>
  judged === null ? null : rows.act(judged.act).at;

/** When an occurrence that was then the first came to a state, or why that can't be told. */
function changedTo({ occurrences, whole }: DutyRead, state: string): Pick<Came, "at" | "by"> {
  const came = occurrences.flatMap((one, n) => {
    const its = one.changes.find((change) => change.state === state);
    if (its === undefined) return [];
    const { at } = its;
    // One set running earlier and recorded only later wasn't the first yet.
    const before = occurrences
      .slice(0, n)
      .some((other) => other.known !== null && compareInstants(other.known, at) <= 0);
    // What the change rests on beside, as what met it, those who recorded it say.
    return before ? [] : [{ at, by: [...one.setBy, changeId(one, its)] }];
  });
  const [first] = came.toSorted((one, other) => compareInstants(one.at, other.at));
  if (first !== undefined) return first;
  // It stands so, and no change is recorded that the call may see: nobody can say since when.
  return { at: whole && occurrences[0]?.state !== state ? null : "undetermined", by: [] };
}

const changeId = (one: OccurrenceKnown, { state, asOf }: OccurrenceKnown["changes"][number]): Named => ({
  ...{ kind: "change", id: JSON.stringify([...one.which, state, asOf]) },
});
/** The norm or order that a duty which stands rests on, with the portion it names, `null` where it rests on none or the call
 *  sees none. */
export function normBehind(
  { state, ctx }: Eyes,
  obligation: string,
): Extract<ObligationFields["source"], { readonly norm: unknown }> | null {
  const duty = obligationOf(state.given.obligations, ctx, obligation, state.today() ?? "");
  if (!duty.ok || duty.value.withdrawn !== null || !("norm" in duty.value.fields.source)) return null;
  return duty.value.fields.source;
}
/** That the source of the duty waited on ended: before the occurrence was due; or, where one waits for the first and there
 *  is none, before anything set one running, so that none comes. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
function endOf(
  eyes: Eyes,
  { occurrences: [one], whole }: DutyRead,
  { obligation, occurrence }: Start<"occurrence">,
): Pick<Came, "ended" | "endedBy"> {
  if (one !== undefined) {
    const { ended, changes } = one;
    // One recorded by an end on another day, corrected since, may have been told to others.
    const change = changes.findLast(({ derivation: { sourceEnded: by } }) => by && by.lastDay === ended?.lastDay);
    return { ended, endedBy: change === undefined ? null : changeId(one, change) };
  }
  const today = eyes.state.today();
  if (today === null || !whole || occurrence !== null) return {};
  return { ended: dutyEnded(eyes.state.given.obligations, eyes.ctx, obligation, today) };
}

/** The contract's table: by what each kind of start comes. */
const STARTS: { readonly [K in C.PhaseStart["on"]]: (asking: Asking, starts: Start<K>) => Came } = {
  start: ({ laid }) => ({ at: laid.so.at, by: [] }),
  after: (asking, { phase }) =>
    following(asking, phase, (other) => overBy(asking, phase) ?? judgedAt(asking.door, other)),
  judged: (asking, { phase, met }) =>
    following(asking, phase, (other) => (other.judged?.met === met ? judgedAt(asking.door, other) : null)),
  matter: ({ door }, { matter: id, reaches }) => {
    const matter = door.rows.matter(id);
    if (matter === null || !door.eyes.seesMatter(matter)) return UNSEEN;
    const about = doneFor(door, matter);
    const reached = firstReached(about, reaches);
    const by: readonly Named[] = [{ kind: "matter", id }];
    if (reached === "undetermined") return { at: reached, by, untold: isUntold(about.untold) };
    return reached === null ? { at: null, by } : { at: reached.at, by: [...by, ...reached.by] };
  },
  // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
  // canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
  occurrence: ({ door, waited, laid, today }, starts) => {
    if (!seesDuty(door.rows, door.eyes, starts.obligation)) return UNSEEN;
    const read = waited.duties.get(dutyKey(starts, door.rows.state.today(laid.so.at)));
    if (read?.unseen === true) return UNSEEN;
    // Laid out so since a day that nobody can tell, or that was another when it was asked.
    if (read === undefined) return { at: "undetermined", by: [{ kind: "duty", id: starts.obligation }] };
    const came = changedTo(read, starts.state);
    const due = read.occurrences[0]?.due ?? null;
    // Neither can be so before a day that is due has passed.
    const late = starts.state === "overdue" || starts.state === "met_late";
    const opens = late && due !== null ? laterDay(today, daysAfter(due, 1)) : today;
    const by: readonly Named[] = [{ kind: "duty", id: starts.obligation }, ...came.by];
    return { at: came.at, by, opens, ...endOf(door.eyes, read, starts) };
  },
};

// ---- which judgment counts ----

/** Whether a condition is word for word another. One whose words are expunged is the same as itself alone. */
const sameCondition = (rows: PlanRows, one: WordsAt, other: WordsAt): boolean => {
  if (one.act === other.act && one.slot === other.slot) return true;
  const [first, second] = [heldAt(rows, one), heldAt(rows, other)];
  return first !== null && second !== null && conditionSpelled(first) === conditionSpelled(second);
};
/** The judgment of a started phase that counts: the last one made that the door may be told of, while its phase is still
 *  the one judged and asks the same. */
// canon:mjtjfb — A checkpoint's condition is written in words and judged by a member, never by the system
function judgmentOf(
  { rows, eyes }: Door,
  scenario: ScenarioHeld,
  phase: PhaseHeld,
  { there }: Laid,
): JudgmentHeld | null {
  if (scenario.aside !== null || phase.checkpoint === null) return null;
  const last = rows.judgments.findLast(
    (one) => one.scenario === scenario.scenario && one.phase === phase.key && !eyes.turnsOnHiddenCure(one.turnedOn),
  );
  if (last === undefined || rows.act(last.act).n < there.n) return null;
  return sameCondition(rows, last.condition, phase.checkpoint.condition) ? last : null;
}

// ---- all of them ----

/** Every phase as it stands by what was waited for, at once. */
export function standing(door: Door, scenario: ScenarioHeld, waited: Waited): readonly PhaseStood[] {
  const { rows } = door;
  const { state } = rows;
  const today = state.today();
  const stood = new Map<string, PhaseStood>();
  const stand = (phase: PhaseHeld): PhaseStood => {
    const laid = laidOf(rows, scenario.scenario, phase);
    const asking: Asking = { door, waited, laid, today, other: (key) => find(key) };
    const by = STARTS[phase.starts.on] as (asking: Asking, starts: C.PhaseStart) => Came;
    const { at: came, by: turnedOn, opens, unseen = false, untold = false, ...end } = by(asking, phase.starts);
    const started: PhaseStood["started"] = came === "undetermined" ? "undetermined" : came !== null;
    const at = came === null || came === "undetermined" ? null : laterInstant(came, laid.so.at);
    const on = at === null ? null : state.today(at);
    const { checkpoint } = phase;
    return {
      ...{ phase, started, at, on, turnedOn, unseen, untold },
      // One that came to its state before that stays as it was.
      // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
      ended: started === false ? (end.ended ?? null) : null,
      endedBy: started === false ? (end.endedBy ?? null) : null,
      due: on === null || checkpoint === null || scenario.aside !== null ? null : daysAfter(on, checkpoint.afterDays),
      judged: started === true ? judgmentOf(door, scenario, phase, laid) : null,
      opens: started === false ? laterDay(today, opens === undefined ? today : opens) : null,
    };
  };
  // Each phase is laid out so that none waits for itself.
  const find = (key: string): PhaseStood => {
    const known = stood.get(key);
    if (known !== undefined) return known;
    const phase = phaseOf(scenario, key);
    if (phase === null) throw new TypeError("plans: a phase follows one that its scenario doesn't hold");
    const made = stand(phase);
    stood.set(key, made);
    return made;
  };
  return scenario.phases.map(({ key }) => find(key));
}
/** Whether a phase waits for what a source's end took away, itself or by a phase before it: of all of its scenario. */
export function isOver(all: readonly PhaseStood[], { ended, phase: { starts } }: PhaseStood): boolean {
  if (ended !== null) return true;
  const before = "phase" in starts ? all.find(({ phase }) => phase.key === starts.phase) : undefined;
  return before !== undefined && isOver(all, before);
}
// canon:ztvdcy — Scenario
// canon:8ghvb1 — Undetermined is a first-class answer
export const phasesOf: PhasesOf = (door, scenario) =>
  door.eyes.once(`phases ${scenario.scenario}`, async () => standing(door, scenario, await waitedOf(door, scenario)));
