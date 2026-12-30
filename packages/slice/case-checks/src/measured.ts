// What a case keeps of a body that it measured against a standard, by which it is told that the standard may bind that
// body otherwise since: also by what the body is part of, by a record that one is outside, and by a correction of any body
// that bears on it. No feed tells of a line, or of the day of an event, so these have a mark.
import { canonicalJson, type Id, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { EntityId } from "@civicsmith/substrate-entities";
import {
  type BindingChanged,
  type BindingTurnsOn,
  bodiesAbove,
  bodiesBound,
  outsideAll,
} from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import {
  lineSeenBy,
  linesAboveMark,
  officeReadAs,
  officesReadAlike,
  officesReadAlikeSince,
} from "@civicsmith/substrate-organisations";
import { eventListed, ownDaysOf } from "@civicsmith/substrate-time";
import { turnsOn } from "./bound.ts";
import type { Pins } from "./pins.ts";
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
/** A mark over what leads up from the body, by the lines of each office kept (`from`), with the days that their papers and
 *  events give, and the days of the events by which the standard holds: another once a line there was recorded, corrected
 *  or withdrawn, though it was put back. That an office came to be read as one of these is told apart (`isTurned`).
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
  const leads = turnsOn(state, { norm: norm as NormId, body: body as EntityId });
  if (above === null || leads === null) return null;
  const marks = from.map((one) => [one, linesAboveMark(organisations, one as Id<string>)]);
  const by = [...new Set(above.flatMap(({ lines }) => lines))].sort().map((line) => lineSeenBy(organisations, line));
  const papers = [...new Set(by.flatMap((one) => one?.documents ?? []))].sort();
  const events = new Set<Id<string>>([
    ...by.flatMap((one) => one?.events ?? []),
    ...leads.flatMap((one) => one.events),
  ]);
  const stands = [...events].sort().map((event) => {
    const { status, putOff, when } = eventListed(time, whole(), event) ?? {};
    return [event, status, putOff, when];
  });
  const days = ownDaysOf(time, whole(), papers as Parameters<typeof ownDaysOf>[2]);
  return state.under(project, `measured ${canonicalJson(asJson([marks, days, stands]))}`);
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
    norms: [...new Set(leads.flatMap((one) => [one.norm, ...one.laws]))],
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
