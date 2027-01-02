// What shows that the law or the order behind a cited duty ended before the duty fell due: found in the sight of the
// project itself, so that it comes out alike whoever asks. Where the whole record tells otherwise than that sight whether
// the duty was owed, or when, by something not open to all the project, the case says no more than that a record not shown
// is in conflict with the finding (`conflicts.ts`).

import { compare, type DateTime } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import { canonicalJson, type Id, type Instant, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { EndToldOtherwise, EndUnshown, RuleToldOtherwise, RuleUnshown } from "@civicsmith/slice-case-check-forms";
import { dutyBehind } from "@civicsmith/slice-case-evidence";
import type { ChainFinding, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { daysGiven } from "@civicsmith/slice-norm-answers";
import { dueDate } from "@civicsmith/substrate-calendar";
import { type InForceAnswer, inForce, type NormId, normOf, relationsAt } from "@civicsmith/substrate-norms";
import { dueAsked } from "@civicsmith/substrate-obligation-forms";
import {
  dutyEnded,
  type Match,
  type Obligation,
  type ObligationFields,
  type OccurrenceKey,
  type OccurrenceRead,
  obligationOf,
  type SourceEnded,
  stateKnownOn,
} from "@civicsmith/substrate-obligations";
import { datedFactOf, dateGiven, type EventId, eventListed, isDayUnfound } from "@civicsmith/substrate-time";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import { standsCarried } from "./quoted.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson, unique } from "./values.ts";

type Place = { readonly document: Id<string>; readonly extent: Extent };
/** What ended a law: the rule that did, `null` where the law's own words, or an event, give its end; and every place that
 *  shows it, the paper that gives the day of an event among them. */
export type EndFound = { readonly by: NormId | null; readonly from: readonly [Place, ...Place[]] };
/** A cited duty whose law or order ended first: where it is cited, the last day in force, what was found that shows it, and
 *  the documents of the case that do, none where not all that shows it may be told by them (`standsCarried`). */
export type EndedDuty = At &
  SourceEnded & { readonly found: EndFound | null; readonly shownIn: readonly { id: Id<string>; stated: Sha256Hex }[] };

const DAY = 86_400_000;
const dayAfter = (day: string): string => new Date(Date.parse(day) + DAY).toISOString().slice(0, 10);
const isPast = ({ answer, reason }: InForceAnswer) =>
  answer === "not_in_force" && "excludedBy" in reason && reason.excludedBy === "end" ? reason : null;
const lastOf = (when: DateTime): string | null =>
  daysGiven(when as unknown as Parameters<typeof daysGiven>[0], when.zone)?.last ?? null;

/** What shows the end of the law or the order of a duty to a sight, by the norm's own answer on the day after its last;
 *  `null` where that isn't told by one thing alone: another version, or a rule that took its place, may have gone on longer. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
function endFound(
  making: Making,
  source: ObligationFields["source"],
  lastDay: string,
  sight: CallContext,
): EndFound | null {
  if (source.kind !== "norm" && source.kind !== "court") return null;
  const { norms, time } = making.state.given;
  const { norm, path } = source;
  const on = (date: string) => {
    const part = inForce(norms, sight, { norm, path, date });
    return part.ok ? part.value : null;
  };
  const [last, after] = [on(lastDay), on(dayAfter(lastDay))];
  if (last === null || after === null || isPast(last) !== null) return null;
  const end = isPast(after);
  if (end === null) return null;
  /** The paper by which the day of an event is held. */
  const dated = (event: EventId): { readonly at: Place; readonly last: string | null } | null => {
    const by = eventListed(time, sight, event)?.attestations.find(({ governs }) => governs)?.by;
    const fact = by !== undefined && "datedFact" in by ? datedFactOf(time, sight, by.datedFact) : null;
    // By a paper found not to give the day nothing shows it.
    if (fact === null || fact.inText === false) return null;
    const { document, extent } = fact.passage;
    return { at: { document, extent: extent as Extent }, last: lastOf(fact.value as unknown as DateTime) };
  };
  if (end.boundBy !== null) {
    const all = relationsAt(norms, sight, norm, "temporal");
    const one = all.ok ? all.value.find(({ id, to }) => id === end.boundBy && to.norm === norm) : undefined;
    if (one === undefined) return null;
    const { cites, effective, from } = one;
    const act: Place = { document: cites.document, extent: cites.extent as Extent };
    if (effective === null || !("event" in effective)) return { by: from.norm, from: [act] };
    const day = dated(effective.event);
    return day === null ? null : { by: from.norm, from: [act, day.at] };
  }
  const read = normOf(norms, sight, norm);
  const bound = read.ok ? read.value.period.end : null;
  if (bound === null || !bound.stated) return null;
  const { at, last: until } =
    "event" in bound
      ? (dated(bound.event) ?? { at: null, last: null })
      : {
          at: { document: bound.cites.document, extent: bound.cites.extent as Extent },
          last: lastOf(bound.date as unknown as DateTime),
        };
  return at === null || until !== lastDay ? null : { by: null, from: [at] };
}

/** Whether a duty's law or order had ended before it fell due, as a sight has it: `null` where it hadn't, or that can't be
 *  told, and `met` for one met in time, of which nobody says it. `isBefore` is there where it had ended before the day that
 *  set the duty running, so that to that sight there was never such a duty, met or not. */
type End = (SourceEnded & { readonly isBefore?: true }) | "met" | null;
const endOf = ({ read, ended }: Awaited<ReturnType<typeof dutyBehind>>): End => {
  if (ended !== null) return { ...ended, isBefore: true };
  if (!read.ok) return null;
  const { state, derivation } = read.value.occurrence;
  return state === "met" ? "met" : (derivation.sourceEnded ?? null);
};
const isBefore = (one: End): boolean => one !== null && one !== "met" && one.isBefore === true;
/** Whether one sight tells the end otherwise than another: one has it and the other doesn't, one has it before the
 *  duty was set running and the other doesn't, or they give days that can't both be so, since a day not exact is the latest
 *  it may be. */
function isOtherwise(one: End, other: End): boolean {
  if (isBefore(one) || isBefore(other)) return isBefore(one) !== isBefore(other);
  if (one === "met" || other === "met") return false;
  if (one === null || other === null) return one !== other;
  const isPastIt = (a: SourceEnded, b: SourceEnded) => a.exact && a.lastDay > b.lastDay;
  return isPastIt(one, other) || isPastIt(other, one);
}
/** Something that the case says of a law, of which something that not all the project may see tells otherwise than the
 *  project's own papers: the finding that this bears on, its key, whether the call sees nothing of that, and what an owner
 *  is told. */
export type LawApart = {
  readonly question: Id<"INQ">;
  readonly key: EndUnshown | RuleUnshown;
  readonly unseen: boolean;
  readonly end: EndToldOtherwise | RuleToldOtherwise;
};
/** A cited duty of which that is so, or a connection by its event (`event-apart.ts`): where it is cited, and what the case
 *  calls it. */
export type EndApart = At & LawApart & { readonly duty: string };
/** The match by which a member held a duty, or what an office may not do, to be excused by one of its exceptions, where
 *  that governs to a sight. */
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
const excuseOf = ({ read }: Awaited<ReturnType<typeof dutyBehind>>): Match | null => {
  const match = read.ok ? read.value.occurrence.match : null;
  return match === null || match.exception === null ? null : match;
};
type Occurring = Extract<LegTarget, { readonly kind: "occurrence" }>;
/** One name for a duty as it fell due once: nothing of what tells its end is in it. */
export const endKey = ({ obligation, occurrence }: Pick<Occurring, "obligation" | "occurrence">): EndUnshown =>
  `${obligation} ${occurrence}` as EndUnshown;
/** The end of a cited duty's law or order as the project's own sight has it, `null` for none, and the match by which it was
 *  excused (`excuse`), as the case states them whoever asks. Whatever else tells otherwise whether the duty was owed, or
 *  when, as that its law began later or that its event was on another day (`apart` of `dutyBehind`), or tells that end
 *  otherwise, or whether it was excused, is kept for `conflicts.ts`, once for a finding, since one may cite a duty in both
 *  roles and an owner acknowledges it by the finding and the duty. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export async function endOwn(
  making: Making,
  target: Occurring,
  at: At,
  asOf: Instant,
  { source, duty }: { readonly source: ObligationFields["source"]; readonly duty: string },
): Promise<{ readonly end: SourceEnded | null; readonly excuse: Match | null }> {
  const { state, project, ctx } = making;
  const { obligation, occurrence } = target;
  const asked = { obligation, occurrence, asOf };
  const { evidencing, whole: ofAll } = state.given;
  const seen = async (sight: CallContext) => {
    const read = await dutyBehind(evidencing, sight, project, asked);
    return { end: endOf(read), apart: read.apart, excuse: excuseOf(read) };
  };
  const { end: own, excuse } = await seen(ownSightOfRules(state, project));
  const [whole, mine] = [await seen(ofAll()), await seen(ctx)];
  const isApart = ({ end, apart, excuse: its }: typeof whole): boolean =>
    apart || isOtherwise(own, end) || (its === null) !== (excuse === null);
  const key = endKey(target);
  const isKept = making.endsApart.some((one) => one.key === key && one.question === at.question);
  if (isApart(whole) && !isKept) {
    const { end } = mine;
    const last =
      end === null || end === "met" || !isOtherwise(own, end)
        ? null
        : { day: end.lastDay, exact: end.exact, of: openedBy(endFound(making, source, end.lastDay, ctx)) };
    making.endsApart.push({ ...at, key, duty, unseen: !isApart(mine), end: { leg: at.leg, last } });
  }
  return { end: own === "met" ? null : own, excuse };
}
/** What a leg says of that match: the exception in the words that the version it was made by has, where the case shows the
 *  passage cited for it, and else that it isn't shown. */
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
export function excusedStated(
  making: Making,
  excuse: Match | null,
  { versions }: Obligation,
): Pick<CitedOccurrence, "excused"> {
  if (excuse === null) return {};
  const its = versions.find(({ version }) => version === excuse.version)?.fields.exceptions[excuse.exception ?? -1];
  const one = its === undefined ? null : making.stated(its.cites.document);
  const isShown = its !== undefined && one !== null && standsCarried(making, one, its.cites.extent as Extent);
  return { excused: isShown ? { exception: its.words, shownIn: [one.stated] } : { exception: null, shownIn: [] } };
}
const openedBy = (found: EndFound | null): Id<string> | null => found?.by ?? found?.from[0].document ?? null;

/** What set a cited duty running, as the project's own papers have it: the event, whose day is asked for anew, so that none
 *  is kept once the paper that gives it is expunged; or, where it was none, the day that its schedule gives. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type SetRunning = { readonly event: string | null; readonly day: string | null };
export function setRunning({ occurrence: { trigger, derivation } }: OccurrenceRead): SetRunning {
  const isEvent = trigger.kind === "event";
  return { event: isEvent ? trigger.ref : null, day: isEvent ? null : dayGiven(derivation.triggerDate) };
}
const dayGiven = (when: unknown): string | null => {
  const its = when as DateTime | null;
  return its === null ? null : (daysGiven(its as unknown as Parameters<typeof daysGiven>[0], its.zone)?.first ?? null);
};
/** A day by the team's own calendar. */
function dayHere({ given }: State, day: string | null): DateTime | null {
  const zone = given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  const its = { value: day, precision: "day", zone: typeof zone?.value === "string" ? zone.value : "UTC" };
  return day === null ? null : (its as unknown as DateTime);
}
/** Whether an event has a day to a sight that no paper was found to give; and whether it gives any, found or not, as one
 *  that was called off doesn't. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
const eventStands = ({ given }: State, sight: CallContext, event: string) => {
  const its = eventListed(given.time, sight, event as Id<string>);
  return {
    isUngiven: its !== null && isDayUnfound(given.time, sight, its),
    isOn: its !== null && dateGiven(its) !== null,
  };
};
/** The day that an event gives to what is dated by it, to a sight; `null` for none, and for one that no paper gives. */
const eventDay = ({ given }: State, sight: CallContext, event: string): DateTime | null => {
  const its = eventListed(given.time, sight, event as Id<string>);
  return its === null || isDayUnfound(given.time, sight, its) ? null : (dateGiven(its) as DateTime | null);
};
/** The one day that a duty was due to a sight, `null` for none, counted from what set it running as
 *  `substrate/obligations` counts it, but answered at once. */
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
export function dueTo(
  state: State,
  sight: CallContext,
  fields: ObligationFields,
  { event, day }: SetRunning,
): DateTime | null {
  const { trigger: set } = fields;
  const own = set.kind === "date" ? set.date : dayHere(state, day);
  const when = event === null ? own : eventDay(state, sight, event);
  const trigger = { kind: event === null ? "date" : "event", ref: event ?? "", when, label: null };
  const ask = when === null ? null : dueAsked(fields, trigger as Parameters<typeof dueAsked>[1]);
  const read = ask === null ? null : dueDate(state.given.calendar, sight, ask);
  // One whose event can't be told at the moment is no day that moved.
  if (read?.ok === false && read.code === "when_stale") throw new TypeError("case-checks: a due day can't be told");
  const its = read?.ok && "due" in read.value ? read.value.due : null;
  return its !== null && typeof its === "object" && "value" in its ? (its as DateTime) : null;
}
/** The day a duty was due, as the case states it. */
type DueSaid = { readonly value: string; readonly precision: string } | null;
/** What something not open to all the project tells of a cited duty otherwise than the project's own sight, one yes or no
 *  each: whether its law or order had ended before it fell due, and when, unless it was met in time by then; whether that
 *  was out of force on the day that set it running, or on the day it was due where that came first; whether the event that did was on
 *  another day, or was called off; and whether it was due on another day though that wasn't, as where a line between offices tells by
 *  whose closed days it is counted. Asked at once and of nobody. It is kept as one mark under the project's secret, since each tells what is
 *  hidden; as `null` where that can't be told, and as a mark of its own of a duty that is held no more or was withdrawn. What it
 *  comes to for the duty only judging the case again tells. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const dutyApart = (
  state: State,
  project: Id<string>,
  of: Pick<Occurring, "obligation" | "occurrence"> & { readonly by: SetRunning | null; readonly due: DueSaid },
  today: string,
): Sha256Hex | null => apartMark(state, project, of, toldApart(state, project, of, today));
const apartMark = (state: State, project: Id<string>, of: Parameters<typeof endKey>[0], told: string) =>
  state.under(project, `apart ${endKey(of)} ${told}`);
/** The same where nothing tells any of the four otherwise, so that a conflict that a prepared case states of it is none. */
export const apartInNothing = (state: State, project: Id<string>, of: Parameters<typeof endKey>[0]): Sha256Hex | null =>
  apartMark(state, project, of, "no no no no");

function toldApart(
  state: State,
  project: Id<string>,
  { obligation, occurrence, by, due }: Parameters<typeof dutyApart>[2],
  today: string,
): string {
  const { obligations, whole } = state.given;
  const held = obligationOf(obligations, whole(), obligation, today);
  if (!held.ok || held.value.withdrawn !== null) return "not asked";
  const [own, all] = [ownSightOfRules(state, project), whole()];
  const event = by?.event ?? null;
  const last = due?.precision === "day" ? due.value : null;
  const whenOf = (sight: CallContext): DateTime | null => (event === null ? null : eventDay(state, sight, event));
  const set = event === null ? (by?.day ?? null) : dayGiven(whenOf(own));
  const day = set !== null && last !== null && last < set ? last : set;
  /** An end that came once the duty was due is nothing to it. */
  const endIn = (sight: CallContext): SourceEnded | null => {
    const ended = dutyEnded(obligations, sight, obligation, today);
    return ended === null || (last !== null && ended.lastDay >= last) ? null : ended;
  };
  const isOutOn = (sight: CallContext): boolean => {
    const read = day === null ? null : obligationOf(obligations, sight, obligation, day);
    const force = read?.ok && "answer" in read.value.inForce ? read.value.inForce.answer.answer : null;
    return force === "not_in_force" || force === "overridden";
  };
  const isMet = [own, all].some((sight) => {
    const known = stateKnownOn(obligations, sight, held.value.id, occurrence as OccurrenceKey, today);
    return known.ok && known.value?.state === "met";
  });
  const [mine, its] = [whenOf(own), whenOf(all)];
  // As `dutyBehind` has it: a day that no paper gives is another's beside none, but one called off is off all the same.
  const stands = event === null ? [] : [own, all].map((sight) => eventStands(state, sight, event));
  const isGiven = !stands.some(({ isUngiven }) => isUngiven);
  const isOff = stands[0]?.isOn === true && stands[1]?.isOn === false;
  const isMoved = isOff || (isGiven && isAnotherDay(mine, its));
  const [due1, due2] =
    isMoved || !isGiven || by === null
      ? [null, null]
      : [own, all].map((sight) => dueTo(state, sight, held.value.fields, by));
  const told = [
    // Nor is any to one met in time; and one less exact, within which the other lies, tells nothing otherwise.
    !isMet && isOtherwise(endIn(own), endIn(all)),
    isOutOn(own) !== isOutOn(all),
    isMoved,
    // As `dutyBehind` has it.
    isAnotherDay(due1 ?? null, due2 ?? null) &&
      (due2 != null || canonicalJson(asJson(mine)) === canonicalJson(asJson(its))),
  ];
  return told.map((is) => (is ? "yes" : "no")).join(" ");
}
/** Whether a day that the project's own papers give can't be so where another is, or there is none: as `dutyBehind` has it. */
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
export function isAnotherDay(own: DateTime | null, other: DateTime | null): boolean {
  if (own === null || other === null) return own !== null;
  const order = compare(own, other);
  return order === "before" || order === "after";
}

/** Keeps what a cited duty whose law or order ended rests on for that, and gives what its leg says of it where the case's
 *  own documents show it. Any other end waits until the rest of the case is stated, since only then can be told whether
 *  what shows it may be named (`left-out.ts`). */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function endedStated(
  making: Making,
  at: At,
  { lastDay, exact }: SourceEnded,
  source: ObligationFields["source"],
): Pick<CitedOccurrence, "ended"> {
  const found = endFound(making, source, lastDay, ownSightOfRules(making.state, making.project));
  const shown = (found?.from ?? []).flatMap(({ document, extent }) => {
    const one = making.stated(document);
    return one !== null && standsCarried(making, one, extent) ? [{ id: document, stated: one.stated }] : [];
  });
  const shownIn = found !== null && shown.length === found.from.length ? shown : [];
  making.ended.push({ ...at, lastDay, exact, found, shownIn });
  return shownIn.length === 0
    ? {}
    : { ended: { lastDay, exact, shownIn: unique(shownIn.map(({ stated }) => stated)) } };
}

/** The chain with each duty saying that its law or order ended, where what shows that is named as left out. */
export const withEnds = (
  chain: readonly ChainFinding[],
  ended: readonly (Pick<EndedDuty, "lastDay" | "exact" | "leg"> & { readonly finding: string })[],
): readonly ChainFinding[] =>
  ended.length === 0
    ? chain
    : chain.map((finding) => ({
        ...finding,
        legs: finding.legs.map((one, leg) => {
          const its = ended.find((end) => end.finding === finding.key && end.leg === leg);
          if (its === undefined || !("occurrence" in one)) return one;
          const { lastDay, exact } = its;
          return { ...one, occurrence: { ...one.occurrence, ended: { lastDay, exact, shownIn: [] } } };
        }),
      }));
