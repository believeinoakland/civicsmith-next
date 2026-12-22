// Validity in the common form, as a line or a fact takes it from outside and as a read judges it at a date; and the
// dates the reads are asked at. Bounds are values at the validity's precision, or the event that bounds them, whose
// "when" is read afresh through time at every read.
import {
  bounds,
  compare,
  type DateTime,
  isCalendarDate,
  type Validity,
  validAt,
  type When,
} from "@civicsmith/found-civil-time";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AsJson } from "@civicsmith/substrate-entities";
import { type Event, eventOf } from "@civicsmith/substrate-time";
import { asJson, isObject } from "./shapes.ts";
import type { OrgState } from "./state.ts";

const PRECISIONS = ["day", "minute", "second", "edtf", "instant"] as const;
type Precision = (typeof PRECISIONS)[number];

/** The event kinds that bound a line: an appointment and a departure. */
// canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
const BOUNDING_KINDS: ReadonlySet<string> = new Set(["appointment", "departure"]);

/** A bound as held: a value, the event that bounds it with its edge, or none stated. */
type HeldBound = string | null | { readonly event: string; readonly edge: "start" | "end" };

/** A validity as held: its bounds, precision and zone, events kept by id so their "when" is read at each read. */
export type HeldValidity = {
  readonly valid: {
    readonly from: HeldBound;
    readonly to: HeldBound;
    readonly precision: Precision;
    readonly zone: string;
  };
};

/** A validity stating no bound. */
export const NOT_STATED = (zone: string): HeldValidity => ({
  valid: { from: null, to: null, precision: "day", zone },
});

/** The moment an event states: its when, or `null` where it has none and while it is put off, since
 *  the day it then holds is the one it did not happen on. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const whenOf = (event: Pick<Event, "putOff" | "when">): DateTime | null =>
  event.putOff ? null : (event.when as DateTime | null);

/** A bound's moment as civil time compares it, or `null` where it states none. */
function moment(bound: string, precision: Precision, zone: string): When {
  return precision === "instant" ? bound : { value: bound, precision, zone };
}

/** Takes a validity from outside, and answers it as held with the events it names, or why it is refused: not the common
 *  form, a bound with both a value and an event, its end before its start, or no zone where one is needed
 *  (`validity_malformed`); or an event unknown, unseen, or not of a kind that bounds (`event_unknown`). */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export function judgeValidity(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): { readonly held: HeldValidity; readonly events: readonly string[] } | "validity_malformed" | "event_unknown" {
  const json = asJson(given);
  if (!isObject(json) || Object.keys(json).some((key) => key !== "valid") || !isObject(json.valid))
    return "validity_malformed";
  const v = json.valid;
  if (Object.keys(v).some((key) => !["from", "to", "precision", "zone"].includes(key))) return "validity_malformed";
  const precision = v.precision === undefined || v.precision === null ? "day" : v.precision;
  if (typeof precision !== "string" || !(PRECISIONS as readonly string[]).includes(precision))
    return "validity_malformed";
  const p = precision as Precision;
  const zone = v.zone === undefined || v.zone === null ? state.zone() : v.zone;
  if (typeof zone !== "string") return "validity_malformed";
  const events: string[] = [];
  const read = (bound: unknown): { held: HeldBound; at: When | null } | "validity_malformed" | "event_unknown" => {
    if (bound === undefined || bound === null) return { held: null, at: null };
    if (typeof bound === "string") {
      const at = moment(bound, p, zone);
      return "refused" in bounds(at) ? "validity_malformed" : { held: bound, at };
    }
    if (!isObject(bound)) return "validity_malformed";
    const hasValue = bound.value !== undefined && bound.value !== null;
    const hasEvent = bound.event !== undefined && bound.event !== null;
    if (hasValue === hasEvent) return "validity_malformed";
    if (hasValue) return Object.keys(bound).length === 1 ? read(bound.value) : "validity_malformed";
    if (Object.keys(bound).some((key) => key !== "event" && key !== "edge")) return "validity_malformed";
    if (bound.edge !== "start" && bound.edge !== "end") return "validity_malformed";
    const event = eventOf(state.time, ctx, bound.event);
    if (!event.ok || !BOUNDING_KINDS.has(event.value.kind)) return "event_unknown";
    events.push(event.value.id);
    return { held: { event: event.value.id, edge: bound.edge }, at: whenOf(event.value) };
  };
  const from = read(v.from);
  if (typeof from === "string") return from;
  const to = read(v.to);
  if (typeof to === "string") return to;
  if (from.at !== null && to.at !== null && compare(from.at, to.at) === "after") return "validity_malformed";
  return { held: { valid: { from: from.held, to: to.held, precision: p, zone } }, events };
}

/** A held validity as a read answers it: each event bound with its "when" as the call reads it, or `null` where an
 *  event is not seen, since what rests on an unseen event is withheld whole. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function resolveValidity(state: OrgState, ctx: CallContext, held: HeldValidity): AsJson<Validity> | null {
  const side = (bound: HeldBound): Validity["valid"]["from"] | undefined => {
    if (bound === null || typeof bound === "string") return bound;
    const event = eventOf(state.time, ctx, bound.event);
    if (!event.ok) return event.code === "when_stale" ? { event: bound.event, edge: bound.edge, at: null } : undefined;
    return { event: bound.event, edge: bound.edge, at: whenOf(event.value) };
  };
  const from = side(held.valid.from);
  const to = side(held.valid.to);
  if (from === undefined || to === undefined) return null;
  return { valid: { from, to, precision: held.valid.precision, zone: held.valid.zone } } as AsJson<Validity>;
}

/** How a validity stands at a date: `in`, `out`, or undetermined with the reason's code. A bound not stated is never
 *  "always" or "current". */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
export function standsAt(
  valid: AsJson<Validity>,
  at: AsJson<DateTime>,
): "in" | "out" | { readonly undetermined: string } {
  const answer = validAt(valid as Validity, at as DateTime);
  if (answer === "in" || answer === "out") return answer;
  return { undetermined: "undetermined" in answer ? answer.why.code : answer.refused };
}

/** A date from outside, as reads take it: a calendar day (read in the jurisdiction's zone), an instant
 *  (`YYYY-MM-DDTHH:MM:SSZ`, fractions allowed), or a date-time `{ value, precision, zone }`; `null` where it is none of
 *  these, names no real date, or needs a zone the jurisdiction does not hold. */
export function readDate(state: OrgState, given: unknown): AsJson<DateTime> | null {
  let at: DateTime | null = null;
  if (typeof given === "string" && isCalendarDate(given)) {
    const zone = state.zone();
    if (zone === null) return null;
    at = { value: given, precision: "day", zone };
  } else if (typeof given === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(given)) {
    at = { value: given.slice(0, 19), precision: "second", zone: "UTC" };
  } else if (
    isObject(given) &&
    typeof given.value === "string" &&
    typeof given.zone === "string" &&
    ["day", "minute", "second", "edtf"].includes(String(given.precision)) &&
    Object.keys(given).length === 3
  ) {
    at = { value: given.value, precision: given.precision as DateTime["precision"], zone: given.zone };
  }
  if (at === null || "refused" in bounds(at)) return null;
  return at as AsJson<DateTime>;
}

/** The moment a bound of a validity states, or `null` where it states none or its event's is not read. */
function statedAt(valid: AsJson<Validity>, side: "from" | "to"): When | null {
  const bound = valid.valid[side];
  if (typeof bound === "string")
    return moment(bound, (valid.valid.precision ?? "day") as Precision, valid.valid.zone ?? "UTC");
  return isObject(bound) && bound.at !== undefined && bound.at !== null ? (bound.at as When) : null;
}

/** A validity as a search is answered it: as read, or with neither bound stated where an event has since moved and left
 *  its end before its start, so that every day of it is undetermined. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function inOrder(valid: AsJson<Validity>): AsJson<Validity> {
  const [from, to] = [statedAt(valid, "from"), statedAt(valid, "to")];
  if (from === null || to === null || compare(from, to) !== "after") return valid;
  return { valid: { ...valid.valid, from: null, to: null } };
}

/** The first moment a validity states, as civil time compares it, or `null` where its start is not stated or not
 *  read; ordering a career by it puts undated lines last. */
export function startOf(valid: AsJson<Validity>): string | null {
  const at = statedAt(valid, "from");
  if (at === null) return null;
  const span = bounds(at);
  return "refused" in span ? null : span.earliest;
}

/** The last moment a validity states (the first instant after its end), or `null` where its end is not stated. */
export function endOf(valid: AsJson<Validity>): string | null {
  const at = statedAt(valid, "to");
  if (at === null) return null;
  const span = bounds(at);
  return "refused" in span ? null : span.latest;
}
