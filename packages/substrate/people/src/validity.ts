// Validity in the common form, as a person fact takes it from outside and as a read judges it at a date; and the date a
// person is read at. A person fact's bounds are dates alone: no event bounds one.
import {
  bounds,
  compare,
  type DateTime,
  isCalendarDate,
  type Validity,
  validAt,
  type When,
} from "@civicsmith/found-civil-time";
import type { AsJson } from "@civicsmith/substrate-entities";
import { asJson, isObject } from "./shapes.ts";
import type { PeopleState } from "./state.ts";

const PRECISIONS = ["day", "minute", "second", "edtf", "instant"] as const;
type Precision = (typeof PRECISIONS)[number];

/** A bound's moment as civil time compares it. */
function moment(bound: string, precision: Precision, zone: string): When {
  return precision === "instant" ? bound : { value: bound, precision, zone };
}

/** Takes a validity from outside, and answers it as held, or `null` where it is refused: not the common form, a bound
 *  that is no date, its end before its start, or no zone where one is needed. */
export function judgeValidity(state: PeopleState, given: unknown): AsJson<Validity> | null {
  const json = asJson(given);
  if (!isObject(json) || Object.keys(json).some((key) => key !== "valid") || !isObject(json.valid)) return null;
  const v = json.valid;
  if (Object.keys(v).some((key) => !["from", "to", "precision", "zone"].includes(key))) return null;
  const precision = v.precision === undefined || v.precision === null ? "day" : v.precision;
  if (typeof precision !== "string" || !(PRECISIONS as readonly string[]).includes(precision)) return null;
  const p = precision as Precision;
  const zone = v.zone === undefined || v.zone === null ? state.zone() : v.zone;
  if (typeof zone !== "string") return null;
  const read = (bound: unknown): { readonly held: string | null; readonly at: When | null } | null => {
    if (bound === undefined || bound === null) return { held: null, at: null };
    if (isObject(bound))
      return Object.keys(bound).length === 1 && typeof bound.value === "string" ? read(bound.value) : null;
    if (typeof bound !== "string") return null;
    const at = moment(bound, p, zone);
    return "refused" in bounds(at) ? null : { held: bound, at };
  };
  const from = read(v.from);
  const to = read(v.to);
  if (from === null || to === null) return null;
  if (from.at !== null && to.at !== null && compare(from.at, to.at) === "after") return null;
  return { valid: { from: from.held, to: to.held, precision: p, zone } };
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
export function readDate(state: PeopleState, given: unknown): AsJson<DateTime> | null {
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

/** The first moment a validity states, as civil time compares it, or `null` where its start is not stated. */
export function startOf(valid: AsJson<Validity>): string | null {
  const { from, precision, zone } = valid.valid;
  if (typeof from !== "string") return null;
  const span = bounds(moment(from, (precision ?? "day") as Precision, zone ?? "UTC"));
  return "refused" in span ? null : span.earliest;
}
