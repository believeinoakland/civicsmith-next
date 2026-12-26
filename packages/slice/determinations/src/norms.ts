// The day of an act, what a norm said on it, and when a norm is refused: one function over what the norm's two owners
// answer, by which `determine` refuses and by which a norm that stands in a determination has fallen.
import { bounds, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { adoptionsOf, type Binding, binds } from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  inForce,
  type NormId,
  type NormUnknown,
  normDocuments,
  normOf,
  type PortionUnknown,
  portionOf,
  relationsAt,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { dateGiven, type EventId, eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ActDay, ActDayOf, NormFallsBy, NormThen, NormThenOf, NormTold, NormToldOf } from "./forms.ts";
import { eventNow, officeNow } from "./spelling.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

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
  const { earliest, latest } = { earliest: null, latest: null, ...bounds(when) };
  if (earliest === null || latest === null) return "undated";
  const zone = zoneOf(state) ?? when.zone;
  // `latest` is the first instant after it, so the last day is that of the second before.
  const before = `${new Date(Date.parse(latest) - 1000).toISOString().slice(0, 19)}Z`;
  return {
    first: must(outcomeOf(localDay(earliest, zone)), "a day"),
    last: must(outcomeOf(localDay(before, zone)), "a day"),
  };
}
const outcomeOf = (day: string | object) =>
  typeof day === "string" ? accept(day) : refuse(canonicalJson(day as JsonValue));

export const actDay: ActDayOf = (state, event) => dayOf(state, eventDateHeld(state.given.time, event));
/** The day as a call reads it, which may not see what dates the event; and `null` where it doesn't see the event. */
export function actDaySeen(state: State, ctx: CallContext, event: string): ActDay | null {
  const read = eventOf(state.given.time, ctx, event);
  return read.ok ? dayOf(state, dateGiven(read.value)) : null;
}

// ---- what a norm said then ----

type InForce = NormThen["inForce"];
type Binds = NormThen["binds"];
/** What two days' answers come to: the one both give; and where they differ, undetermined, by the reason of the one that
 *  is so already, or else since the act has no exact day. Two versions in force are two answers. */
// canon:8ghvb1 — Undetermined is a first-class answer
function forceOver(first: InForceAnswer, last: InForceAnswer, event: EventId): InForceAnswer {
  if (first.answer === last.answer && first.version === last.version) return first;
  if (first.answer === "undetermined") return first;
  if (last.answer === "undetermined") return last;
  const versions = [first.version, last.version].filter((one) => one !== null);
  const reason = first.answer === last.answer ? { versionsCover: versions } : { eventUndated: event };
  return { answer: "undetermined", reason, version: null };
}
const undated: Binding = Object.freeze({ answer: "undetermined", why: "date_undetermined", restsOn: [] });
function bindsOver(first: Binding, last: Binding): Binding {
  if (first.answer === last.answer) return first;
  if (first.answer === "undetermined") return first;
  return last.answer === "undetermined" ? last : undated;
}

/** What an act with no date comes to: it asks the norm nothing. */
const askedNothing = (event: EventId): NormThen => ({
  inForce: { answer: "undetermined", reason: { eventUndated: event }, version: null } as InForce,
  binds: undated as Binds,
});
/** What stands in for the answers of a norm's owners where they give nobody any, as of a portion held no more. */
const untold = (norm: NormId): NormThen => ({
  inForce: { answer: "undetermined", reason: { noVersionDecides: [norm] }, version: null } as InForce,
  binds: { answer: "undetermined", why: "not_recorded", restsOn: [] } as Binds,
});

// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
export const normThen: NormThenOf = (state, ctx, { norm, portion }, { event, office }, day) => {
  const { norms, bindings } = state.given;
  const held = normOf(norms, ctx, norm as NormId);
  if (!held.ok) return refuse(held.code);
  if (portion !== null) {
    const at = portionOf(norms, ctx, norm as NormId, portion);
    if (!at.ok) return refuse(at.code);
  }
  const acted = eventNow(state, event);
  if (day === "undated") return accept(askedNothing(acted));
  const force = (date: string) =>
    must(inForce(norms, ctx, { norm: norm as NormId, path: portion, date }), "whether a held norm was in force");
  const body = officeNow(state, office);
  const binding = (date: string): Binding => {
    const answer = binds(bindings, ctx, { norm: norm as NormId, body, date });
    return answer.ok ? answer.value : { answer: "undetermined", why: "not_recorded", restsOn: [] };
  };
  const isOneDay = day.first === day.last;
  const [forceFirst, bindsFirst] = [force(day.first), binding(day.first)];
  return accept({
    inForce: (isOneDay ? forceFirst : forceOver(forceFirst, force(day.last), acted)) as InForce,
    binds: (isOneDay ? bindsFirst : bindsOver(bindsFirst, binding(day.last))) as Binds,
  });
};

/** The same, each answer by itself and `null` where it is refused. Whom a norm binds turns on no portion, so that is
 *  answered whatever becomes of the one named. */
function answered(...[state, ctx, { norm, portion }, act, day]: Parameters<NormThenOf>): NormTold {
  if (day === "undated") return askedNothing(eventNow(state, act.event));
  const whole = normThen(state, ctx, { norm, portion: null }, act, day);
  const named = portion === null ? whole : normThen(state, ctx, { norm, portion }, act, day);
  return { inForce: named.ok ? named.value.inForce : null, binds: whole.ok ? whole.value.binds : null };
}

// ---- what is kept from the assistant ----

/** The kind of norm whose text may be kept inside the team. */
const MAY_BE_KEPT = "standard";
const isSeen = (state: State, ctx: CallContext, thing: string): boolean =>
  thingsSeen(state.given.stances, ctx, [thing as Id<string>])[0] === "seen";
/** The documents of a norm's text that are kept from a call for its class, though it may see each: those that a member
 *  of the same sight is told of. `null` asks for a reader who isn't known, as of a document that a search reads: then
 *  it is every one of a norm whose text may be kept, since no call says whether it is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function textKept(state: State, ctx: CallContext | null, norm: string): readonly string[] {
  const { norms, whole } = state.given;
  const [read, held] = [normOf(norms, whole(), norm as NormId), normDocuments(norms, whole(), norm as NormId)];
  if (!read.ok || !held.ok || read.value.kind !== MAY_BE_KEPT) return [];
  if (ctx === null) return held.value;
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
/** Which answers to a call rest on a text kept from it: whether a portion of it was in force; or one of another norm
 *  that it overrides; and whatever is undetermined since nothing tells how long a version was in force. It is judged by what
 *  the call reads, so that nothing hidden from it for another reason bears on this. */
function restsOnKept(
  ...[state, ctx, one, , day, read, held]: [...Parameters<NormThenOf>, read: NormTold, held: NormTold]
): Readonly<Record<keyof NormThen, boolean>> {
  const { norm, portion } = one;
  const at = portion === null ? null : portionOf(state.given.norms, state.given.whole(), norm as NormId, portion);
  const isOfKept =
    read.inForce === null && at?.ok === true && textKept(state, ctx, norm).includes(at.value.passage.document);
  const over = held.inForce?.reason as { readonly overriddenBy?: { readonly norm: string } } | undefined;
  const by = over?.overriddenBy?.norm;
  const isOverridden =
    by !== undefined && normOf(state.given.norms, ctx, by as NormId).ok && textKept(state, ctx, by).length > 0;
  const lacks = (answer: NormTold[keyof NormTold]) =>
    day !== "undated" &&
    answer?.answer === "undetermined" &&
    [norm, ...idsIn(answer, "STD")].some((named) =>
      [day.first, day.last].some((date) => lacksKnown(state, ctx, named, date)),
    );
  const { binds } = read;
  const isUnsure = binds?.answer === "undetermined" && binds.why === "in_force_undetermined";
  return { inForce: isOfKept || isOverridden || lacks(read.inForce), binds: isUnsure && lacks(binds) };
}
/** What a call is told that a norm said on the day of an act; what is so; and whether the two are the same. It is told
 *  what the norm's owners answer it, by which what it may not see is as none (`8vc2p7`): nothing hidden changes what it
 *  is told, or that something is withheld. An answer that rests on a text kept from its class alone, as from the
 *  assistant, is `null`, and whoever shows it says that something is withheld. Every reader asks here. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:m3nb22 — A count is a disclosure
export const normTold: NormToldOf = (state, ctx, one, act) => {
  const day = actDaySeen(state, ctx, act.event) ?? "undated";
  const read = answered(state, ctx, one, act, day);
  const held = answered(state, state.given.whole(), one, act, actDay(state, act.event));
  const isKept = restsOnKept(state, ctx, one, act, day, read, held);
  const none = untold(one.norm as NormId);
  const same = (which: keyof NormThen) =>
    canonicalJson(read[which] as unknown as JsonValue) === canonicalJson(held[which] as unknown as JsonValue);
  return {
    told: {
      inForce: isKept.inForce ? null : (read.inForce ?? none.inForce),
      binds: isKept.binds ? null : (read.binds ?? none.binds),
    },
    so: { inForce: held.inForce ?? none.inForce, binds: held.binds ?? none.binds },
    isSo: { inForce: same("inForce"), binds: same("binds") },
  };
};

/** In force is the norm itself: another version of its instrument that was in force then says that this one was not. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
export const normFallsBy: NormFallsBy = (norm, then, outcome) => {
  const { answer, version } = then.inForce;
  if (answer === "not_in_force" || answer === "overridden") return "norm_not_in_force";
  if (answer === "in_force" && version !== null && version !== norm) return "norm_not_in_force";
  if (outcome !== "noncompliant" || then.binds.answer === "binds") return null;
  return then.binds.answer === "benchmark" ? "norm_not_binding" : "norm_binding_undetermined";
};
/** Whether `determine` would refuse a norm that a determination names, with the outcome found, by what holds now. */
export function normRefused(
  state: State,
  act: { readonly event: string; readonly office: string },
  one: { readonly norm: NormId; readonly portion: C.NormShown["portion"]; readonly outcome: C.NormOutcome },
  day: ActDay,
): NormUnknown | PortionUnknown | ReturnType<NormFallsBy> {
  const then = normThen(state, state.given.whole(), one, act, day);
  return then.ok ? normFallsBy(one.norm, then.value, one.outcome) : then.code;
}

// ---- what the answers turn on ----

/** Every id of a kind that stands anywhere in an answer. */
export function idsIn(answer: unknown, prefix: string, found: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof answer === "string") {
    if (answer.startsWith(`${prefix}-`)) found.add(answer);
  } else if (typeof answer === "object" && answer !== null)
    for (const one of Object.values(answer)) idsIn(one, prefix, found);
  return found;
}
/** What a refusal with an outcome turns on: the norm, with each that its answers name; and every event by which one of
 *  these begins, ends or comes to bind. A fact that bears on one of them names it. Whom a norm binds is no reason to
 *  refuse any outcome but a breach. */
export function turnsOn(
  state: State,
  { norm, outcome }: { readonly norm: NormId; readonly outcome: C.NormOutcome },
  answers: readonly NormThen[],
): { readonly norms: ReadonlySet<string>; readonly events: ReadonlySet<string>; readonly binding: boolean } {
  const whole = state.given.whole();
  const binding = outcome === "noncompliant";
  const named = answers.map(({ inForce, binds }) => (binding ? [inForce, binds] : [inForce]));
  const norms = new Set<string>([norm, ...idsIn(named, "STD")]);
  const events = new Set<string>(idsIn(named, "EVT"));
  for (const one of norms) {
    const held = normOf(state.given.norms, whole, one as NormId);
    if (held.ok) idsIn(held.value.period, "EVT", events);
    const relations = relationsAt(state.given.norms, whole, one as NormId, "temporal");
    if (relations.ok) idsIn(relations.value, "EVT", events);
    const adoptions = binding ? adoptionsOf(state.given.bindings, whole, one as NormId) : null;
    if (adoptions?.ok) idsIn(adoptions.value, "EVT", events);
  }
  return { norms, events: new Set([...events].map((event) => eventNow(state, event))), binding };
}
