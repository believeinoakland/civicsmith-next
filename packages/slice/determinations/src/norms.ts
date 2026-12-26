// The day of an act, what a norm said on it, and when a norm is refused: one function over what the norm's two owners
// answer, by which `determine` refuses and by which a norm that stands in a determination has fallen.
import { bounds, localDay } from "@civicsmith/found-civil-time";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Binding,
  type BindingTurnsOn,
  bindingTurnsOn,
  binds,
  bindsWithout,
} from "@civicsmith/substrate-norm-binding";
import {
  type InForceAnswer,
  inForce,
  type NormId,
  type NormUnknown,
  normOf,
  type PortionUnknown,
  portionOf,
  type Relation,
  relationsAt,
  roleKinds,
  versionInForce,
} from "@civicsmith/substrate-norms";
import { dateGiven, type EventId, eventDateHeld, eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ActDay, ActDayOf, NormFallsBy, NormThen, NormThenOf } from "./forms.ts";
import type { NormKept } from "./kept.ts";
import { forceThings } from "./moves.ts";
import { eventNow, isOffice, normKey, officeNow } from "./spelling.ts";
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

/** What stands in for the answers of a norm's owners where they give none, as of a portion held no more. */
export const untold = (norm: NormId): NormThen => ({
  inForce: { answer: "undetermined", reason: { noVersionDecides: [norm] }, version: null } as InForce,
  binds: undated as Binds,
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
  if (day === "undated") {
    const inForceThen: InForceAnswer = { answer: "undetermined", reason: { eventUndated: acted }, version: null };
    return accept({ inForce: inForceThen as InForce, binds: undated as Binds });
  }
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
function idsIn(answer: unknown, prefix: string, found: Set<string> = new Set()): ReadonlySet<string> {
  if (typeof answer === "string") {
    if (answer.startsWith(`${prefix}-`)) found.add(answer);
  } else if (typeof answer === "object" && answer !== null)
    for (const one of Object.values(answer)) idsIn(one, prefix, found);
  return found;
}
/** Each portion of a norm that stands anywhere in an answer, as that of one that overrides another. */
function portionsIn(answer: unknown, norm: string): readonly string[] {
  if (typeof answer !== "object" || answer === null) return [];
  const own = "norm" in answer && answer.norm === norm && "path" in answer ? [answer.path] : [];
  return [
    ...own.filter((path) => typeof path === "string"),
    ...Object.values(answer).flatMap((one) => portionsIn(one, norm)),
  ];
}
/** Every event by which a norm, or a relation that says when it is in force, begins or ends. */
function eventsOf(state: State, norm: string, events: Set<string>): void {
  const { norms, whole } = state.given;
  const held = normOf(norms, whole(), norm as NormId);
  if (held.ok) idsIn(held.value.period, "EVT", events);
  const relations = relationsAt(norms, whole(), norm as NormId, "temporal");
  if (relations.ok) idsIn(relations.value, "EVT", events);
}
/** What it turns on whether a norm binds an office, whatever was found, though the answer names nothing of it, as where
 *  nothing binds: `by` each norm that leads to that, the facts, the laws and the events by which it is put in force for
 *  the office; and every event by which one of these norms, laws or adoptions begins or ends. */
export type Bound = { readonly by: readonly BindingTurnsOn[]; readonly events: readonly string[] };
export function boundBy(
  state: State,
  { norm }: { readonly norm: NormId },
  { office }: { readonly office: string },
): Bound {
  const turns = bindingTurnsOn(state.given.bindings, state.given.whole(), norm, isOffice(state, office));
  const by = turns.ok ? turns.value : [{ norm, facts: [], laws: [], events: [] }];
  const events = new Set<string>(by.flatMap((one) => one.events));
  for (const one of new Set(by.flatMap((lead) => [lead.norm, ...lead.laws]))) eventsOf(state, one, events);
  return { by, events: [...events].sort() };
}
/** The standing relations by which others incorporate a norm. */
function incorporationsOf(state: State, norm: NormId): readonly Relation[] {
  const { norms, whole } = state.given;
  const { incorporates } = roleKinds(norms);
  const relations = relationsAt(norms, whole(), norm, "referential");
  return relations.ok ? relations.value.filter(({ kind, to }) => kind === incorporates && to.norm === norm) : [];
}
/** Whether something that stood at a look, and that nothing moved since, bound the office by itself all the while, on
 *  each of the days given: then nothing that was done meanwhile changed whether the norm binds it. It may bind by a norm
 *  that incorporates this one, however far, where each step between stood unmoved too. What was done to the norm's own
 *  force is not asked. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
export function boundThroughout(
  state: State,
  { norm }: { readonly norm: NormId },
  { office }: { readonly office: string },
  days: readonly ActDay[],
  stood: Bound,
  now: Bound,
  isMoved: {
    readonly force: (norm: NormId) => boolean;
    readonly incorporation: (relation: string) => boolean;
    readonly event: (event: string) => boolean;
  },
): boolean {
  const { bindings, norms, whole } = state.given;
  const were = new Set<string>(stood.by.flatMap(({ facts }) => facts));
  const isForceMoved = (one: NormId): boolean => {
    const events = new Set<string>();
    eventsOf(state, one, events);
    return isMoved.force(one) || [...events].some(isMoved.event);
  };
  const without = new Set<string>([
    ...now.by.flatMap(({ facts }) => facts).filter((fact) => !were.has(fact)),
    ...now.by.flatMap(({ events }) => events).filter(isMoved.event),
    ...now.by.flatMap((lead) => [lead.norm, ...lead.laws]).filter((one) => one !== norm && isForceMoved(one)),
  ]);
  const body = officeNow(state, office);
  const isInForce = (one: NormId, date: string): boolean => {
    const own = versionInForce(norms, whole(), { norm: one, date });
    return own.ok && own.value.answer.answer === "in_force";
  };
  /** Whether a norm binds the office by a ground of its own, not by one that incorporates it. */
  const isGrounded = (one: NormId, date: string): boolean => {
    const answer = bindsWithout(bindings, whole(), { norm: one, body, date }, without);
    return answer.ok && answer.value.answer === "binds" && !answer.value.restsOn.some((by) => "incorporatedBy" in by);
  };
  const isBound = (date: string): boolean => {
    const leading = new Set([norm]);
    // Those found on the way are gone through too: a set gives what is added to it while it is read.
    for (const one of leading) {
      if (isGrounded(one, date)) return true;
      for (const { id, from } of incorporationsOf(state, one))
        if (!isMoved.incorporation(id) && !isForceMoved(from.norm) && isInForce(from.norm, date))
          leading.add(from.norm);
    }
    return false;
  };
  return days.every((day) => day !== "undated" && [...new Set([day.first, day.last])].every(isBound));
}
/** What a refusal with an outcome turns on: `forces`, what the norm's force turns on, as `norms` of `moves.ts` names it,
 *  with that of each norm its answers name, and of each law that imposes one of these on the office; every event by which one of them begins, ends or comes to bind, by the id that names it
 *  there: a move is told by each id that an event ever had, so another event merged into it adds nothing. And `bound`,
 *  those by whose binding it does. Nothing else that leads to the norm put it in force for the office, or the answers
 *  would name it. Whom a norm binds counts where `bounds` are given alone: it is no reason to refuse any outcome but a
 *  breach. */
export function turnsOn(
  state: State,
  { norm, portion }: Pick<NormKept, "norm" | "portion">,
  answers: readonly NormThen[],
  bounds: readonly Bound[] | null,
): {
  readonly forces: ReadonlySet<string>;
  readonly events: ReadonlySet<string>;
  readonly bound: ReadonlySet<string>;
} {
  const said = answers.map(({ inForce, binds }) => (bounds === null ? [inForce] : [inForce, binds]));
  const named = new Set<string>([norm, ...idsIn(said, "STD")]);
  const leads = (bounds ?? []).flatMap(({ by }) => by).filter((one) => named.has(one.norm));
  const norms = new Set<string>([...named, ...leads.flatMap(({ laws }) => laws)]);
  const events = new Set<string>([...idsIn(said, "EVT"), ...leads.flatMap((one) => one.events)]);
  for (const one of norms) eventsOf(state, one, events);
  const forces = new Set<string>([
    ...[null, portion].flatMap((path) => forceThings(state, norm, path)),
    ...[...norms].flatMap((one) => [null, ...portionsIn(said, one)].map((path) => normKey(one, path))),
  ]);
  return { forces, events, bound: bounds === null ? new Set() : named };
}
