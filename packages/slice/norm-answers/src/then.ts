// What a norm said on the day of an act, as it is shown to a call: the norm's own answers on the day the event gives.
import type { PortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { EntityId } from "@civicsmith/substrate-entities";
import { type BindingRead, bindingTurnsOn, binds, bodiesAbove, daysToAsk } from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  inForce,
  inForceTurns,
  type NormId,
  type NormUnknown,
  normDocuments,
  normOf,
  type PortionUnknown,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { dateGiven, type EventId, eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { daysGiven } from "./act.ts";
import { isSeen } from "./counts.ts";
import { onceHeld } from "./once.ts";
import { forceHeld, forceTurnsHeld, portionsHeld } from "./recorded.ts";
import { eventNow, officeNow } from "./spelling.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

/** The first and the last day an act may have been on, or that it has none. */
export type ActDay = { readonly first: string; readonly last: string } | "undated";
/** Both of a norm's answers, before what is withheld of them is taken out. */
type Said = { readonly inForce: NonNullable<C.NormThen["inForce"]>; readonly binds: NonNullable<C.NormThen["binds"]> };
type NormAt = { readonly norm: string; readonly portion: PortionPath | null };
type ActAt = { readonly event: string; readonly office: string };
type Told = C.NormThen;

// ---- the day of the act ----

/** The zone a day is read in: the team's jurisdiction's, `null` where its profiles state none or don't agree. */
export function zoneOf(state: State): string | null {
  const zone = state.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
  return typeof zone?.value === "string" ? zone.value : null;
}
type Dated = ReturnType<typeof eventDateHeld>;
/** Both ends of what an event gives, as days of the team's zone, or of the event's own where the team has none. One that an open end leaves without a first or a last
 *  day can't be judged at both ends, and so is as undated. */
export function dayOf(state: State, when: Dated): ActDay {
  if (when === null) return "undated";
  return daysGiven(when, zoneOf(state) ?? when.zone) ?? "undated";
}

export const actDay = (state: State, event: string): ActDay => dayOf(state, eventDateHeld(state.given.time, event));
/** The day as a call reads it, which may not see what dates the event; and `null` where it doesn't see the event. */
export function actDaySeen(state: State, ctx: CallContext, event: string): ActDay | null {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? dayOf(state, dateGiven(read.value)) : null;
}

/** What went of several answers: of each letter the last day, the letters in the order of their ids. */
function notesOf(...each: readonly (readonly RemovedNote[] | undefined)[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of each.flatMap((notes) => notes ?? [])) {
    const held = last.get(note.document);
    if (held === undefined || held.on < note.on) last.set(note.document, note);
  }
  return [...last.values()].sort((one, other) => (one.document < other.document ? -1 : 1));
}

// ---- what a norm said then ----

type InForce = Said["inForce"];
type Binds = Said["binds"];
type Several<T> = readonly [T, ...T[]];
/** What the days' answers come to: the one that all give; and where they differ, undetermined, by the reason of the first
 *  that is so already, or else since the act has no exact day. Two versions in force are two answers. What went of any
 *  day's answer is told with the one. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:tnxf4b — The removal of cited material is never silent
const forceOver = (all: Several<InForceAnswer>, event: EventId): InForceAnswer =>
  withNotes(forceOnAll(all, event), notesOf(...all.map(({ removed }) => removed)));
const withNotes = (answer: InForceAnswer, removed: readonly RemovedNote[]): InForceAnswer =>
  removed.length === 0 ? answer : { ...answer, removed };
function forceOnAll(all: Several<InForceAnswer>, event: EventId): InForceAnswer {
  const unsure = all.find(({ answer }) => answer === "undetermined");
  if (unsure !== undefined) return unsure;
  const [first] = all;
  const versions = [...new Set(all.map(({ version }) => version))];
  const isAlike = all.every(({ answer }) => answer === first.answer);
  if (isAlike && versions.length === 1) return first;
  const reason = isAlike ? { versionsCover: versions.filter((one) => one !== null) } : { eventUndated: event };
  return { answer: "undetermined", reason, version: null };
}
const undated: BindingRead = Object.freeze({
  answer: "undetermined",
  why: "date_undetermined",
  restsOn: [],
  removed: [],
});
const bindsOver = (all: Several<BindingRead>): BindingRead => ({
  ...bindsOnAll(all),
  removed: notesOf(...all.map(({ removed }) => removed)),
});
function bindsOnAll(all: Several<BindingRead>): BindingRead {
  // That nothing is recorded for one day is no reason where something recorded binds on another.
  const unsure = all.find((one) => one.answer === "undetermined" && one.why !== "not_recorded");
  if (unsure !== undefined) return unsure;
  const [first] = all;
  return all.every((one) => one.answer === first.answer && isOutside(one) === isOutside(first)) ? first : undated;
}
/** Whether the record shows that a norm doesn't reach the body, which is recorded as outside it. */
export const isOutside = ({ answer, restsOn }: BindingRead): boolean =>
  answer === "benchmark" && restsOn.some((one) => "outside" in one);

/** What an act with no date comes to: it asks the norm nothing. */
const askedNothing = (event: EventId): Said => ({
  inForce: { answer: "undetermined", reason: { eventUndated: event }, version: null } as InForce,
  binds: undated as Binds,
});
/** Whether a norm binds, where its owners don't answer. */
const unanswered: BindingRead = Object.freeze({
  answer: "undetermined",
  why: "not_recorded",
  restsOn: [],
  removed: [],
});
/** What stands in for the answers of a norm's owners where they give nobody any, as of a portion held no more: with what
 *  the call is told went of the norm, the portion among it. */
// canon:tnxf4b — The removal of cited material is never silent
function untold(state: State, ctx: CallContext, norm: NormId): Said {
  const held = normOf(state.given.norms, ctx, norm);
  const answer: InForceAnswer = { answer: "undetermined", reason: { noVersionDecides: [norm] }, version: null };
  return {
    inForce: withNotes(answer, held.ok ? held.value.removed : []) as InForce,
    binds: unanswered as Binds,
  };
}

/** The days of an act of several on which the call is told whether a norm bound the office: whether it did may turn between
 *  the first and the last too (`daysToAsk`). */
function daysBinding(
  state: State,
  ctx: CallContext,
  norm: NormId,
  body: EntityId,
  days: Exclude<ActDay, "undated">,
): readonly string[] {
  const { bindings } = state.given;
  const above = bodiesAbove(bindings, ctx, { body, date: null });
  const turns = above.ok
    ? bindingTurnsOn(bindings, ctx, norm, (one) => officeNow(state, one) === body, above.value.above)
    : above;
  return daysToAsk(days, turns.ok ? turns.value : []);
}

// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export function normThen(
  state: State,
  ctx: CallContext,
  { norm, portion }: NormAt,
  { event, office }: ActAt,
  day: ActDay,
): Outcome<Said, NormUnknown | PortionUnknown> {
  const { norms } = state.given;
  const acted = eventNow(state, event);
  if (day === "undated") return accept(askedNothing(acted));
  // Of a norm named by no portion the act is judged by the whole, so what was done to a part of it counts.
  const asked = { norm: norm as NormId, path: portion, asRule: portion === null };
  // Its owner refuses a portion that it doesn't hold, and answers of one that was withdrawn that this isn't known.
  const first = inForce(norms, ctx, { ...asked, date: day.first });
  if (!first.ok) {
    if (first.code === "date_malformed") throw new TypeError("norm-answers: an act's day was refused as a date");
    return refuse(first.code);
  }
  const force = (date: string) => must(inForce(norms, ctx, { ...asked, date }), "whether a held norm was in force");
  // It may turn between the first day and the last too: what the call may not see gives no day.
  const turns = day.first === day.last ? null : must(inForceTurns(norms, ctx, asked), "when a held norm turns");
  const later = turns === null ? [] : daysToAsk(day, [turns]).slice(1);
  return accept({
    inForce: forceOver([first.value, ...later.map(force)], acted) as InForce,
    binds: bindsThen(state, ctx, { norm, portion }, office, day),
  });
}
/** Whether a held norm, or the portion of it, bound the office on the days of an act: a part of it may be all that a law
 *  imposed or a body adopted. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
function bindsThen(
  state: State,
  ctx: CallContext,
  { norm, portion }: NormAt,
  office: string,
  day: Exclude<ActDay, "undated">,
): Binds {
  const asked = { norm: norm as NormId, path: portion, body: officeNow(state, office) };
  const binding = (date: string): BindingRead => {
    const answer = binds(state.given.bindings, ctx, { ...asked, date });
    return answer.ok ? answer.value : unanswered;
  };
  const between = day.first === day.last ? [] : daysBinding(state, ctx, asked.norm, asked.body, day).slice(1);
  return bindsOver([binding(day.first), ...between.map(binding)]) as Binds;
}

/** The same, each answer by itself and `null` where it is refused. Whether a portion binds is answered though the call isn't
 *  told that the norm holds it. */
function answered(...[state, ctx, named, act, day]: Parameters<typeof normThen>): Told {
  if (day === "undated") return askedNothing(eventNow(state, act.event));
  const both = normThen(state, ctx, named, act, day);
  if (both.ok) return both.value;
  const isHeld = normOf(state.given.norms, ctx, named.norm as NormId).ok;
  return { inForce: null, binds: isHeld ? bindsThen(state, ctx, named, act.office, day) : null };
}

// ---- what is kept from the assistant ----

/** The kind of norm whose text may be kept inside the team. */
const MAY_BE_KEPT = "standard";
/** Whether a norm is of that kind. */
export function mayBeKept({ given: { norms, whole } }: State, norm: NormId): boolean {
  const read = normOf(norms, whole(), norm);
  return read.ok && read.value.kind === MAY_BE_KEPT;
}
/** The documents of a norm's text that are kept from a call for its class, though it may see each: those that a member
 *  of the same sight is told of. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textKept(state: State, ctx: CallContext, norm: string): readonly string[] {
  const { norms, whole } = state.given;
  const held = normDocuments(norms, whole(), norm as NormId);
  if (!held.ok || !mayBeKept(state, norm as NormId)) return [];
  const told = normDocuments(norms, ctx, norm as NormId);
  return told.ok ? held.value.filter((one) => !told.value.includes(one) && isSeen(state, ctx, one)) : [];
}
/** Whether a version reads undetermined to a call on a day for want alone of a record that it was known in force, whose
 *  source lies in a text kept from it. */
function lacksKnown(state: State, ctx: CallContext, norm: string, date: string): boolean {
  const asked = { norm: norm as NormId, date };
  const [read, held] = [ctx, state.given.whole()].map((call) => versionInForce(state.given.norms, call, asked));
  if (!read?.ok || !held?.ok || read.value.answer.answer !== "undetermined") return false;
  return held.value.knownThrough.some(({ source }) => isSeen(state, ctx, source.document));
}
/** Which answers to a call rest on a text kept from it: whether a portion of it was in force; or one of another norm that
 *  it overrides on any day of the act, `actual` to the whole record; and whatever is undetermined since nothing tells how long a version was in force. It is judged by what
 *  the call reads, so that nothing hidden from it for another reason bears on this. */
function restsOnKept(
  ...[state, ctx, one, , day, read, actual]: [...Parameters<typeof normThen>, read: Told, actual: ActDay]
): Readonly<Record<keyof Told, boolean>> {
  const { norm, portion } = one;
  // One that was withdrawn is withheld as it was: what is kept from a call for its class doesn't tell it of that.
  const portions = portion === null ? null : portionsHeld(state, norm as NormId);
  const at = portions?.ok ? portions.value.find(({ path }) => path === portion) : undefined;
  const isOfKept =
    read.inForce === null && at !== undefined && textKept(state, ctx, norm).includes(at.passage.document);
  // By each day's own answer: what they come to together names no override that stood on some of them alone.
  const asked = (named: string, path: PortionPath | null, on: ActDay, asRule = false): readonly string[] => {
    if (on === "undated") return [];
    const turns = forceTurnsHeld(state, { norm: named as NormId, path, asRule });
    return daysToAsk(on, turns.ok ? [turns.value] : []);
  };
  const overriding = (date: string): readonly NormId[] => {
    const told = forceHeld(state, { norm: norm as NormId, path: portion, date, asRule: portion === null });
    return told.ok && "overriddenBy" in told.value.reason ? [told.value.reason.overriddenBy.norm] : [];
  };
  const isOverridden = [...new Set(asked(norm, portion, actual, portion === null).flatMap(overriding))].some(
    (by) => normOf(state.given.norms, ctx, by).ok && textKept(state, ctx, by).length > 0,
  );
  const lacks = (answer: Told[keyof Told]) =>
    answer?.answer === "undetermined" &&
    [norm, ...idsIn(answer, "STD")].some((named) =>
      asked(named, null, day).some((date) => lacksKnown(state, ctx, named, date)),
    );
  const { binds } = read;
  const isUnsure = binds?.answer === "undetermined" && binds.why === "in_force_undetermined";
  return { inForce: isOfKept || isOverridden || lacks(read.inForce), binds: isUnsure && lacks(binds) };
}
/** What a call is told that a norm said on the day of an act: what the norm's owners answer it, by which what it may not
 *  see is as none (`8vc2p7`), so nothing hidden changes it. An answer that rests on a text kept from its class alone, as
 *  from the assistant, is `null`, and whoever shows it says that something is withheld. A determination and a comparison
 *  are read by it; what stirred and what fell are not. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:m3nb22 — A count is a disclosure
export function normTold(state: State, ctx: CallContext, one: NormAt, act: ActAt): Told {
  const day = actDaySeen(state, ctx, act.event) ?? "undated";
  const whole = state.given.whole();
  const heldOn = (on: ActDay) =>
    onceHeld(state, `told ${canonicalJson([one.norm, one.portion, act.event, act.office, on])}`, () =>
      answered(state, whole, one, act, on),
    );
  const read = ctx === whole ? heldOn(day) : answered(state, ctx, one, act, day);
  const isKept = restsOnKept(state, ctx, one, act, day, read, actDay(state, act.event));
  // The norm is read once more only where one of its answers is lacking, which is seldom.
  const none = read.inForce === null || read.binds === null ? untold(state, ctx, one.norm as NormId) : null;
  return {
    inForce: isKept.inForce ? null : (read.inForce ?? none?.inForce ?? null),
    binds: isKept.binds ? null : (read.binds ?? none?.binds ?? null),
  };
}

/** Every id of a kind that stands anywhere in an answer. */
export function idsIn(answer: unknown, prefix: string, found: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof answer === "string") {
    if (answer.startsWith(`${prefix}-`)) found.add(answer);
  } else if (typeof answer === "object" && answer !== null)
    for (const one of Object.values(answer)) idsIn(one, prefix, found);
  return found;
}
/** Every document that stands anywhere in an answer: a file's record, or an observation that a member wrote down. */
export const documentsIn = (answer: unknown): readonly string[] => [...idsIn(answer, "INFO"), ...idsIn(answer, "OBS")];
