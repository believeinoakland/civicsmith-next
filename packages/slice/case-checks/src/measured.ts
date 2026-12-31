// What a case keeps of a body that it measured against a standard, by which it is told that the standard may bind that
// body otherwise since: also by what the body is part of, by a record that one is outside, and by a correction of any body
// that bears on it. No feed tells of a line, or of the day of an event, so these have a mark.
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type BindingChanged,
  type BindingTurnsOn,
  bodiesAbove,
  bodiesBound,
  mayEndBy,
  outsideAll,
} from "@civicsmith/substrate-norm-binding";
import { type NormId, normOf, overridesAt, relationsAt } from "@civicsmith/substrate-norms";
import {
  lineSeenBy,
  linesAboveMark,
  officeReadAs,
  officesReadAlike,
  officesReadAlikeSince,
} from "@civicsmith/substrate-organisations";
import { eventListed, ownDaysOf } from "@civicsmith/substrate-time";
import { type Ask, onWay, turnsOn } from "./bound.ts";
import type { Pins } from "./pins.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

export type MeasuredPin = Pins["measured"][number];

/** The bodies above one, whatever the days of the lines there, as they are read now, with those lines. */
function aboveOf({ given }: State, body: string) {
  const read = bodiesAbove(given.bindings, given.whole(), { body: body as EntityId, date: null });
  return read.ok ? read.value.above : null;
}
/** Each office read as one of these bodies. */
const alikeOf = ({ given }: State, bodies: readonly string[]): readonly string[] => [
  ...new Set(bodies.flatMap((one) => officesReadAlike(given.organisations, one as EntityId) as readonly string[])),
];
/** An override is listed by its owner whatever day is asked. */
const ANY_DAY = "2000-01-01";
/** The norms by whose own force it is told whether the standard binds: each that leads to it, each law that imposes one of
 *  them and each act by which one was adopted; and each that displaces the section by which one of these does so. */
function normsBehind({ given }: State, leads: readonly BindingTurnsOn[]): readonly NormId[] {
  const over = leads
    .flatMap(({ provisions }) => provisions)
    .flatMap((one) => {
      const read = overridesAt(given.norms, given.whole(), { ...one, date: ANY_DAY });
      return read.ok ? read.value.map(({ override }) => override.by.norm) : [];
    });
  return [...new Set([...leads.flatMap((one) => [one.norm, ...one.laws]), ...over])];
}
/** The events by which these begin, end or are changed, of whose days no feed of norms tells. */
function eventsBehind({ given }: State, norms: readonly NormId[]): readonly Id<string>[] {
  const eventIn = (one: object | null): readonly Id<string>[] =>
    one !== null && "event" in one ? [one.event as Id<string>] : [];
  return norms.flatMap((norm) => {
    const [read, acting] = [
      normOf(given.norms, given.whole(), norm),
      relationsAt(given.norms, given.whole(), norm, "temporal"),
    ];
    const bounds = read.ok ? [read.value.period.start, read.value.period.end] : [];
    return [
      ...bounds.flatMap(eventIn),
      ...(acting.ok ? acting.value : []).flatMap(({ to, effective }) => (to.norm === norm ? eventIn(effective) : [])),
    ];
  });
}
/** The events by which one of the norms on the way may have ended, moved or given way, as a later version that starts at one,
 *  by what the project's own sight (`own`) sees alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function eventsEnding(state: State, own: CallContext, ask: Ask): readonly Id<string>[] {
  const all = mayEndBy(state.given.bindings, own, onWay(turnsOn(state, ask, own) ?? []));
  return all.flatMap(({ id, documents }) => (documents === null ? [id] : []));
}
/** Whether a norm declared since is another version of one of these: one that begins later leaves it open whether the
 *  section of a law, or of an act of adoption, says still what it said. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export function isVersionOf({ given }: State, norm: string, norms: readonly string[]): boolean {
  const keyOf = (one: string): string | null => {
    const read = normOf(given.norms, given.whole(), one as NormId);
    return read.ok && "key" in read.value.instrument ? canonicalJson(asJson(read.value.instrument.key)) : null;
  };
  const key = keyOf(norm);
  return key !== null && norms.some((one) => keyOf(one) === key);
}

/** A mark over what leads up from the body, by the lines of each office kept (`from`), with the days that their papers and
 *  events give, the days of the events by which the standard holds, or a norm by whose force it does, or by which one of
 *  these may have given way (`eventsEnding`), and each relation by which a vote behind either was taken back, with the
 *  version that the later vote enacted: another once a line there was recorded, corrected or withdrawn, though it was put
 *  back. That an office came to be read as one of these is told apart (`isTurned`).
 *  Under the project's secret, since by a plain digest whoever has a body's id could find by trial whether it has a line;
 *  `null` where that can't be told. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function measuredMark(
  state: State,
  project: string,
  { body, norm, from }: Pick<MeasuredPin, "body" | "norm" | "from">,
): Sha256Hex | null {
  const { organisations, time, whole } = state.given;
  const above = aboveOf(state, body);
  const ask = { norm: norm as NormId, body: body as EntityId };
  const leads = turnsOn(state, ask);
  if (above === null || leads === null) return null;
  const marks = from.map((one) => [one, linesAboveMark(organisations, one as Id<string>)]);
  const by = [...new Set(above.flatMap(({ lines }) => lines))].sort().map((line) => lineSeenBy(organisations, line));
  const papers = [...new Set(by.flatMap((one) => one?.documents ?? []))].sort();
  const own = ownSightOfRules(state, project as Id<string>);
  const events = new Set<Id<string>>([
    ...by.flatMap((one) => one?.events ?? []),
    ...leads.flatMap((one) => one.events),
    ...eventsBehind(state, normsBehind(state, leads)),
    ...eventsEnding(state, own, ask),
  ]);
  // Each as the project's own sight has it: that a paper it may not see gives another day is told to nobody as a change. A
  // rule by which that makes a difference is judged again (`ruleMark`).
  const stands = [...events].sort().map((event) => {
    const { status, putOff, when } = eventListed(time, own, event) ?? {};
    return [event, status, putOff, when];
  });
  // Only where there are any, so that no other mark made before differs.
  const undone = leads.flatMap(({ reversals }) =>
    reversals.map(({ relation, next }) => canonicalJson([relation, next])),
  );
  const reversed = undone.length === 0 ? [] : [[...new Set(undone)].sort()];
  const days = ownDaysOf(time, whole(), papers as Parameters<typeof ownDaysOf>[2]);
  return state.under(project, `measured ${canonicalJson(asJson([marks, days, stands, ...reversed]))}`);
}

/** What is kept of a body measured against a standard, or `null` where that can't be read. */
export function measuredPin(
  state: State,
  project: string,
  norm: NormId,
  body: EntityId,
  leads: readonly BindingTurnsOn[],
): MeasuredPin | null {
  const { bindings, organisations, whole } = state.given;
  const above = aboveOf(state, body);
  const named = bodiesBound(bindings, whole(), norm);
  if (above === null || !named.ok) return null;
  const up = new Set<string>(above.map((one) => one.body));
  const isUp = (one: EntityId): boolean => {
    const read = officeReadAs(organisations, one);
    return read === body || up.has(read);
  };
  const outside = outsideAll(bindings, whole()).filter((one) => isUp(one.body));
  const from = [...alikeOf(state, [body, ...up])].sort();
  return {
    body,
    norm,
    by: named.value.map((one) => one.body),
    norms: normsBehind(state, leads),
    above: [...up],
    outside: [...new Set(outside.map(({ allOf }) => officeReadAs(organisations, allOf) as string))],
    from,
    mark: measuredMark(state, project, { body, norm, from }),
  };
}

/** Whether something recorded of a body, or withdrawn, bears on one measured: of a norm by which the standard may bind it;
 *  or, naming none, that the body or one above it is outside all of another. */
// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export function bearsOnMeasured(
  { given }: State,
  { norms, body, above }: MeasuredPin,
  entry: Pick<BindingChanged, "norms" | "body">,
): boolean {
  if (entry.norms.length > 0) return entry.norms.some((norm) => norms.includes(norm));
  const read = officeReadAs(given.organisations, entry.body);
  return read === body || above.includes(read);
}
/** Whether a correction made since, or one taken back, bore on it, though it was undone since: of a body above it or one
 *  that it is outside all of; of an office that was read as the body or as one above it, whose lines lead up from there no
 *  more; one by which another office came to be read as one of these, whose lines led up from there too; or one by which a
 *  body on whose account the standard may bind was, for a part of the time, any of these or the body itself. `readings`
 *  gives each office that one was read as since `officeAct`, the one it was read as then first. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function isTurned(
  { given }: State,
  { body, by, above, outside, from }: MeasuredPin,
  officeAct: number,
  readings: (office: string) => readonly string[],
): boolean {
  return (
    [...outside, ...from].some((one) => readings(one).length > 1) ||
    [body, ...above].some((one) => officesReadAlikeSince(given.organisations, one as EntityId, officeAct).length > 0) ||
    by.some((one) => {
      const read = readings(one);
      return read.length > 1 && [body, ...above, ...outside].some((other) => read.includes(other));
    })
  );
}
